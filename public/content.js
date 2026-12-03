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

  // Har fan uchun test savollari (20 tadan). {q, o:[variantlar], a:to‘g‘ri indeks}
  const TESTS = {
    math: [
      { q: '3x − 5 = 10 tenglamada x nechaga teng?', o: ['3', '5', '15'], a: 1 },
      { q: '200 ning 10% i qancha?', o: ['10', '20', '2'], a: 1 },
      { q: '1/4 + 1/4 = ?', o: ['1/2', '2/8', '1/8'], a: 0 },
      { q: '2/x = 4/10 bo‘lsa x = ?', o: ['5', '4', '2'], a: 0 },
      { q: '7 × 8 = ?', o: ['54', '56', '48'], a: 1 },
      { q: '2x + 4 = 14 da x = ?', o: ['4', '5', '6'], a: 1 },
      { q: '400 ning 25% i?', o: ['80', '100', '120'], a: 1 },
      { q: '3/5 + 1/5 = ?', o: ['4/5', '4/10', '3/10'], a: 0 },
      { q: '12 : 4 + 2 = ?', o: ['4', '5', '6'], a: 1 },
      { q: '5² = ?', o: ['10', '25', '15'], a: 1 },
      { q: '100 − 37 = ?', o: ['63', '73', '67'], a: 0 },
      { q: '6 × 9 = ?', o: ['54', '56', '63'], a: 0 },
      { q: '1/2 ni foizga aylantiring', o: ['25%', '50%', '75%'], a: 1 },
      { q: '2,5 + 1,5 = ?', o: ['3', '4', '4,5'], a: 1 },
      { q: 'x − 7 = 3 da x = ?', o: ['10', '4', '21'], a: 0 },
      { q: '8 soni 2 ning nechanchi darajasi?', o: ['2', '3', '4'], a: 1 },
      { q: '45 ning 1/9 qismi?', o: ['5', '9', '4'], a: 0 },
      { q: '3 : 6 = x : 10 da x = ?', o: ['5', '6', '3'], a: 0 },
      { q: '−5 + 8 = ?', o: ['3', '−3', '13'], a: 0 },
      { q: '150 ning 20% i?', o: ['20', '30', '15'], a: 1 }
    ],
    phys: [
      { q: 'Avtobus 3 soatda 90 km yurdi. Tezligi?', o: ['20 km/soat', '30 km/soat', '270 km/soat'], a: 1 },
      { q: 'Tezlik formulasi qaysi?', o: ['v = s / t', 's = v / t', 't = v · s'], a: 0 },
      { q: 'Zichlik qanday topiladi?', o: ['m · V', 'm / V', 'V / m'], a: 1 },
      { q: 'F = m · a formulasida F nimani bildiradi?', o: ['tezlik', 'kuch', 'massa'], a: 1 },
      { q: 'Massasi 2 kg, a = 3 m/s². Kuch?', o: ['6 N', '1,5 N', '5 N'], a: 0 },
      { q: 'Kuch birligi qaysi?', o: ['vatt', 'nyuton', 'joul'], a: 1 },
      { q: 'Masofa qanday topiladi?', o: ['v · t', 'v / t', 't / v'], a: 0 },
      { q: 'Zichlik birligi?', o: ['kg/m³', 'm/s', 'N'], a: 0 },
      { q: '100 km ni 2 soatda: tezlik?', o: ['50 km/soat', '200 km/soat', '98 km/soat'], a: 0 },
      { q: 'Vaqtni topish formulasi?', o: ['s · v', 's / v', 'v / s'], a: 1 },
      { q: 'Massasi 300 g, hajmi 150 sm³. Zichlik?', o: ['2 g/sm³', '0,5 g/sm³', '450 g/sm³'], a: 0 },
      { q: 'a = F / m. m=4, F=20 bo‘lsa a?', o: ['5 m/s²', '80 m/s²', '16 m/s²'], a: 0 },
      { q: 'Tezlik birligi (SI)?', o: ['km/soat', 'm/s', 'N'], a: 1 },
      { q: 'Jism tinch turganda tezligi?', o: ['0', 'maksimal', '1'], a: 0 },
      { q: 'Massa birligi (SI)?', o: ['gramm', 'kilogramm', 'tonna'], a: 1 },
      { q: 'Og‘irlik kuchi nimaga bog‘liq?', o: ['rangga', 'massaga', 'hajmga'], a: 1 },
      { q: '5 m/s tezlikda 10 s da necha metr?', o: ['50 m', '2 m', '15 m'], a: 0 },
      { q: 'Suvning zichligi taxminan?', o: ['1 g/sm³', '10 g/sm³', '0,1 g/sm³'], a: 0 },
      { q: 'Energiya birligi?', o: ['joul', 'nyuton', 'metr'], a: 0 },
      { q: 'Tezlanish nimani bildiradi?', o: ['tezlik o‘zgarishi', 'masofa', 'vaqt'], a: 0 }
    ],
    uzb: [
      { q: '“Kitob” so‘zida nechta unli tovush bor?', o: ['1', '2', '3'], a: 1 },
      { q: 'O‘zbek tilida nechta unli bor?', o: ['5', '6', '7'], a: 1 },
      { q: '“Yugurmoq” qaysi so‘z turkumi?', o: ['ot', 'sifat', 'fe’l'], a: 2 },
      { q: '“Bolalar o‘ynaydi” da ega qaysi?', o: ['bolalar', 'o‘ynaydi', 'yo‘q'], a: 0 },
      { q: '“Qizil” so‘zi qaysi turkum?', o: ['ot', 'sifat', 'fe’l'], a: 1 },
      { q: '“Maktab” so‘zida nechta bo‘g‘in bor?', o: ['1', '2', '3'], a: 1 },
      { q: '“Daftar” qaysi so‘z turkumi?', o: ['ot', 'fe’l', 'sifat'], a: 0 },
      { q: '“Chiroyli gul ochildi” da sifat qaysi?', o: ['gul', 'chiroyli', 'ochildi'], a: 1 },
      { q: '“Quyosh porladi” da kesim qaysi?', o: ['quyosh', 'porladi', 'yo‘q'], a: 1 },
      { q: 'Undosh tovush qaysi?', o: ['a', 'm', 'o'], a: 1 },
      { q: '“Olma” so‘zida nechta harf bor?', o: ['3', '4', '5'], a: 1 },
      { q: '“Keldi” qaysi turkum?', o: ['ot', 'fe’l', 'sifat'], a: 1 },
      { q: 'Katta harf qayerda yoziladi?', o: ['gap oxirida', 'gap boshida', 'hech qachon'], a: 1 },
      { q: '“Shirin” qaysi turkum?', o: ['sifat', 'ot', 'fe’l'], a: 0 },
      { q: 'Gap oxiriga qaysi belgi qo‘yiladi?', o: ['vergul', 'nuqta', 'tире'], a: 1 },
      { q: '“Bola o‘qiydi” da ega?', o: ['bola', 'o‘qiydi', 'yo‘q'], a: 0 },
      { q: '“Suv” so‘zida nechta tovush?', o: ['2', '3', '4'], a: 1 },
      { q: 'Unli tovush qaysi?', o: ['t', 'i', 'k'], a: 1 },
      { q: '“Yozmoq” nimani bildiradi?', o: ['narsa', 'harakat', 'belgi'], a: 1 },
      { q: 'So‘roq belgisi qachon qo‘yiladi?', o: ['buyruqda', 'so‘roqda', 'har doim'], a: 1 }
    ],
    geom: [
      { q: 'Tomoni 4 sm kvadrat perimetri?', o: ['8 sm', '12 sm', '16 sm'], a: 2 },
      { q: 'Tomoni 5 kvadrat yuzi?', o: ['20', '25', '10'], a: 1 },
      { q: '6×4 to‘rtburchak yuzi?', o: ['24', '20', '10'], a: 0 },
      { q: 'Asosi 10, balandligi 4 uchburchak yuzi?', o: ['40', '20', '14'], a: 1 },
      { q: 'Aylana uzunligi formulasi?', o: ['π·r²', '2·π·r', 'π·d²'], a: 1 },
      { q: 'Kvadrat perimetri formulasi?', o: ['4·a', 'a·a', '2·a'], a: 0 },
      { q: 'To‘rtburchak perimetri (a=6,b=4)?', o: ['20', '24', '10'], a: 0 },
      { q: 'Uchburchak yuzi formulasi?', o: ['a·h', 'a·h/2', 'a+h'], a: 1 },
      { q: 'Tomoni 6 kvadrat perimetri?', o: ['24', '36', '12'], a: 0 },
      { q: 'Aylana yuzi formulasi?', o: ['π·r²', '2·π·r', 'π·d'], a: 0 },
      { q: 'π taxminan nechaga teng?', o: ['3,14', '2,71', '1,41'], a: 0 },
      { q: 'Kvadratning nechta tomoni teng?', o: ['2', '4', '3'], a: 1 },
      { q: 'Radiusi 10 aylana uzunligi (π≈3,14)?', o: ['31,4', '62,8', '314'], a: 1 },
      { q: 'To‘g‘ri burchak necha gradus?', o: ['45°', '90°', '180°'], a: 1 },
      { q: 'Uchburchakda nechta burchak bor?', o: ['2', '3', '4'], a: 1 },
      { q: 'Tomoni 3 kvadrat yuzi?', o: ['9', '12', '6'], a: 0 },
      { q: 'Diametr radiusdan necha marta katta?', o: ['2', '3', '4'], a: 0 },
      { q: '8×3 to‘rtburchak yuzi?', o: ['24', '22', '11'], a: 0 },
      { q: 'Yoyilgan burchak necha gradus?', o: ['90°', '180°', '360°'], a: 1 },
      { q: 'Asosi 8, balandligi 5 uchburchak yuzi?', o: ['40', '20', '13'], a: 1 }
    ],
    bio: [
      { q: 'Hujayraning irsiy markazi qaysi?', o: ['sitoplazma', 'yadro', 'po‘stloq'], a: 1 },
      { q: 'Fotosintezda havoga qaysi gaz chiqadi?', o: ['kislorod', 'azot', 'vodorod'], a: 0 },
      { q: 'Fotosintez qayerda kechadi?', o: ['yadroda', 'xloroplastda', 'devorda'], a: 1 },
      { q: 'Inson tanasida taxminan nechta suyak bor?', o: ['106', '206', '306'], a: 1 },
      { q: 'Bosh miyani nima himoya qiladi?', o: ['qovurg‘a', 'kalla suyagi', 'umurtqa'], a: 1 },
      { q: 'Tirik organizmning eng kichik birligi?', o: ['atom', 'hujayra', 'molekula'], a: 1 },
      { q: 'O‘simlik hujayrasida qo‘shimcha qism?', o: ['hujayra devori', 'yadro', 'sitoplazma'], a: 0 },
      { q: 'Fotosintez uchun nima kerak?', o: ['yorug‘lik', 'qorong‘ulik', 'sovuq'], a: 0 },
      { q: 'Yurakni nima himoya qiladi?', o: ['kalla suyagi', 'qovurg‘alar', 'tos'], a: 1 },
      { q: 'Inson nafas olganda nima oladi?', o: ['kislorod', 'azot', 'vodorod'], a: 0 },
      { q: 'Qon tanada nima tashiydi?', o: ['kislorod', 'yorug‘lik', 'tovush'], a: 0 },
      { q: 'O‘simlik ildizi nima qiladi?', o: ['suv so‘radi', 'yorug‘lik beradi', 'uchadi'], a: 0 },
      { q: 'Barg qaysi rangda (yashil) — sababi?', o: ['xlorofill', 'suv', 'tuproq'], a: 0 },
      { q: 'Tayanch-harakat tizimi nimadan iborat?', o: ['suyak va muskul', 'qon', 'teri'], a: 0 },
      { q: 'Hayvonlar oziqni qanday oladi?', o: ['fotosintez', 'tayyor holda', 'tuproqdan'], a: 1 },
      { q: 'Inson qaysi organ bilan ko‘radi?', o: ['quloq', 'ko‘z', 'burun'], a: 1 },
      { q: 'O‘pka nima uchun kerak?', o: ['nafas olish', 'ovqat hazm', 'ko‘rish'], a: 0 },
      { q: 'Hujayra po‘stlog‘i nima qiladi?', o: ['himoya qiladi', 'yorug‘lik beradi', 'harakatlanadi'], a: 0 },
      { q: 'Suv o‘simlikka qayerdan kiradi?', o: ['bargdan', 'ildizdan', 'guldan'], a: 1 },
      { q: 'Inson qaysi organ bilan eshitadi?', o: ['ko‘z', 'quloq', 'til'], a: 1 }
    ],
    hist: [
      { q: 'Amir Temur davlati poytaxti?', o: ['Buxoro', 'Samarqand', 'Toshkent'], a: 1 },
      { q: 'O‘zbekiston qachon mustaqil bo‘ldi?', o: ['1989', '1991', '1995'], a: 1 },
      { q: 'Mustaqillik kuni qaysi sana?', o: ['1-sentabr', '8-dekabr', '21-mart'], a: 0 },
      { q: 'Buyuk ipak yo‘li nimani bog‘lagan?', o: ['Shimol-Janub', 'Sharq-G‘arb', 'faqat shaharlar'], a: 1 },
      { q: 'Registon majmuasi qaysi shaharda?', o: ['Samarqand', 'Xiva', 'Namangan'], a: 0 },
      { q: 'Amir Temur qaysi asrda yashagan?', o: ['XIV asr', 'XX asr', 'X asr'], a: 0 },
      { q: 'Temuriylar davrida nima rivojlandi?', o: ['ilm-fan', 'faqat urush', 'hech narsa'], a: 0 },
      { q: 'Bibixonim masjidi qayerda?', o: ['Samarqand', 'Toshkent', 'Farg‘ona'], a: 0 },
      { q: 'Ipak yo‘lida nima tashilgan?', o: ['tovarlar', 'faqat odamlar', 'hech narsa'], a: 0 },
      { q: 'O‘zbekiston poytaxti?', o: ['Samarqand', 'Toshkent', 'Buxoro'], a: 1 },
      { q: 'Mirzo Ulug‘bek nima bilan mashhur?', o: ['astronomiya', 'savdo', 'dehqonchilik'], a: 0 },
      { q: 'Ulug‘bek rasadxonasi qayerda?', o: ['Samarqand', 'Xiva', 'Qo‘qon'], a: 0 },
      { q: 'Buyuk ipak yo‘li asosan nimadan nom olgan?', o: ['oltin', 'ipak', 'kumush'], a: 1 },
      { q: 'Mustaqillik bayrami necha kun nishonlanadi?', o: ['har yili', 'bir marta', 'hech qachon'], a: 0 },
      { q: 'Davlat ramzlari nechta asosiy?', o: ['bayroq, gerb, madhiya', 'faqat bayroq', 'yo‘q'], a: 0 },
      { q: 'Buxoro qanday shahar bo‘lgan?', o: ['savdo markazi', 'cho‘l', 'dengiz porti'], a: 0 },
      { q: 'Alisher Navoiy kim?', o: ['shoir', 'sarkarda', 'savdogar'], a: 0 },
      { q: 'O‘zbek tili davlat tili bo‘ldi — qachon?', o: ['1989', '2010', '1995'], a: 0 },
      { q: 'Amir Temur davlati markazi qaysi hudud?', o: ['Movarounnahr', 'Sibir', 'Yevropa'], a: 0 },
      { q: 'Samarqand qaysi mamlakatda?', o: ['Qozog‘iston', 'O‘zbekiston', 'Tojikiston'], a: 1 }
    ],
    eng: [
      { q: '“We ___ happy” — to‘g‘ri so‘z?', o: ['am', 'is', 'are'], a: 2 },
      { q: '“She ___ English” (play)?', o: ['play', 'plays', 'playing'], a: 1 },
      { q: '“box” ko‘pligi?', o: ['boxs', 'boxes', 'boxies'], a: 1 },
      { q: '“I ___ a student” — to‘g‘ri so‘z?', o: ['am', 'is', 'are'], a: 0 },
      { q: '“city” ko‘pligi?', o: ['citys', 'cities', 'cityes'], a: 1 },
      { q: '“He ___ a teacher” — to‘g‘ri so‘z?', o: ['am', 'is', 'are'], a: 1 },
      { q: '“They ___ friends” — to‘g‘ri so‘z?', o: ['is', 'am', 'are'], a: 2 },
      { q: '“book” ko‘pligi?', o: ['books', 'bookes', 'bookies'], a: 0 },
      { q: '“watch” ko‘pligi?', o: ['watchs', 'watches', 'watchies'], a: 1 },
      { q: '“I ___ football” (play)?', o: ['play', 'plays', 'playing'], a: 0 },
      { q: '“dog” ko‘pligi?', o: ['dogs', 'doges', 'dogies'], a: 0 },
      { q: '“It ___ cold” — to‘g‘ri so‘z?', o: ['am', 'is', 'are'], a: 1 },
      { q: 'Inkor: “I do ___ know”', o: ['not', 'no', 'none'], a: 0 },
      { q: '“She ___ not happy” — to‘g‘ri so‘z?', o: ['am', 'is', 'are'], a: 1 },
      { q: '“apple” ko‘pligi?', o: ['apples', 'applies', 'appleies'], a: 0 },
      { q: '“You ___ right” — to‘g‘ri so‘z?', o: ['is', 'are', 'am'], a: 1 },
      { q: '“go” fe’lining he shakli?', o: ['go', 'goes', 'going'], a: 1 },
      { q: '“bus” ko‘pligi?', o: ['buss', 'buses', 'busies'], a: 1 },
      { q: 'Savol: “___ you a student?”', o: ['Am', 'Are', 'Is'], a: 1 },
      { q: '“baby” ko‘pligi?', o: ['babys', 'babies', 'babyes'], a: 1 }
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
