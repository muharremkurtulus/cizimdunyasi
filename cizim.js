// Şekil Ustası — çizim yardımcıları (2B şekiller + 3B izometrik bloklar)

const RENKLER = {
  kirmizi: '#e53935', turuncu: '#fb8c00', sari: '#fdd835', yesil: '#43a047', mavi: '#1e88e5',
  mor: '#8e24aa', pembe: '#f06292', kahve: '#8d5524', beyaz: '#fafafa', siyah: '#37474f'
};
const RENK_AD = {
  kirmizi: 'Kırmızı', turuncu: 'Turuncu', sari: 'Sarı', yesil: 'Yeşil', mavi: 'Mavi',
  mor: 'Mor', pembe: 'Pembe', kahve: 'Kahverengi', beyaz: 'Beyaz', siyah: 'Siyah'
};
const RENK_LISTE = Object.keys(RENKLER);

function hexRgb(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
const RENK_RGB = RENK_LISTE.map(k => hexRgb(RENKLER[k]));
function ton(hex, f) {
  const [r, g, b] = hexRgb(hex);
  const m = f > 0 ? c => Math.round(c + (255 - c) * f) : c => Math.round(c * (1 + f));
  return `rgb(${m(r)},${m(g)},${m(b)})`;
}

function tuvalHazirla(cv, w, h) {
  const d = window.devicePixelRatio || 1;
  if (w == null) { const r = cv.getBoundingClientRect(); w = r.width; h = r.height; }
  cv.width = Math.max(1, Math.round(w * d)); cv.height = Math.max(1, Math.round(h * d));
  const g = cv.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0);
  return { g, w, h, d };
}

/* ================= 2B ================= */

const SEKIL_TIPLERI = [
  { t: 'kutu', ad: 'Kutu', c: 'kirmizi', w: 2, h: 2 },
  { t: 'silindir', ad: 'Silindir', c: 'turuncu', w: 2, h: 2 },
  { t: 'cati', ad: 'Çatı', c: 'yesil', w: 2, h: 2 },
  { t: 'kama', ad: 'Kama', c: 'mor', w: 2, h: 2 },
  { t: 'yarim', ad: 'Yarım', c: 'pembe', w: 2, h: 1 },
  { t: 'yildiz', ad: 'Yıldız', c: 'sari', w: 2, h: 2 },
];

