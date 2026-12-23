/* =====================================================================
   DİNAMİK GEOMETRİ · 1) ÇEKİRDEK
   Nesneler, hesap, çizim. 1 birim = 1 cm, y ekseni yukarı bakar.
   Her nesne: {id, t: tür, p: [bağlı olduğu nesneler], ...}
   Bir bağlantı "7" (nesne) ya da "7:2" (çokgenin 2. kenarı) olabilir.
   Türetilen noktalar saklanmaz, bağlı oldukları nesnelerden hesaplanır.
   ===================================================================== */
(() => {
'use strict';
const DG = window.DG = {};
const R = Math.PI / 180, TAU = Math.PI * 2;
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sayi = (v, b = 2) => { let r = Math.round(v * 10 ** b) / 10 ** b; if (Object.is(r, -0)) r = 0; return String(r).replace('.', ',').replace('-', '−'); };
const RENK = {mavi: '#2346d8', kirmizi: '#d92d20', yesil: '#138a4b', turuncu: '#d9660f', mor: '#7a4fe0', turkuaz: '#0b8a8e', pembe: '#c5267a', siyah: '#141a3a'};
const ZRENK = {beyaz: '#ffffff', krem: '#fdf6e3', sari: '#fff7c2', yesil: '#e6f6ea', mavi: '#e6f0ff', tahta: '#17332b'};

/* ---------- durum ---------- */
const yeniSayfa = () => ({n: [], sira: 1, v: {ox: 0, oy: 0, s: 36}, zemin: 'kare', renk: 'beyaz', birim: false});
const S = DG.S = {sayfalar: [yeniSayfa()], no: 0, arac: 'sec', bekle: [], secili: [], ops: {}, yazi: 1, anim: 1, adim: null,
  aletler: {}, imlec: null, geri: [], ileri: [], w: 800, h: 600, gizliGoster: false, yapis: true, kutu: null, konu: null};
const P = () => S.sayfalar[S.no];
let memo = new Map(), dizin = null;
const bul = id => { if (!dizin) dizin = new Map(P().n.map(o => [String(o.id), o])); return dizin.get(String(id).split(':')[0]); };
const bayat = () => { memo = new Map(); dizin = null; };

/* ---------- düzlem hesabı ---------- */
const uz = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const N = (x, y) => ({k: 'nokta', x, y});
const L = (a, b, s) => uz(a, b) < 1e-9 ? null : ({k: 'dogru', a, b, s});
const iz = (g, q) => { const dx = g.b.x - g.a.x, dy = g.b.y - g.a.y; return ((q.x - g.a.x) * dx + (q.y - g.a.y) * dy) / (dx * dx + dy * dy); };
const ustunde = (g, t) => N(g.a.x + t * (g.b.x - g.a.x), g.a.y + t * (g.b.y - g.a.y));
const siniri = (g, t) => g.s === 'dogru' ? t : g.s === 'isin' ? Math.max(0, t) : Math.min(1, Math.max(0, t));
const yon = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
const don = (q, o, a) => { const c = Math.cos(a), s = Math.sin(a), x = q.x - o.x, y = q.y - o.y; return N(o.x + x * c - y * s, o.y + x * s + y * c); };
const ayna = (q, g) => { const f = ustunde(g, iz(g, q)); return N(2 * f.x - q.x, 2 * f.y - q.y); };
const aciOlc = (a, b, c) => { let d = Math.abs(yon(b, a) - yon(b, c)); return (d > Math.PI ? TAU - d : d) / R; };
const alan = p => Math.abs(p.reduce((t, a, i) => { const b = p[(i + 1) % p.length]; return t + a.x * b.y - b.x * a.y; }, 0)) / 2;
const cevre = p => p.reduce((t, a, i) => t + uz(a, p[(i + 1) % p.length]), 0);
const merkez = p => N(p.reduce((t, a) => t + a.x, 0) / p.length, p.reduce((t, a) => t + a.y, 0) / p.length);
const icinde = (q, p) => { let ic = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) if ((p[i].y > q.y) !== (p[j].y > q.y) && q.x < (p[j].x - p[i].x) * (q.y - p[i].y) / (p[j].y - p[i].y) + p[i].x) ic = !ic; return ic; };
const deger = v => { if (typeof v === 'string' && v[0] === '@'){ const o = bul(v.slice(1)); return o ? o.v : 0; } return +v || 0; };

function kesis(a, b){
  if (!a || !b) return [];
  const sinirli = (g, q) => { if (g.k !== 'dogru' || g.s === 'dogru') return true; const t = iz(g, q); return t > -1e-6 && (g.s === 'isin' || t < 1 + 1e-6); };
  let r = [];
  if (a.k === 'dogru' && b.k === 'dogru'){
    const dx = a.b.x - a.a.x, dy = a.b.y - a.a.y, ex = b.b.x - b.a.x, ey = b.b.y - b.a.y, d = dx * ey - dy * ex;
    if (Math.abs(d) > 1e-9 * Math.hypot(dx, dy) * Math.hypot(ex, ey)) r = [ustunde(a, ((b.a.x - a.a.x) * ey - (b.a.y - a.a.y) * ex) / d)];
  } else if (a.k === 'cember' && b.k === 'cember'){
    const d = uz(a, b), t = (a.r * a.r - b.r * b.r + d * d) / (2 * d), h = a.r * a.r - t * t;
    if (d > 1e-9 && h > -1e-9){ const q = Math.sqrt(Math.max(0, h)), ux = (b.x - a.x) / d, uy = (b.y - a.y) / d;
      r = [N(a.x + t * ux - q * uy, a.y + t * uy + q * ux), N(a.x + t * ux + q * uy, a.y + t * uy - q * ux)]; }
  } else {
    const c = a.k === 'cember' ? a : b, g = a.k === 'cember' ? b : a; if (c.k !== 'cember' || g.k !== 'dogru') return [];
    const t = iz(g, c), f = ustunde(g, t), h = c.r * c.r - uz(f, c) ** 2;
    if (h > -1e-9){ const q = Math.sqrt(Math.max(0, h)) / uz(g.a, g.b); r = [ustunde(g, t - q), ustunde(g, t + q)]; }
  }
  return r.map(q => sinirli(a, q) && sinirli(b, q) ? q : null);
}

/* ---------- türlerin hesabı: (nesne, bağlı şekiller) → şekil ---------- */
const birimV = (a, b) => { const d = uz(a, b) || 1; return {x: (b.x - a.x) / d, y: (b.y - a.y) / d}; };
const HES = DG.HES = {
  n: o => N(o.x, o.y),
  nu: (o, [g]) => g.k === 'dogru' ? ustunde(g, siniri(g, o.u)) : g.k === 'cember' ? N(g.x + g.r * Math.cos(o.u), g.y + g.r * Math.sin(o.u)) : null,
  kes: (o, [a, b]) => kesis(a, b)[o.i] || null,
  orta: (o, [a, b]) => N((a.x + b.x) / 2, (a.y + b.y) / 2),
  ayak: (o, [q, g]) => ustunde(g, iz(g, q)),
  /* düzgün çokgenin i. köşesi */
  dgn: (o, [a, b]) => { let q = b, o1 = a; for (let i = 1; i < o.i; i++){ const y = don(o1, q, -(Math.PI - TAU / o.k)); o1 = q; q = y; } return q; },
  /* AB'ye göre: u oranı kadar ileri, v kadar dik uzaklık */
  bagil: (o, [a, b]) => { const e = birimV(a, b); return N(a.x + o.u * (b.x - a.x) - o.v * e.y, a.y + o.u * (b.y - a.y) + o.v * e.x); },
  /* B merkezli, BA'ya eşit uzaklıkta */
  esit: (o, [b, a]) => don(a, b, o.a),
  uzak: (o, [a]) => N(a.x + deger(o.r) * Math.cos(o.a), a.y + deger(o.r) * Math.sin(o.a)),
  /* BA ışınından açı kadar dönmüş, sabit uzaklıkta */
  acili: (o, [a, b]) => { const y = yon(b, a) + deger(o.d) * R; return N(b.x + o.r * Math.cos(y), b.y + o.r * Math.sin(y)); },
  par: (o, [d, a, b]) => N(d.x + o.u * (b.x - a.x), d.y + o.u * (b.y - a.y)),
  vek: (o, [c, a, b]) => N(c.x + b.x - a.x, c.y + b.y - a.y),
  simet: (o, [q, a, b]) => { const m = N((a.x + b.x) / 2, (a.y + b.y) / 2), e = birimV(a, b); return ayna(q, L(m, N(m.x - e.y, m.y + e.x), 'dogru')); },
  /* dönüşüm görüntüsü */
  gor: (o, [q, g, h]) => { const s = o.can === undefined ? 1 : o.can; let r;
    if (o.d === 'yansi'){ r = g.k === 'nokta' ? N(2 * g.x - q.x, 2 * g.y - q.y) : ayna(q, g); }
    else if (o.d === 'otele') r = h ? N(q.x + h.x - g.x, q.y + h.y - g.y) : N(q.x + deger(o.dx), q.y + deger(o.dy));
    else if (o.d === 'dondur') return don(q, g, deger(o.a) * R * (S.canli === o.grup ? S.anim : 1));
    const f = S.canli === o.grup ? S.anim : s; return N(q.x + f * (r.x - q.x), q.y + f * (r.y - q.y)); },
  parca: (o, [a, b]) => L(a, b, 'parca'), isin: (o, [a, b]) => L(a, b, 'isin'), dogru: (o, [a, b]) => L(a, b, 'dogru'),
  dikme: (o, [q, g]) => L(q, N(q.x - (g.b.y - g.a.y), q.y + g.b.x - g.a.x), 'dogru'),
  paralel: (o, [q, g]) => L(q, N(q.x + g.b.x - g.a.x, q.y + g.b.y - g.a.y), 'dogru'),
  ortadik: (o, [a, b]) => { const m = N((a.x + b.x) / 2, (a.y + b.y) / 2); return L(m, N(m.x - (b.y - a.y), m.y + b.x - a.x), 'dogru'); },
  aciort: (o, [a, b, c]) => { const u = birimV(b, a), v = birimV(b, c); let x = u.x + v.x, y = u.y + v.y; if (Math.hypot(x, y) < 1e-9){ x = -u.y; y = u.x; } const d = Math.hypot(x, y); return L(b, N(b.x + 3 * x / d, b.y + 3 * y / d), 'isin'); },
  kenarort: (o, [a, b, c]) => L(a, N((b.x + c.x) / 2, (b.y + c.y) / 2), 'parca'),
  yuks: (o, [a, b, c]) => { const g = L(b, c, 'dogru'); if (!g) return null; const t = iz(g, a), f = ustunde(g, t); return {...(L(a, f, 'parca') || {}), t, taban: g}; },
  cember: (o, [a, b]) => ({k: 'cember', x: a.x, y: a.y, r: uz(a, b)}),
  cemberr: (o, [a]) => ({k: 'cember', x: a.x, y: a.y, r: Math.abs(deger(o.r))}),
  elips: (o, [a, b]) => ({k: 'elips', x: a.x, y: a.y, a: Math.abs(b.x - a.x), b: Math.abs(b.y - a.y)}),
  dilim: (o, [m, a, b]) => { const s = yon(m, a); let e = yon(m, b) - s; while (e <= 0) e += TAU; return {k: 'dilim', x: m.x, y: m.y, r: uz(m, a), s, e}; },
  yayc: o => ({k: 'dilim', x: o.x, y: o.y, r: o.r, s: o.s, e: o.e}),
  cokgen: (o, p) => ({k: 'cokgen', pts: p}),
  aci: (o, [a, b, c]) => ({k: 'aci', a, b, c, d: aciOlc(a, b, c)}),
  parantez: (o, [a, b]) => ({k: 'parantez', a, b}),
  karo: o => ({k: 'karo', pts: o.pts.map(([x, y]) => don(N(o.x + x * (o.ters ? -1 : 1), o.y + y), o, (o.a || 0) * R))}),
};
function geo(ref){
  if (ref === undefined || ref === null) return null;
  ref = String(ref); if (memo.has(ref)) return memo.get(ref);
  memo.set(ref, null);
  const [id, k] = ref.split(':'); let g = null;
  if (k !== undefined){ const c = geo(id); if (c && c.pts && c.pts[k]) g = L(c.pts[k], c.pts[(+k + 1) % c.pts.length], 'parca'); }
  else { const o = bul(id); if (o && HES[o.t]){ const p = (o.p || []).map(geo); if (p.every(Boolean)) g = HES[o.t](o, p); if (g && g.k === 'dogru' && !g.a) g = null; } }
  memo.set(ref, g); return g;
}
const noktaMi = o => !!o && ['n','nu','kes','orta','ayak','dgn','bagil','esit','uzak','acili','par','vek','simet','gor'].includes(o.t);
const cizgiMi = g => g && g.k === 'dogru';

/* ---------- adlar ---------- */
const HARF = [...'ABCDEFGHKLMNOPRSTUVYZ'];
function yeniAd(){ const v = new Set(P().n.map(o => o.ad)); for (let i = 0; ; i++) for (const h of HARF){ const a = h + (i ? '₀₁₂₃₄₅₆₇₈₉'[i] || i : ''); if (!v.has(a)) return a; } }
function dogruAd(){ const v = new Set(P().n.map(o => o.ad)); for (const h of 'defghkmnpqrstuv') if (!v.has(h)) return h; return ''; }
const ad = ref => { const o = bul(ref); if (!o) return '?'; const k = String(ref).split(':')[1];
  if (k !== undefined) return `${ad(o.p[+k])}${ad(o.p[(+k + 1) % o.p.length])}`; return o.ad || TURAD[o.t] || ''; };
const TURAD = {parca: 'doğru parçası', isin: 'ışın', dogru: 'doğru', cember: 'çember', cemberr: 'çember', cokgen: 'çokgen'};
/* inşa adımı ve panel başlığı için okunur ad */
function tanim(o){
  const p = (o.p || []).map(ad), h = p.join('');
  const m = {n: () => `${o.ad} noktası`, nu: () => `${o.ad}: şekil üzerinde nokta`, kes: () => `${o.ad}: kesişim noktası`, orta: () => `${o.ad}: [${h}] orta noktası`, ayak: () => `${o.ad}: dikme ayağı`,
    gor: () => `${o.ad}: ${{yansi: 'yansıma', otele: 'öteleme', dondur: 'dönme'}[o.d]} görüntüsü`,
    parca: () => `[${h}] doğru parçası`, isin: () => `[${h} ışını`, dogru: () => `${h} doğrusu`, dikme: () => `${p[0]} noktasından ${p[1]} için dikme`, paralel: () => `${p[0]} noktasından ${p[1]} için paralel`,
    ortadik: () => `[${h}] orta dikmesi`, aciort: () => `${h} açısının açıortayı`, kenarort: () => `${p[0]} köşesinden kenarortay`, yuks: () => `${p[0]} köşesinden yükseklik`,
    cember: () => `${p[0]} merkezli, ${p[1]} noktasından geçen çember`, cemberr: () => `${p[0]} merkezli, ${sayi(deger(o.r))} cm yarıçaplı çember`, elips: () => 'Elips', dilim: () => o.yay ? 'Çember yayı' : 'Daire dilimi', yayc: () => 'Pergel yayı',
    cokgen: () => o.p.length === 3 ? `${h} üçgeni` : `${h} çokgeni`, aci: () => `${h} açısı`, olcu: () => ({uzunluk: 'Uzunluk', alan: 'Alan', cevre: 'Çevre'}[o.ne] || 'Ölçü') + ' ölçümü', kaydirici: () => `${o.ad} kaydırıcısı`,
    yazi: () => 'Yazı', kesiry: () => 'Kesir yazısı', soru: () => 'Soru kutusu', parantez: () => 'Süslü parantez', kalem: () => 'Kalem çizgisi', karo: () => o.adi || 'Karo', fonk: () => `y = ${o.f}`, resim: () => 'Fotoğraf', model: () => DG.MODEL?.[o.m]?.ad || 'Model'};
  return m[o.t] ? m[o.t]() : o.ad ? `${o.ad} noktası` : 'Nesne';
}

/* ---------- nesne ekleme / silme / geri alma ---------- */
function ekle(t, p, oz = {}){
  const s = P(), o = {id: s.sira++, t, ...(p && p.length ? {p: p.map(String)} : {}), ...oz};
  if (noktaMi(o) && o.ad === undefined) o.ad = yeniAd();
  if (['dogru', 'dikme', 'paralel', 'ortadik'].includes(t) && o.ad === undefined) o.ad = dogruAd();
  s.n.push(o); bayat(); return o.id;
}
function bagimli(id){ const s = new Set([String(id)]); for (const o of P().n) if (o.p && o.p.some(q => s.has(q.split(':')[0]))) s.add(String(o.id)); else for (const k of ['r', 'a', 'd', 'dx', 'dy']) if (typeof o[k] === 'string' && o[k][0] === '@' && s.has(o[k].slice(1))) s.add(String(o.id)); return s; }
function sil(ids){
  const s = new Set(); ids.forEach(i => bagimli(i).forEach(x => s.add(x)));
  /* silinen şeklin başka yerde kullanılmayan köşeleri de gider */
  const kose = new Set(); P().n.forEach(o => { if (s.has(String(o.id)) && o.p && !noktaMi(o)) o.p.forEach(q => kose.add(q.split(':')[0])); });
  P().n = P().n.filter(o => !s.has(String(o.id)));
  for (let i = P().n.length - 1; i >= 0; i--){ const o = P().n[i]; if (kose.has(String(o.id)) && noktaMi(o) && !P().n.some(x => (x.p || []).some(q => q.split(':')[0] === String(o.id)))){ (o.p || []).forEach(q => kose.add(q.split(':')[0])); P().n.splice(i, 1); } }
  S.secili = S.secili.filter(i => P().n.some(o => o.id === i)); bayat();
}
const ozet = () => JSON.stringify({n: P().n, sira: P().sira, zemin: P().zemin});
let onceki = null;
function isaretle(){ onceki = {no: S.no, d: ozet()}; }
function bitir(){ if (onceki && onceki.no === S.no && onceki.d !== ozet()){ S.geri.push(onceki); if (S.geri.length > 80) S.geri.shift(); S.ileri = []; DG.degisti?.(); } onceki = null; bayat(); ciz(); DG.panelCiz?.(); }
function vazgec(){ if (onceki && onceki.no === S.no){ Object.assign(P(), JSON.parse(onceki.d)); } onceki = null; S.bekle = []; bayat(); ciz(); }
function islem(f){ isaretle(); const r = f(); bitir(); return r; }
function geriAl(ileri){
  const a = ileri ? S.ileri : S.geri, b = ileri ? S.geri : S.ileri, k = a.pop(); if (!k) return;
  if (!S.sayfalar[k.no]) return;
  S.no = k.no; b.push({no: k.no, d: ozet()}); Object.assign(P(), JSON.parse(k.d)); S.secili = []; S.bekle = []; bayat(); ciz(); DG.panelCiz?.(); DG.degisti?.();
}

/* ---------- sürükleme ---------- */
function yapistir(q){
  const z = P().zemin; if (!S.yapis || z === 'yok' || z === 'cizgili') return N(q.x, q.y);
  if (z === 'izometrik'){ const h = Math.sqrt(3) / 2, j = Math.round(q.x / h), y = Math.round(q.y - (j & 1) / 2) + (j & 1) / 2, x = j * h; return Math.hypot(x - q.x, y - q.y) < .3 ? N(x, y) : N(q.x, q.y); }
  const x = Math.round(q.x), y = Math.round(q.y); return Math.hypot(x - q.x, y - q.y) < .32 ? N(x, y) : N(q.x, q.y);
}
/* bir noktayı q konumuna taşır; taşınamıyorsa false */
function noktaTasi(o, q){
  const g = (o.p || []).map(geo);
  if (o.t === 'n'){ const y = yapistir(q); o.x = y.x; o.y = y.y; }
  else if (o.t === 'nu'){ if (!g[0]) return false; o.u = g[0].k === 'dogru' ? siniri(g[0], iz(g[0], q)) : Math.atan2(q.y - g[0].y, q.x - g[0].x); }
  else if (o.t === 'bagil'){ if (o.kv) return false; const y = yapistir(q), e = birimV(g[0], g[1]), d = uz(g[0], g[1]) || 1, dx = y.x - g[0].x, dy = y.y - g[0].y; if (!o.ku) o.u = (dx * e.x + dy * e.y) / d; o.v = -dx * e.y + dy * e.x; if (Math.abs(o.v) < .05) o.v = .05; }
  else if (o.t === 'esit') o.a = yon(g[0], q) - yon(g[0], g[1]);
  else if (o.t === 'uzak') o.a = yon(g[0], q);
  else if (o.t === 'acili'){ o.r = Math.max(.3, uz(g[1], q)); if (typeof o.d !== 'string' && !o.sabit) o.d = Math.round((yon(g[1], q) - yon(g[1], g[0])) / R + 720) % 360; }
  else if (o.t === 'par'){ const v = {k: 'dogru', a: g[0], b: N(g[0].x + g[2].x - g[1].x, g[0].y + g[2].y - g[1].y)}; o.u = Math.max(.05, iz(v, yapistir(q))); }
  else return false;
  bayat(); return true;
}
/* şekli taşımak = serbest köklerini taşımak */
function kokler(ids){ const s = new Set(), gez = r => { const o = bul(r); if (!o || s.has(o)) return; if (o.x !== undefined) s.add(o); (o.p || []).forEach(gez); }; ids.forEach(gez); return [...s]; }

/* ---------- görünüm ---------- */
const X = x => P().v.ox + x * P().v.s, Y = y => P().v.oy - y * P().v.s;
const dunya = (px, py) => N((px - P().v.ox) / P().v.s, (P().v.oy - py) / P().v.s);
function yakinlas(k, px = S.w / 2, py = S.h / 2){ const v = P().v, s = Math.min(400, Math.max(6, v.s * k)); v.ox = px - (px - v.ox) * s / v.s; v.oy = py - (py - v.oy) * s / v.s; v.s = s; ciz(); DG.degisti?.(); }
function sinirlar(){
  let a = 1e9, b = 1e9, c = -1e9, d = -1e9; const kat = (x, y) => { if (!Number.isFinite(x + y)) return; a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); };
  P().n.forEach(o => { if (o.gizli) return; const g = geo(o.id);
    if (g){ if (g.k === 'nokta') kat(g.x, g.y); else if (g.pts) g.pts.forEach(q => kat(q.x, q.y)); else if (g.k === 'cember' || g.k === 'dilim'){ kat(g.x - g.r, g.y - g.r); kat(g.x + g.r, g.y + g.r); } else if (g.k === 'elips'){ kat(g.x - g.a, g.y - g.b); kat(g.x + g.a, g.y + g.b); } else if (g.k === 'dogru'){ kat(g.a.x, g.a.y); if (g.s === 'parca') kat(g.b.x, g.b.y); } }
    else if (o.t === 'kalem') o.c.forEach(q => kat(q[0], q[1]));
    else if (o.x !== undefined){ const m = o.t === 'model' && DG.MODEL[o.m], sc = P().v.s; kat(o.x, o.y + (m ? 20 / sc : 0)); const w = o.w || (o.t === 'yazi' ? Math.max(...String(o.m).split('\n').map(q => q.length)) * YB(o.b || 20) * .58 / sc : 3), h = o.h || 1; kat(o.x + w + (m?.tasma?.(o, sc) || 0), o.y - h - (m ? 44 * S.yazi / sc : 0)); } });
  return a > c ? null : {x0: a, y0: b, x1: c, y1: d};
}
function ortala(){
  const b = sinirlar(), v = P().v; if (!b){ v.ox = S.w / 2; v.oy = S.h / 2; return ciz(); }
  const w = Math.max(1, b.x1 - b.x0), h = Math.max(1, b.y1 - b.y0);
  v.s = Math.min(S.w > 700 ? 64 : 44, Math.max(8, Math.min((S.w - 110) / w, (S.h - 130) / h)));
  v.ox = S.w / 2 - (b.x0 + b.x1) / 2 * v.s; v.oy = S.h / 2 + (b.y0 + b.y1) / 2 * v.s; ciz();
}

