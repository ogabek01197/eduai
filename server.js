const express = require('express'), crypto = require('crypto'), fs = require('fs'), path = require('path');
const app = express();
app.set('trust proxy', 1);
app.use(express.json({ limit: '10kb' }));

const PROD = process.env.NODE_ENV === 'production';
const SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const LESSONS = ['test', 'm1', 'f1', 'o1', 'g1'];

// ---------- Ma'lumotlar bazasi: DATABASE_URL bo'lsa Postgres, bo'lmasa data.json ----------
let db;
if (process.env.DATABASE_URL) {
  const { Pool } = require('pg');
  const url = process.env.DATABASE_URL;
  const pool = new Pool({ connectionString: url, ssl: /\.render\.com|sslmode=require/.test(url) ? { rejectUnauthorized: false } : false });
  db = {
    init: () => pool.query(`create table if not exists users(phone text primary key, role text not null, first text not null, last text not null, hash text not null, code text, child text);
      create table if not exists progress(phone text, lesson text, ts bigint, primary key(phone, lesson));
      create table if not exists goals(child text primary key, target integer not null default 3, note text, updated bigint not null)`),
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
    stats: async () => ({ users: +(await pool.query('select count(*) from users')).rows[0].count, students: +(await pool.query("select count(*) from users where role='s'")).rows[0].count, parents: +(await pool.query("select count(*) from users where role='p'")).rows[0].count, lessons: +(await pool.query('select count(*) from progress')).rows[0].count })
  };
} else {
  const F = process.env.DATA_FILE || path.join(__dirname, 'data.json');
  let D = { u: {}, p: {}, g: {} };
  try { D = JSON.parse(fs.readFileSync(F)); } catch {}
  D.g = D.g || {}; D.u = D.u || {}; D.p = D.p || {};
  const w = () => fs.writeFileSync(F, JSON.stringify(D));
  db = {
    init: async () => {},
    user: async p => D.u[p],
    add: async u => { D.u[u.phone] = u; w(); },
    admin: async u => { D.u[u.phone] = u; w(); },
    prog: async p => D.p[p] || {},
    set: async (p, l, done) => { D.p[p] = D.p[p] || {}; if (done) D.p[p][l] = D.p[p][l] || Date.now(); else delete D.p[p][l]; w(); },
    users: async () => Object.values(D.u).map(({phone,role,first,last,child})=>({phone,role,first,last,child})).sort((a,b)=>a.role.localeCompare(b.role)||a.first.localeCompare(b.first)),
    goal: async child => D.g[child] || null,
    saveGoal: async (child,target,note) => { D.g[child]={child,target,note,updated:Date.now()}; w(); },
    activity: async () => Object.entries(D.p).flatMap(([phone,items])=>Object.entries(items).map(([lesson,ts])=>({phone,first:D.u[phone]?.first||'',last:D.u[phone]?.last||'',lesson,ts}))).sort((a,b)=>b.ts-a.ts).slice(0,100),
    stats: async () => { const users=Object.values(D.u); return { users:users.length, students:users.filter(x=>x.role==='s').length, parents:users.filter(x=>x.role==='p').length, lessons:Object.values(D.p).reduce((a,x)=>a+Object.keys(x).length,0) }; }
  };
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
  if (!LESSONS.includes(lesson)) return s.status(400).json({ error: 'Noma’lum dars.' });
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
