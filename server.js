const express = require('express'), crypto = require('crypto'), fs = require('fs'), path = require('path');
const app = express();
app.set('trust proxy', 1);
app.use(express.json({ limit: '64kb' }));

const PROD = process.env.NODE_ENV === 'production';
const SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
// Dars/test ID'lari frontenddagi content.js'da aniqlanadi. Bu yerda ularni
// qattiq ro'yxat emas, xavfsiz naqsh orqali tekshiramiz: faqat harf/raqam/pastki
// chiziq, 1–40 belgi. Bu SQL/inyeksiyadan himoya qiladi va yangi dars qo'shilsa
// serverni o'zgartirishni talab qilmaydi. "test_<fan>" test natijalari uchun.
const validLesson = id => typeof id === 'string' && /^[a-z0-9_]{1,40}$/i.test(id);

// ---------- Ma'lumotlar bazasi: DATABASE_URL bo'lsa Postgres, bo'lmasa data.json ----------
let db;
if (process.env.DATABASE_URL) {
  const { Pool } = require('pg');
  const url = process.env.DATABASE_URL;
  const pool = new Pool({ connectionString: url, ssl: /\.render\.com|sslmode=require/.test(url) ? { rejectUnauthorized: false } : false });
  db = {
    init: () => pool.query(`create table if not exists users(phone text primary key, role text not null, first text not null, last text not null, hash text not null, code text, child text);
      create table if not exists progress(phone text, lesson text, ts bigint, primary key(phone, lesson));
      create table if not exists goals(child text primary key, target integer not null default 3, note text, updated bigint not null);
      create table if not exists homework(
        id bigserial primary key,
        phone text not null references users(phone) on delete cascade,
        lesson text not null,
        answer text not null,
        submitted_at bigint not null,
        grade integer,
        feedback text,
        graded_at bigint,
        unique(phone, lesson)
      );
      create table if not exists notifications(
        id bigserial primary key,
        phone text not null references users(phone) on delete cascade,
        kind text not null,
        text text not null,
        created_at bigint not null,
        read_at bigint
      );
      create index if not exists notifications_phone_idx on notifications(phone, created_at desc);
      create table if not exists lessons(
        id text primary key,
        subject text not null,
        title text not null,
        grade text,
        body text not null,
        task text,
        video text,
        created_at bigint not null
      )`),
    user: async p => (await pool.query('select * from users where phone=$1', [p])).rows[0],
    add: u => pool.query('insert into users(phone,role,first,last,hash,code,child) values($1,$2,$3,$4,$5,$6,$7)', [u.phone, u.role, u.first, u.last, u.hash, u.code || null, u.child || null]),
    admin: u => pool.query(
      `insert into users(phone,role,first,last,hash,code,child)
       values($1,'a',$2,$3,$4,null,null)
       on conflict(phone) do update set
       role='a', first=excluded.first, last=excluded.last,
       hash=excluded.hash, code=null, child=null`,
      [u.phone, u.first, u.last, u.hash]
    ),
    prog: async p => { const o = {}; (await pool.query('select lesson,ts from progress where phone=$1', [p])).rows.forEach(r => o[r.lesson] = +r.ts); return o; },
    set: (p, l, done) => done
      ? pool.query('insert into progress values($1,$2,$3) on conflict do nothing', [p, l, Date.now()])
      : pool.query('delete from progress where phone=$1 and lesson=$2', [p, l]),
    users: async () => (await pool.query('select phone,role,first,last,child from users order by role,first')).rows,
    goal: async child => (await pool.query('select child,target,note,updated from goals where child=$1',[child])).rows[0] || null,
    saveGoal: (child,target,note) => pool.query('insert into goals(child,target,note,updated) values($1,$2,$3,$4) on conflict(child) do update set target=excluded.target,note=excluded.note,updated=excluded.updated',[child,target,note,Date.now()]),
    activity: async () => (await pool.query('select p.phone,u.first,u.last,p.lesson,p.ts from progress p join users u on u.phone=p.phone order by p.ts desc limit 100')).rows,
    stats: async () => ({ users: +(await pool.query('select count(*) from users')).rows[0].count, students: +(await pool.query("select count(*) from users where role='s'")).rows[0].count, parents: +(await pool.query("select count(*) from users where role='p'")).rows[0].count, lessons: +(await pool.query('select count(*) from progress')).rows[0].count }),
    // ---- Uy vazifasi topshiriqlari ----
    hwSubmit: (phone, lesson, answer) => pool.query(
      `insert into homework(phone,lesson,answer,submitted_at) values($1,$2,$3,$4)
       on conflict(phone,lesson) do update set answer=excluded.answer, submitted_at=excluded.submitted_at,
       grade=null, feedback=null, graded_at=null`,
      [phone, lesson, answer, Date.now()]),
    hwByStudent: async phone => (await pool.query('select * from homework where phone=$1 order by submitted_at desc', [phone])).rows,
    hwAll: async () => (await pool.query('select h.*, u.first, u.last from homework h join users u on u.phone=h.phone order by h.submitted_at desc limit 200')).rows,
    hwGrade: async (id, grade, feedback) => (await pool.query('update homework set grade=$2, feedback=$3, graded_at=$4 where id=$1 returning *', [id, grade, feedback, Date.now()])).rows[0] || false,
    // ---- Bildirishnomalar ----
    notify: async (phone, kind, text) => (await pool.query('insert into notifications(phone,kind,text,created_at) values($1,$2,$3,$4) returning *', [phone, kind, text, Date.now()])).rows[0],
    notifList: async phone => (await pool.query('select * from notifications where phone=$1 order by created_at desc limit 50', [phone])).rows,
    notifUnread: async phone => +(await pool.query('select count(*) from notifications where phone=$1 and read_at is null', [phone])).rows[0].count,
    notifMarkRead: phone => pool.query('update notifications set read_at=$2 where phone=$1 and read_at is null', [phone, Date.now()]),
    // ---- Admin qo'shgan darslar ----
    lessonList: async () => (await pool.query('select * from lessons order by created_at desc')).rows,
    lessonSave: l => pool.query(
      `insert into lessons(id,subject,title,grade,body,task,video,created_at) values($1,$2,$3,$4,$5,$6,$7,$8)
       on conflict(id) do update set subject=excluded.subject,title=excluded.title,grade=excluded.grade,body=excluded.body,task=excluded.task,video=excluded.video`,
      [l.id, l.subject, l.title, l.grade, l.body, l.task, l.video, Date.now()]),
    lessonDelete: id => pool.query('delete from lessons where id=$1', [id])
  };
} else {
  const F = process.env.DATA_FILE || path.join(__dirname, 'data.json');
  let D = { u: {}, p: {}, g: {}, hw: {}, nt: {}, ls: {}, hwSeq: 0, ntSeq: 0 };
  try { D = JSON.parse(fs.readFileSync(F)); } catch {}
  D.g = D.g || {}; D.u = D.u || {}; D.p = D.p || {};
  D.hw = D.hw || {}; D.nt = D.nt || {}; D.ls = D.ls || {}; D.hwSeq = D.hwSeq || 0; D.ntSeq = D.ntSeq || 0;
  const w = () => fs.writeFileSync(F, JSON.stringify(D));
  db = {
    init: async () => {},
    user: async p => D.u[p],
    add: async u => { D.u[u.phone] = u; w(); },
    // Super Admin hisobini yaratadi/yangilaydi — roli doimo 'a'.
    admin: async u => { D.u[u.phone] = { phone: u.phone, role: 'a', first: u.first, last: u.last, hash: u.hash }; w(); },
    prog: async p => D.p[p] || {},
    set: async (p, l, done) => { D.p[p] = D.p[p] || {}; if (done) D.p[p][l] = D.p[p][l] || Date.now(); else delete D.p[p][l]; w(); },
    users: async () => Object.values(D.u).map(({phone,role,first,last,child})=>({phone,role,first,last,child})).sort((a,b)=>a.role.localeCompare(b.role)||a.first.localeCompare(b.first)),
    goal: async child => D.g[child] || null,
    saveGoal: async (child,target,note) => { D.g[child]={child,target,note,updated:Date.now()}; w(); },
    activity: async () => Object.entries(D.p).flatMap(([phone,items])=>Object.entries(items).map(([lesson,ts])=>({phone,first:D.u[phone]?.first||'',last:D.u[phone]?.last||'',lesson,ts}))).sort((a,b)=>b.ts-a.ts).slice(0,100),
    stats: async () => { const users=Object.values(D.u); return { users:users.length, students:users.filter(x=>x.role==='s').length, parents:users.filter(x=>x.role==='p').length, lessons:Object.values(D.p).reduce((a,x)=>a+Object.keys(x).length,0) }; },
    // ---- Uy vazifasi topshiriqlari ----
    hwSubmit: async (phone, lesson, answer) => {
      const existing = Object.values(D.hw).find(h => h.phone === phone && h.lesson === lesson);
      const now = Date.now();
      if (existing) { existing.answer = answer; existing.submitted_at = now; existing.grade = null; existing.feedback = null; existing.graded_at = null; }
      else { const id = ++D.hwSeq; D.hw[id] = { id, phone, lesson, answer, submitted_at: now, grade: null, feedback: null, graded_at: null }; }
      w();
    },
    hwByStudent: async phone => Object.values(D.hw).filter(h => h.phone === phone).sort((a,b)=>b.submitted_at-a.submitted_at),
    hwAll: async () => Object.values(D.hw).map(h => ({ ...h, first: D.u[h.phone]?.first || '', last: D.u[h.phone]?.last || '' })).sort((a,b)=>b.submitted_at-a.submitted_at),
    hwGrade: async (id, grade, feedback) => { const h = D.hw[id]; if (!h) return false; h.grade = grade; h.feedback = feedback; h.graded_at = Date.now(); w(); return h; },
    // ---- Bildirishnomalar ----
    notify: async (phone, kind, text) => { const id = ++D.ntSeq; D.nt[id] = { id, phone, kind, text, created_at: Date.now(), read_at: null }; w(); return D.nt[id]; },
    notifList: async phone => Object.values(D.nt).filter(n => n.phone === phone).sort((a,b)=>b.created_at-a.created_at).slice(0, 50),
    notifUnread: async phone => Object.values(D.nt).filter(n => n.phone === phone && !n.read_at).length,
    notifMarkRead: async phone => { Object.values(D.nt).forEach(n => { if (n.phone === phone && !n.read_at) n.read_at = Date.now(); }); w(); },
    // ---- Admin qo'shgan darslar ----
    lessonList: async () => Object.values(D.ls).sort((a,b)=>b.created_at-a.created_at),
    lessonSave: async l => { D.ls[l.id] = { ...D.ls[l.id], ...l, created_at: D.ls[l.id]?.created_at || Date.now() }; w(); },
    lessonDelete: async id => { delete D.ls[id]; w(); }
  };
}