/* ---------- çizim (SVG metni) ---------- */
const tahta = () => P().renk === 'tahta';
const murekkep = () => tahta() ? '#f4f7f0' : '#141a3a';
const n1 = v => Math.round(v * 10) / 10;
const renkAc = r => tahta() && r === RENK.siyah ? '#f4f7f0' : tahta() && r === RENK.mavi ? '#8fb0ff' : tahta() && r === RENK.mor ? '#c3a8ff' : r;
const YB = b => b * S.yazi;
function metin(x, y, t, o = {}){
  const f = YB(o.b || 15), c = o.r || murekkep();
  return `<text x="${n1(x)}" y="${n1(y)}" font-size="${n1(f)}" font-weight="${o.k || 700}" text-anchor="${o.h || 'middle'}" dominant-baseline="${o.d || 'central'}" fill="${c}"${o.i ? ' font-style="italic"' : ''}${o.hale === false ? '' : ` stroke="${ZRENK[P().renk]}" stroke-width="4" stroke-linejoin="round" paint-order="stroke"`}>${esc(t)}</text>`;
}
/* doğru ve ışını görünen alana kırpar */
function uclar(g){
  let t0 = 0, t1 = 1; const p = {x: X(g.a.x), y: Y(g.a.y)}, q = {x: X(g.b.x), y: Y(g.b.y)};
  if (g.s !== 'parca'){ const d = Math.hypot(q.x - p.x, q.y - p.y) || 1, u = (S.w + S.h + Math.hypot(p.x - S.w / 2, p.y - S.h / 2)) / d; t1 = u; if (g.s === 'dogru') t0 = -u;
    /* görünür kenarlardan 14 px içeride bitir ki okları görünsün */
    const dx = q.x - p.x, dy = q.y - p.y, m = 14; let a = t0, b = t1;
    for (const [d1, k0, k1] of [[dx, m - p.x, S.w - m - p.x], [dy, m - p.y, S.h - m - p.y]]){ if (Math.abs(d1) < 1e-9) continue; const u0 = Math.min(k0 / d1, k1 / d1), u1 = Math.max(k0 / d1, k1 / d1); a = Math.max(a, u0); b = Math.min(b, u1); }
    if (a < b){ t0 = Math.max(t0, a); t1 = Math.min(t1, b); } }
  return [p.x + t0 * (q.x - p.x), p.y + t0 * (q.y - p.y), p.x + t1 * (q.x - p.x), p.y + t1 * (q.y - p.y)];
}
const okBasi = (x, y, a, c) => `<path d="M${n1(x)} ${n1(y)}L${n1(x - 11 * Math.cos(a - .4))} ${n1(y - 11 * Math.sin(a - .4))}L${n1(x - 11 * Math.cos(a + .4))} ${n1(y - 11 * Math.sin(a + .4))}Z" fill="${c}"/>`;
const yayYolu = (cx, cy, r, s, e) => { /* s başlangıç, e süpürme (dünya yönü: saat yönünün tersi) */
  if (e >= TAU - 1e-6) return `M${n1(cx + r)} ${n1(cy)}A${n1(r)} ${n1(r)} 0 1 0 ${n1(cx - r)} ${n1(cy)}A${n1(r)} ${n1(r)} 0 1 0 ${n1(cx + r)} ${n1(cy)}`;
  return `M${n1(cx + r * Math.cos(s))} ${n1(cy - r * Math.sin(s))}A${n1(r)} ${n1(r)} 0 ${e > Math.PI ? 1 : 0} 0 ${n1(cx + r * Math.cos(s + e))} ${n1(cy - r * Math.sin(s + e))}`; };