const YILDIZ_NOKTA = (() => {
  const p = [];
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.42 : 1;
    p.push([Math.cos(a) * r, Math.sin(a) * r]);
  }
  const xs = p.map(q => q[0]), ys = p.map(q => q[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  return p.map(([x, y]) => [(x - x0) / (x1 - x0) - 0.5, (y - y0) / (y1 - y0) - 0.5]);
})();

// Şekil {t,x,y,w,h,r,c,d}: (x,y,w,h) dönmüş hâlin kapladığı kutu
function sekilYolu(g, s, u, ox, oy) {
  const cx = ox + (s.x + s.w / 2) * u, cy = oy + (s.y + s.h / 2) * u;
  const tek = s.r % 2 === 1;
  const W = (tek ? s.h : s.w) * u / 2, H = (tek ? s.w : s.h) * u / 2;
  const a = s.r * Math.PI / 2, co = Math.round(Math.cos(a)), si = Math.round(Math.sin(a));
  const P = (lx, ly) => [cx + lx * co - ly * si, cy + lx * si + ly * co];
  const poly = pts => { pts.forEach((q, i) => { const [x, y] = P(q[0], q[1]); i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.closePath(); };
  g.beginPath();
  switch (s.t) {
    case 'kutu': poly([[-W, -H], [W, -H], [W, H], [-W, H]]); break;
    case 'silindir': g.ellipse(cx, cy, s.w * u / 2, s.h * u / 2, 0, 0, Math.PI * 2); break;
    case 'cati': poly([[0, -H], [W, H], [-W, H]]); break;
    case 'kama': poly([[-W, -H], [W, H], [-W, H]]); break;
    case 'yarim': {
      const pts = [];
      for (let i = 0; i <= 36; i++) { const t = Math.PI + i * Math.PI / 36; pts.push([Math.cos(t) * W, H + Math.sin(t) * 2 * H]); }
      poly(pts); break;
    }
    case 'yildiz': poly(YILDIZ_NOKTA.map(([x, y]) => [x * 2 * W, y * 2 * H])); break;
  }
}

// Katılar boyanır, delikler hepsini keser (Tinkercad'deki "grupla" sonucu gibi)
function katmanaCiz(g, sekiller, u, ox, oy, cizgi) {
  g.save();
  for (const s of sekiller) {
    if (s.d) continue;
    sekilYolu(g, s, u, ox, oy);
    g.fillStyle = RENKLER[s.c]; g.fill();
    if (cizgi) { g.lineWidth = 1.5; g.lineJoin = 'round'; g.strokeStyle = ton(RENKLER[s.c], -0.3); g.stroke(); }
  }
  g.globalCompositeOperation = 'destination-out';
  for (const s of sekiller) { if (!s.d) continue; sekilYolu(g, s, u, ox, oy); g.fillStyle = '#000'; g.fill(); }
  g.restore();
}

const _katman = { cv: document.createElement('canvas') };
function katmanAl(w, h, d) {
  const cv = _katman.cv, W = Math.round(w * d), H = Math.round(h * d);
  if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
  const g = cv.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); g.setTransform(d, 0, 0, d, 0, 0);
  return { cv, g };
}

function sekilKutusu(sekiller) {
  const k = sekiller.filter(s => !s.d);
  const liste = k.length ? k : sekiller;
  if (!liste.length) return { x0: 0, y0: 0, x1: 1, y1: 1 };
  return {
    x0: Math.min(...liste.map(s => s.x)), y0: Math.min(...liste.map(s => s.y)),
    x1: Math.max(...liste.map(s => s.x + s.w)), y1: Math.max(...liste.map(s => s.y + s.h))
  };
}

function izgaraCiz(g, w, h, u, ox, oy) {
  g.fillStyle = '#eef5fd'; g.fillRect(0, 0, w, h);
  g.beginPath();
  for (let i = Math.floor(-ox / u); ox + i * u <= w; i++) { const x = Math.round(ox + i * u) + .5; g.moveTo(x, 0); g.lineTo(x, h); }
  for (let i = Math.floor(-oy / u); oy + i * u <= h; i++) { const y = Math.round(oy + i * u) + .5; g.moveTo(0, y); g.lineTo(w, y); }
  g.strokeStyle = '#c4d9f0'; g.lineWidth = 1; g.stroke();
}

// Hedef paneli / küçük resimler için: şekilleri kutuya sığdır
function hedef2BCiz(cv, sekiller, opt = {}) {
  const { g, w, h, d } = tuvalHazirla(cv, opt.w, opt.h);
  const izgara = opt.izgara !== false;
  const b = sekilKutusu(sekiller), m = izgara ? 1 : 0.3;
  const bw = b.x1 - b.x0 + 2 * m, bh = b.y1 - b.y0 + 2 * m;
  let u = Math.min(w / bw, h / bh);
  if (opt.enFazla) u = Math.min(u, opt.enFazla);
  const ox = (w - (b.x1 - b.x0) * u) / 2 - b.x0 * u, oy = (h - (b.y1 - b.y0) * u) / 2 - b.y0 * u;
  if (izgara) izgaraCiz(g, w, h, u, ox, oy);
  const L = katmanAl(w, h, d);
  katmanaCiz(L.g, sekiller, u, ox, oy, false);
  g.save(); g.shadowColor = 'rgba(0,0,0,.28)'; g.shadowBlur = 6; g.shadowOffsetY = 2;
  g.drawImage(L.cv, 0, 0, w, h); g.restore();
  return { u, ox, oy };
}

function sekilSimgesi(cv, tip, delik) {
  const { g, w, h } = tuvalHazirla(cv, 46, 40);
  const s = { t: tip.t, x: 0, y: 0, w: tip.w, h: tip.h, r: 0, c: tip.c, d: false };
  const u = Math.min((w - 8) / s.w, (h - 8) / s.h);
  const ox = (w - s.w * u) / 2, oy = (h - s.h * u) / 2;
  sekilYolu(g, s, u, ox, oy);
  if (delik) {
    g.fillStyle = deliDeseni(g); g.fill();
    g.setLineDash([4, 3]); g.strokeStyle = '#546e7a'; g.lineWidth = 1.5; g.stroke(); g.setLineDash([]);
  } else {
    g.fillStyle = RENKLER[s.c]; g.fill(); g.strokeStyle = ton(RENKLER[s.c], -0.3); g.lineWidth = 1.5; g.stroke();
  }
}

let _desenCv = null;
function deliDeseni(g) {
  if (!_desenCv) {
    _desenCv = document.createElement('canvas'); _desenCv.width = _desenCv.height = 10;
    const p = _desenCv.getContext('2d');
    p.fillStyle = 'rgba(120,144,156,.28)'; p.fillRect(0, 0, 10, 10);
    p.strokeStyle = 'rgba(69,90,100,.6)'; p.lineWidth = 2;
    p.beginPath(); p.moveTo(-2, 12); p.lineTo(12, -2); p.moveTo(-2, 2); p.lineTo(2, -2); p.moveTo(8, 12); p.lineTo(12, 8); p.stroke();
  }
  return g.createPattern(_desenCv, 'repeat');
}

/* ================= 3B (izometrik) ================= */

const BH = 1.15; // blok yüksekliği / a
const BLOK_TIPLERI = [
  { t: 'K', ad: 'Küp' }, { t: 'S', ad: 'Silindir' }, { t: 'C', ad: 'Çatı' }, { t: 'N', ad: 'Koni' }, { t: 'Y', ad: 'Küre' }
];

function izo(X, Y, z, a, ox, oy) { return [ox + (X - Y) * a, oy + (X + Y) * a / 2 - z * a * BH]; }

function dondur(x, y, v, N) {
  switch (((v % 4) + 4) % 4) {
    case 0: return [x, y];
    case 1: return [N - 1 - y, x];
    case 2: return [N - 1 - x, N - 1 - y];
    default: return [y, N - 1 - x];
  }
}

function blokCerceve(X, Y, z, a, ox, oy) {
  const P = (x, y, zz) => izo(x, y, zz, a, ox, oy);
  return [P(X, Y, z + 1), P(X + 1, Y, z + 1), P(X + 1, Y, z), P(X + 1, Y + 1, z), P(X, Y + 1, z), P(X, Y + 1, z + 1)];
}

function blokCiz(g, b, X, Y, z, v, a, ox, oy, alfa) {
  const P = (x, y, zz) => izo(x, y, zz, a, ox, oy);
  const base = RENKLER[b.c] || '#999';
  g.save();
  g.globalAlpha = alfa == null ? 1 : alfa;
  g.lineJoin = 'round'; g.lineWidth = Math.max(1, a / 30); g.strokeStyle = ton(base, -0.45);
  const poly = (pts, fill) => {
    g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath();
    g.fillStyle = fill; g.fill(); g.stroke();
  };
  const [cx, cb] = P(X + .5, Y + .5, z), ct = P(X + .5, Y + .5, z + 1)[1];
  const rx = Math.SQRT2 * 0.45 * a, ry = rx / 2;
  switch (b.t) {
    case 'K':
      poly([P(X, Y, z + 1), P(X + 1, Y, z + 1), P(X + 1, Y + 1, z + 1), P(X, Y + 1, z + 1)], ton(base, .28));
      poly([P(X, Y + 1, z + 1), P(X + 1, Y + 1, z + 1), P(X + 1, Y + 1, z), P(X, Y + 1, z)], base);
      poly([P(X + 1, Y, z + 1), P(X + 1, Y + 1, z + 1), P(X + 1, Y + 1, z), P(X + 1, Y, z)], ton(base, -.22));
      break;
    case 'S': {
      const gr = g.createLinearGradient(cx - rx, 0, cx + rx, 0);
      gr.addColorStop(0, ton(base, -.05)); gr.addColorStop(.35, ton(base, .18)); gr.addColorStop(1, ton(base, -.32));
      g.beginPath(); g.moveTo(cx - rx, ct); g.lineTo(cx - rx, cb); g.ellipse(cx, cb, rx, ry, 0, Math.PI, 0, true);
      g.lineTo(cx + rx, ct); g.closePath(); g.fillStyle = gr; g.fill(); g.stroke();
      g.beginPath(); g.ellipse(cx, ct, rx, ry, 0, 0, Math.PI * 2); g.fillStyle = ton(base, .3); g.fill(); g.stroke();
      break;
    }
    case 'N': {
      const gr = g.createLinearGradient(cx - rx, 0, cx + rx, 0);
      gr.addColorStop(0, ton(base, -.05)); gr.addColorStop(.35, ton(base, .2)); gr.addColorStop(1, ton(base, -.32));
      g.beginPath(); g.moveTo(cx, ct); g.lineTo(cx - rx, cb); g.ellipse(cx, cb, rx, ry, 0, Math.PI, 0, true);
      g.closePath(); g.fillStyle = gr; g.fill(); g.stroke();
      break;
    }
    case 'Y': {
      const [sx, sy] = P(X + .5, Y + .5, z + .5), R = 0.6 * a;
      g.beginPath(); g.ellipse(cx, cb, rx * .8, ry * .8, 0, 0, Math.PI * 2); g.fillStyle = 'rgba(0,0,0,.18)'; g.fill();
      const gr = g.createRadialGradient(sx - R * .35, sy - R * .4, R * .1, sx, sy, R);
      gr.addColorStop(0, ton(base, .55)); gr.addColorStop(.55, base); gr.addColorStop(1, ton(base, -.35));
      g.beginPath(); g.arc(sx, sy, R, 0, Math.PI * 2); g.fillStyle = gr; g.fill(); g.stroke();
      break;
    }
    case 'C': {
      const r = ((b.r || 0) + v) % 2;
      const A = P(X, Y, z), B = P(X + 1, Y, z), C = P(X + 1, Y + 1, z), D = P(X, Y + 1, z);
      if (r === 0) {
        const R0 = P(X, Y + .5, z + 1), R1 = P(X + 1, Y + .5, z + 1);
        poly([A, B, R1, R0], ton(base, -.1));
        poly([D, C, R1, R0], ton(base, .18));
        poly([B, C, R1], ton(base, -.25));
      } else {
        const R0 = P(X + .5, Y, z + 1), R1 = P(X + .5, Y + 1, z + 1);
        poly([A, D, R1, R0], ton(base, .1));
        poly([B, C, R1, R0], ton(base, -.18));
        poly([D, C, R1], base);
      }
      break;
    }
  }
  g.restore();
}

function zeminCiz(g, N, a, ox, oy, isaret) {
  const P = (x, y) => izo(x, y, 0, a, ox, oy);
  g.save();
  g.beginPath();
  [P(0, 0), P(N, 0), P(N, N), P(0, N)].forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]));
  g.closePath(); g.fillStyle = '#e8f1fb'; g.fill();
  g.beginPath();
  for (let i = 0; i <= N; i++) {
    let p = P(i, 0), q = P(i, N); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]);
    p = P(0, i); q = P(N, i); g.moveTo(p[0], p[1]); g.lineTo(q[0], q[1]);
  }
  g.strokeStyle = '#a9c8e8'; g.lineWidth = 1; g.stroke();
  g.beginPath();
  [P(0, 0), P(N, 0), P(N, N), P(0, N)].forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]));
  g.closePath(); g.strokeStyle = '#5b8fd6'; g.lineWidth = 2; g.stroke();
  if (isaret) { // hücre vurgusu
    const [X, Y] = isaret;
    g.beginPath();
    [P(X, Y), P(X + 1, Y), P(X + 1, Y + 1), P(X, Y + 1)].forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]));
    g.closePath(); g.fillStyle = 'rgba(33,150,243,.25)'; g.fill();
  }
  g.restore();
}