// ---------- Shaxsiy xabarlar uchun PostgreSQL ----------
const chatPool = process.env.DATABASE_URL
  ? new (require('pg').Pool)({
      connectionString: process.env.DATABASE_URL,
      ssl: /\.render\.com|sslmode=require/.test(process.env.DATABASE_URL)
        ? { rejectUnauthorized: false }
        : false
    })
  : null;

let chatReady;
async function ensureChatTable() {
  if (!chatPool) throw new Error('Chat uchun DATABASE_URL sozlanmagan.');
  if (!chatReady) {
    chatReady = chatPool.query(`
      create table if not exists messages (
        id bigserial primary key,
        student_phone text not null references users(phone) on delete cascade,
        sender_phone text not null references users(phone) on delete cascade,
        sender_role text not null check (sender_role in ('a','s')),
        body text not null,
        created_at bigint not null,
        read_at bigint
      );
      create index if not exists messages_student_created_idx
        on messages(student_phone, created_at);
      create index if not exists messages_unread_idx
        on messages(student_phone, sender_role, read_at);
    `).catch(err => {
      chatReady = null;
      throw err;
    });
  }
  await chatReady;
}

async function chatUser(q) {
  const p = session(q);
  return p ? await db.user(p) : null;
}

function noChatDatabase(s) {
  return s.status(503).json({
    error: 'Chat hozircha mavjud emas. PostgreSQL DATABASE_URL sozlamasini tekshiring.'
  });
}