const VRENK = o => o.renk || ({cember: RENK.turuncu, cemberr: RENK.turuncu, elips: RENK.turuncu, dilim: RENK.turuncu, yayc: RENK.turuncu, dikme: RENK.mor, paralel: RENK.mor, ortadik: RENK.kirmizi, aciort: RENK.mor, kenarort: RENK.mor, yuks: RENK.mor, aci: RENK.yesil, fonk: RENK.kirmizi, olcu: RENK.siyah, yazi: RENK.siyah, kesiry: RENK.siyah, parantez: RENK.siyah, soru: RENK.mavi, kalem: RENK.siyah, kaydirici: RENK.turkuaz}[o.t] || RENK.mavi);
DG.VRENK = VRENK;

function olcuDeger(o){
  const g = geo(o.p[0]); if (!g) return null;
  if (o.ne === 'uzunluk') return g.k === 'dogru' ? uz(g.a, g.b) : g.k === 'cember' ? TAU * g.r : g.k === 'dilim' ? g.r * g.e : g.pts ? cevre(g.pts) : null;
  if (o.ne === 'cevre') return g.pts ? cevre(g.pts) : g.k === 'cember' ? TAU * g.r : g.k === 'dilim' ? g.r * (g.e + 2) : null;
  if (o.ne === 'yaricap') return g.r ?? null;
  return g.pts ? alan(g.pts) : g.k === 'cember' ? Math.PI * g.r ** 2 : g.k === 'dilim' ? g.r * g.r * g.e / 2 : g.k === 'elips' ? Math.PI * g.a * g.b : null;
}
function olcuMetni(o){ const v = olcuDeger(o); if (v === null) return ''; const h = ad(o.p[0]);
  const hh = String(o.p[0]).includes(':') ? h : (bul(o.p[0])?.p || []).map(ad).join('');
  return o.ne === 'uzunluk' ? `${geo(o.p[0]).k === 'dogru' ? `|${hh}| = ` : ''}${sayi(v)} cm` : o.ne === 'cevre' ? `Çevre = ${sayi(v)} cm` : o.ne === 'yaricap' ? `r = ${sayi(v)} cm` : `Alan = ${sayi(v)} cm²`; }