// cols: { "x,y": [ {t,c,r}, ... alttan üste ] }
// o: { N, v, a, ox, oy, zemin, hayalet:{x,y,z,b}, vurgu:{x,y,i,renk}, kayit:[] }
function modelCiz(g, cols, o) {
  const items = [];
  for (const k in cols) {
    const [x, y] = k.split(',').map(Number);
    const [X, Y] = dondur(x, y, o.v, o.N);
    cols[k].forEach((b, i) => items.push({ X, Y, z: i, b, x, y, i }));
  }
  let isaret = null;
  if (o.hayalet) {
    const h = o.hayalet, [X, Y] = dondur(h.x, h.y, o.v, o.N);
    items.push({ X, Y, z: h.z, b: h.b, hayalet: true });
    isaret = [X, Y];
  }
  if (o.zemin) zeminCiz(g, o.N, o.a, o.ox, o.oy, isaret);
  items.sort((p, q) => (p.X + p.Y) - (q.X + q.Y) || p.z - q.z);
  for (const it of items) {
    blokCiz(g, it.b, it.X, it.Y, it.z, o.v, o.a, o.ox, o.oy, it.hayalet ? 0.5 : 1);
    if (!it.hayalet && o.kayit) o.kayit.push({ poly: blokCerceve(it.X, it.Y, it.z, o.a, o.ox, o.oy), x: it.x, y: it.y, i: it.i });
  }
  if (o.vurgu) {
    const vu = o.vurgu, [X, Y] = dondur(vu.x, vu.y, o.v, o.N);
    const pts = blokCerceve(X, Y, vu.i, o.a, o.ox, o.oy);
    g.save(); g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath();
    g.lineWidth = 4; g.strokeStyle = vu.renk || '#ffeb3b'; g.setLineDash([7, 4]); g.stroke(); g.restore();
  }
}