// ---------- Xavfsizlik yordamchilari ----------
const hash = (pw, salt = crypto.randomBytes(16).toString('hex')) =>
  new Promise((ok, no) => crypto.scrypt(pw, salt, 32, (e, k) => e ? no(e) : ok(salt + ':' + k.toString('hex'))));
const check = async (pw, h) => {
  const x = await hash(pw, h.split(':')[0]);
  return x.length === h.length && crypto.timingSafeEqual(Buffer.from(x), Buffer.from(h));
};
const sign = v => crypto.createHmac('sha256', SECRET).update(v).digest('hex');
const token = p => { const v = p + '.' + (Date.now() + 30 * 864e5); return v + '.' + sign(v); };
const session = q => {
  const c = (q.headers.cookie || '').split(/;\s*/).find(x => x.startsWith('s='));
  if (!c) return null;
  const [p, e, g] = decodeURIComponent(c.slice(2)).split('.');
  if (!g || +e < Date.now()) return null;
  const a = Buffer.from(sign(p + '.' + e)), b = Buffer.from(g);
  return a.length === b.length && crypto.timingSafeEqual(a, b) ? p : null;
};
const login = (s, p) => s.setHeader('Set-Cookie', `s=${encodeURIComponent(token(p))}; HttpOnly; SameSite=Lax; Path=/; Max-Age=2592000${PROD ? '; Secure' : ''}`);
const hits = new Map();
const limit = (n, ms) => (q, s, next) => {
  const k = q.ip + q.path, t = Date.now(), a = (hits.get(k) || []).filter(x => t - x < ms);
  if (a.length >= n) return s.status(429).json({ error: 'Juda ko‘p urinish. Birozdan so‘ng qayta urining.' });
  a.push(t); hits.set(k, a); next();
};
const ph = s => { const d = String(s || '').replace(/\D/g, ''); return d.length >= 9 ? d.slice(-9) : ''; };
const wrap = fn => (q, s) => fn(q, s).catch(e => { console.error(e); s.status(500).json({ error: 'Server xatosi. Keyinroq urinib ko‘ring.' }); });
const pub = x => ({ phone: x.phone, role: x.role, first: x.first, last: x.last });