function olcuYeri(o){ const g = geo(o.p[0]); if (!g) return null; let x, y;
  if (g.k === 'dogru'){ x = (X(g.a.x) + X(g.b.x)) / 2; y = (Y(g.a.y) + Y(g.b.y)) / 2; const a = Math.atan2(Y(g.b.y) - Y(g.a.y), X(g.b.x) - X(g.a.x)); let nx = -Math.sin(a), ny = Math.cos(a); if (ny > 0 || (Math.abs(ny) < .1 && nx < 0)){ nx = -nx; ny = -ny; } x += nx * (16 + Math.abs(nx) * 26); y += ny * 16; }
  else if (g.pts){ const m = merkez(g.pts); x = X(m.x); y = Y(m.y) + (o.ne === 'cevre' ? 22 : 0); }
  else { x = X(g.x); y = Y(g.y) + (o.ne === 'cevre' || o.ne === 'uzunluk' ? 40 : 20); }
  return {x: x + (o.kx || 0) * P().v.s, y: y - (o.ky || 0) * P().v.s}; }

const CIZ = DG.CIZ = {};
const cizgiSt = (o, w) => `stroke="${renkAc(VRENK(o))}" stroke-width="${(o.kalin || 2.4) + (w || 0)}" stroke-linecap="round" stroke-linejoin="round"${o.kesik ? ` stroke-dasharray="${o.kesik === 2 ? '2 7' : '9 7'}"` : ''}`;
const dolgu = o => o.dolgu ? `fill="${o.dolgu}" fill-opacity="${o.sayd ?? .35}"` : 'fill="none"';
function cizgiCiz(o, g){
  const [a, b, c, d] = uclar(g), y = Math.atan2(d - b, c - a), r = renkAc(VRENK(o));
  let s = `<line x1="${n1(a)}" y1="${n1(b)}" x2="${n1(c)}" y2="${n1(d)}" ${cizgiSt(o)}/>`;
  if (g.s !== 'parca') s += okBasi(c, d, y, r); if (g.s === 'dogru') s += okBasi(a, b, y + Math.PI, r);
  if (g.s === 'dogru' && o.ad && !o.adGizli) s += metin(c - 26 * Math.cos(y) + 15 * Math.sin(y), d - 26 * Math.sin(y) - 15 * Math.cos(y), o.ad, {i: 1, r});
  if (g.s === 'parca' && o.es){ const mx = (a + c) / 2, my = (b + d) / 2; for (let i = 0; i < o.es; i++){ const k = (i - (o.es - 1) / 2) * 6, px = mx + k * Math.cos(y), py = my + k * Math.sin(y); s += `<line x1="${n1(px - 8 * Math.sin(y))}" y1="${n1(py + 8 * Math.cos(y))}" x2="${n1(px + 8 * Math.sin(y))}" y2="${n1(py - 8 * Math.cos(y))}" stroke="${r}" stroke-width="2.4"/>`; } }
  return s;
}
const dikKare = (q, u, v, c) => { const k = 13, p = [[u.x * k, u.y * k], [(u.x + v.x) * k, (u.y + v.y) * k], [v.x * k, v.y * k]].map(([x, y]) => `${n1(X(q.x) + x)} ${n1(Y(q.y) - y)}`); return `<path d="M${p.join('L')}" fill="none" stroke="${c}" stroke-width="2"/>`; };
['parca', 'isin', 'dogru', 'dikme', 'paralel', 'aciort', 'kenarort'].forEach(t => CIZ[t] = (o, g) => cizgiCiz(o, g));
CIZ.dikme = (o, g) => { let s = cizgiCiz(o, g); const h = geo(o.p[1]); if (h){ const f = kesis(g, {...h, s: 'dogru'})[0]; if (f) s += dikKare(f, birimV(h.a, h.b), birimV(g.a, g.b), renkAc(VRENK(o))); } return s; };
CIZ.ortadik = (o, g) => { const a = geo(o.p[0]), b = geo(o.p[1]); return cizgiCiz({kesik: 1, ...o}, g) + dikKare(g.a, birimV(a, b), birimV(g.a, g.b), renkAc(VRENK(o))); };
CIZ.yuks = (o, g) => { let s = ''; if (g.t < 0 || g.t > 1){ const u = g.t < 0 ? g.taban.a : g.taban.b; s += `<line x1="${n1(X(u.x))}" y1="${n1(Y(u.y))}" x2="${n1(X(g.b.x))}" y2="${n1(Y(g.b.y))}" stroke="${renkAc(VRENK(o))}" stroke-width="1.8" stroke-dasharray="6 6"/>`; }
  if (!g.a) return s; const e = birimV(g.taban.a, g.taban.b), w = g.t > .85 && g.t <= 1 ? -1 : 1; return s + cizgiCiz(o, g) + dikKare(g.b, {x: e.x * w, y: e.y * w}, birimV(g.b, g.a), renkAc(VRENK(o))); };
