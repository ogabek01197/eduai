// EduAI o'quv kontenti — fanlar, darslar va testlar.
// Bitta markaziy manba: index.html va panels.js shu yerdan foydalanadi.
// Dars ID: <fan harfi><raqam>, masalan "m1". Test ID: "t_<fan>".
// Yangi dars qo'shish uchun shu faylga qo'shing — qolgani avtomatik ishlaydi.
(function () {
  const L = (m, p) => `<p><b>Misol.</b> ${m}</p>${p ? `<p>${p}</p>` : ''}`;

  const SUBJECTS = [
    {
      id: 'math', name: 'Matematika', icon: '➗',
      lessons: [
        {
          id: 'm1', title: 'Chiziqli tenglamalar', grade: '7-sinf',
          body: `<h4>Mavzu: ax + b = c ko‘rinishidagi tenglamalar</h4>
            <p>Chiziqli tenglama — noma’lum son (x) faqat birinchi darajada qatnashadigan tenglama.</p>
            <p><b>Yechish tartibi:</b></p>
            <p>1. Ozod hadni (raqamni) ikkinchi tomonga o‘tkazamiz (ishorasi o‘zgaradi).</p>
            <p>2. x oldidagi koeffitsiyentga bo‘lamiz.</p>
            ${L('3x + 5 = 20 → 3x = 20 − 5 = 15 → x = 15 / 3 = <b>5</b>.', 'Tekshirish: 3·5 + 5 = 20 ✓')}`,
          task: '2x + 4 = 14 tenglamani yeching.'
        },
        {
          id: 'm2', title: 'Kasrlar: qo‘shish va ayirish', grade: '5–6-sinf',
          body: `<h4>Mavzu: kasrlarni qo‘shish va ayirish</h4>
            <p>Maxrajlari bir xil kasrlarda suratlarni qo‘shamiz, maxrajni o‘zgartirmaymiz.</p>
            <p>Maxrajlari har xil bo‘lsa — avval umumiy maxrajga keltiramiz.</p>
            ${L('1/4 + 2/4 = 3/4.', '1/2 + 1/3 = 3/6 + 2/6 = <b>5/6</b>.')}`,
          task: '2/5 + 1/5 ni hisoblang.'
        },
        {
          id: 'm3', title: 'Foizlar', grade: '6-sinf',
          body: `<h4>Mavzu: foizni topish</h4>
            <p>Foiz — sonning yuzdan bir qismi. 1% = sonning 1/100 qismi.</p>
            <p><b>Formula:</b> qism = (butun × foiz) / 100.</p>
            ${L('200 ning 15% i = 200 × 15 / 100 = <b>30</b>.', 'Chegirma, soliq va bank foizlari shu usulda hisoblanadi.')}`,
          task: '400 so‘mning 25% i qancha?'
        },
        {
          id: 'm4', title: 'Proporsiya', grade: '7-sinf',
          body: `<h4>Mavzu: to‘g‘ri proporsiya</h4>
            <p>Proporsiya — ikki nisbatning tengligi: a/b = c/d.</p>
            <p>Noma’lumni topish uchun "krest" qoidasi: a·d = b·c.</p>
            ${L('3/x = 6/10 → 6x = 30 → x = <b>5</b>.', '')}`,
          task: '4/x = 2/5 bo‘lsa, x ni toping.'
        }
      ]
    },
    {
      id: 'phys', name: 'Fizika', icon: '🚀',
      lessons: [
        {
          id: 'f1', title: 'Tezlik, masofa, vaqt', grade: '6-sinf',
          body: `<h4>Mavzu: v = s / t</h4>
            <p>Tezlik — birlik vaqtda bosib o‘tilgan masofa.</p>
            <p><b>v = s / t</b>, <b>s = v · t</b>, <b>t = s / v</b>.</p>
            ${L('100 km ni 2 soatda: v = 100 / 2 = <b>50 km/soat</b>.', 'Birliklarni doim yozib boring.')}`,
          task: 'Velosipedchi 3 soatda 36 km yurdi. Tezligi qancha?'
        },
        {
          id: 'f2', title: 'Massa va zichlik', grade: '7-sinf',
          body: `<h4>Mavzu: zichlik ρ = m / V</h4>
            <p>Zichlik moddaning birlik hajmidagi massasini bildiradi.</p>
            <p><b>ρ = m / V</b> (kg/m³ yoki g/sm³).</p>
            ${L('Massasi 200 g, hajmi 100 sm³ jism: ρ = 200 / 100 = <b>2 g/sm³</b>.', '')}`,
          task: 'Massasi 300 g, hajmi 150 sm³ jismning zichligini toping.'
        },
        {
          id: 'f3', title: 'Kuch va Nyuton qonuni', grade: '7-sinf',
          body: `<h4>Mavzu: F = m · a</h4>
            <p>Kuch jismning massasi va tezlanishiga bog‘liq.</p>
            <p><b>F = m · a</b> (N — nyuton). a = F / m.</p>
            ${L('Massasi 2 kg jismga 10 N kuch ta’sir qilsa: a = 10 / 2 = <b>5 m/s²</b>.', '')}`,
          task: 'Massasi 4 kg jismga 20 N kuch ta’sir qilsa, tezlanishi qancha?'
        }
      ]
    },
    {
      id: 'uzb', name: 'Ona tili', icon: '🔤',
      lessons: [
        {
          id: 'o1', title: 'Unli va undosh tovushlar', grade: '5-sinf',
          body: `<h4>Mavzu: tovushlar</h4>
            <p>O‘zbek tilida <b>6 ta unli</b> bor: a, e, i, o, u, o‘.</p>
            <p>Unlida havo to‘siqqa uchramaydi; undoshda to‘siq bo‘ladi.</p>
            ${L('“maktab” so‘zida a, a — unli; m, k, t, b — undosh.', '')}`,
          task: '“Kitob” so‘zida nechta unli bor?'
        },
        {
          id: 'o2', title: 'So‘z turkumlari', grade: '6-sinf',
          body: `<h4>Mavzu: ot, sifat, fe’l</h4>
            <p><b>Ot</b> — narsa-buyum nomi (kitob, maktab).</p>
            <p><b>Sifat</b> — belgini bildiradi (katta, qizil).</p>
            <p><b>Fe’l</b> — harakatni bildiradi (yozmoq, o‘qimoq).</p>
            ${L('“Kichik bola yugurdi”: kichik — sifat, bola — ot, yugurdi — fe’l.', '')}`,
          task: '“Chiroyli gul ochildi” gapida qaysi so‘z sifat?'
        },
        {
          id: 'o3', title: 'Gap bo‘laklari', grade: '7-sinf',
          body: `<h4>Mavzu: ega va kesim</h4>
            <p><b>Ega</b> — gapda kim yoki nima haqida gap ketayotganini bildiradi.</p>
            <p><b>Kesim</b> — ega haqida nima deyilayotganini bildiradi.</p>
            ${L('“Bolalar o‘ynaydi”: bolalar — ega, o‘ynaydi — kesim.', '')}`,
          task: '“Quyosh porladi” gapida ega qaysi so‘z?'
        }
      ]
    },
    {
      id: 'geom', name: 'Geometriya', icon: '📐',
      lessons: [
        {
          id: 'g1', title: 'Kvadrat perimetri va yuzi', grade: '5-sinf',
          body: `<h4>Mavzu: kvadrat</h4>
            <p>Barcha tomoni teng. <b>P = 4·a</b>, <b>S = a·a</b>.</p>
            ${L('Tomoni 5 sm: P = 4·5 = <b>20 sm</b>, S = 5·5 = <b>25 sm²</b>.', '')}`,
          task: 'Tomoni 6 sm kvadrat perimetrini toping.'
        },
        {
          id: 'g2', title: 'To‘rtburchak yuzi', grade: '5-sinf',
          body: `<h4>Mavzu: to‘g‘ri to‘rtburchak</h4>
            <p>Yuzi = uzunlik × eni. <b>S = a·b</b>. Perimetri P = 2(a+b).</p>
            ${L('6×4 to‘rtburchak: S = 24, P = 2(6+4) = <b>20</b>.', '')}`,
          task: 'Uzunligi 8, eni 3 to‘rtburchak yuzini toping.'
        },
        {
          id: 'g3', title: 'Uchburchak yuzi', grade: '6-sinf',
          body: `<h4>Mavzu: uchburchak</h4>
            <p>Yuzi = (asos × balandlik) / 2. <b>S = a·h / 2</b>.</p>
            ${L('Asosi 10, balandligi 4: S = 10·4 / 2 = <b>20</b>.', '')}`,
          task: 'Asosi 8, balandligi 5 uchburchak yuzini toping.'
        },
        {
          id: 'g4', title: 'Aylana uzunligi', grade: '7-sinf',
          body: `<h4>Mavzu: aylana</h4>
            <p>Uzunlik L = 2·π·r, yuzi S = π·r². π ≈ 3,14.</p>
            ${L('Radiusi 5: L = 2·3,14·5 = <b>31,4</b>.', '')}`,
          task: 'Radiusi 10 aylana uzunligini toping (π≈3,14).'
        }
      ]
    },
    {
      id: 'bio', name: 'Biologiya', icon: '🌿',
      lessons: [
        {
          id: 'b1', title: 'Hujayra tuzilishi', grade: '6-sinf',
          body: `<h4>Mavzu: hujayra</h4>
            <p>Hujayra — tirik organizmning eng kichik birligi.</p>
            <p>Asosiy qismlar: <b>po‘stloq</b>, <b>sitoplazma</b>, <b>yadro</b>.</p>
            ${L('O‘simlik hujayrasida qo‘shimcha: hujayra devori va xloroplast.', '')}`,
          task: 'Hujayraning irsiy ma’lumotni saqlovchi qismi nima?'
        },
        {
          id: 'b2', title: 'Fotosintez', grade: '7-sinf',
          body: `<h4>Mavzu: fotosintez</h4>
            <p>Yashil o‘simliklar quyosh nuridan foydalanib oziq hosil qiladi.</p>
            <p>Suv + karbonat angidrid + yorug‘lik → glyukoza + <b>kislorod</b>.</p>
            ${L('Jarayon barg xloroplastlarida kechadi.', '')}`,
          task: 'Fotosintez natijasida havoga qaysi gaz chiqadi?'
        },
        {
          id: 'b3', title: 'Inson skeleti', grade: '8-sinf',
          body: `<h4>Mavzu: tayanch-harakat tizimi</h4>
            <p>Skelet tanani ushlab turadi va ichki a’zolarni himoya qiladi.</p>
            <p>Inson tanasida ~206 ta suyak bor.</p>
            ${L('Bosh miyani kalla suyagi himoya qiladi.', '')}`,
          task: 'Yurakni qaysi suyaklar himoya qiladi?'
        }
      ]
    },
    {
      id: 'hist', name: 'Tarix', icon: '📜',
      lessons: [
        {
          id: 'h1', title: 'Amir Temur davlati', grade: '7-sinf',
          body: `<h4>Mavzu: Temuriylar</h4>
            <p>Amir Temur (1336–1405) Movarounnahrda markazlashgan davlat qurdi.</p>
            <p>Poytaxt — <b>Samarqand</b>. Ilm-fan va me’morchilik rivojlandi.</p>
            ${L('Registon, Bibixonim masjidi shu davr yodgorliklari.', '')}`,
          task: 'Amir Temur davlatining poytaxti qaysi shahar edi?'
        },
        {
          id: 'h2', title: 'Buyuk ipak yo‘li', grade: '6-sinf',
          body: `<h4>Mavzu: savdo yo‘li</h4>
            <p>Sharq va G‘arbni bog‘lagan qadimgi savdo yo‘li.</p>
            <p>Markaziy Osiyo — asosiy chorraha bo‘lgan.</p>
            ${L('Buxoro, Samarqand muhim savdo markazlari edi.', '')}`,
          task: 'Buyuk ipak yo‘li qaysi ikki tomonni bog‘lagan?'
        },
        {
          id: 'h3', title: 'O‘zbekiston mustaqilligi', grade: '9-sinf',
          body: `<h4>Mavzu: 1991-yil</h4>
            <p>O‘zbekiston 1991-yil <b>1-sentabr</b>da mustaqillikka erishdi.</p>
            <p>Mustaqillik kuni har yili nishonlanadi.</p>
            ${L('Davlat ramzlari: bayroq, gerb, madhiya qabul qilindi.', '')}`,
          task: 'O‘zbekiston qaysi yili mustaqil bo‘ldi?'
        }
      ]
    },
    {
      id: 'eng', name: 'Ingliz tili', icon: '🇬🇧',
      lessons: [
        {
          id: 'e1', title: 'To be fe’li (am/is/are)', grade: '5-sinf',
          body: `<h4>Mavzu: am / is / are</h4>
            <p>I bilan — <b>am</b>, he/she/it bilan — <b>is</b>, you/we/they bilan — <b>are</b>.</p>
            ${L('I am a student. She is a teacher. They are friends.', '')}`,
          task: '“We ___ happy” bo‘shliqqa qaysi so‘z mos?'
        },
        {
          id: 'e2', title: 'Present Simple', grade: '6-sinf',
          body: `<h4>Mavzu: hozirgi oddiy zamon</h4>
            <p>Doimiy harakat uchun. He/she/it bilan fe’lga <b>-s</b> qo‘shiladi.</p>
            ${L('I play football. He plays football.', 'Inkor: do not / does not.')}`,
          task: '“She ___ English every day” — play fe’lini to‘g‘ri yozing.'
        },
        {
          id: 'e3', title: 'Plural (ko‘plik)', grade: '5-sinf',
          body: `<h4>Mavzu: ko‘plik shakli</h4>
            <p>Ko‘plik uchun odatda <b>-s</b> qo‘shiladi. -s, -x, -ch bilan tugasa -es.</p>
            ${L('book → books, box → boxes, watch → watches.', '')}`,
          task: '“city” so‘zining ko‘pligi qanday yoziladi?'
        }
      ]
    }
  ];

  // Har fan uchun test savollari. {q, o:[variantlar], a:to‘g‘ri indeks}
  const TESTS = {
    math: [
      { q: '3x − 5 = 10 tenglamada x nechaga teng?', o: ['3', '5', '15'], a: 1 },
      { q: '200 ning 10% i qancha?', o: ['10', '20', '2'], a: 1 },
      { q: '1/4 + 1/4 = ?', o: ['1/2', '2/8', '1/8'], a: 0 },
      { q: '2/x = 4/10 bo‘lsa x = ?', o: ['5', '4', '2'], a: 0 },
      { q: '7 × 8 = ?', o: ['54', '56', '48'], a: 1 }
    ],
    phys: [
      { q: 'Avtobus 3 soatda 90 km yurdi. Tezligi?', o: ['20 km/soat', '30 km/soat', '270 km/soat'], a: 1 },
      { q: 'Tezlik formulasi qaysi?', o: ['v = s / t', 's = v / t', 't = v · s'], a: 0 },
      { q: 'Zichlik qanday topiladi?', o: ['m · V', 'm / V', 'V / m'], a: 1 },
      { q: 'F = m · a formulasida F nimani bildiradi?', o: ['tezlik', 'kuch', 'massa'], a: 1 },
      { q: 'Massasi 2 kg, a = 3 m/s². Kuch?', o: ['6 N', '1,5 N', '5 N'], a: 0 }
    ],
    uzb: [
      { q: '“Kitob” so‘zida nechta unli tovush bor?', o: ['1', '2', '3'], a: 1 },
      { q: 'O‘zbek tilida nechta unli bor?', o: ['5', '6', '7'], a: 1 },
      { q: '“Yugurmoq” qaysi so‘z turkumi?', o: ['ot', 'sifat', 'fe’l'], a: 2 },
      { q: '“Bolalar o‘ynaydi” da ega qaysi?', o: ['bolalar', 'o‘ynaydi', 'yo‘q'], a: 0 },
      { q: '“Qizil” so‘zi qaysi turkum?', o: ['ot', 'sifat', 'fe’l'], a: 1 }
    ],
    geom: [
      { q: 'Tomoni 4 sm kvadrat perimetri?', o: ['8 sm', '12 sm', '16 sm'], a: 2 },
      { q: 'Tomoni 5 kvadrat yuzi?', o: ['20', '25', '10'], a: 1 },
      { q: '6×4 to‘rtburchak yuzi?', o: ['24', '20', '10'], a: 0 },
      { q: 'Asosi 10, balandligi 4 uchburchak yuzi?', o: ['40', '20', '14'], a: 1 },
      { q: 'Aylana uzunligi formulasi?', o: ['π·r²', '2·π·r', 'π·d²'], a: 1 }
    ],
    bio: [
      { q: 'Hujayraning irsiy markazi qaysi?', o: ['sitoplazma', 'yadro', 'po‘stloq'], a: 1 },
      { q: 'Fotosintezda havoga qaysi gaz chiqadi?', o: ['kislorod', 'azot', 'vodorod'], a: 0 },
      { q: 'Fotosintez qayerda kechadi?', o: ['yadroda', 'xloroplastda', 'devorda'], a: 1 },
      { q: 'Inson tanasida taxminan nechta suyak bor?', o: ['106', '206', '306'], a: 1 },
      { q: 'Bosh miyani nima himoya qiladi?', o: ['qovurg‘a', 'kalla suyagi', 'umurtqa'], a: 1 }
    ],
    hist: [
      { q: 'Amir Temur davlati poytaxti?', o: ['Buxoro', 'Samarqand', 'Toshkent'], a: 1 },
      { q: 'O‘zbekiston qachon mustaqil bo‘ldi?', o: ['1989', '1991', '1995'], a: 1 },
      { q: 'Mustaqillik kuni qaysi sana?', o: ['1-sentabr', '8-dekabr', '21-mart'], a: 0 },
      { q: 'Buyuk ipak yo‘li nimani bog‘lagan?', o: ['Shimol-Janub', 'Sharq-G‘arb', 'faqat shaharlar'], a: 1 },
      { q: 'Registon majmuasi qaysi shaharda?', o: ['Samarqand', 'Xiva', 'Namangan'], a: 0 }
    ],
    eng: [
      { q: '“We ___ happy” — to‘g‘ri so‘z?', o: ['am', 'is', 'are'], a: 2 },
      { q: '“She ___ English” (play)?', o: ['play', 'plays', 'playing'], a: 1 },
      { q: '“box” ko‘pligi?', o: ['boxs', 'boxes', 'boxies'], a: 1 },
      { q: '“I ___ a student” — to‘g‘ri so‘z?', o: ['am', 'is', 'are'], a: 0 },
      { q: '“city” ko‘pligi?', o: ['citys', 'cities', 'cityes'], a: 1 }
    ]
  };

  // --- Yordamchi tuzilmalar (index.html va panels.js ishlatadi) ---
  const LESSON_MAP = {};   // id -> {..., subjectId, subjectName, icon}
  const LESSON_LIST = [];  // [id, title, "Fan · sinf"] — eski LES formati bilan mos
  SUBJECTS.forEach(s => s.lessons.forEach(ls => {
    LESSON_MAP[ls.id] = { ...ls, subjectId: s.id, subjectName: s.name, icon: s.icon, subject: `${s.name} · ${ls.grade}` };
    LESSON_LIST.push([ls.id, ls.title, `${s.name} · ${ls.grade}`]);
  }));

  window.EduContent = { SUBJECTS, TESTS, LESSON_MAP, LESSON_LIST };
})();