// ---------- API ----------
app.post('/api/register', limit(10, 36e5), wrap(async (q, s) => {
  const b = q.body || {}, phone = ph(b.phone), role = b.role === 'p' ? 'p' : 's';
  const first = String(b.first || '').trim().slice(0, 40), last = String(b.last || '').trim().slice(0, 40), pw = String(b.password || '');
  if (!phone) return s.status(400).json({ error: 'Telefon raqamni to‘liq kiriting.' });
  if (!first || !last) return s.status(400).json({ error: 'Ism va familyani kiriting.' });
  if (pw.length < 6) return s.status(400).json({ error: 'Parol kamida 6 belgidan iborat bo‘lsin.' });
  if (await db.user(phone)) return s.status(409).json({ error: 'Bu raqam allaqachon ro‘yxatdan o‘tgan. Kirish bo‘limidan foydalaning.' });
  const u = { phone, role, first, last, hash: await hash(pw) };
  if (role === 's') u.code = String(crypto.randomInt(100000, 1000000));
  else {
    const c = ph(b.child), ch = c && await db.user(c);
    if (!ch || ch.role !== 's' || ch.code !== String(b.code || '').trim())
      return s.status(400).json({ error: 'Farzand raqami yoki ota-ona kodi noto‘g‘ri.' });
    u.child = c;
  }
  await db.add(u); login(s, phone); s.json({ ok: true });
}));

app.post('/api/login', limit(20, 9e5), wrap(async (q, s) => {
  const b = q.body || {}, u = await db.user(ph(b.phone));
  if (!u || !(await check(String(b.password || ''), u.hash))) return s.status(401).json({ error: 'Telefon yoki parol noto‘g‘ri.' });
  login(s, u.phone); s.json({ ok: true });
}));

app.post('/api/logout', (q, s) => { s.setHeader('Set-Cookie', 's=; HttpOnly; Path=/; Max-Age=0'); s.json({ ok: true }); });

app.get('/api/me', wrap(async (q, s) => {
  const p = session(q), u = p && await db.user(p);
  if (!u) return s.status(401).json({ error: 'Kirilmagan' });
  const c = u.child && await db.user(u.child);
  s.json({ user: { ...pub(u), code: u.code }, child: c ? pub(c) : null, progress: await db.prog(u.role === 'p' ? u.child : u.phone) });
}));

app.post('/api/progress', wrap(async (q, s) => {
  const p = session(q), u = p && await db.user(p);
  if (!u || u.role !== 's') return s.status(403).json({ error: 'Faqat o‘quvchi dars holatini belgilay oladi.' });
  const { lesson, done } = q.body || {};
  if (!validLesson(lesson)) return s.status(400).json({ error: 'Noma’lum dars.' });
  await db.set(p, lesson, !!done); s.json({ ok: true });
}));

// Super Admin statistikasi. Kirish ma'lumotlari Render Environment'da belgilanadi.
app.get('/api/admin/overview', wrap(async (q, s) => {
  const p = session(q), u = p && await db.user(p);
  if (!u || u.role !== 'a') return s.status(403).json({ error: 'Ruxsat yo‘q.' });
  s.json({ stats: await db.stats() });
}));

