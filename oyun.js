// Şekil Ustası · Yılbaşı Atölyesi — oyun mantığı
(() => {
  'use strict';
  const $ = s => document.querySelector(s);
  const GW = 14, GH = 12;        // 2B çalışma düzlemi (kare)
  const N3 = 6, HM3 = 6;         // 3B düzlem ve en fazla yükseklik
  const RS = 12;                 // karşılaştırma çözünürlüğü (piksel / kare)

  /* ---------- kayıt ---------- */
  const ANAHTAR = 'sekilUstasi_v1';
  let kayit;
  try { kayit = JSON.parse(localStorage.getItem(ANAHTAR)) || {}; } catch (e) { kayit = {}; }
  kayit.yildiz = kayit.yildiz || {};
  kayit.olcu = kayit.olcu || {};
  const kaydet = () => { try { localStorage.setItem(ANAHTAR, JSON.stringify(kayit)); } catch (e) { } };

  /* ---------- bölümler ---------- */
  const TIP3 = { K: 'K', S: 'S', C: 'C', D: 'C', N: 'N', Y: 'Y' };
  const RENK3 = { r: 'kirmizi', t: 'turuncu', s: 'sari', y: 'yesil', m: 'mavi', o: 'mor', p: 'pembe', k: 'kahve', b: 'beyaz', z: 'siyah' };
  const BOLUMLER = [];
  KISIMLAR.forEach((k, ki) => k.bolumler.forEach(b => {
    b.kisim = ki; b.idx = BOLUMLER.length; BOLUMLER.push(b);
    if (b.tur === '3b') {
      b.model = {};
      for (const [x, y, str] of b.hedef)
        b.model[x + ',' + y] = str.trim().split(/\s+/).map(kod => ({ t: TIP3[kod[0]], r: kod[0] === 'D' ? 1 : 0, c: RENK3[kod[1]] }));
    } else {
      b.sekiller = b.hedef.map(([t, x, y, w, h, r, c, d]) => ({ t, x, y, w, h, r: r || 0, c, d: !!d }));
    }
  }));

  /* ---------- ses ---------- */
  let ac = null;
  function ses(tur) {
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      const notalar = {
        koy: [[660, .07]], al: [[520, .05]], sil: [[330, .06], [250, .08]], hata: [[180, .14]], tik: [[900, .03]],
        don: [[600, .04], [750, .05]], kazan: [[523, .13], [659, .13], [784, .13], [1047, .35]], ipucu: [[700, .08], [500, .1]]
      }[tur] || [];
      let t = ac.currentTime;
      for (const [f, d] of notalar) {
        const o = ac.createOscillator(), gn = ac.createGain();
        o.type = 'triangle'; o.frequency.value = f;
        gn.gain.setValueAtTime(.16, t); gn.gain.exponentialRampToValueAtTime(.001, t + d);
        o.connect(gn).connect(ac.destination); o.start(t); o.stop(t + d + .03); t += d * .9;
      }
    } catch (e) { }
  }

  /* ---------- ekranlar ---------- */
  function ekran(id) {
    document.querySelectorAll('.ekran').forEach(e => e.classList.toggle('aktif', e.id === id));
    document.body.dataset.ekran = id;
  }

  /* ---------- kar ---------- */
  (function kar() {
    const cv = $('#kar'); let g, w, h, taneler = [];
    function boy() { ({ g, w, h } = tuvalHazirla(cv, innerWidth, innerHeight)); taneler = Array.from({ length: Math.round(w / 14) }, () => ({ x: Math.random() * w, y: Math.random() * h, r: 1 + Math.random() * 3, s: .3 + Math.random() * .8, o: Math.random() * 6 })); }
    boy(); addEventListener('resize', boy);
    (function adim(t) {
      if (document.body.dataset.ekran !== 'ekran-oyun') {
        g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.85)';
        for (const p of taneler) {
          p.y += p.s; p.x += Math.sin(t / 1000 + p.o) * .3;
          if (p.y > h + 5) { p.y = -5; p.x = Math.random() * w; }
          g.beginPath(); g.arc(p.x, p.y, p.r, 0, Math.PI * 2); g.fill();
        }
      }
      requestAnimationFrame(adim);
    })(0);
  })();

  /* ---------- konfeti ---------- */
  function konfeti() {
    const cv = $('#fx'), { g, w, h } = tuvalHazirla(cv, innerWidth, innerHeight);
    const renk = ['#e53935', '#fdd835', '#43a047', '#1e88e5', '#fb8c00', '#f06292', '#fff'];
    const P = Array.from({ length: 160 }, () => ({ x: w / 2 + (Math.random() - .5) * 200, y: h * .45, vx: (Math.random() - .5) * 16, vy: -Math.random() * 16 - 4, r: 4 + Math.random() * 6, c: renk[Math.random() * renk.length | 0], a: Math.random() * 6, va: (Math.random() - .5) * .4 }));
    const bas = performance.now();
    (function adim(t) {
      g.clearRect(0, 0, w, h);
      for (const p of P) {
        p.vy += .45; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.a += p.va;
        g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.fillStyle = p.c; g.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); g.restore();
      }
      if (t - bas < 3000) requestAnimationFrame(adim); else g.clearRect(0, 0, w, h);
    })(bas);
  }

  /* ================= BÖLÜM SEÇİMİ ================= */
  let aktifKisim = 0;
  function toplamYildiz() { return Object.values(kayit.yildiz).reduce((a, b) => a + b, 0); }

  function secimGoster(ki) {
    if (ki != null) aktifKisim = ki;
    const K = KISIMLAR[aktifKisim];
    $('#kisim-ad').textContent = `${K.simge} ${K.ad}`;
    $('#kisim-alt').textContent = K.alt;
    $('#toplam-yildiz').textContent = `⭐ ${toplamYildiz()} / ${BOLUMLER.length * 3}`;
    const sek = $('#kisim-sekmeler'); sek.innerHTML = '';
    KISIMLAR.forEach((k, i) => {
      const bt = document.createElement('button');
      bt.className = 'sekme' + (i === aktifKisim ? ' aktif' : '');
      const y = k.bolumler.reduce((a, b) => a + (kayit.yildiz[b.idx] || 0), 0);
      bt.innerHTML = `<span class="sekme-no">${i + 1}</span> ${k.ad} <small>⭐${y}/${k.bolumler.length * 3}</small>`;
      bt.onclick = () => { ses('tik'); secimGoster(i); };
      sek.appendChild(bt);
    });
    const iz = $('#secim-izgara'); iz.innerHTML = '';
    for (const b of K.bolumler) {
      const kart = document.createElement('button');
      const y = kayit.yildiz[b.idx] || 0;
      kart.className = 'bolum-kart' + (y ? ' bitti' : '');
      kart.innerHTML = `<span class="kart-no">${b.idx + 1}</span>${kayit.olcu[b.idx] ? '<span class="kart-rozet" title="Birebir aynı">📏</span>' : ''}<canvas></canvas><span class="kart-ad">${b.ad}</span>
        <span class="kart-yildiz">${[1, 2, 3].map(i => `<i class="${i <= y ? 'dolu' : ''}">★</i>`).join('')}</span>`;
      kart.onclick = () => { ses('tik'); bolumBaslat(b.idx); };
      iz.appendChild(kart);
    }
    ekran('ekran-secim');
    requestAnimationFrame(() => {
      iz.querySelectorAll('canvas').forEach((cv, i) => {
        const b = K.bolumler[i];
        if (b.tur === '3b') hedef3BCiz(cv, b.model, 0, { pay: 6 });
        else hedef2BCiz(cv, b.sekiller, { izgara: false, enFazla: 22 });
      });
    });
  }

  /* ================= OYUN ================= */
  let B = null;                // aktif bölüm
  let ipucuKullanildi = false, bitti = false, ipucuAcik = false, ipucuZaman = null, bitirZaman = null;
  let sonSonuc = { sekil: 0, renk: 0 };
  const T = {};                // çalışma tuvali ölçüleri
  const esik = () => B.tur === '2b' ? 0.65 : 0.999;      // "benziyor" sayılır, Bitir açılır
  const birebir = () => B.tur === '2b' ? 0.95 : 0.999;   // "aynısı": kendiliğinden biter
  const renkEsik = () => B.tur === '2b' ? 0.85 : 0.999;
  const birebirMi = R => R.sekil >= birebir() && (B.tur === '3b' || R.tam);

  function bolumBaslat(i) {
    B = BOLUMLER[i];
    ipucuKullanildi = false; bitti = false; ipucuAcik = false;
    clearTimeout(ipucuZaman); clearTimeout(bitirZaman);
    $('#bolum-ad').textContent = `Bölüm ${i + 1} · ${B.ad}`;
    $('#ipucu-metin').innerHTML = B.ipucu || '';
    document.body.classList.toggle('mod3', B.tur === '3b');
    const y = kayit.yildiz[B.idx] || 0;
    $('#ust-yildiz').innerHTML = [1, 2, 3].map(k => `<i class="${k <= y ? 'dolu' : ''}">★</i>`).join('');
    $('#kazandi').classList.remove('acik');
    $('#ipucu-btn').classList.remove('kullanildi');
    if (B.tur === '2b') {
      d2 = { sekiller: [], secili: -1, gecmis: [] };
      hedefRaster = rasterle(B.sekiller);
      panel2();
    } else {
      d3 = { cols: {}, gecmis: [], arac: 'ekle', tip: 'K', renk: 'kirmizi', yon: 0, hover: null };
      gorunum = 0;
      panel3();
    }
    ekran('ekran-oyun');
    requestAnimationFrame(() => { boyutla(); kontrol(); });
  }

  function boyutla() {
    const cv = $('#tuval'), r = cv.parentElement.getBoundingClientRect();
    cv.style.width = r.width + 'px'; cv.style.height = r.height + 'px';
    Object.assign(T, tuvalHazirla(cv, r.width, r.height));
    if (B.tur === '2b') {
      T.u = Math.floor(Math.min((T.w - 24) / GW, (T.h - 24) / GH));
      T.ox = Math.round((T.w - GW * T.u) / 2); T.oy = Math.round((T.h - GH * T.u) / 2);
    } else {
      T.a = Math.min((T.w - 30) / (2 * N3), (T.h - 30) / (N3 + HM3 * BH));
      T.ox = T.w / 2;
      T.oy = (T.h - (N3 * T.a + HM3 * BH * T.a)) / 2 + HM3 * BH * T.a;
    }
    hedefCiz(); ciz();
  }
  addEventListener('resize', () => { if (B && document.body.dataset.ekran === 'ekran-oyun') boyutla(); });

  function hedefCiz() {
    const cv = $('#hedef-tuval');
    if (B.tur === '2b') hedef2BCiz(cv, B.sekiller, { enFazla: 34 });
    else if (ipucuAcik) ustGorunusCiz(cv, B.model, gorunum);
    else hedef3BCiz(cv, B.model, gorunum, { zeminRengi: '#f6fafe' });
  }

  function ciz() { if (B.tur === '2b') ciz2(); else ciz3(); }

  function kontrol() {
    sonSonuc = B.tur === '2b' ? kontrol2() : kontrol3();
    const { sekil, renk } = sonSonuc, E = esik(), RE = renkEsik();
    const sy = Math.round(sekil * 100), ry = sekil > 0 ? Math.round(renk * 100) : 0;
    $('#sekil-cubuk').style.width = sy + '%'; $('#sekil-yuzde').textContent = sy + '%';
    $('#renk-cubuk').style.width = ry + '%'; $('#renk-yuzde').textContent = sekil > 0 ? ry + '%' : '–';
    $('#sekil-satir').classList.toggle('tamam', sekil >= E);
    $('#renk-satir').classList.toggle('tamam', sekil >= E && renk >= RE);
    $('#bitir-btn').disabled = !(sekil >= E);
    $('#bitir-btn').classList.toggle('nabiz', sekil >= E && sekil < birebir());
    const os = $('#olcu-satir'), R = sonSonuc;
    const yaz = (metin, sinif) => { os.style.display = ''; os.className = 'olcu-satir ' + (sinif || ''); os.textContent = metin; };
    if (B.tur !== '2b' || sekil < .45) os.style.display = 'none';
    else if (R.delik[0] < R.delik[1]) yaz(`🕳️ Yerinde olan delik: ${R.delik[0]} / ${R.delik[1]}`);
    else if (R.parca[0] < R.parca[1]) yaz(`🧩 Yerinde olan parça: ${R.parca[0]} / ${R.parca[1]}`);
    else if (R.uymayan) yaz('🔍 Turuncu çizgili şekil hedefe uymuyor');
    else if (birebirMi(R)) yaz('📏 Birebir aynı!', 'tam');
    else if (sekil >= E) yaz('👍 Çok benzemiş! Bitir\'e basabilirsin', 'iyi');
    else os.style.display = 'none';
    clearTimeout(bitirZaman);
    if (sekil >= birebir() && renk >= RE && !bitti) bitirZaman = setTimeout(() => { if (!islem) bitir(); }, 600);
  }

  function olcuYazi(k) {
    const r = Math.round(k * 2) / 2;
    if (Math.abs(k - r) < .06 && r >= 2) return `hedefin ${String(r).replace('.', ',')} katı`;
    const ters = Math.round(1 / k);
    if (k < 1 && Math.abs(1 / k - ters) < .08 && ters >= 2) return `hedefin ${ters}'de 1'i`;
    return k > 1 ? 'hedeften büyük' : 'hedeften küçük';
  }

  function bitir() {
    if (bitti) return;
    bitti = true;
    const renkOk = sonSonuc.renk >= renkEsik(), ayni = sonSonuc.sekil >= birebir();
    const y = 1 + (renkOk ? 1 : 0) + (ipucuKullanildi ? 0 : 1);
    const once = kayit.yildiz[B.idx] || 0;
    kayit.yildiz[B.idx] = Math.max(once, y); kaydet();
    ses('kazan'); konfeti();
    $('#m-yildiz').innerHTML = [1, 2, 3].map(i => `<i class="${i <= y ? 'dolu' : ''}" style="animation-delay:${i * .25}s">★</i>`).join('');
    $('#m-baslik').textContent = y === 3 ? 'Mükemmel!' : y === 2 ? 'Harika!' : 'Tamamlandı!';
    $('#m-liste').innerHTML =
      `<li class="ok">✔ ${ayni ? 'Şekil aynı' : 'Şekil benziyor'}</li>` +
      `<li class="${renkOk ? 'ok' : 'yok'}">${renkOk ? '✔' : '✘'} Renkler aynı</li>` +
      `<li class="${ipucuKullanildi ? 'yok' : 'ok'}">${ipucuKullanildi ? '✘' : '✔'} İpucusuz</li>` +
      (B.tur === '2b' ? (birebirMi(sonSonuc)
        ? `<li class="rozet">📏 Birebir aynı rozeti!</li>`
        : `<li class="yok">📏 Kareleri sayıp birebir aynısını yaparsan rozet kazanırsın${ayni ? ` (ölçü: ${olcuYazi(sonSonuc.kat)})` : ''}</li>`) : '');
    if (B.tur === '2b' && birebirMi(sonSonuc)) { kayit.olcu[B.idx] = true; kaydet(); }
    const sonraki = BOLUMLER[B.idx + 1];
    $('#m-not').textContent = sonraki && sonraki.kisim !== B.kisim ? `Yeni kısım açıldı: ${KISIMLAR[sonraki.kisim].simge} ${KISIMLAR[sonraki.kisim].ad}!` : '';
    $('#m-sonraki').style.display = sonraki ? '' : 'none';
    if (!sonraki) $('#m-not').textContent = 'Bütün bölümleri bitirdin! Sen gerçek bir Şekil Ustasısın! 🎄';
    const yy = kayit.yildiz[B.idx];
    $('#ust-yildiz').innerHTML = [1, 2, 3].map(k => `<i class="${k <= yy ? 'dolu' : ''}">★</i>`).join('');
    $('#kazandi').classList.add('acik');
  }

  function ipucu() {
    if (bitti) return;
    ipucuKullanildi = true; ses('ipucu');
    ipucuAcik = true; hedefCiz(); ciz();
    $('#ipucu-btn').classList.add('kullanildi');
    clearTimeout(ipucuZaman);
    ipucuZaman = setTimeout(() => { ipucuAcik = false; hedefCiz(); ciz(); }, 3500);
  }

  /* ================= 2B ================= */
  let d2 = { sekiller: [], secili: -1, gecmis: [] };
  let hedefRaster = null;
  let islem = null;      // sürükleme / boyutlandırma
  let surukle = null;    // paletten yeni şekil

  function gecmisEkle2() { d2.gecmis.push(JSON.stringify(d2.sekiller)); if (d2.gecmis.length > 80) d2.gecmis.shift(); }

  function rasterle(sekiller) {
    const W = GW * RS, H = GH * RS;
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const g = cv.getContext('2d', { willReadFrequently: true });
    katmanaCiz(g, sekiller, RS, 0, 0, false);
    const data = g.getImageData(0, 0, W, H).data;
    const dolu = new Int8Array(W * H).fill(-1);
    let n = 0, x0 = W, y0 = H, x1 = -1, y1 = -1;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x, p = i * 4;
      if (data[p + 3] <= 127) continue;
      let en = 0, ed = 1e9;
      for (let k = 0; k < RENK_RGB.length; k++) {
        const c = RENK_RGB[k], dd = (c[0] - data[p]) ** 2 + (c[1] - data[p + 1]) ** 2 + (c[2] - data[p + 2]) ** 2;
        if (dd < ed) { ed = dd; en = k; }
      }
      dolu[i] = en; n++;
      if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
    }
    return { W, H, dolu, n, x0, y0, x1, y1 };
  }

  // Hedefteki her parçanın kendi alanı: katılar için görünen kısmı, delikler için kestiği kısım.
  // Toleranslı eşleşmede bile her parça ve her delik aşağı yukarı yerinde olmalı.
  function parcaMaskeleri(sekiller, t) {
    const W = GW * RS, H = GH * RS;
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const g = cv.getContext('2d', { willReadFrequently: true });
    const al = liste => { g.clearRect(0, 0, W, H); for (const s of liste) { sekilYolu(g, s, RS, 0, 0); g.fillStyle = '#000'; g.fill(); } return g.getImageData(0, 0, W, H).data; };
    const katilar = al(sekiller.filter(s => !s.d));
    return sekiller.map((s, si) => {
      const d = al([s]), idx = [];
      for (let i = 0; i < W * H; i++) if (d[i * 4 + 3] > 127 && (s.d ? katilar[i * 4 + 3] > 127 : t.dolu[i] >= 0)) idx.push(i);
      return { delik: s.d, idx, si };
    }).filter(m => m.idx.length > RS * RS * 0.15);
  }

  // Dışarıdan ulaşılabilen boş pikseller (gerçek delik bunların dışında kalır)
  function disBolge(r) {
    const W = r.W, H = r.H, dis = new Uint8Array(W * H);
    const x0 = Math.max(0, r.x0 - 1), y0 = Math.max(0, r.y0 - 1), x1 = Math.min(W - 1, r.x1 + 1), y1 = Math.min(H - 1, r.y1 + 1);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (x < x0 || x > x1 || y < y0 || y > y1) dis[y * W + x] = 1;
    const yig = [];
    const it = (x, y) => { const i = y * W + x; if (!dis[i] && r.dolu[i] < 0) { dis[i] = 1; yig.push(i); } };
    for (let x = x0; x <= x1; x++) { it(x, y0); it(x, y1); }
    for (let y = y0; y <= y1; y++) { it(x0, y); it(x1, y); }
    while (yig.length) {
      const i = yig.pop(), x = i % W, y = i / W | 0;
      if (x > x0) it(x - 1, y); if (x < x1) it(x + 1, y); if (y > y0) it(x, y - 1); if (y < y1) it(x, y + 1);
    }
    return dis;
  }

  const ORAN_TOLERANS = Math.log(1.5);   // enine/boyuna %50'ye kadar farklı oran kabul
  function kontrol2() {
    const t = hedefRaster, p = rasterle(d2.sekiller);
    d2.uymayan = [];
    d2.sonRaster = p;
    if (!p.n) return { sekil: 0, renk: 0 };
    if (!t.parcalar) {
      t.parcalar = parcaMaskeleri(B.sekiller, t);
      const td = disBolge(t);
      for (const m of t.parcalar) if (m.delik) m.ic = m.idx.filter(i => !td[i]).length / m.idx.length > .5;
    }
    const pdis = disBolge(p);
    // Toleranslı: öğrencinin şeklini hedefin kutusuna (enine ve boyuna ayrı ayrı) sığdırıp karşılaştır
    const tw = t.x1 - t.x0 + 1, th = t.y1 - t.y0 + 1, pw = p.x1 - p.x0 + 1, ph = p.y1 - p.y0 + 1;
    const sx = tw / pw, sy = th / ph;
    let ortak = 0, birlesim = 0, ayni = 0;
    for (let y = 0; y < th; y++) for (let x = 0; x < tw; x++) {
      const tc = t.dolu[(t.y0 + y) * t.W + t.x0 + x];
      const px = Math.min(pw - 1, Math.floor((x + .5) / sx)), py = Math.min(ph - 1, Math.floor((y + .5) / sy));
      const pc = p.dolu[(p.y0 + py) * p.W + p.x0 + px];
      if (tc < 0 && pc < 0) continue;
      birlesim++;
      if (tc >= 0 && pc >= 0) { ortak++; if (tc === pc) ayni++; }
    }
    let sekil = birlesim ? ortak / birlesim : 0;
    const oran = Math.abs(Math.log(sx / sy));
    sekil *= 1 - Math.min(oran, ORAN_TOLERANS) * 0.4;           // tolerans içinde: hafif düşer, yine geçer
    if (oran > ORAN_TOLERANS) sekil *= Math.max(0, 1 - (oran - ORAN_TOLERANS) * 1.5);
    // her parça / delik yerinde mi?
    const parca = [0, 0], delik = [0, 0];
    for (const m of t.parcalar) {
      let enIyi = 0;
      for (const oy of [0, -RS, RS]) for (const ox of [0, -RS, RS]) {   // 1 kare kaymaya izin
        let tut = 0;
        for (const i of m.idx) {
          const x = i % t.W - t.x0 + ox, y = (i / t.W | 0) - t.y0 + oy;
          const px = Math.floor((x + .5) / sx), py = Math.floor((y + .5) / sy);
          if (px < 0 || py < 0 || px >= pw || py >= ph) continue;          // şeklin dışı sayılmaz
          const j = (p.y0 + py) * p.W + p.x0 + px, dolu = p.dolu[j] >= 0;
          if (m.delik ? (!dolu && (!m.ic || !pdis[j])) : dolu) tut++;
        }
        enIyi = Math.max(enIyi, tut / m.idx.length);
      }
      const say = m.delik ? delik : parca;
      say[1]++; if (enIyi >= (m.delik ? 0.5 : 0.85)) say[0]++;
    }
    // ters yön: öğrencinin her katı şekli de hedefte dolu bir yere oturmalı (kare yerine daire gibi)
    let uymayan = 0; d2.uymayan = [];
    for (const m of parcaMaskeleri(d2.sekiller, p)) {
      if (m.delik) continue;
      let enIyi = 0;
      for (const oy of [0, -RS, RS]) for (const ox of [0, -RS, RS]) {
        let tut = 0;
        for (const i of m.idx) {
          const tx = Math.floor(t.x0 + (i % p.W - p.x0 + .5) * sx) + ox, ty = Math.floor(t.y0 + ((i / p.W | 0) - p.y0 + .5) * sy) + oy;
          if (tx >= 0 && ty >= 0 && tx < t.W && ty < t.H && t.dolu[ty * t.W + tx] >= 0) tut++;
        }
        enIyi = Math.max(enIyi, tut / m.idx.length);
      }
      if (enIyi < 0.85) { uymayan++; d2.uymayan.push(m.si); }
    }
    if (parca[0] < parca[1] || delik[0] < delik[1] || uymayan) sekil = Math.min(sekil, 0.6);
    return { sekil, renk: ortak ? ayni / ortak : 0, kat: Math.sqrt(1 / (sx * sy)), kx: 1 / sx, ky: 1 / sy,
      tam: Math.abs(pw - tw) <= 1 && Math.abs(ph - th) <= 1, oran, parca, delik, uymayan };
  }

  function ciz2() {
    const g = T.g, { u, ox, oy } = T;
    g.setTransform(T.d, 0, 0, T.d, 0, 0); g.clearRect(0, 0, T.w, T.h);
    // çalışma düzlemi
    g.fillStyle = '#f4f9ff'; g.fillRect(ox, oy, GW * u, GH * u);
    g.beginPath();
    for (let i = 0; i <= GW; i++) { g.moveTo(ox + i * u + .5, oy); g.lineTo(ox + i * u + .5, oy + GH * u); }
    for (let i = 0; i <= GH; i++) { g.moveTo(ox, oy + i * u + .5); g.lineTo(ox + GW * u, oy + i * u + .5); }
    g.strokeStyle = '#c9dcf2'; g.lineWidth = 1; g.stroke();
    g.strokeStyle = '#5b8fd6'; g.lineWidth = 2; g.strokeRect(ox, oy, GW * u, GH * u);

    const liste = d2.sekiller.slice();
    if (surukle && surukle.yeni && surukle.ustunde) liste.push(surukle.yeni);
    const L = katmanAl(T.w, T.h, T.d);
    katmanaCiz(L.g, liste, u, ox, oy, true);
    g.save(); g.shadowColor = 'rgba(0,0,0,.25)'; g.shadowBlur = 5; g.shadowOffsetY = 2;
    g.drawImage(L.cv, 0, 0, T.w, T.h); g.restore();
    // delikler: çizgili, yarı saydam
    for (const s of liste) if (s.d) {
      sekilYolu(g, s, u, ox, oy); g.fillStyle = deliDeseni(g); g.fill();
      g.setLineDash([5, 4]); g.strokeStyle = '#546e7a'; g.lineWidth = 1.5; g.stroke(); g.setLineDash([]);
    }
    // hedefe uymayan şekiller: turuncu kesik çizgi
    if (d2.uymayan && d2.uymayan.length && sonSonuc.sekil >= .45) {
      g.save(); g.setLineDash([7, 5]); g.lineWidth = 3.5; g.strokeStyle = '#ff6f00';
      for (const i of d2.uymayan) if (d2.sekiller[i]) { sekilYolu(g, d2.sekiller[i], u, ox, oy); g.stroke(); }
      g.restore();
    }
    // ipucu: hedefin hayaleti
    if (ipucuAcik) {
      const p = d2.sonRaster, t = hedefRaster;
      // hedefi öğrencinin şeklinin yerine ve boyutuna getir
      let k = 1, px0 = t.x0 / RS, py0 = t.y0 / RS;
      let k2 = 1;
      if (p && p.n && sonSonuc.kx) { k = sonSonuc.kx; k2 = sonSonuc.ky; px0 = p.x0 / RS; py0 = p.y0 / RS; }
      const tx0 = t.x0 / RS, ty0 = t.y0 / RS;
      const kay = B.sekiller.map(s => ({ ...s, x: px0 + (s.x - tx0) * k, y: py0 + (s.y - ty0) * k2, w: s.w * k, h: s.h * k2 }));
      const L2 = katmanAl(T.w, T.h, T.d);
      katmanaCiz(L2.g, kay, u, ox, oy, false);
      g.save(); g.globalAlpha = .45; g.drawImage(L2.cv, 0, 0, T.w, T.h); g.restore();
      g.save(); g.setLineDash([6, 4]); g.lineWidth = 2.5; g.strokeStyle = '#ff6f00';
      for (const s of kay) { sekilYolu(g, s, u, ox, oy); g.stroke(); }
      g.restore();
    }
    // seçim
    const s = d2.sekiller[d2.secili];
    if (s) {
      const x = ox + s.x * u, y = oy + s.y * u, w = s.w * u, h = s.h * u;
      g.setLineDash([6, 4]); g.strokeStyle = '#1565c0'; g.lineWidth = 2; g.strokeRect(x - 3, y - 3, w + 6, h + 6); g.setLineDash([]);
      for (const [hx, hy] of koseler(s)) {
        g.fillStyle = '#fff'; g.strokeStyle = '#1565c0'; g.lineWidth = 2;
        g.fillRect(hx - 7, hy - 7, 14, 14); g.strokeRect(hx - 7, hy - 7, 14, 14);
      }
      const yazi = `${s.w} × ${s.h}`;
      g.font = 'bold 15px Arial Rounded MT Bold, Arial, sans-serif';
      const tw = g.measureText(yazi).width + 16, ly = y - 30 < oy - 10 ? y + h + 10 : y - 32;
      g.fillStyle = '#1565c0';
      g.beginPath(); g.roundRect ? g.roundRect(x + w / 2 - tw / 2, ly, tw, 22, 11) : g.rect(x + w / 2 - tw / 2, ly, tw, 22); g.fill();
      g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(yazi, x + w / 2, ly + 11.5);
    }
  }

  function koseler(s) {
    const { u, ox, oy } = T, x = ox + s.x * u, y = oy + s.y * u, w = s.w * u, h = s.h * u;
    return [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
  }

  const _test = document.createElement('canvas').getContext('2d');
  function sekilBul(px, py) {
    for (let i = d2.sekiller.length - 1; i >= 0; i--) {
      sekilYolu(_test, d2.sekiller[i], T.u, T.ox, T.oy);
      if (_test.isPointInPath(px, py)) return i;
    }
    // ince şekiller için: kutusunun içi de sayılsın
    for (let i = d2.sekiller.length - 1; i >= 0; i--) {
      const s = d2.sekiller[i], x = T.ox + s.x * T.u, y = T.oy + s.y * T.u;
      if (px >= x && px <= x + s.w * T.u && py >= y && py <= y + s.h * T.u) return i;
    }
    return -1;
  }

  const sinirla = (v, a, b) => Math.max(a, Math.min(b, v));
  function tuvalNokta(e) { const r = $('#tuval').getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }

  function p2down(e) {
    const [px, py] = tuvalNokta(e);
    const ux = (px - T.ox) / T.u, uy = (py - T.oy) / T.u;
    const s = d2.sekiller[d2.secili];
    if (s) {
      const k = koseler(s).findIndex(([hx, hy]) => Math.abs(hx - px) <= 13 && Math.abs(hy - py) <= 13);
      if (k >= 0) {
        islem = { tip: 'boyut', k, onceki: JSON.stringify(d2.sekiller), oynadi: false,
          fx: k === 1 || k === 2 ? s.x : s.x + s.w, fy: k >= 2 ? s.y : s.y + s.h };
        $('#tuval').setPointerCapture(e.pointerId); return;
      }
    }
    const i = sekilBul(px, py);
    if (i >= 0) {
      if (i !== d2.secili) ses('al');
      d2.secili = i;
      const t = d2.sekiller[i];
      islem = { tip: 'tasi', onceki: JSON.stringify(d2.sekiller), oynadi: false, sx: t.x, sy: t.y, ux, uy };
      $('#tuval').setPointerCapture(e.pointerId);
    } else d2.secili = -1;
    denetciGuncelle(); ciz2();
  }

  function p2move(e) {
    if (!islem) {
      const [px, py] = tuvalNokta(e), s = d2.sekiller[d2.secili];
      let imlec = 'default';
      if (s && koseler(s).some(([hx, hy]) => Math.abs(hx - px) <= 13 && Math.abs(hy - py) <= 13)) imlec = 'nwse-resize';
      else if (sekilBul(px, py) >= 0) imlec = 'move';
      $('#tuval').style.cursor = imlec;
      return;
    }
    const [px, py] = tuvalNokta(e), ux = (px - T.ox) / T.u, uy = (py - T.oy) / T.u;
    const s = d2.sekiller[d2.secili]; if (!s) return;
    const once = s.x + ',' + s.y + ',' + s.w + ',' + s.h;
    if (islem.tip === 'tasi') {
      s.x = sinirla(islem.sx + Math.round(ux - islem.ux), 0, GW - s.w);
      s.y = sinirla(islem.sy + Math.round(uy - islem.uy), 0, GH - s.h);
    } else {
      const sag = islem.k === 1 || islem.k === 2, alt = islem.k >= 2;
      let nx = sinirla(Math.round(ux), 0, GW), ny = sinirla(Math.round(uy), 0, GH);
      nx = sag ? Math.max(islem.fx + 1, nx) : Math.min(islem.fx - 1, nx);
      ny = alt ? Math.max(islem.fy + 1, ny) : Math.min(islem.fy - 1, ny);
      s.x = Math.min(islem.fx, nx); s.w = Math.abs(nx - islem.fx);
      s.y = Math.min(islem.fy, ny); s.h = Math.abs(ny - islem.fy);
    }
    if (once !== s.x + ',' + s.y + ',' + s.w + ',' + s.h) {
      if (!islem.oynadi) { d2.gecmis.push(islem.onceki); islem.oynadi = true; }
      ses('tik'); ciz2();
    }
  }

  function p2up() {
    if (!islem) return;
    const oynadi = islem.oynadi; islem = null;
    if (oynadi) kontrol();
    ciz2();
  }

  function sekilEkle(s) {
    gecmisEkle2();
    d2.sekiller.push(s); d2.secili = d2.sekiller.length - 1;
    ses('koy'); denetciGuncelle(); kontrol(); ciz2();
  }

  function yeniSekil(sablon, delik) {
    return { t: sablon.t, x: Math.round(GW / 2 - sablon.w / 2), y: Math.round(GH / 2 - sablon.h / 2), w: sablon.w, h: sablon.h, r: 0, c: sablon.c, d: !!delik };
  }

  // paletten sürükle-bırak
  function paletBasla(e, sablon, delik) {
    e.preventDefault();
    surukle = { sablon, delik, bx: e.clientX, by: e.clientY, hareket: false, yeni: null, ustunde: false };
  }
  addEventListener('pointermove', e => {
    if (!surukle) return;
    if (!surukle.hareket && Math.hypot(e.clientX - surukle.bx, e.clientY - surukle.by) > 6) surukle.hareket = true;
    if (!surukle.hareket) return;
    const r = $('#tuval').getBoundingClientRect();
    const px = e.clientX - r.left, py = e.clientY - r.top;
    const ic = px >= T.ox && py >= T.oy && px <= T.ox + GW * T.u && py <= T.oy + GH * T.u;
    const s = yeniSekil(surukle.sablon, surukle.delik);
    s.x = sinirla(Math.round((px - T.ox) / T.u - s.w / 2), 0, GW - s.w);
    s.y = sinirla(Math.round((py - T.oy) / T.u - s.h / 2), 0, GH - s.h);
    surukle.yeni = s; surukle.ustunde = ic;
    $('#surukle-hayalet').style.cssText = ic ? 'display:none' : `display:block;left:${e.clientX}px;top:${e.clientY}px`;
    ciz2();
  });
  addEventListener('pointerup', () => {
    if (!surukle) return;
    const sr = surukle; surukle = null;
    $('#surukle-hayalet').style.display = 'none';
    if (!sr.hareket) sekilEkle(yeniSekil(sr.sablon, sr.delik));
    else if (sr.ustunde && sr.yeni) sekilEkle(sr.yeni);
    else ciz2();
  });

  function panel2() {
    const p = $('#sekil-panel');
    p.innerHTML = `
      <div class="panel-baslik">Temel Şekiller</div>
      <div class="palet" id="palet-kati"></div>
      <div class="panel-baslik">Delikler</div>
      <div class="palet" id="palet-delik"></div>
      <div class="panel-baslik">Seçili Şekil</div>
      <div class="denetci" id="denetci">
        <div class="denetci-bos">Bir şekle tıkla</div>
        <div class="denetci-ic">
          <div class="kati-delik">
            <button id="d-kati" class="secim-btn">🎨 Katı</button>
            <button id="d-delik" class="secim-btn">🕳️ Delik</button>
          </div>
          <div class="renkler" id="d-renkler"></div>
          <div class="eylemler">
            <button id="d-dondur" class="btn kucuk" title="Döndür (R)">↻ Döndür</button>
            <button id="d-one" class="btn kucuk" title="Öne al">⬆ Öne al</button>
            <button id="d-cogalt" class="btn kucuk" title="Çoğalt (Ctrl+D)">⧉ Çoğalt</button>
            <button id="d-sil" class="btn kucuk kirmizi" title="Sil (Delete)">🗑 Sil</button>
          </div>
        </div>
      </div>`;
    const ekle = (kap, sablon, delik, ad) => {
      const b = document.createElement('button');
      b.className = 'palet-btn' + (delik ? ' delik' : '');
      b.innerHTML = `<canvas></canvas><span>${ad}</span>`;
      b.addEventListener('pointerdown', e => paletBasla(e, sablon, delik));
      kap.appendChild(b);
      sekilSimgesi(b.querySelector('canvas'), sablon, delik);
    };
    SEKIL_TIPLERI.forEach(t => ekle($('#palet-kati'), t, false, t.ad));
    ekle($('#palet-delik'), SEKIL_TIPLERI[0], true, 'Kutu');
    ekle($('#palet-delik'), SEKIL_TIPLERI[1], true, 'Silindir');
    const rk = $('#d-renkler');
    RENK_LISTE.forEach(c => {
      const b = document.createElement('button');
      b.className = 'renk'; b.style.background = RENKLER[c]; b.title = RENK_AD[c]; b.dataset.renk = c;
      b.onclick = () => secileniDegistir(s => { s.c = c; s.d = false; });
      rk.appendChild(b);
    });
    $('#d-kati').onclick = () => secileniDegistir(s => { s.d = false; });
    $('#d-delik').onclick = () => secileniDegistir(s => { s.d = true; });
    $('#d-dondur').onclick = () => dondur2();
    $('#d-one').onclick = () => { const i = d2.secili; if (i < 0 || i === d2.sekiller.length - 1) return; gecmisEkle2(); d2.sekiller.push(d2.sekiller.splice(i, 1)[0]); d2.secili = d2.sekiller.length - 1; ses('al'); kontrol(); ciz2(); };
    $('#d-cogalt').onclick = () => cogalt2();
    $('#d-sil').onclick = () => sil2();
    denetciGuncelle();
  }

  function denetciGuncelle() {
    const d = $('#denetci'); if (!d) return;
    const s = d2.sekiller[d2.secili];
    d.classList.toggle('acik', !!s);
    if (!s) return;
    $('#d-kati').classList.toggle('aktif', !s.d);
    $('#d-delik').classList.toggle('aktif', s.d);
    d.querySelectorAll('.renk').forEach(b => b.classList.toggle('aktif', !s.d && b.dataset.renk === s.c));
  }

  function secileniDegistir(f) {
    const s = d2.sekiller[d2.secili]; if (!s) return;
    gecmisEkle2(); f(s); ses('al'); denetciGuncelle(); kontrol(); ciz2();
  }
  function dondur2() {
    secileniDegistir(s => {
      const cx = s.x + s.w / 2, cy = s.y + s.h / 2;
      s.r = (s.r + 1) % 4; [s.w, s.h] = [s.h, s.w];
      s.x = sinirla(Math.round(cx - s.w / 2), 0, GW - s.w); s.y = sinirla(Math.round(cy - s.h / 2), 0, GH - s.h);
    });
    ses('don');
  }
  function cogalt2() {
    const s = d2.sekiller[d2.secili]; if (!s) return;
    const k = { ...s, x: sinirla(s.x + 1, 0, GW - s.w), y: sinirla(s.y + 1, 0, GH - s.h) };
    sekilEkle(k);
  }
  function sil2() {
    if (d2.secili < 0) return;
    gecmisEkle2(); d2.sekiller.splice(d2.secili, 1); d2.secili = -1;
    ses('sil'); denetciGuncelle(); kontrol(); ciz2();
  }

  /* ================= 3B ================= */
  let d3 = { cols: {}, gecmis: [], arac: 'ekle', tip: 'K', renk: 'kirmizi', yon: 0, hover: null };
  let gorunum = 0;

  function gecmisEkle3() { d3.gecmis.push(JSON.stringify(d3.cols)); if (d3.gecmis.length > 80) d3.gecmis.shift(); }

  function normal3(cols) {
    let mx = Infinity, my = Infinity;
    for (const k in cols) if (cols[k].length) { const [x, y] = k.split(',').map(Number); mx = Math.min(mx, x); my = Math.min(my, y); }
    const m = new Map();
    for (const k in cols) { const [x, y] = k.split(',').map(Number); cols[k].forEach((b, i) => m.set(`${x - mx},${y - my},${i}`, b)); }
    return m;
  }
  function kontrol3() {
    const t = normal3(B.model), p = normal3(d3.cols);
    if (!p.size) return { sekil: 0, renk: 0 };
    let ortak = 0, tipOk = 0, renkOk = 0;
    for (const [k, b] of p) {
      const h = t.get(k); if (!h) continue;
      ortak++;
      if (h.t === b.t && (h.t !== 'C' || h.r === b.r)) { tipOk++; if (h.c === b.c) renkOk++; }
    }
    return { sekil: tipOk / (t.size + p.size - ortak), renk: tipOk ? renkOk / tipOk : 0 };
  }

  function ciz3() {
    const g = T.g;
    g.setTransform(T.d, 0, 0, T.d, 0, 0); g.clearRect(0, 0, T.w, T.h);
    const h = d3.hover;
    let hayalet = null, vurgu = null;
    if (h) {
      if (d3.arac === 'ekle') {
        const z = (d3.cols[h.x + ',' + h.y] || []).length;
        if (z < HM3) hayalet = { x: h.x, y: h.y, z, b: { t: d3.tip, c: d3.renk, r: d3.yon } };
      } else if (h.i >= 0) {
        const b = d3.cols[h.x + ',' + h.y][h.i];
        if (d3.arac !== 'cevir' || b.t === 'C')
          vurgu = { x: h.x, y: h.y, i: h.i, renk: d3.arac === 'sil' ? '#e53935' : d3.arac === 'boya' ? RENKLER[d3.renk] : '#1e88e5' };
      }
    }
    T.kayit = [];
    modelCiz(g, d3.cols, { N: N3, v: gorunum, a: T.a, ox: T.ox, oy: T.oy, zemin: true, hayalet, vurgu, kayit: T.kayit });
    // yön pusulası
    g.save(); g.font = 'bold 14px Arial Rounded MT Bold, Arial, sans-serif'; g.fillStyle = '#5b7da8'; g.textAlign = 'left';
    g.fillText(['Ön', 'Sağ', 'Arka', 'Sol'][gorunum] + ' taraftan bakıyorsun', 12, T.h - 12); g.restore();
  }

  function icinde(p, poly) {
    let ic = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [xi, yi] = poly[i], [xj, yj] = poly[j];
      if ((yi > p[1]) !== (yj > p[1]) && p[0] < (xj - xi) * (p[1] - yi) / (yj - yi) + xi) ic = !ic;
    }
    return ic;
  }

  function sec3(px, py) {
    for (let k = T.kayit.length - 1; k >= 0; k--) {
      const it = T.kayit[k];
      if (icinde([px, py], it.poly)) return { x: it.x, y: it.y, i: it.i };
    }
    const sx = (px - T.ox) / T.a, sy = (py - T.oy) / (T.a / 2);
    const X = Math.floor((sx + sy) / 2), Y = Math.floor((sy - sx) / 2);
    if (X < 0 || Y < 0 || X >= N3 || Y >= N3) return null;
    const [x, y] = dondur(X, Y, (4 - gorunum) % 4, N3);
    return { x, y, i: -1 };
  }

  function p3move(e) {
    const [px, py] = tuvalNokta(e);
    const h = sec3(px, py);
    const k = h ? `${h.x},${h.y},${h.i}` : '', o = d3.hover ? `${d3.hover.x},${d3.hover.y},${d3.hover.i}` : '';
    if (k !== o) { d3.hover = h; ciz3(); }
    $('#tuval').style.cursor = h ? 'pointer' : 'default';
  }

  function p3down(e) {
    const [px, py] = tuvalNokta(e);
    const h = sec3(px, py); d3.hover = h;
    if (!h) return;
    const key = h.x + ',' + h.y, yigin = d3.cols[key] || [];
    switch (d3.arac) {
      case 'ekle':
        if (yigin.length >= HM3) { ses('hata'); return; }
        gecmisEkle3();
        d3.cols[key] = yigin.concat([{ t: d3.tip, c: d3.renk, r: d3.tip === 'C' ? d3.yon : 0 }]);
        ses('koy'); break;
      case 'boya':
        if (h.i < 0 || yigin[h.i].c === d3.renk) return;
        gecmisEkle3(); yigin[h.i].c = d3.renk; ses('al'); break;
      case 'sil':
        if (h.i < 0) return;
        gecmisEkle3(); yigin.splice(h.i, 1); if (!yigin.length) delete d3.cols[key]; ses('sil'); break;
      case 'cevir':
        if (h.i < 0 || yigin[h.i].t !== 'C') { ses('hata'); return; }
        gecmisEkle3(); yigin[h.i].r ^= 1; ses('don'); break;
    }
    kontrol(); ciz3();
  }

  function panel3() {
    const p = $('#sekil-panel');
    p.innerHTML = `
      <div class="panel-baslik">Bloklar</div>
      <div class="palet blok" id="palet-blok"></div>
      <div class="yon-satir" id="yon-satir"><span>Çatı yönü</span><button id="yon-btn" class="btn kucuk">↻ Çevir</button></div>
      <div class="panel-baslik">Renk</div>
      <div class="renkler" id="r3"></div>
      <div class="panel-baslik">Araç</div>
      <div class="araclar" id="araclar">
        <button data-arac="ekle">➕ Ekle</button>
        <button data-arac="boya">🎨 Boya</button>
        <button data-arac="sil">🧽 Sil</button>
        <button data-arac="cevir">↻ Çevir</button>
      </div>
      <div class="arac-aciklama" id="arac-aciklama"></div>`;
    BLOK_TIPLERI.forEach(bt => {
      const b = document.createElement('button');
      b.className = 'palet-btn'; b.dataset.tip = bt.t;
      b.innerHTML = `<canvas></canvas><span>${bt.ad}</span>`;
      b.onclick = () => { d3.tip = bt.t; d3.arac = 'ekle'; ses('tik'); panel3Guncelle(); };
      $('#palet-blok').appendChild(b);
    });
    const rk = $('#r3');
    RENK_LISTE.forEach(c => {
      const b = document.createElement('button');
      b.className = 'renk'; b.style.background = RENKLER[c]; b.title = RENK_AD[c]; b.dataset.renk = c;
      b.onclick = () => { d3.renk = c; if (d3.arac !== 'boya') d3.arac = 'ekle'; ses('tik'); panel3Guncelle(); };
      rk.appendChild(b);
    });
    $('#yon-btn').onclick = () => { d3.yon ^= 1; ses('don'); panel3Guncelle(); };
    document.querySelectorAll('#araclar button').forEach(b => b.onclick = () => { d3.arac = b.dataset.arac; ses('tik'); panel3Guncelle(); });
    panel3Guncelle();
  }

  function panel3Guncelle() {
    document.querySelectorAll('#palet-blok .palet-btn').forEach(b => {
      b.classList.toggle('aktif', b.dataset.tip === d3.tip && d3.arac === 'ekle');
      blokSimgesi(b.querySelector('canvas'), { t: b.dataset.tip, c: d3.renk, r: b.dataset.tip === 'C' ? d3.yon : 0 });
    });
    document.querySelectorAll('#r3 .renk').forEach(b => b.classList.toggle('aktif', b.dataset.renk === d3.renk));
    document.querySelectorAll('#araclar button').forEach(b => b.classList.toggle('aktif', b.dataset.arac === d3.arac));
    $('#yon-satir').style.display = d3.tip === 'C' && d3.arac === 'ekle' ? '' : 'none';
    $('#arac-aciklama').textContent = {
      ekle: 'Bir kareye ya da bloğun üstüne tıkla: blok eklenir.',
      boya: 'Bir bloğa tıkla: seçili renge boyanır.',
      sil: 'Bir bloğa tıkla: silinir, üstündekiler aşağı iner.',
      cevir: 'Bir çatı bloğuna tıkla: yönü değişir.'
    }[d3.arac];
    if (T.g && B && B.tur === '3b') ciz3();
  }

  /* ================= ortak düğmeler ================= */
  function geriAl() {
    if (B.tur === '2b') {
      if (!d2.gecmis.length) return ses('hata');
      d2.sekiller = JSON.parse(d2.gecmis.pop()); d2.secili = -1; denetciGuncelle();
    } else {
      if (!d3.gecmis.length) return ses('hata');
      d3.cols = JSON.parse(d3.gecmis.pop());
    }
    ses('al'); kontrol(); ciz();
  }
  function temizle() {
    if (B.tur === '2b') { if (!d2.sekiller.length) return; gecmisEkle2(); d2.sekiller = []; d2.secili = -1; denetciGuncelle(); }
    else { if (!Object.keys(d3.cols).length) return; gecmisEkle3(); d3.cols = {}; }
    ses('sil'); kontrol(); ciz();
  }
  function gorunumDegistir(f) { gorunum = (gorunum + f + 4) % 4; ses('don'); d3.hover = null; hedefCiz(); ciz3(); }

  /* ---------- olaylar ---------- */
  const tv = $('#tuval');
  tv.addEventListener('pointerdown', e => { if (!B) return; B.tur === '2b' ? p2down(e) : p3down(e); });
  tv.addEventListener('pointermove', e => { if (!B) return; B.tur === '2b' ? p2move(e) : p3move(e); });
  tv.addEventListener('pointerup', () => { if (B && B.tur === '2b') p2up(); });
  tv.addEventListener('pointercancel', () => { if (B && B.tur === '2b') p2up(); });
  tv.addEventListener('pointerleave', () => { if (B && B.tur === '3b' && d3.hover) { d3.hover = null; ciz3(); } });

  addEventListener('keydown', e => {
    if (document.body.dataset.ekran !== 'ekran-oyun' || !B || bitti) return;
    const ctrl = e.ctrlKey || e.metaKey;
    if (ctrl && e.key.toLowerCase() === 'z') { e.preventDefault(); return geriAl(); }
    if (B.tur === '3b') {
      if (e.key === 'q' || e.key === 'Q') gorunumDegistir(-1);
      if (e.key === 'e' || e.key === 'E') gorunumDegistir(1);
      return;
    }
    const s = d2.sekiller[d2.secili]; if (!s) return;
    if (ctrl && e.key.toLowerCase() === 'd') { e.preventDefault(); return cogalt2(); }
    if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); return sil2(); }
    if (e.key === 'r' || e.key === 'R') return dondur2();
    const ok = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (ok) {
      e.preventDefault();
      const nx = sinirla(s.x + ok[0], 0, GW - s.w), ny = sinirla(s.y + ok[1], 0, GH - s.h);
      if (nx === s.x && ny === s.y) return;
      gecmisEkle2(); s.x = nx; s.y = ny; ses('tik'); kontrol(); ciz2();
    }
  });

  $('#basla').onclick = () => { ses('kazan'); secimGoster(BOLUMLER.findIndex(b => !kayit.yildiz[b.idx]) >= 0 ? BOLUMLER.find(b => !kayit.yildiz[b.idx]).kisim : 0); };
  $('#secim-giris').onclick = () => { ses('tik'); ekran('ekran-giris'); };
  $('#oyun-geri').onclick = () => { ses('tik'); secimGoster(B.kisim); };
  $('#geri-al').onclick = geriAl;
  $('#temizle').onclick = temizle;
  $('#don-sol').onclick = () => gorunumDegistir(-1);
  $('#don-sag').onclick = () => gorunumDegistir(1);
  $('#ipucu-btn').onclick = ipucu;
  $('#bitir-btn').onclick = bitir;
  $('#m-tekrar').onclick = () => bolumBaslat(B.idx);
  $('#m-bolumler').onclick = () => { $('#kazandi').classList.remove('acik'); secimGoster(B.kisim); };
  $('#m-sonraki').onclick = () => bolumBaslat(B.idx + 1);

  // test / öğretmen kancası: hedefi otomatik kur
  window.__su = {
    ac: i => bolumBaslat(i - 1),
    kur(liste) { d2.sekiller = liste.map(([t, x, y, w, h, r, c, d]) => ({ t, x, y, w, h, r: r || 0, c, d: !!d })); kontrol(); ciz(); return sonSonuc; },
    hedef: () => B.hedef,
    coz(renkli = true, kx = 1, ky = kx) {
      if (B.tur === '2b') { d2.sekiller = B.sekiller.map(s => ({ ...s, x: s.x * kx + 1, y: s.y * ky, w: s.w * kx, h: s.h * ky, c: renkli ? s.c : 'mavi' })); }
      else { d3.cols = {}; for (const k in B.model) { const [x, y] = k.split(',').map(Number); d3.cols[(x + 1) + ',' + (y + 1)] = B.model[k].map(b => ({ ...b, c: renkli ? b.c : 'mavi' })); } }
      kontrol(); ciz(); return sonSonuc;
    }
  };

  document.body.dataset.ekran = 'ekran-giris';
  // ?b=5 ile doğrudan bölüm aç (öğretmen kısayolu)
  const q = new URLSearchParams(location.search).get('b');
  if (q && BOLUMLER[+q - 1]) bolumBaslat(+q - 1);
})();