CIZ.cember = CIZ.cemberr = (o, g) => `<circle cx="${n1(X(g.x))}" cy="${n1(Y(g.y))}" r="${n1(g.r * P().v.s)}" ${dolgu(o)} ${cizgiSt(o)}/>`;
CIZ.elips = (o, g) => `<ellipse cx="${n1(X(g.x))}" cy="${n1(Y(g.y))}" rx="${n1(g.a * P().v.s)}" ry="${n1(g.b * P().v.s)}" ${dolgu(o)} ${cizgiSt(o)}/>`;
CIZ.dilim = CIZ.yayc = (o, g) => { const cx = X(g.x), cy = Y(g.y), d = yayYolu(cx, cy, g.r * P().v.s, g.s, g.e); return o.yay || o.t === 'yayc' ? `<path d="${d}" fill="none" ${cizgiSt(o)}/>` : `<path d="${d}L${n1(cx)} ${n1(cy)}Z" ${dolgu(o)} ${cizgiSt(o)}/>`; };
CIZ.cokgen = CIZ.karo = (o, g) => { let s = `<path d="M${g.pts.map(q => `${n1(X(q.x))} ${n1(Y(q.y))}`).join('L')}Z" ${dolgu(o)} ${cizgiSt(o)}/>`; if (o.yaz){ const m = o.t === 'karo' ? merkez(g.pts) : merkez(g.pts); s += metin(X(m.x), Y(m.y), o.yaz, {hale: false, r: '#141a3a', i: /x/.test(o.yaz)}); } return s; };
CIZ.aci = (o, g) => { const r0 = o.boy || 26, c = renkAc(VRENK(o)), a1 = yon(g.b, g.a), a2 = yon(g.b, g.c); let s = a1, e = a2 - a1; while (e < 0) e += TAU; if (e > Math.PI){ s = a2; e = TAU - e; } if (o.dis){ s += e; e = TAU - e; }
  const d = o.dis ? 360 - g.d : g.d, cx = X(g.b.x), cy = Y(g.b.y), m = s + e / 2; let t = '';
  if (Math.abs(d - 90) < .05) t = `<path d="M${n1(cx + 17 * Math.cos(s))} ${n1(cy - 17 * Math.sin(s))}l${n1(17 * Math.cos(s + e))} ${n1(-17 * Math.sin(s + e))}L${n1(cx + 17 * Math.cos(s + e))} ${n1(cy - 17 * Math.sin(s + e))}" fill="none" stroke="${c}" stroke-width="2.2"/>`;
  else for (let i = 0; i < (o.es || 1); i++) t += `<path d="${yayYolu(cx, cy, r0 + i * 5, s, e)}${i ? '' : `L${n1(cx)} ${n1(cy)}Z`}" fill="${i ? 'none' : c}" fill-opacity=".16" stroke="${c}" stroke-width="2.2"/>`;
  if (!o.adGizli){ const k = r0 + (d < 30 ? 34 : 20) * Math.max(1, S.yazi * .8); t += metin(cx + k * Math.cos(m), cy - k * Math.sin(m), o.yaz || `${sayi(d, o.on ?? 0)}°`, {b: 14, r: c}); } return t; };