function modelBoyut(cols) {
  let N = 1;
  for (const k in cols) { const [x, y] = k.split(',').map(Number); N = Math.max(N, x + 1, y + 1); }
  return N;
}

// Modeli verilen kutuya sığdır (hedef paneli, küçük resim)
function modelSigdir(cols, w, h, v, pay) {
  const N = modelBoyut(cols);
  const pts = [];
  [[0, 0], [N, 0], [N, N], [0, N]].forEach(([x, y]) => pts.push(izo(x, y, 0, 1, 0, 0)));
  for (const k in cols) {
    const [x, y] = k.split(',').map(Number), [X, Y] = dondur(x, y, v, N);
    cols[k].forEach((b, i) => pts.push(...blokCerceve(X, Y, i, 1, 0, 0)));
  }
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  const bx0 = Math.min(...xs), bx1 = Math.max(...xs), by0 = Math.min(...ys), by1 = Math.max(...ys);
  pay = pay == null ? 14 : pay;
  const a = Math.min((w - 2 * pay) / (bx1 - bx0), (h - 2 * pay) / (by1 - by0), 70);
  return { N, a, ox: w / 2 - (bx0 + bx1) / 2 * a, oy: h / 2 - (by0 + by1) / 2 * a };
}

function hedef3BCiz(cv, cols, v, opt = {}) {
  const { g, w, h } = tuvalHazirla(cv, opt.w, opt.h);
  if (opt.zeminRengi) { g.fillStyle = opt.zeminRengi; g.fillRect(0, 0, w, h); }
  const f = modelSigdir(cols, w, h, v, opt.pay);
  modelCiz(g, cols, { N: f.N, v, a: f.a, ox: f.ox, oy: f.oy, zemin: true });
  return f;
}