// Super Admin: foydalanuvchilar, faollik va hisobotlar
app.get('/api/admin/users', wrap(async (q,s) => {
  const p=session(q), u=p && await db.user(p); if(!u || u.role!=='a') return s.status(403).json({error:'Ruxsat yo‘q.'});
  const users=await db.users(); s.json({users});
}));
app.get('/api/admin/activity', wrap(async (q,s) => {
  const p=session(q), u=p && await db.user(p); if(!u || u.role!=='a') return s.status(403).json({error:'Ruxsat yo‘q.'});
  s.json({activity:await db.activity()});
}));
app.get('/api/admin/report', wrap(async (q,s) => {
  const p=session(q), u=p && await db.user(p); if(!u || u.role!=='a') return s.status(403).json({error:'Ruxsat yo‘q.'});
  const users=await db.users(), activity=await db.activity();
  s.json({users,activity,stats:await db.stats()});
}));
app.get('/api/parent/activity', wrap(async(q,s)=>{
  const p=session(q),u=p&&await db.user(p); if(!u||u.role!=='p'||!u.child) return s.status(403).json({error:'Ruxsat yo‘q.'});
  s.json({activity:(await db.activity()).filter(a=>a.phone===u.child)});
}));
// Ota-ona haftalik maqsadni belgilashi mumkin, faqat o‘z farzandi uchun.
app.get('/api/parent/goal', wrap(async(q,s)=>{
  const p=session(q),u=p&&await db.user(p); if(!u||u.role!=='p'||!u.child) return s.status(403).json({error:'Ruxsat yo‘q.'});
  s.json({goal:await db.goal(u.child)});
}));
app.post('/api/parent/goal', wrap(async(q,s)=>{
  const p=session(q),u=p&&await db.user(p); if(!u||u.role!=='p'||!u.child) return s.status(403).json({error:'Ruxsat yo‘q.'});
  const target=Math.max(1,Math.min(20,Number((q.body||{}).target)||3)), note=String((q.body||{}).note||'').trim().slice(0,180);
  await db.saveGoal(u.child,target,note); s.json({ok:true,goal:await db.goal(u.child)});
}));


// ---------- Uy vazifalari ----------
// O‘quvchi dars bo‘yicha javob topshiradi.
app.post('/api/homework', wrap(async (q, s) => {
  const p = session(q), u = p && await db.user(p);
  if (!u || u.role !== 's') return s.status(403).json({ error: 'Faqat o‘quvchi uy vazifasi topshira oladi.' });
  const lesson = String((q.body || {}).lesson || '');
  if (!validLesson(lesson)) return s.status(400).json({ error: 'Noma’lum dars.' });
  const answer = String((q.body || {}).answer || '').trim().slice(0, 2000);
  if (!answer) return s.status(400).json({ error: 'Javob matnini kiriting.' });
  await db.hwSubmit(u.phone, lesson, answer);
  s.json({ ok: true });
}));

// O‘quvchi o‘z topshiriqlarini ko‘radi.
app.get('/api/homework', wrap(async (q, s) => {
  const p = session(q), u = p && await db.user(p);
  if (!u || u.role !== 's') return s.status(403).json({ error: 'Ruxsat yo‘q.' });
  s.json({ homework: await db.hwByStudent(u.phone) });
}));

// Admin barcha topshiriqlarni ko‘radi.
app.get('/api/admin/homework', wrap(async (q, s) => {
  const p = session(q), u = p && await db.user(p);
  if (!u || u.role !== 'a') return s.status(403).json({ error: 'Ruxsat yo‘q.' });
  s.json({ homework: await db.hwAll() });
}));

// Admin topshiriqni baholaydi va o‘quvchiga bildirishnoma yuboradi.
app.post('/api/admin/homework/grade', wrap(async (q, s) => {
  const p = session(q), u = p && await db.user(p);
  if (!u || u.role !== 'a') return s.status(403).json({ error: 'Ruxsat yo‘q.' });
  const id = Number((q.body || {}).id);
  const grade = Math.max(1, Math.min(5, Number((q.body || {}).grade) || 0));
  const feedback = String((q.body || {}).feedback || '').trim().slice(0, 500);
  if (!id || !grade) return s.status(400).json({ error: 'Topshiriq va baho (1–5) ni belgilang.' });
  const hw = await db.hwGrade(id, grade, feedback);
  if (!hw) return s.status(404).json({ error: 'Topshiriq topilmadi.' });
  await db.notify(hw.phone, 'grade', `Uy vazifangiz baholandi: ${grade}/5${feedback ? ' — ' + feedback : ''}`);
  s.json({ ok: true, homework: hw });
}));