CIZ.olcu = o => { const y = olcuYeri(o), m = olcuMetni(o); return y && m ? metin(y.x, y.y, m, {b: 14, r: renkAc(VRENK(o))}) : ''; };
CIZ.kaydirici = o => { const x = X(o.x), y = Y(o.y), w = 150, t = (o.v - o.min) / (o.max - o.min || 1), c = VRENK(o); return metin(x, y - 20, `${o.ad} = ${sayi(o.v)}`, {h: 'start', b: 14, r: c}) + `<line x1="${n1(x)}" y1="${n1(y)}" x2="${n1(x + w)}" y2="${n1(y)}" stroke="${c}" stroke-opacity=".35" stroke-width="6" stroke-linecap="round"/><circle cx="${n1(x + w * t)}" cy="${n1(y)}" r="10" fill="${c}" stroke="#fff" stroke-width="2.5"/>`; };
CIZ.yazi = o => String(o.m).split('\n').map((s, i) => metin(X(o.x), Y(o.y) + i * YB(o.b || 20) * 1.3, s, {b: o.b || 20, h: 'start', r: renkAc(VRENK(o)), k: 600})).join('');
const kesirCiz = (x, y, t, p, q, b, r) => { const f = YB(b), w = Math.max(String(p).length, String(q).length) * f * .62 + 6, tw = t ? String(t).length * f * .72 + 4 : 0; return (t ? metin(x, y, t, {b: b * 1.25, h: 'start', r}) : '') + metin(x + tw + w / 2, y - f * .68, p, {b, r}) + `<line x1="${n1(x + tw)}" y1="${n1(y)}" x2="${n1(x + tw + w)}" y2="${n1(y)}" stroke="${r}" stroke-width="2.4"/>` + metin(x + tw + w / 2, y + f * .72, q, {b, r}); };
CIZ.kesiry = o => kesirCiz(X(o.x), Y(o.y), o.tam, o.pay, o.payda, o.b || 22, renkAc(VRENK(o)));
CIZ.soru = o => { const w = Math.max(54, (o.ac ? String(o.m).length : 1) * YB(18) * .62 + 24), h = YB(18) + 20, c = VRENK(o); return `<rect x="${n1(X(o.x))}" y="${n1(Y(o.y) - h / 2)}" width="${n1(w)}" height="${n1(h)}" rx="9" fill="${o.ac ? '#e6f6ea' : '#fff7c2'}" stroke="${o.ac ? RENK.yesil : c}" stroke-width="2.4"/>` + metin(X(o.x) + w / 2, Y(o.y), o.ac ? o.m : '?', {b: 18, hale: false, r: '#141a3a'}); };
CIZ.parantez = (o, g) => { const x1 = X(g.a.x), y1 = Y(g.a.y), x2 = X(g.b.x), y2 = Y(g.b.y), d = Math.hypot(x2 - x1, y2 - y1), a = Math.atan2(y2 - y1, x2 - x1) / R, h = 15 * (o.ters ? -1 : 1), q = Math.min(14, d / 5), c = renkAc(VRENK(o));
  const u = (a + 360) % 360, dik = u > 90 && u < 270 ? 180 : 0, my = -h * 1.1 - 13 * Math.sign(h) * S.yazi;
  return `<g transform="translate(${n1(x1)} ${n1(y1)}) rotate(${n1(a)})"><path d="M0 ${-4 * Math.sign(h)}Q0 ${-h} ${q} ${-h}L${n1(d / 2 - q)} ${-h}Q${n1(d / 2)} ${-h} ${n1(d / 2)} ${n1(-h * 1.6)}Q${n1(d / 2)} ${-h} ${n1(d / 2 + q)} ${-h}L${n1(d - q)} ${-h}Q${n1(d)} ${-h} ${n1(d)} ${-4 * Math.sign(h)}" fill="none" stroke="${c}" stroke-width="2.4"/><g transform="translate(${n1(d / 2)} ${n1(my - 6 * Math.sign(h))}) rotate(${dik})">${metin(0, 0, o.m || `${sayi(uz(g.a, g.b))} cm`, {b: 15, r: c})}</g></g>`; };