// İpucu: üstten görünüş — her karede kaç blok var
function ustGorunusCiz(cv, cols, v) {
  const { g, w, h } = tuvalHazirla(cv);
  g.fillStyle = 'rgba(255,255,255,.94)'; g.fillRect(0, 0, w, h);
  const f = modelSigdir(cols, w, h, v);
  // sadece zemin yüksekliğinde sığdır
  const N = f.N, pts = [[0, 0], [N, 0], [N, N], [0, N]].map(([x, y]) => izo(x, y, 0, 1, 0, 0));
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  const a = Math.min((w - 30) / (Math.max(...xs) - Math.min(...xs)), (h - 50) / (Math.max(...ys) - Math.min(...ys)), 60);
  const ox = w / 2 - (Math.min(...xs) + Math.max(...xs)) / 2 * a, oy = h / 2 + 10 - (Math.min(...ys) + Math.max(...ys)) / 2 * a;
  zeminCiz(g, N, a, ox, oy);
  for (const k in cols) {
    const [x, y] = k.split(',').map(Number), [X, Y] = dondur(x, y, v, N), yigin = cols[k];
    if (!yigin.length) continue;
    const ust = yigin[yigin.length - 1];
    const P = (xx, yy) => izo(xx, yy, 0, a, ox, oy);
    g.beginPath(); [P(X, Y), P(X + 1, Y), P(X + 1, Y + 1), P(X, Y + 1)].forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]));
    g.closePath(); g.fillStyle = RENKLER[ust.c]; g.fill(); g.strokeStyle = ton(RENKLER[ust.c], -.4); g.lineWidth = 1.5; g.stroke();
    const [mx, my] = P(X + .5, Y + .5);
    g.font = `bold ${Math.round(a * .55)}px Arial Rounded MT Bold, Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineWidth = 3; g.strokeStyle = '#fff'; g.strokeText(yigin.length, mx, my); g.fillStyle = '#1d2b44'; g.fillText(yigin.length, mx, my);
  }
  g.font = 'bold 15px Arial Rounded MT Bold, Arial, sans-serif'; g.textAlign = 'center'; g.fillStyle = '#1d2b44';
  g.fillText('Üstten bakış · sayı = kaç blok', w / 2, 16);
}

function blokSimgesi(cv, b) {
  const { g, w, h } = tuvalHazirla(cv, 50, 50);
  const cols = { '0,0': [b] };
  const f = modelSigdir(cols, w, h, 0, 4);
  modelCiz(g, cols, { N: 1, v: 0, a: f.a, ox: f.ox, oy: f.oy, zemin: false });
}