// ---------- Bildirishnomalar ----------
app.get('/api/notifications', wrap(async (q, s) => {
  const p = session(q), u = p && await db.user(p);
  if (!u) return s.status(401).json({ error: 'Kirilmagan' });
  s.json({ notifications: await db.notifList(u.phone), unread: await db.notifUnread(u.phone) });
}));

app.post('/api/notifications/read', wrap(async (q, s) => {
  const p = session(q), u = p && await db.user(p);
  if (!u) return s.status(401).json({ error: 'Kirilmagan' });
  await db.notifMarkRead(u.phone);
  s.json({ ok: true });
}));

// Admin tanlangan o‘quvchiga yoki barcha o‘quvchilarga xabar yuboradi.
app.post('/api/admin/notify', wrap(async (q, s) => {
  const p = session(q), u = p && await db.user(p);
  if (!u || u.role !== 'a') return s.status(403).json({ error: 'Ruxsat yo‘q.' });
  const text = String((q.body || {}).text || '').trim().slice(0, 500);
  if (!text) return s.status(400).json({ error: 'Xabar matnini kiriting.' });
  const target = ph((q.body || {}).phone);
  let count = 0;
  if (target) {
    const st = await db.user(target);
    if (!st || st.role !== 's') return s.status(404).json({ error: 'O‘quvchi topilmadi.' });
    await db.notify(target, 'admin', text); count = 1;
  } else {
    const students = (await db.users()).filter(x => x.role === 's');
    for (const st of students) { await db.notify(st.phone, 'admin', text); count++; }
  }
  s.json({ ok: true, count });
}));