CIZ.kalem = o => { if (!o.c.length) return ''; const q = o.c.map(([x, y]) => `${n1(X(x))} ${n1(Y(y))}`); return `<path d="M${q.length > 1 ? q.join('L') : q[0] + 'l.1 0'}" fill="none" stroke="${renkAc(VRENK(o))}" stroke-width="${o.kalin || 3}" stroke-linecap="round" stroke-linejoin="round"${o.fosfor ? ' stroke-opacity=".4"' : ''}/>`; };
CIZ.resim = o => `<image href="${esc(o.src)}" x="${n1(X(o.x))}" y="${n1(Y(o.y))}" width="${n1(o.w * P().v.s)}" height="${n1(o.h * P().v.s)}" opacity="${o.sol ?? 1}" preserveAspectRatio="none"/>`;
CIZ.fonk = o => { const f = DG.ifade?.(o.f); if (!f) return ''; let d = '', ac = false; for (let px = 0; px <= S.w; px += 3){ const y = f(dunya(px, 0).x), py = Y(y); if (!Number.isFinite(py) || py < -3000 || py > 3000 + S.h){ ac = false; continue; } d += `${ac ? 'L' : 'M'}${px} ${n1(py)}`; ac = true; }
  const xs = dunya(S.w * .72, 0).x, ys = Y(f(xs)); return `<path d="${d}" fill="none" ${cizgiSt(o)}/>` + (ys > 20 && ys < S.h - 20 ? metin(X(xs) + 12, ys - 14, `y = ${o.f}`, {h: 'start', b: 14, r: renkAc(VRENK(o))}) : ''); };
CIZ.model = o => { const m = DG.MODEL[o.m]; if (!m) return ''; const s = P().v.s; return `<g transform="translate(${n1(X(o.x))} ${n1(Y(o.y))})">${m.ciz(o, o.w * s, o.h * s)}</g>`; };
function noktaCiz(o, g){
  const c = o.renk ? renkAc(o.renk) : murekkep(), serbest = ['n', 'nu', 'bagil', 'esit', 'uzak', 'acili', 'par'].includes(o.t), r = (o.boy || 5) * (S.yazi > 1.3 ? 1.25 : 1);
  return `<circle cx="${n1(X(g.x))}" cy="${n1(Y(g.y))}" r="${r}" fill="${serbest ? c : ZRENK[P().renk]}" stroke="${serbest ? ZRENK[P().renk] : c}" stroke-width="${serbest ? 1.5 : 2.4}"/>`;
}
/* ad etiketi, şeklin dışına doğru yazılır */
function etiket(o, g){
  if (!o.ad || o.adGizli) return ''; let a = Math.PI / 2 + .5;
  if (o.ey !== undefined) a = o.ey; else { const c = P().n.find(x => x.t === 'cokgen' && x.p.includes(String(o.id))), cg = c && geo(c.id); if (cg){ const m = merkez(cg.pts); if (uz(m, g) > 1e-6) a = yon(m, g); } }
  const k = 17 * Math.max(1, S.yazi * .85), ek = P().zemin === 'eksen' && o.koor !== false ? `(${sayi(g.x)}; ${sayi(g.y)})` : ''; const x = X(g.x) + k * Math.cos(a), y = Y(g.y) - k * Math.sin(a);
  return metin(x, y, o.ad + ek, {h: ek ? (Math.cos(a) < -.2 ? 'end' : 'start') : 'middle', b: ek ? 14 : 16});
}

