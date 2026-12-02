(() => {
  const $ = (s, root = dv) => root.querySelector(s);
  const safe = v => String(v ?? '').replace(/[&<>"']/g, c => ({
    '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
  })[c]);
  const phone = p => '+998 ' + String(p || '').replace(/\D/g,'').slice(-9).replace(/^(\d{2})(\d{3})(\d{2})(\d{2})$/, '$1 $2 $3 $4');
  const date = v => v ? new Date(Number(v)).toLocaleString('uz-UZ') : '—';
  const lessons = LES.filter(x => x[0] !== 'test');
  let current = 'home';
  let cache = {};
  let child = null;
  let progress = {};
  let goal = {target:3,note:''};
  let quizIndex = 0;
  let quizScore = 0;
  let quizQuestions = [
    {subject:'Matematika',q:'4x + 8 = 24 tenglamada x nechaga teng?',o:['2','4','6','8'],a:1},
    {subject:'Fizika',q:'Tezlikni topish formulasi qaysi?',o:['v = s / t','s = v / t','t = s × v','v = s × t'],a:0},
    {subject:'Ona tili',q:'O‘zbek tilida nechta unli harf bor?',o:['4','5','6','7'],a:2},
    {subject:'Geometriya',q:'Tomoni 5 sm kvadrat perimetri qancha?',o:['10 sm','15 sm','20 sm','25 sm'],a:2}
  ];

  const roleName = role => role === 'a' ? 'Super Admin' : role === 'p' ? 'Ota-ona' : 'O‘quvchi';
  const configs = {
    a: [
      ['home','▦','Dashboard'],
      ['users','♙','Foydalanuvchilar'],
      ['students','🎓','O‘quvchilar'],
      ['parents','♧','Ota-onalar'],
      ['subjects','▤','Fanlar va darslar'],
      ['tests','✓','Testlar'],
      ['analytics','▥','Analitika va hisobot'],
      ['settings','⚙','Sozlamalar']
    ],
    s: [
      ['home','▦','Dashboard'],
      ['lessons','▤','Mening darslarim'],
      ['subjects','📚','Fanlar'],
      ['tests','✓','Bilim testlari'],
      ['homework','✎','Uy vazifalari'],
      ['tutor','✦','AI repetitor'],
      ['results','▥','Natijalarim'],
      ['achievements','🏆','Yutuqlarim']
    ],
    p: [
      ['home','▦','Dashboard'],
      ['results','▥','Farzand natijalari'],
      ['lessons','📚','Darslar nazorati'],
      ['tests','✓','Test natijalari'],
      ['attendance','◷','Faollik va davomad'],
      ['weekly','▤','Haftalik hisobot'],
      ['goals','◎','Maqsadlar'],
      ['notifications','♧','Bildirishnomalar']
    ]
  };

  const style = document.createElement('style');
  style.textContent = `
  #dlg{width:min(1120px,calc(100% - 20px));max-width:1120px;padding:0;border:1px solid var(--line);border-radius:22px;background:var(--card);overflow:hidden}
  #dlg::backdrop{background:rgba(8,13,35,.72);backdrop-filter:blur(5px)}
  #dv{padding:0!important}
  .ep{display:grid;grid-template-columns:245px minmax(0,1fr);min-height:min(790px,88dvh);background:var(--bg)}
  .ep-side{background:#111a38;color:#eef2ff;padding:22px 14px;display:flex;flex-direction:column;gap:18px}
  .ep-brand{font:800 25px 'Bricolage Grotesque';padding:0 12px 16px;border-bottom:1px solid #ffffff20}
  .ep-brand b{color:#8ea1ff}
  .ep-profile{display:flex;gap:10px;align-items:center;padding:10px;border-radius:13px;background:#ffffff0c}
  .ep-avatar{width:40px;height:40px;border-radius:12px;background:linear-gradient(135deg,#617bff,#23b9a5);display:grid;place-items:center;color:white;font-weight:800}
  .ep-profile small{display:block;color:#aeb8d8;font-size:11px}
  .ep-nav{display:grid;gap:5px}
  .ep-nav button{display:flex;align-items:center;gap:12px;width:100%;border:0;border-radius:10px;background:transparent;color:#b8c2e2;padding:12px;text-align:left;font:500 14px Onest;cursor:pointer;transition:.2s}
  .ep-nav button:hover{background:#ffffff12;color:white;transform:translateX(2px)}
  .ep-nav button.active{background:#536ff1;color:white;box-shadow:0 5px 18px #536ff155}
  .ep-nav button span:first-child{width:22px;text-align:center;font-size:17px}
  .ep-side-foot{margin-top:auto;color:#9eabd0;font-size:11px;padding:10px}
  .ep-main{min-width:0;display:flex;flex-direction:column;max-height:min(88dvh,850px);overflow:auto}
  .ep-top{position:sticky;top:0;z-index:3;display:flex;justify-content:space-between;align-items:center;gap:12px;padding:17px 25px;background:var(--card);border-bottom:1px solid var(--line)}
  .ep-top small{color:var(--mute);display:block;font-size:12px}
  .ep-top strong{font:700 19px 'Bricolage Grotesque'}
  .ep-top-right{display:flex;gap:9px;align-items:center}
  .ep-iconbtn{border:1px solid var(--line);background:var(--bg);color:var(--ink);border-radius:10px;width:40px;height:40px;cursor:pointer}
  .ep-content{padding:25px;min-width:0}
  .ep-welcome{display:flex;justify-content:space-between;align-items:center;gap:15px;margin-bottom:22px}
  .ep-welcome h2{font-size:27px;margin:0 0 7px;max-width:none}
  .ep-welcome p{margin:0;color:var(--mute);font-size:14px}
  .ep-date{color:var(--mute);font-size:12px;background:var(--bg);border:1px solid var(--line);border-radius:10px;padding:9px 12px;white-space:nowrap}
  .ep-stats{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px;margin:18px 0}
  .ep-stat{border:1px solid var(--line);border-radius:15px;padding:17px;background:var(--card);min-width:0;box-shadow:0 4px 15px #14214a08;animation:epIn .35s ease both}
  .ep-stat:nth-child(2){animation-delay:.04s}.ep-stat:nth-child(3){animation-delay:.08s}.ep-stat:nth-child(4){animation-delay:.12s}
  .ep-stat .ep-sico{width:36px;height:36px;border-radius:11px;display:grid;place-items:center;background:#e9edff;color:#3656dc;font-size:18px}
  .ep-stat strong{display:block;font:800 27px 'Bricolage Grotesque';margin:12px 0 2px;overflow-wrap:anywhere}
  .ep-stat small{color:var(--mute);font-size:12px}
  .ep-grid2{display:grid;grid-template-columns:1.25fr 1fr;gap:14px;margin-top:14px}
  .ep-panel{background:var(--card);border:1px solid var(--line);border-radius:15px;padding:18px;min-width:0}
  .ep-panel h3{font-size:17px;margin:0 0 14px}
  .ep-panel p{color:var(--mute);font-size:13px}
  .ep-list{display:grid;gap:9px}
  .ep-row{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:12px;border:1px solid var(--line);border-radius:11px;background:var(--bg);min-width:0}
  .ep-row b{font-size:13px}.ep-row small{display:block;color:var(--mute);font-size:11px;margin-top:3px}
  .ep-btn{border:0;border-radius:9px;padding:9px 13px;background:var(--blue);color:var(--on-blue);font:600 12px Onest;cursor:pointer;white-space:nowrap}
  .ep-btn.secondary{background:var(--bg);border:1px solid var(--line);color:var(--ink)}
  .ep-btn.teal{background:var(--teal);color:white}
  .ep-btn.danger{background:#c74747;color:white}
  .ep-title{display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:17px}
  .ep-title h2{font-size:25px;margin:0;max-width:none}
  .ep-title p{margin:5px 0 0;color:var(--mute);font-size:13px}
  .ep-search{width:100%;padding:11px 13px;border:1px solid var(--line);border-radius:10px;background:var(--bg);color:var(--ink);font:14px Onest;outline:none}
  .ep-search:focus{border-color:var(--blue)}
  .ep-tablewrap{overflow:auto;border:1px solid var(--line);border-radius:13px;margin-top:13px}
  .ep-table{width:100%;border-collapse:collapse;min-width:540px;font-size:13px}
  .ep-table th,.ep-table td{padding:12px 14px;border-bottom:1px solid var(--line);text-align:left}
  .ep-table th{background:var(--bg);color:var(--mute);font-size:11px;text-transform:uppercase;letter-spacing:.04em}
  .ep-table tr:last-child td{border-bottom:0}
  .ep-badge{display:inline-block;border-radius:20px;padding:4px 8px;background:#e5f7f2;color:#087966;font-size:11px;font-weight:700}
  .ep-badge.blue{background:#e9edff;color:#3855cf}
  .ep-badge.gray{background:var(--bg);color:var(--mute)}
  .ep-progress{height:8px;background:var(--line);border-radius:20px;overflow:hidden;margin:9px 0}
  .ep-progress i{height:100%;display:block;background:linear-gradient(90deg,var(--blue),var(--teal));border-radius:20px;transition:width .5s}
  .ep-bars{height:170px;display:flex;align-items:end;gap:12px;padding:10px 5px 0;border-bottom:1px solid var(--line)}
  .ep-bar{flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:end;height:100%;gap:7px}
  .ep-bar i{width:min(34px,70%);min-height:3px;background:linear-gradient(180deg,#6e85ff,#25bba5);border-radius:7px 7px 2px 2px;transition:height .5s}
  .ep-bar small{font-size:10px;color:var(--mute);white-space:nowrap}
  .ep-empty{text-align:center;padding:25px;color:var(--mute);font-size:13px;border:1px dashed var(--line);border-radius:12px}
  .ep-form{display:grid;gap:12px;max-width:520px}
  .ep-form label{display:grid;gap:6px;font-size:13px;font-weight:600}
  .ep-form input,.ep-form textarea,.ep-form select{width:100%;border:1px solid var(--line);background:var(--bg);color:var(--ink);padding:11px;border-radius:9px;font:14px Onest}
  .ep-form textarea{min-height:85px;resize:vertical}
  .ep-notice{border:1px solid var(--line);background:var(--bg);border-radius:11px;padding:13px;margin:9px 0;font-size:13px}
  .ep-notice small{display:block;color:var(--mute);margin-top:5px}
  .ep-subjects{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
  .ep-subject{padding:17px;border:1px solid var(--line);border-radius:13px;background:var(--card)}
  .ep-subject .bigico{font-size:25px}.ep-subject h3{font-size:16px;margin:9px 0 4px}.ep-subject p{margin:0;color:var(--mute);font-size:12px}
  .ep-quiz-opt{display:block;width:100%;text-align:left;padding:13px;border:1px solid var(--line);border-radius:10px;background:var(--bg);color:var(--ink);margin:8px 0;cursor:pointer;font:14px Onest}
  .ep-quiz-opt:hover{border-color:var(--blue)}
  .ep-quiz-opt:disabled{opacity:.8;cursor:default}
  .ep-mobile{display:none}
  @keyframes epIn{from{opacity:0;transform:translateY(9px)}to{opacity:1;transform:translateY(0)}}
  @media(max-width:800px){
    .ep{grid-template-columns:1fr;min-height:80dvh}
    .ep-side{padding:10px 12px;gap:8px}
    .ep-brand,.ep-profile,.ep-side-foot{display:none}
    .ep-nav{display:flex;overflow-x:auto;gap:5px;padding-bottom:3px}
    .ep-nav button{width:auto;flex:none;padding:10px 12px;font-size:12px}
    .ep-nav button:hover{transform:none}
    .ep-main{max-height:80dvh}
    .ep-top{padding:12px 15px}
    .ep-content{padding:15px}
    .ep-stats{grid-template-columns:repeat(2,minmax(0,1fr))}
    .ep-grid2{grid-template-columns:1fr}
    .ep-welcome{align-items:flex-start;flex-direction:column}
    .ep-date{display:none}
  }
  @media(max-width:450px){
    .ep-stats{gap:8px}.ep-stat{padding:12px}.ep-stat strong{font-size:22px}
    .ep-subjects{grid-template-columns:1fr}
    .ep-top strong{font-size:16px}
    .ep-title{align-items:flex-start;flex-direction:column}
  }
  @media(prefers-reduced-motion:reduce){.ep-stat{animation:none}}

  /* Sidebar boshqaruvi */
  .ep-menu-toggle{
    display:inline-flex;align-items:center;justify-content:center;
    font-size:21px;font-weight:700;
  }
  .ep-overlay{display:none}

  .ep.collapsed{grid-template-columns:76px minmax(0,1fr)}
  .ep.collapsed .ep-side{padding:20px 8px}
  .ep.collapsed .ep-brand{font-size:19px;text-align:center;padding:0 0 15px}
  .ep.collapsed .ep-profile{justify-content:center;padding:8px 2px}
  .ep.collapsed .ep-profile>div:last-child,
  .ep.collapsed .ep-nav button span:nth-child(2),
  .ep.collapsed .ep-side-foot{display:none}
  .ep.collapsed .ep-nav button{justify-content:center;padding:13px 5px}
  .ep.collapsed .ep-nav button span:first-child{font-size:20px}

  @media(max-width:800px){
    .ep{grid-template-columns:minmax(0,1fr)!important;min-height:80dvh}
    .ep-side{
      position:fixed;z-index:1002;top:0;left:0;bottom:0;
      width:min(290px,85vw);height:100dvh;overflow-y:auto;
      padding:22px 14px!important;gap:18px;
      transform:translateX(-110%);
      transition:transform .28s ease;
      box-shadow:12px 0 35px #0003;
    }
    .ep.menu-open .ep-side{transform:translateX(0)}
    .ep-brand,.ep-profile,.ep-side-foot{display:flex}
    .ep-brand{display:block}
    .ep-nav{display:grid;overflow:visible;gap:5px}
    .ep-nav button{width:100%;flex:auto;padding:12px;font-size:14px}
    .ep-nav button span:nth-child(2){display:inline}
    .ep-nav button:hover{transform:none}
    .ep-overlay{
      display:block;position:fixed;inset:0;z-index:1001;
      background:#080e20a8;opacity:0;visibility:hidden;
      transition:opacity .25s,visibility .25s;
    }
    .ep.menu-open .ep-overlay{opacity:1;visibility:visible}
    .ep-main{max-height:80dvh;min-width:0}
    .ep-menu-toggle{display:inline-flex}
    .ep.collapsed{grid-template-columns:minmax(0,1fr)!important}
  }

  @media(min-width:801px){
    .ep-menu-toggle{display:inline-flex}
  }
  `;
  document.head.appendChild(style);

  async function loadBase() {
    const j = await api('me');
    if (j.error) return false;
    me = j.user;
    child = j.child || j.user;
    progress = j.progress || {};
    return true;
  }

  function shell(page, body) {
    current = page;
    const cfg = configs[me.role] || configs.s;
    const active = cfg.find(x => x[0] === page) || cfg[0];
    const fullName = `${safe(me.first)} ${safe(me.last)}`;
    dv.innerHTML = `
      <div class="ep">
        <div class="ep-overlay" data-action="close-menu"></div>
        <aside class="ep-side">
          <div class="ep-brand">Edu<b>AI</b></div>
          <div class="ep-profile"><div class="ep-avatar">${safe((me.first||'E').slice(0,1).toUpperCase())}</div><div><b>${fullName}</b><small>${roleName(me.role)}</small></div></div>
          <nav class="ep-nav">${cfg.map(x=>`<button class="${x[0]===page?'active':''}" data-page="${x[0]}"><span>${x[1]}</span><span>${x[2]}</span></button>`).join('')}</nav>
          <div class="ep-side-foot">EduAI · Ta’lim kelajagi<br>Versiya 2.0</div>
        </aside>
        <main class="ep-main">
          <header class="ep-top">
            <div><small>${roleName(me.role)} kabineti</small><strong>${active[2]}</strong></div>
            <div class="ep-top-right">
              <button class="ep-iconbtn ep-menu-toggle" data-action="menu" title="Menyuni ochish/yopish" aria-label="Menyuni ochish">☰</button>
              <button class="ep-iconbtn" data-action="theme" title="Rang rejimi">◐</button>
              <button class="ep-iconbtn" data-action="logout" title="Chiqish">↪</button>
            </div>
          </header>
          <div class="ep-content">${body}</div>
        </main>
      </div>`;
    dv.querySelectorAll('[data-page]').forEach(b => b.onclick = () => {
      show(b.dataset.page);
    });

    const panel = dv.querySelector('.ep');
    const menuButton = dv.querySelector('[data-action="menu"]');
    const overlay = dv.querySelector('[data-action="close-menu"]');

    menuButton.onclick = () => {
      if (window.matchMedia('(max-width: 800px)').matches) {
        panel.classList.toggle('menu-open');
      } else {
        panel.classList.toggle('collapsed');
      }
    };

    overlay.onclick = () => panel.classList.remove('menu-open');

    dv.querySelector('[data-action="logout"]').onclick = async () => {
      await api('logout', {});
      me = null;
      lg.textContent = 'Kirish';
      mode = 'in';
      auth();
    };
    dv.querySelector('[data-action="theme"]').onclick = () => {
      const r = document.documentElement;
      const dark = r.dataset.theme ? r.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme:dark)').matches;
      r.dataset.theme = dark ? 'light' : 'dark';
    };
  }

  function title(name, description, action='') {
    return `<div class="ep-title"><div><h2>${name}</h2><p>${description}</p></div>${action}</div>`;
  }
  function stat(icon, value, label) {
    return `<div class="ep-stat"><span class="ep-sico">${icon}</span><strong>${value}</strong><small>${label}</small></div>`;
  }
  function row(name, desc, action='', badge='') {
    return `<div class="ep-row"><div><b>${name}</b><small>${desc}</small></div><div>${badge}${action}</div></div>`;
  }
  function empty(text) { return `<div class="ep-empty">${text}</div>`; }
  function percent() {
    return Math.round(lessons.filter(x => progress[x[0]]).length / lessons.length * 100);
  }
  function progressRows() {
    return lessons.map(x => row(safe(x[1]),safe(x[2]),'',`<span class="ep-badge ${progress[x[0]]?'':'gray'}">${progress[x[0]]?'Bajarilgan':'Kutilmoqda'}</span>`)).join('');
  }
  async function show(page='home') {
    if (!me && !(await loadBase())) return auth();
    if (me.role === 'a') return adminPage(page);
    if (me.role === 'p') return parentPage(page);
    return studentPage(page);
  }

  async function adminPage(page) {
    const [ov, ur, ar] = await Promise.all([
      api('admin/overview'), api('admin/users'), api('admin/activity')
    ]);
    const stats = ov.stats || {};
    const users = ur.users || [];
    const activity = ar.activity || [];
    cache = {users,activity,stats};

    if (page === 'home') {
      const recent = activity.slice(0,5);
      shell(page, `
        <div class="ep-welcome"><div><h2>Assalomu alaykum, ${safe(me.first)}!</h2><p>EduAI platformasining umumiy boshqaruv markazi.</p></div><span class="ep-date">${new Date().toLocaleDateString('uz-UZ',{dateStyle:'full'})}</span></div>
        <div class="ep-stats">
          ${stat('♙',stats.users||0,'Jami foydalanuvchilar')}
          ${stat('🎓',stats.students||0,'O‘quvchilar')}
          ${stat('♧',stats.parents||0,'Ota-onalar')}
          ${stat('✓',stats.lessons||0,'Bajarilgan darslar')}
        </div>
        <div class="ep-grid2">
          <section class="ep-panel"><h3>So‘nggi faollik</h3><div class="ep-list">${recent.length?recent.map(a=>row(safe(a.first)+' '+safe(a.last),safe(a.lesson)+' · '+date(a.ts),'','<span class="ep-badge">Faol</span>')).join(''):empty('Hozircha faollik qayd etilmagan.')}</div></section>
          <section class="ep-panel"><h3>Platforma holati</h3>${row('Foydalanuvchilar',String(stats.users||0)+' ta hisob','','<span class="ep-badge">Hisoblangan</span>')}${row('Darslar',String(stats.lessons||0)+' ta yakunlangan','','<span class="ep-badge blue">Statistika</span>')}${row('Server','Health check','<button class="ep-btn secondary" data-action="health">Tekshirish</button>')}</section>
        </div>
        <section class="ep-panel" style="margin-top:14px"><h3>Tezkor boshqaruv</h3><div class="ep-list">${row('Foydalanuvchilar','Ro‘yxat, qidiruv va rollar','<button class="ep-btn" data-go="users">Ochish</button>')}${row('Analitika','Faollik va umumiy hisobot','<button class="ep-btn" data-go="analytics">Ochish</button>')}${row('Fanlar va darslar','Mavjud o‘quv materiallari','<button class="ep-btn" data-go="subjects">Ochish</button>')}</div></section>`);
    } else if (page === 'users' || page === 'students' || page === 'parents') {
      const filter = page === 'students' ? 's' : page === 'parents' ? 'p' : '';
      const list = filter ? users.filter(x=>x.role===filter) : users;
      shell(page, `${title(page==='users'?'Barcha foydalanuvchilar':page==='students'?'O‘quvchilar':'Ota-onalar', 'Ro‘yxatdan o‘tgan foydalanuvchilarni qidirish va ko‘rish', '<button class="ep-btn secondary" data-action="csv">CSV yuklab olish</button>')}
        <input class="ep-search" id="epUserSearch" placeholder="Ism, familya yoki telefon raqamini qidiring...">
        <div class="ep-tablewrap"><table class="ep-table"><thead><tr><th>F.I.Sh.</th><th>Telefon</th><th>Rol</th><th>Farzand / bog‘lanish</th></tr></thead><tbody id="epUserRows"></tbody></table></div>`);
      const draw = q => {
        const found = list.filter(x=>(x.first+' '+x.last+' '+x.phone).toLowerCase().includes(q.toLowerCase()));
        $('#epUserRows').innerHTML = found.map(x=>`<tr><td><b>${safe(x.first)} ${safe(x.last)}</b></td><td>${phone(x.phone)}</td><td><span class="ep-badge ${x.role==='a'?'blue':''}">${roleName(x.role)}</span></td><td>${x.child?phone(x.child):'—'}</td></tr>`).join('') || `<tr><td colspan="4">Foydalanuvchi topilmadi.</td></tr>`;
      };
      draw('');
      $('#epUserSearch').oninput = e=>draw(e.target.value);
      dv.querySelector('[data-action="csv"]').onclick = exportUsers;
    } else if (page === 'subjects') {
      shell(page, `${title('Fanlar va darslar','Platformada mavjud bo‘lgan ta’lim materiallari')}
        <div class="ep-subjects">${lessons.map((x,i)=>`<article class="ep-subject"><span class="bigico">${['➗','🚀','🔤','📐'][i%4]}</span><h3>${safe(x[2])}</h3><p>${safe(x[1])}</p><p style="margin-top:10px"><span class="ep-badge">Faol dars</span></p></article>`).join('')}</div>
        <div class="ep-notice">Hozirgi versiyada mavjud darslar katalogi ko‘rsatiladi. Yangi fan yoki dars qo‘shish uchun alohida kontent boshqaruvi API kerak bo‘ladi.</div>`);
    } else if (page === 'tests') {
      shell(page, `${title('Testlar boshqaruvi','Diagnostika testlari va o‘quvchilar bajargan testlar')}
        ${row('Kirish diagnostikasi','4 ta savol · matematika, fizika, ona tili, geometriya','','<span class="ep-badge">Mavjud</span>')}
        ${row('Test natijalari','O‘quvchi testni bajarganda test darsi progressga yoziladi','','<span class="ep-badge blue">Progress API</span>')}
        <div class="ep-notice">Savollar hozircha frontenddagi namunaviy test to‘plamidan olinadi. Alohida test yaratish va natijalarni bazada saqlash uchun keyingi backend kengaytmasi zarur.</div>`);
    } else if (page === 'analytics') {
      const max = Math.max(1,...activity.map(x=>Number(x.ts)||0));
      const days = Array.from({length:7},(_,i)=>{const d=new Date();d.setDate(d.getDate()-(6-i));return d});
      const counts = days.map(d=>activity.filter(a=>{const t=new Date(Number(a.ts));return t.toDateString()===d.toDateString()}).length);
      const top = Math.max(1,...counts);
      shell(page, `${title('Analitika va hisobot','Oxirgi 7 kunlik faollik va platforma statistikasi','<button class="ep-btn" data-action="csv">Hisobot CSV</button>')}
        <div class="ep-stats">${stat('♙',stats.users||0,'Foydalanuvchilar')}${stat('🎓',stats.students||0,'O‘quvchilar')}${stat('♧',stats.parents||0,'Ota-onalar')}${stat('✓',stats.lessons||0,'Bajarilgan darslar')}</div>
        <section class="ep-panel"><h3>Oxirgi 7 kunlik dars faolligi</h3><div class="ep-bars">${days.map((d,i)=>`<div class="ep-bar"><b style="font-size:11px">${counts[i]}</b><i style="height:${Math.max(3,counts[i]/top*115)}px"></i><small>${d.toLocaleDateString('uz-UZ',{weekday:'short'})}</small></div>`).join('')}</div></section>
        <section class="ep-panel" style="margin-top:14px"><h3>So‘nggi harakatlar</h3><div class="ep-list">${activity.slice(0,10).map(a=>row(safe(a.first)+' '+safe(a.last),safe(a.lesson)+' · '+date(a.ts))).join('')||empty('Faollik ma’lumoti yo‘q.')}</div></section>`);
      dv.querySelector('[data-action="csv"]').onclick=exportUsers;
    } else if (page === 'settings') {
      shell(page, `${title('Sozlamalar','Admin kabineti va interfeys sozlamalari')}
        <section class="ep-panel"><h3>Profil ma’lumotlari</h3>${row('Ism',safe(me.first)+' '+safe(me.last))}${row('Telefon',phone(me.phone))}${row('Rol','Super Admin','', '<span class="ep-badge blue">Administrator</span>')}</section>
        <section class="ep-panel" style="margin-top:14px"><h3>Interfeys</h3>${row('Tungi / kunduzgi rejim','Ko‘rinishni almashtirish','<button class="ep-btn secondary" data-action="theme">Almashtirish</button>')}${row('Hisobotlar','Foydalanuvchilar CSV faylini yuklab olish','<button class="ep-btn" data-action="csv">Yuklab olish</button>')}</section>
        <div class="ep-notice">Xavfsizlik: admin paroli va maxfiy API kalitlari brauzerda ko‘rsatilmaydi. Ularni Render Environment orqali boshqaring.</div>`);
      const t = dv.querySelector('[data-action="theme"]'); if(t)t.onclick=()=>{const r=document.documentElement;r.dataset.theme=r.dataset.theme==='dark'?'light':'dark'};
      const c=dv.querySelector('[data-action="csv"]');if(c)c.onclick=exportUsers;
    } else {
      return adminPage('home');
    }
    const health = dv.querySelector('[data-action="health"]');
    if (health) health.onclick=async()=>{const r=await fetch('/healthz');health.textContent=r.ok?'Server ishlayapti ✓':'Xatolik';};
    dv.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>show(b.dataset.go));
  }

  function exportUsers() {
    const users = cache.users || [];
    const lines = [['Ism','Familya','Telefon','Rol','Farzand'],...users.map(x=>[x.first,x.last,phone(x.phone),roleName(x.role),x.child||''])];
    const csv = '\uFEFF'+lines.map(a=>a.map(v=>'"'+String(v??'').replace(/"/g,'""')+'"').join(';')).join('\n');
    const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));
    const a=document.createElement('a');a.href=url;a.download='eduai-hisobot.csv';a.click();URL.revokeObjectURL(url);
  }

  async function parentPage(page) {
    const actsR = await api('parent/activity');
    const acts = actsR.activity || [];
    const done = lessons.filter(x=>progress[x[0]]).length;
    const pct = percent();
    const goalR = await api('parent/goal');
    goal = goalR.goal || goal;
    const childName = `${safe(child.first)} ${safe(child.last)}`;

    if (page === 'home') {
      shell(page, `<div class="ep-welcome"><div><h2>Assalomu alaykum, ${safe(me.first)}!</h2><p>Farzandingizning ta’lim jarayoni shu yerda.</p></div><span class="ep-date">${new Date().toLocaleDateString('uz-UZ')}</span></div>
        <section class="ep-panel"><h3>Farzandingiz profili</h3><b>${childName}</b><p>${phone(child.phone)}</p></section>
        <div class="ep-stats">${stat('📈',pct+'%','Umumiy o‘zlashtirish')}${stat('📚',done+'/'+lessons.length,'Bajarilgan darslar')}${stat('🎯',goal.target||3,'Haftalik maqsad')}${stat('◷',acts.length,'Faollik yozuvlari')}</div>
        <div class="ep-grid2"><section class="ep-panel"><h3>O‘qish progressi</h3><div class="ep-progress"><i style="width:${pct}%"></i></div><p>${done} ta dars bajarilgan, ${lessons.length-done} ta dars kutilmoqda.</p></section><section class="ep-panel"><h3>Oxirgi faollik</h3>${acts.slice(0,4).map(a=>row(safe(a.lesson),date(a.ts),'','<span class="ep-badge">Bajarildi</span>')).join('')||empty('Hozircha faollik yo‘q.')}</section></div>`);
    } else if (page === 'results' || page === 'tests') {
      shell(page, `${title(page==='results'?'Farzand natijalari':'Test natijalari','Farzandingizning o‘qish natijalari')}
        <div class="ep-stats">${stat('📈',pct+'%','Darslar progressi')}${stat('✓',done,'Bajarilgan mavzular')}${stat('⌛',lessons.length-done,'Kutilayotgan mavzular')}${stat('📝',progress.test?'Bajarilgan':'—','Kirish testi')}</div>
        <section class="ep-panel"><h3>Mavzular bo‘yicha natija</h3><div class="ep-list">${lessons.map(x=>row(safe(x[1]),safe(x[2]),'',`<span class="ep-badge ${progress[x[0]]?'':'gray'}">${progress[x[0]]?'Bajarildi':'Kutilmoqda'}</span>`)).join('')}</div></section>
        <div class="ep-notice">Natijalar platformada qayd etilgan dars bajarilish holatiga asoslangan. Maktab baholari bilan bir xil emas.</div>`);
    } else if (page === 'lessons') {
      shell(page, `${title('Darslar nazorati','Farzandingiz o‘rgangan va hali o‘rganishi kerak bo‘lgan mavzular')}
        <div class="ep-progress"><i style="width:${pct}%"></i></div><div class="ep-list">${progressRows()}</div>`);
    } else if (page === 'attendance') {
      shell(page, `${title('Faollik va davomad','Platformadagi dars faolligi tarixi')}
        <div class="ep-notice">Bu bo‘lim hozircha EduAI platformasidagi faollikni ko‘rsatadi. Maktabga kelish davomati alohida maktab jurnali bilan integratsiya qilinmagan.</div>
        <div class="ep-list">${acts.map(a=>row(safe(a.lesson),date(a.ts),'','<span class="ep-badge">Faol</span>')).join('')||empty('Faollik tarixi hozircha bo‘sh.')}</div>`);
    } else if (page === 'weekly') {
      const week = acts.filter(a=>Date.now()-Number(a.ts)<7*864e5);
      shell(page, `${title('Haftalik hisobot','Oxirgi 7 kun ichidagi platforma faolligi')}
        <div class="ep-stats">${stat('✓',week.length,'Haftadagi faollik')}${stat('🎯',goal.target||3,'Haftalik maqsad')}</div>
        <section class="ep-panel"><h3>Hafta davomida bajarilgan ishlar</h3>${week.map(a=>row(safe(a.lesson),date(a.ts),'','<span class="ep-badge">Bajarildi</span>')).join('')||empty('Oxirgi 7 kunda qayd etilgan faollik yo‘q.')}</section>`);
    } else if (page === 'goals') {
      shell(page, `${title('Haftalik maqsadlar','Farzandingiz uchun haftalik o‘quv maqsadini belgilang')}
        <section class="ep-panel"><form class="ep-form" id="epGoal">
          <label>Haftada yakunlanadigan darslar soni<input type="number" name="target" min="1" max="20" value="${goal.target||3}" required></label>
          <label>Izoh yoki tavsiya<textarea name="note" maxlength="180">${safe(goal.note||'')}</textarea></label>
          <button class="ep-btn" type="submit">Maqsadni saqlash</button><p id="epGoalMsg"></p>
        </form></section>`);
      $('#epGoal').onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target);const r=await api('parent/goal',{target:Number(f.get('target')),note:f.get('note')});$('#epGoalMsg').textContent=r.error||'Maqsad muvaffaqiyatli saqlandi.';};
    } else if (page === 'notifications') {
      shell(page, `${title('Bildirishnomalar','Farzandingizning so‘nggi o‘quv faoliyati')}
        ${acts.slice(0,15).map(a=>`<div class="ep-notice"><b>📚 Dars yakunlandi</b><div>${safe(a.first)} ${safe(a.last)} — ${safe(a.lesson)}</div><small>${date(a.ts)}</small></div>`).join('')||empty('Yangi bildirishnomalar yo‘q.')}`);
    } else {
      parentPage('home');
    }
  }

  async function studentPage(page) {
    const done = lessons.filter(x=>progress[x[0]]).length;
    const pct = percent();
    if (page === 'home') {
      shell(page, `<div class="ep-welcome"><div><h2>Salom, ${safe(me.first)}! 👋</h2><p>Bugun yangi bilimlarni o‘rganish uchun ajoyib kun.</p></div><span class="ep-date">${new Date().toLocaleDateString('uz-UZ')}</span></div>
        <div class="ep-stats">${stat('📚',done+'/'+lessons.length,'Bajarilgan darslar')}${stat('🚀',pct+'%','O‘quv progressi')}${stat('🏆',done>=4?'1':'0','Yutuqlar')}${stat('📝',progress.test?'1':'0','Bajarilgan testlar')}</div>
        <div class="ep-grid2"><section class="ep-panel"><h3>Mening progressim</h3><div class="ep-progress"><i style="width:${pct}%"></i></div><p>${pct}% o‘quv yo‘li bajarildi.</p><button class="ep-btn" data-go="lessons">Darslarni ko‘rish</button></section><section class="ep-panel"><h3>Bugungi tavsiya</h3><p>${lessons.find(x=>!progress[x[0]])?.[1]||'Barcha darslar bajarildi! Yangi mavzularni kuting.'}</p><button class="ep-btn teal" data-go="tutor">AI repetitorga savol berish</button></section></div>
        <section class="ep-panel" style="margin-top:14px"><h3>Davom ettirish</h3><div class="ep-list">${lessons.map(x=>row(safe(x[1]),safe(x[2]),`<button class="ep-btn" data-lesson="${x[0]}">${progress[x[0]]?'Takrorlash':'Boshlash'}</button>`,progress[x[0]]?'<span class="ep-badge">Bajarildi</span>':'')).join('')}</div></section>
        <section class="ep-panel" style="margin-top:14px"><h3>Ota-onaga ulash kodi</h3><p>Bu kodni ota-onangizga bering. Uni begonalarga yubormang.</p><strong style="font-size:25px;letter-spacing:5px">${safe(me.code||'—')}</strong></section>`);
    } else if (page === 'lessons') {
      shell(page, `${title('Mening darslarim','O‘quv mavzusini tanlang va o‘rganishni boshlang')}
        <div class="ep-list">${lessons.map(x=>row(safe(x[1]),safe(x[2]),`<button class="ep-btn" data-lesson="${x[0]}">${progress[x[0]]?'Takrorlash':'Boshlash'}</button>`,progress[x[0]]?'<span class="ep-badge">Bajarildi</span>':'')).join('')}</div>`);
    } else if (page === 'subjects') {
      shell(page, `${title('Fanlar','EduAI kutubxonasidagi mavjud fanlar')}
        <div class="ep-subjects">${lessons.map((x,i)=>`<article class="ep-subject"><span class="bigico">${['➗','🚀','🔤','📐'][i%4]}</span><h3>${safe(x[2])}</h3><p>${safe(x[1])}</p><button class="ep-btn" style="margin-top:12px" data-lesson="${x[0]}">Darsni ochish</button></article>`).join('')}</div>`);
    } else if (page === 'tests') {
      quizIndex=0;quizScore=0;
      shell(page, `${title('Bilim testi','4 ta savolga javob berib bilimlaringizni sinab ko‘ring')}
        <div class="ep-panel" id="epQuiz"><div class="ep-quiz-meta">1 / ${quizQuestions.length} · ${quizQuestions[0].subject}</div><h3 style="margin-top:15px">${quizQuestions[0].q}</h3><div>${quizQuestions[0].o.map((o,i)=>`<button class="ep-quiz-opt" data-answer="${i}">${safe(o)}</button>`).join('')}</div></div>`);
      quizRender();
    } else if (page === 'homework') {
      shell(page, `${title('Uy vazifalari','Mavzular bo‘yicha mustaqil mashqlar')}
        ${lessons.map(x=>{const L=DEMO_LESSONS[x[0]];return `<section class="ep-panel" style="margin-bottom:12px"><h3>${safe(x[1])}</h3><p>${safe(L.task)}</p><button class="ep-btn" data-lesson="${x[0]}">Mavzuni o‘rganish</button></section>`}).join('')}
        <div class="ep-notice">Bu mashqlar mustaqil shug‘ullanish uchun. Hozircha javoblarni serverga topshirish va o‘qituvchi tekshiruvi funksiyasi ulanmagan.</div>`);
    } else if (page === 'tutor') {
      shell(page, `${title('AI repetitor','Maktab fanlari bo‘yicha savolingizni yuboring')}
        <section class="ep-panel"><div id="epChatLog" style="min-height:170px;max-height:350px;overflow:auto"><div class="ep-notice">Salom, ${safe(me.first)}! Qaysi mavzuni tushuntirib beray?</div></div>
        <form id="epChat" class="ep-form" style="max-width:none"><label>Savolingiz<textarea name="message" maxlength="800" required placeholder="Masalan: kasrlarni qanday qo‘shamiz?"></textarea></label><button class="ep-btn" type="submit">Savolni yuborish</button></form></section>`);
      $('#epChat').onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target),q=String(f.get('message')||'');const log=$('#epChatLog');log.insertAdjacentHTML('beforeend',`<div class="ep-notice" style="margin-left:15%"><b>Siz:</b> ${safe(q)}</div><div class="ep-notice" id="epWait">EduAI javob tayyorlamoqda...</div>`);e.target.reset();const r=await api('chat',{message:q});const wait=$('#epWait');if(wait)wait.outerHTML=`<div class="ep-notice"><b>EduAI:</b><br>${safe(r.reply||r.error||'AI xizmati hozircha ulanmagan.')}</div>`;log.scrollTop=log.scrollHeight;};
    } else if (page === 'results') {
      shell(page, `${title('Natijalarim','O‘zingiz bajargan darslar va o‘quv progressi')}
        <div class="ep-stats">${stat('📈',pct+'%','Umumiy progress')}${stat('✓',done,'Bajarilgan darslar')}${stat('⌛',lessons.length-done,'Qolgan darslar')}${stat('📝',progress.test?'1':'0','Testlar')}</div>
        <div class="ep-list">${progressRows()}</div>`);
    } else if (page === 'achievements') {
      const awards = [
        ['🌱','Birinchi qadam','Birinchi darsni yakunlang',done>=1],
        ['📚','Bilim izlovchi','3 ta darsni yakunlang',done>=3],
        ['🔥','Faol o‘quvchi','Barcha mavjud darslarni yakunlang',done===lessons.length],
        ['🧠','Sinovdan o‘tdi','Kirish testini bajaring',!!progress.test]
      ];
      shell(page, `${title('Yutuqlarim','O‘qish davomida qo‘lga kiritgan natijalaringiz')}
        <div class="ep-subjects">${awards.map(a=>`<article class="ep-subject" style="opacity:${a[3]?1:.55}"><span class="bigico">${a[0]}</span><h3>${a[1]}</h3><p>${a[2]}</p><p style="margin-top:10px"><span class="ep-badge ${a[3]?'':'gray'}">${a[3]?'Qo‘lga kiritildi':'Hali olinmagan'}</span></p></article>`).join('')}</div>`);
    } else {
      studentPage('home');
    }
    dv.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>show(b.dataset.go));
    dv.querySelectorAll('[data-lesson]').forEach(b=>b.onclick=()=>openLesson(b.dataset.lesson));
  }

  function openLesson(id) {
    const L=DEMO_LESSONS[id];
    if(!L)return;
    shell('lessons', `${title(L.title,L.subject)}
      <section class="ep-panel"><div class="lesson-body">${L.body}</div><div class="ep-notice"><b>Mustaqil mashq:</b><br>${safe(L.task)}</div><button class="ep-btn teal" id="epComplete">Darsni yakunladim ✓</button></section>`);
    $('#epComplete').onclick=async()=>{const r=await api('progress',{lesson:id,done:true});if(r.error){alert(r.error);return;}await loadBase();show('lessons');};
  }

  function quizRender() {
    const box=$('#epQuiz');
    if(!box)return;
    if(quizIndex>=quizQuestions.length){
      const pctScore=Math.round(quizScore/quizQuestions.length*100);
      box.innerHTML=`<h3>Test yakunlandi!</h3><div class="ep-stat" style="margin:15px 0"><strong>${quizScore} / ${quizQuestions.length}</strong><small>${pctScore}% to‘g‘ri javob</small></div><p>${pctScore>=75?'Ajoyib natija! Shu tempda davom eting.':'Yaxshi harakat! Mavzularni yana bir bor takrorlang.'}</p><button class="ep-btn" id="epAgain">Qayta topshirish</button>`;
      api('progress',{lesson:'test',done:true}).then(()=>loadBase());
      $('#epAgain').onclick=()=>{quizIndex=0;quizScore=0;show('tests')};
      return;
    }
    const q=quizQuestions[quizIndex];
    box.innerHTML=`<div class="ep-progress"><i style="width:${quizIndex/quizQuestions.length*100}%"></i></div><small>${quizIndex+1} / ${quizQuestions.length} · ${q.subject}</small><h3 style="margin-top:14px">${q.q}</h3>${q.o.map((o,i)=>`<button class="ep-quiz-opt" data-answer="${i}">${safe(o)}</button>`).join('')}`;
    box.querySelectorAll('[data-answer]').forEach(b=>b.onclick=()=>{
      const chosen=Number(b.dataset.answer);
      if(chosen===q.a)quizScore++;
      box.querySelectorAll('[data-answer]').forEach(x=>{x.disabled=true;if(Number(x.dataset.answer)===q.a)x.style.borderColor='var(--teal)'});
      if(chosen!==q.a)b.style.borderColor='#c74747';
      setTimeout(()=>{quizIndex++;quizRender()},650);
    });
  }

  window.dash = async function() {
    if(!dlg.open)dlg.showModal();
    if(!(await loadBase()))return auth();
    lg.textContent=me.role==='a'?'Super Admin':me.first;
    await show('home');
  };

  const originalClick = lg.onclick;
  lg.onclick = () => {
    if(me) window.dash();
    else { mode='in'; auth(); dlg.showModal(); }
  };
})();