// ---------- Admin qo'shgan darslar (video darsliklar ham) ----------
const SUBJECT_IDS = ['math','phys','uzb','geom','bio','hist','eng'];
// YouTube havolasidan embed manzilini ajratib oladi; bo'lmasa to'g'ridan-to'g'ri qaytaradi.
function cleanVideo(v) {
  v = String(v || '').trim().slice(0, 500);
  if (!v) return '';
  if (!/^https:\/\//i.test(v)) return '';
  const yt = v.match(/(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([\w-]{6,20})/);
  if (yt) return 'https://www.youtube.com/embed/' + yt[1];
  return v;
}

// Barcha foydalanuvchilar admin qo'shgan darslarni ko'radi.
app.get('/api/lessons', wrap(async (q, s) => {
  const p = session(q), u = p && await db.user(p);
  if (!u) return s.status(401).json({ error: 'Kirilmagan' });
  s.json({ lessons: await db.lessonList() });
}));

// Admin yangi dars qo'shadi yoki tahrirlaydi.
app.post('/api/admin/lessons', wrap(async (q, s) => {
  const p = session(q), u = p && await db.user(p);
  if (!u || u.role !== 'a') return s.status(403).json({ error: 'Ruxsat yo‘q.' });
  const b = q.body || {};
  const subject = SUBJECT_IDS.includes(b.subject) ? b.subject : null;
  if (!subject) return s.status(400).json({ error: 'Fan noto‘g‘ri tanlangan.' });
  const title = String(b.title || '').trim().slice(0, 120);
  const body = String(b.body || '').trim().slice(0, 8000);
  if (!title || !body) return s.status(400).json({ error: 'Dars nomi va matnini kiriting.' });
  const grade = String(b.grade || '').trim().slice(0, 40);
  const task = String(b.task || '').trim().slice(0, 1000);
  const video = cleanVideo(b.video);
  // ID: mavjud bo'lsa o'sha, bo'lmasa yangi noyob ID (admin qo'shgan dars belgisi 'c').
  let id = String(b.id || '').trim();
  if (id) { if (!validLesson(id)) return s.status(400).json({ error: 'Noto‘g‘ri dars ID.' }); }
  else id = 'c' + subject + '_' + crypto.randomBytes(4).toString('hex');
  await db.lessonSave({ id, subject, title, grade, body, task, video });
  s.json({ ok: true, id });
}));

// Admin darsni o'chiradi.
app.delete('/api/admin/lessons/:id', wrap(async (q, s) => {
  const p = session(q), u = p && await db.user(p);
  if (!u || u.role !== 'a') return s.status(403).json({ error: 'Ruxsat yo‘q.' });
  const id = String(q.params.id || '').trim();
  if (!validLesson(id)) return s.status(400).json({ error: 'Noto‘g‘ri dars ID.' });
  await db.lessonDelete(id);
  s.json({ ok: true });
}));


// ---------- Super Admin va o‘quvchi o‘rtasidagi shaxsiy chat ----------

// Admin uchun barcha o‘quvchilar bilan suhbatlar,
// o‘quvchi uchun esa faqat o‘z suhbatlari.
app.get('/api/messages', wrap(async (q, s) => {
  const u = await chatUser(q);
  if (!u) return s.status(401).json({ error: 'Avval tizimga kiring.' });
  if (!chatPool) return noChatDatabase(s);
  await ensureChatTable();

  if (u.role === 'a') {
    const r = await chatPool.query(`
      select
        m.student_phone,
        u.first,
        u.last,
        m.body as last_message,
        m.created_at as last_message_at,
        (select count(*)::int from messages x
          where x.student_phone=m.student_phone
          and x.sender_role='s' and x.read_at is null) as unread
      from messages m
      join users u on u.phone=m.student_phone
      where m.id = (
        select max(x.id) from messages x
        where x.student_phone=m.student_phone
      )
      order by m.created_at desc
    `);
    return s.json({ conversations: r.rows });
  }

  if (u.role === 's') {
    const r = await chatPool.query(
      `select id, sender_role, body, created_at, read_at
       from messages where student_phone=$1
       order by id asc limit 300`,
      [u.phone]
    );
    return s.json({ messages: r.rows });
  }

  return s.status(403).json({ error: 'Chat faqat o‘quvchi va Super Admin uchun.' });
}));

// Admin tanlangan o‘quvchi bilan suhbatni ochadi.
app.get('/api/admin/messages/:studentPhone', wrap(async (q, s) => {
  const u = await chatUser(q);
  if (!u || u.role !== 'a') return s.status(403).json({ error: 'Ruxsat yo‘q.' });
  if (!chatPool) return noChatDatabase(s);

  const studentPhone = ph(q.params.studentPhone);
  const student = studentPhone && await db.user(studentPhone);
  if (!student || student.role !== 's')
    return s.status(404).json({ error: 'O‘quvchi topilmadi.' });

  await ensureChatTable();
  const r = await chatPool.query(
    `select id, sender_role, body, created_at, read_at
     from messages where student_phone=$1
     order by id asc limit 300`,
    [studentPhone]
  );
  s.json({ student: pub(student), messages: r.rows });
}));

// O‘quvchi o‘ziga yozadi; admin esa studentPhone orqali o‘quvchiga javob beradi.
app.post('/api/messages', wrap(async (q, s) => {
  const u = await chatUser(q);
  if (!u) return s.status(401).json({ error: 'Avval tizimga kiring.' });
  if (!chatPool) return noChatDatabase(s);
  if (u.role !== 'a' && u.role !== 's')
    return s.status(403).json({ error: 'Ruxsat yo‘q.' });

  const body = String((q.body || {}).message || '').trim();
  if (!body) return s.status(400).json({ error: 'Xabar matnini kiriting.' });
  if (body.length > 2000)
    return s.status(400).json({ error: 'Xabar 2000 belgidan oshmasin.' });

  let studentPhone;
  if (u.role === 's') {
    studentPhone = u.phone;
  } else {
    studentPhone = ph((q.body || {}).studentPhone);
    const student = studentPhone && await db.user(studentPhone);
    if (!student || student.role !== 's')
      return s.status(404).json({ error: 'O‘quvchi topilmadi.' });
  }

  await ensureChatTable();
  const r = await chatPool.query(
    `insert into messages(student_phone,sender_phone,sender_role,body,created_at)
     values($1,$2,$3,$4,$5)
     returning id,sender_role,body,created_at,read_at`,
    [studentPhone, u.phone, u.role, body, Date.now()]
  );
  // Admin o‘quvchiga yozsa, o‘quvchiga bildirishnoma qoldiramiz.
  if (u.role === 'a') {
    try { await db.notify(studentPhone, 'message', 'Super Admin sizga yangi xabar yubordi.'); } catch (e) { console.error('notify:', e.message); }
  }
  s.status(201).json({ ok: true, message: r.rows[0] });
}));

// Suhbat ochilganda qarshi tomondan kelgan xabarlarni o‘qilgan deb belgilash.
app.post('/api/messages/read', wrap(async (q, s) => {
  const u = await chatUser(q);
  if (!u) return s.status(401).json({ error: 'Avval tizimga kiring.' });
  if (!chatPool) return noChatDatabase(s);

  let studentPhone, senderRole;
  if (u.role === 's') {
    studentPhone = u.phone;
    senderRole = 'a';
  } else if (u.role === 'a') {
    studentPhone = ph((q.body || {}).studentPhone);
    const student = studentPhone && await db.user(studentPhone);
    if (!student || student.role !== 's')
      return s.status(404).json({ error: 'O‘quvchi topilmadi.' });
    senderRole = 's';
  } else {
    return s.status(403).json({ error: 'Ruxsat yo‘q.' });
  }

  await ensureChatTable();
  await chatPool.query(
    `update messages set read_at=$1
     where student_phone=$2 and sender_role=$3 and read_at is null`,
    [Date.now(), studentPhone, senderRole]
  );
  s.json({ ok: true });
}));

// O‘qilmagan xabarlar soni.
app.get('/api/messages/unread', wrap(async (q, s) => {
  const u = await chatUser(q);
  if (!u) return s.status(401).json({ error: 'Avval tizimga kiring.' });
  if (!chatPool) return noChatDatabase(s);
  await ensureChatTable();

  let r;
  if (u.role === 'a') {
    r = await chatPool.query(
      `select count(*)::int as count from messages
       where sender_role='s' and read_at is null`
    );
  } else if (u.role === 's') {
    r = await chatPool.query(
      `select count(*)::int as count from messages
       where student_phone=$1 and sender_role='a' and read_at is null`,
      [u.phone]
    );
  } else {
    return s.json({ unread: 0 });
  }
  s.json({ unread: r.rows[0].count });
}));

const SYSTEM = 'Sen EduAI — 5–11-sinf o‘quvchilari uchun o‘zbek tilidagi shaxsiy repetitorsan. Faqat o‘zbek tilida (lotin yozuvi), sodda va do‘stona javob ber. Tayyor javobni darrov berma: masalani 2–5 ta qisqa qadamga bo‘lib tushuntir, oxirida o‘quvchiga o‘zi sinab ko‘rish uchun kichik savol ber. Faqat maktab fanlari (matematika, fizika, ona tili, geometriya, tarix, biologiya va h.k.) va kasb tanlash bo‘yicha yordam ber; boshqa mavzularda muloyimlik bilan maktab fanlariga qaytar. Javob 150 so‘zdan oshmasin.';
app.post('/api/chat', limit(20, 6e5), async (q, s) => {
  const m = String((q.body || {}).message || '').trim().slice(0, 800);
  if (!m) return s.status(400).json({ error: 'Savol bo‘sh.' });
  if (!process.env.ANTHROPIC_API_KEY) return s.json({ reply: null });
  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'x-api-key': process.env.ANTHROPIC_API_KEY, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify({ model: process.env.ANTHROPIC_MODEL || 'claude-sonnet-5-5', max_tokens: 600, system: SYSTEM, messages: [{ role: 'user', content: m }] }),
    });
    const j = await r.json();
    if (!r.ok) throw new Error(JSON.stringify(j));
    s.json({ reply: j.content.map(x => x.text || '').join('') });
  } catch (e) { console.error('chat:', e.message); s.json({ reply: null }); }
});