function zeminCiz(){
  const {s, ox, oy} = P().v, z = P().zemin, c = tahta() ? '#ffffff' : '#2346d8'; let t = `<rect width="${S.w}" height="${S.h}" fill="${ZRENK[P().renk]}"/>`;
  if (z === 'yok') return t;
  const adim = s < 14 ? 5 : 1, k = s * adim, x0 = ((ox % k) + k) % k, y0 = ((oy % k) + k) % k;
  if (z === 'nokta'){ let d = ''; for (let x = x0; x < S.w; x += k) for (let y = y0; y < S.h; y += k) d += `M${n1(x)} ${n1(y)}h.01`; return t + `<path d="${d}" stroke="${c}" stroke-opacity=".5" stroke-width="3.4" stroke-linecap="round"/>`; }
  if (z === 'izometrik'){ const h = k * Math.sqrt(3) / 2; let d = ''; for (let j = Math.floor(-ox / h); ox + j * h < S.w; j++){ const x = ox + j * h, b = (((oy - (j & 1) * k / 2) % k) + k) % k; for (let y = b; y < S.h; y += k) d += `M${n1(x)} ${n1(y)}h.01`; } return t + `<path d="${d}" stroke="${c}" stroke-opacity=".5" stroke-width="3.4" stroke-linecap="round"/>`; }
  let d = ''; if (z !== 'cizgili') for (let x = x0; x < S.w; x += k) d += `M${n1(x)} 0V${S.h}`; for (let y = y0; y < S.h; y += k) d += `M0 ${n1(y)}H${S.w}`;
  t += `<path d="${d}" stroke="${c}" stroke-opacity="${tahta() ? .2 : .13}"/>`;
  if (z === 'eksen'){ const m = murekkep(), yx = Math.min(S.h - 14, Math.max(14, oy)), xx = Math.min(S.w - 14, Math.max(24, ox)); let e = '', g = s < 14 ? 5 : s < 26 ? 2 : 1;
    if (oy > 0 && oy < S.h) t += `<path d="M6 ${n1(oy)}H${S.w - 6}" stroke="${m}" stroke-width="2"/>` + okBasi(S.w - 4, oy, 0, m) + metin(S.w - 14, oy - 16, 'x', {i: 1}); if (ox > 0 && ox < S.w) t += `<path d="M${n1(ox)} 6V${S.h - 6}" stroke="${m}" stroke-width="2"/>` + okBasi(ox, 4, -Math.PI / 2, m) + metin(ox + 16, 14, 'y', {i: 1});
    for (let i = Math.ceil(-ox / s / g) * g; ox + i * s < S.w - 20; i += g) if (i) e += metin(ox + i * s, yx + 13, sayi(i), {b: 11.5, k: 600}); for (let i = Math.ceil((oy - S.h) / s / g) * g; oy - i * s > 20; i += g) if (i) e += metin(xx - 8, oy - i * s, sayi(i), {b: 11.5, k: 600, h: 'end'});
    t += e; if (ox > 0 && oy > 0 && ox < S.w && oy < S.h) t += metin(ox - 9, oy + 13, '0', {b: 11.5, k: 600}); }
  return t;
}
function nesneler(){
  let ls = P().n; if (S.adim !== null) ls = ls.slice(0, S.adim);
  let alt = '', cizgi = '', nokta = '', yazi = '';
  for (const o of ls){
    if (o.gizli && !S.gizliGoster) continue;
    const g = geo(o.id); let s = '';
    if (noktaMi(o)){ if (g){ const k = o.gizli ? ' opacity=".3"' : ''; nokta += `<g${k}>${noktaCiz(o, g)}</g>`; yazi += `<g${k}>${etiket(o, g)}</g>`; } continue; }
    if (HES[o.t] && !g) continue;
    try { s = CIZ[o.t] ? CIZ[o.t](o, g) : ''; } catch(e){ console.error(o.t, e); }
    if (o.gizli) s = `<g opacity=".3">${s}</g>`;
    if (['resim', 'model', 'karo'].includes(o.t) || (g && (g.pts || o.dolgu))) alt += s; else if (['olcu', 'aci'].includes(o.t)) yazi = s + yazi; else cizgi += s;
  }
  return alt + cizgi + nokta + yazi;
}
function birimCiz(){ const s = P().v.s, x = S.w - 40 - s, y = S.h - 30, m = murekkep(); return `<path d="M${n1(x)} ${y - 7}v14M${n1(x)} ${y}h${n1(s)}M${n1(x + s)} ${y - 7}v14" stroke="${m}" stroke-width="2.4" fill="none"/>` + metin(x + s / 2, y - 16, '1 cm', {b: 13}); }

let bekleyen = 0;
function ciz(){ if (!bekleyen) bekleyen = requestAnimationFrame(cizHemen); }
function cizHemen(){
  cancelAnimationFrame(bekleyen); bekleyen = 0; const svg = DG.svg; if (!svg) return; bayat();
  svg.innerHTML = zeminCiz() + nesneler() + (P().birim ? birimCiz() : '') + (DG.ustCiz?.() || ''); DG.cizildi?.();
}
/* yalnız şekil: dışa aktarma için. {w, h, zemin} */
function resimSvg({zemin = true, pay = 30} = {}){
  const b = sinirlar(), v = {...P().v}, w = S.w, h = S.h, sec = S.secili; S.secili = [];
  if (b){ S.w = Math.max(120, Math.ceil((b.x1 - b.x0) * v.s + 2 * pay + 50)); S.h = Math.max(100, Math.ceil((b.y1 - b.y0) * v.s + 2 * pay + 40)); P().v.ox = pay + 25 - b.x0 * v.s; P().v.oy = pay + 20 + b.y1 * v.s; }
  bayat(); const ic = (zemin ? zeminCiz() : `<rect width="${S.w}" height="${S.h}" fill="${ZRENK[P().renk]}"/>`) + nesneler(), r = {w: S.w, h: S.h, ic};
  S.w = w; S.h = h; P().v = v; S.secili = sec; bayat();
  r.svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${r.w} ${r.h}" width="${r.w}" height="${r.h}" font-family="Inter,Arial,sans-serif">${ic}</svg>`; return r;
}

Object.assign(DG, {R, TAU, RENK, ZRENK, esc, sayi, yeniSayfa, P, bul, bayat, uz, N, L, iz, ustunde, siniri, yon, don, ayna, aciOlc, alan, cevre, merkez, icinde, deger, kesis, geo, noktaMi, cizgiMi, ad, tanim, yeniAd, ekle, bagimli, sil, isaretle, bitir, vazgec, islem, geriAl, yapistir, noktaTasi, kokler, X, Y, dunya, yakinlas, sinirlar, ortala, metin, kesirCiz, yayYolu, okBasi, murekkep, n1, uclar, ciz, cizHemen, resimSvg, olcuDeger, olcuMetni, olcuYeri, renkAc, YB, birimV});
})();