app.get('/healthz', (q, s) => s.send('ok'));
app.use(express.static(path.join(__dirname, 'public')));

// ---------- Demo hisoblar (SEED_DEMO=0 bilan o'chiriladi) ----------
async function seed() {
  if (process.env.ADMIN_PHONE && process.env.ADMIN_PASSWORD) {
    const phone = ph(process.env.ADMIN_PHONE);
    if (!phone) throw new Error('ADMIN_PHONE noto‘g‘ri formatda.');

    await db.admin({
      phone,
      first: 'EduAI',
      last: 'Super Admin',
      hash: await hash(process.env.ADMIN_PASSWORD)
    });

    console.log('Super Admin hisobi yangilandi:', phone);
  }

  if (process.env.SEED_DEMO === '0' || await db.user('901112233')) return;

  const h = await hash('demo123');
  await db.add({ phone: '901112233', role: 's', first: 'Aziza', last: 'Karimova', hash: h, code: '123456' });
  await db.add({ phone: '904445566', role: 'p', first: 'Karim', last: 'Karimov', hash: h, child: '901112233' });
  await db.set('901112233', 'm1', true);
  await db.set('901112233', 'test', true);
}

db.init().then(seed).then(() => {
  const port = process.env.PORT || 3000;
  app.listen(port, '0.0.0.0', () => console.log('EduAI http://localhost:' + port));
}).catch(e => { console.error(e); process.exit(1); });
