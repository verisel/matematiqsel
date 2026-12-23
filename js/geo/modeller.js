/* =====================================================================
   DİNAMİK GEOMETRİ · 2) MODELLER
   DG.MODEL[ad] = {ad, boy: [en, boy] cm, v: varsayılan ayarlar,
                   ayar: panelde görünen ayarlar, ciz(o, w, h) → SVG,
                   tikla(o, x, y, w, h) → true ise değişti}
   ===================================================================== */
(() => {
'use strict';
const DG = window.DG, {metin, sayi, n1, RENK, R, TAU, YB, esc} = DG;
const M = DG.MODEL = {};
const INK = '#141a3a', renkler = [RENK.mavi, RENK.turuncu, RENK.yesil, RENK.pembe, RENK.mor, RENK.turkuaz, RENK.kirmizi, '#b58900'];
const T = (x, y, t, o = {}) => metin(x, y, t, {hale: false, r: INK, ...o});
const zt = (x, y, t, o = {}) => metin(x, y, t, o);            // zemin üstündeki yazı
const kare = (x, y, w, h, f, o = '') => `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}" fill="${f}" stroke="${INK}" stroke-width="1.8" ${o}/>`;
const cz = (x1, y1, x2, y2, o = '') => `<line x1="${n1(x1)}" y1="${n1(y1)}" x2="${n1(x2)}" y2="${n1(y2)}" stroke="${DG.murekkep()}" stroke-width="2" ${o}/>`;
const S_ = (k, ad, min, max) => ({k, ad, tur: 'sayi', min, max}), SEC = (k, ad, d) => ({k, ad, tur: 'secim', d}), ONAY = (k, ad) => ({k, ad, tur: 'onay'}), METIN = (k, ad) => ({k, ad, tur: 'metin'});
const kesirRenk = o => o.renk || RENK.mavi;
const secM = (o, i) => (o.sec || []).includes(i);
const cevirSec = (o, i) => { o.sec = o.sec || []; o.sec = secM(o, i) ? o.sec.filter(x => x !== i) : [...o.sec, i]; return true; };

/* ---------- kesirler ---------- */
const kesirYaz = (o, w, h) => o.yazili === false ? '' : (() => { const p = (o.sec || []).length, f = YB(20), x = w / 2 - f * .4; return DG.kesirCiz(x, h + f * 1.35, '', p, o.payda, 20, DG.murekkep()); })();
const kesirAyar = [S_('payda', 'Payda (eş parça)', 1, 24), S_('adet', 'Bütün sayısı', 1, 4), ONAY('yazili', 'Kesri yaz')];
M.daire = {ad: 'Kesir dairesi', boy: [5, 5], v: {payda: 4, adet: 1, sec: [0], yazili: true}, ayar: kesirAyar, oran: o => o.adet,
  ciz(o, w, h){ let s = ''; const bw = w / o.adet, r = Math.min(bw, h) / 2 - 3;
    for (let a = 0; a < o.adet; a++) for (let i = 0; i < o.payda; i++){ const j = a * o.payda + i, cx = bw * (a + .5), cy = h / 2, a0 = -Math.PI / 2 + i * TAU / o.payda, a1 = a0 + TAU / o.payda, f = secM(o, j) ? kesirRenk(o) : '#fff';
      s += o.payda === 1 ? `<circle cx="${n1(cx)}" cy="${n1(cy)}" r="${n1(r)}" fill="${f}" stroke="${INK}" stroke-width="1.8"/>` : `<path d="M${n1(cx)} ${n1(cy)}L${n1(cx + r * Math.cos(a0))} ${n1(cy + r * Math.sin(a0))}A${n1(r)} ${n1(r)} 0 ${o.payda < 2 ? 1 : 0} 1 ${n1(cx + r * Math.cos(a1))} ${n1(cy + r * Math.sin(a1))}Z" fill="${f}" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>`; }
    return s + kesirYaz(o, w, h); },
  tikla(o, x, y, w, h){ const bw = w / o.adet, a = Math.floor(x / bw), dx = x - bw * (a + .5), dy = y - h / 2; if (a < 0 || a >= o.adet || Math.hypot(dx, dy) > Math.min(bw, h) / 2) return false; let t = Math.atan2(dy, dx) + Math.PI / 2; if (t < 0) t += TAU; return cevirSec(o, a * o.payda + Math.floor(t / TAU * o.payda)); }};
M.serit = {ad: 'Kesir şeridi', boy: [8, 1.2], v: {payda: 5, adet: 1, sec: [0, 1], yazili: true}, ayar: kesirAyar,
  ciz(o, w, h){ let s = ''; const ah = h / o.adet; for (let a = 0; a < o.adet; a++) for (let i = 0; i < o.payda; i++) s += kare(i * w / o.payda, a * ah, w / o.payda, ah - (o.adet > 1 ? 5 : 0), secM(o, a * o.payda + i) ? kesirRenk(o) : '#fff'); return s + kesirYaz(o, w, h); },
  tikla: (o, x, y, w, h) => cevirSec(o, Math.min(o.adet - 1, Math.floor(y / h * o.adet)) * o.payda + Math.min(o.payda - 1, Math.floor(x / w * o.payda)))};
M.dikd = {ad: 'Kesir dikdörtgeni', boy: [5, 4], v: {sat: 3, sut: 4, payda: 12, sec: [0, 1, 2, 3, 4], yazili: true}, ayar: [S_('sat', 'Satır', 1, 12), S_('sut', 'Sütun', 1, 12), ONAY('yazili', 'Kesri yaz')],
  ciz(o, w, h){ o.payda = o.sat * o.sut; let s = ''; for (let i = 0; i < o.payda; i++) s += kare((i % o.sut) * w / o.sut, Math.floor(i / o.sut) * h / o.sat, w / o.sut, h / o.sat, secM(o, i) ? kesirRenk(o) : '#fff'); return s + kesirYaz(o, w, h); },
  tikla: (o, x, y, w, h) => cevirSec(o, Math.min(o.sat - 1, Math.floor(y / h * o.sat)) * o.sut + Math.min(o.sut - 1, Math.floor(x / w * o.sut)))};
M.duvar = {ad: 'Kesir duvarı', boy: [12, 8], v: {payda: 8, sec: []}, ayar: [S_('payda', 'Son satır', 2, 16)],
  ciz(o, w, h){ let s = ''; const r = o.payda, ah = h / r; for (let q = 1; q <= r; q++) for (let i = 0; i < q; i++){ const c = renkler[(q - 1) % 8], d = secM(o, q * 100 + i); s += kare(i * w / q, (q - 1) * ah, w / q, ah, c, `fill-opacity="${d ? 1 : .22}"`); if (w / q > 26) s += T((i + .5) * w / q, (q - .5) * ah, q === 1 ? '1' : `1/${q}`, {b: Math.min(15, ah * .5 / S1()), r: d ? '#fff' : INK}); } return s; },
  tikla(o, x, y, w, h){ const q = Math.floor(y / h * o.payda) + 1; return cevirSec(o, q * 100 + Math.min(q - 1, Math.floor(x / w * q))); }};
const S1 = () => DG.S.yazi;
M.carpma = {ad: 'Alan modeliyle çarpma', boy: [6, 6], v: {p1: 2, q1: 3, p2: 3, q2: 4}, ayar: [S_('p1', '1. pay', 0, 12), S_('q1', '1. payda', 1, 12), S_('p2', '2. pay', 0, 12), S_('q2', '2. payda', 1, 12)],
  ciz(o, w, h){ let s = kare(0, 0, w, h, '#fff'); const a = Math.min(o.p1, o.q1), b = Math.min(o.p2, o.q2); s += `<rect width="${n1(w * a / o.q1)}" height="${n1(h)}" fill="${RENK.mavi}" fill-opacity=".35"/><rect width="${n1(w)}" height="${n1(h * b / o.q2)}" fill="${RENK.turuncu}" fill-opacity=".45"/>`;
    for (let i = 1; i < o.q1; i++) s += `<path d="M${n1(i * w / o.q1)} 0V${n1(h)}" stroke="${INK}" stroke-width="1.6"/>`; for (let i = 1; i < o.q2; i++) s += `<path d="M0 ${n1(i * h / o.q2)}H${n1(w)}" stroke="${INK}" stroke-width="1.6"/>`; s += kare(0, 0, w, h, 'none');
    const f = YB(20), y = h + f * 1.5, m = DG.murekkep(); let x = w / 2 - f * 4; s += DG.kesirCiz(x, y, '', o.p1, o.q1, 20, m) + zt(x + f * 1.9, y, '×') + DG.kesirCiz(x + f * 2.6, y, '', o.p2, o.q2, 20, m) + zt(x + f * 4.6, y, '=') + DG.kesirCiz(x + f * 5.3, y, '', o.p1 * o.p2, o.q1 * o.q2, 20, m); return s; }};

/* ---------- sayı doğrusu ---------- */
const gost = (v, o) => { if (o.bicim === 'kesir' && o.bol > 1){ const p = Math.round(v * o.bol), q = o.bol; if (p % q === 0) return sayi(p / q); return (p < 0 ? '−' : '') + Math.abs(p) + '/' + q; } return sayi(v, 3); };
M.sayid = {ad: 'Sayı doğrusu', boy: [14, 2], v: {min: -5, max: 5, adim: 1, bol: 1, bicim: 'ondalik', isaret: [2], atla: ''}, ayar: [S_('min', 'En küçük', -1000, 1000), S_('max', 'En büyük', -1000, 1000), S_('adim', 'Aralık', .01, 500), S_('bol', 'Aralığı böl', 1, 20), SEC('bicim', 'Yazım', {ondalik: 'Ondalık', kesir: 'Kesir'}), METIN('atla', 'Atlamalar (ör. 0 3 -2)')],
  ciz(o, w, h){ if (o.max <= o.min) o.max = o.min + 1; const y = h * .6, x = v => 24 + (v - o.min) / (o.max - o.min) * (w - 48), ad = Math.max(o.adim, (o.max - o.min) / 100), n = Math.round((o.max - o.min) / ad), m = DG.murekkep(), sik = Math.ceil(n / Math.max(1, (w - 48) / (YB(13) * 2.6)));
    let s = cz(4, y, w - 4, y) + DG.okBasi(w, y, 0, m) + DG.okBasi(0, y, Math.PI, m);
    for (let i = 0; i <= n; i++){ const v = o.min + i * ad; s += cz(x(v), y - 9, x(v), y + 9); if (i % sik === 0) s += zt(x(v), y + 9 + YB(13) * .8, sayi(v, 3), {b: 13}); if (i < n) for (let j = 1; j < o.bol; j++) s += cz(x(v + j * ad / o.bol), y - 5, x(v + j * ad / o.bol), y + 5, 'stroke-opacity=".6"'); }
    (o.isaret || []).forEach(v => { if (v < o.min - 1e-9 || v > o.max + 1e-9) return; s += `<circle cx="${n1(x(v))}" cy="${n1(y)}" r="7" fill="${o.renk || RENK.kirmizi}" stroke="#fff" stroke-width="2"/>` + zt(x(v), y - 22, gost(v, o), {b: 14, r: DG.renkAc(o.renk || RENK.kirmizi)}); });
    const at = String(o.atla || '').split(/\s+/).filter(Boolean).map(q => parseFloat(q.replace(',', '.').replace('−', '-'))).filter(Number.isFinite); if (at.length > 1){ let k = at[0]; at.slice(1).forEach((d, i) => { const a = x(k), b = x(k + d), r = Math.min(Math.abs(b - a) / 2, 44), c = d < 0 ? RENK.kirmizi : RENK.yesil; s += `<path d="M${n1(a)} ${n1(y - 8)}Q${n1((a + b) / 2)} ${n1(y - 2 * r - 8)} ${n1(b)} ${n1(y - 8)}" fill="none" stroke="${c}" stroke-width="2.6"/>` + DG.okBasi(b, y - 6, Math.atan2(2 * r, (b - a) / 2), c) + zt((a + b) / 2, y - r - 22, (d > 0 ? '+' : '') + sayi(d), {b: 14, r: c}); k += d; }); }
    return s; },
  tikla(o, x, y, w){ const k = o.adim / o.bol, v = Math.round((o.min + (x - 24) / (w - 48) * (o.max - o.min) - o.min) / k) * k + o.min; if (v < o.min - 1e-9 || v > o.max + 1e-9) return false; const q = Math.round(v * 1e6) / 1e6; o.isaret = o.isaret || []; o.isaret = o.isaret.some(z => Math.abs(z - q) < 1e-6) ? o.isaret.filter(z => Math.abs(z - q) > 1e-6) : [...o.isaret, q]; return true; }};

/* ---------- veri grafiği ---------- */
const veri = m => String(m || '').split(/[,;\n]/).map(s => s.trim().match(/^(.*?)[\s:=]+(-?\d+(?:\.\d+)?)$/)).filter(Boolean).map(m => ({a: m[1], v: Math.max(0, +m[2])}));
M.grafik = {ad: 'Veri grafiği', boy: [10, 7], v: {tur: 'sutun', baslik: 'En sevilen meyve', veri: 'Elma 8, Armut 5, Muz 12, Kiraz 9', deger: true}, ayar: [SEC('tur', 'Grafik', {sutun: 'Sütun', cizgi: 'Çizgi', daire: 'Daire', nokta: 'Nokta', histogram: 'Histogram'}), METIN('baslik', 'Başlık'), METIN('veri', 'Veri (ad sayı, ad sayı…)'), ONAY('deger', 'Değerleri yaz')],
  ciz(o, w, h){ const d = veri(o.veri), en = Math.max(1, ...d.map(q => q.v)), top = d.reduce((t, q) => t + q.v, 0) || 1; let s = `<rect width="${n1(w)}" height="${n1(h)}" rx="10" fill="#fff" stroke="#c9cfe6"/>` + T(w / 2, 20, o.baslik, {b: 16}); if (!d.length) return s + T(w / 2, h / 2, 'Veri girin: Elma 8, Armut 5', {k: 500});
    if (o.tur === 'daire'){ const r = Math.min(w * .5, h - 50) / 2, cx = r + 18, cy = h / 2 + 14; let a = -Math.PI / 2; d.forEach((q, i) => { const e = Math.min(TAU - 1e-4, q.v / top * TAU), b = a + e; s += `<path d="M${n1(cx)} ${n1(cy)}L${n1(cx + r * Math.cos(a))} ${n1(cy + r * Math.sin(a))}A${n1(r)} ${n1(r)} 0 ${e > Math.PI ? 1 : 0} 1 ${n1(cx + r * Math.cos(b))} ${n1(cy + r * Math.sin(b))}Z" fill="${renkler[i % 8]}" stroke="#fff" stroke-width="2"/>`; if (o.deger && e > .3) s += T(cx + r * .64 * Math.cos(a + e / 2), cy + r * .64 * Math.sin(a + e / 2), sayi(e / R, 0) + '°', {r: '#fff', b: 13}); const ly = 50 + i * YB(13) * 1.7; s += `<rect x="${n1(2 * r + 38)}" y="${n1(ly - 6)}" width="13" height="13" rx="3" fill="${renkler[i % 8]}"/>` + T(2 * r + 57, ly, `${q.a}: ${sayi(q.v)}`, {h: 'start', b: 13, k: 600}); a = b; }); return s; }
    const x0 = 44, y0 = h - 34, gw = w - x0 - 14, gh = y0 - 44, k = 10 ** Math.floor(Math.log10(en)), ad = [.1, .2, .5, 1, 2].map(q => q * k).find(q => en / q <= 7) || k, ust = Math.ceil(en / ad) * ad, bw = gw / d.length;
    for (let v = 0; v <= ust + 1e-9; v += ad){ const y = y0 - v / ust * gh; s += `<path d="M${x0} ${n1(y)}H${n1(x0 + gw)}" stroke="#d5daee"/>` + T(x0 - 8, y, sayi(v), {h: 'end', b: 12, k: 600}); }
    const nk = d.map((q, i) => [x0 + bw * (i + .5), y0 - q.v / ust * gh]);
    d.forEach((q, i) => { const [x, y] = nk[i], hs = o.tur === 'histogram'; if (o.tur === 'sutun' || hs) s += `<rect x="${n1(x - bw * (hs ? .5 : .32))}" y="${n1(y)}" width="${n1(bw * (hs ? 1 : .64))}" height="${n1(y0 - y)}" fill="${hs ? RENK.mavi : renkler[i % 8]}" ${hs ? 'stroke="#fff"' : 'rx="3"'}/>`; if (o.tur === 'nokta') for (let j = 1; j <= Math.min(q.v, 40); j++) s += `<circle cx="${n1(x)}" cy="${n1(y0 - (j - .5) / ust * gh)}" r="${n1(Math.min(7, gh / ust / 2.3))}" fill="${RENK.mavi}"/>`; if (o.deger && o.tur !== 'nokta') s += T(x, y - 11, sayi(q.v), {b: 13}); s += T(x, y0 + 15, q.a, {b: 12, k: 600}); });
    if (o.tur === 'cizgi') s += `<path d="M${nk.map(q => q.map(n1).join(' ')).join('L')}" fill="none" stroke="${RENK.kirmizi}" stroke-width="2.6"/>` + nk.map(q => `<circle cx="${n1(q[0])}" cy="${n1(q[1])}" r="5" fill="${RENK.kirmizi}"/>`).join('');
    return s + `<path d="M${x0} ${n1(y0 - gh)}V${n1(y0)}H${n1(x0 + gw)}" fill="none" stroke="${INK}" stroke-width="2"/>`; }};

/* ---------- birim küp yapısı ---------- */
const kupAt = (o, x, y) => (o.k[y] || [])[x] || 0;
const kupGeom = (o, w, h) => { const n = o.n, u = Math.min(w / (n * 2 * .866), (h) / (n + Math.max(3, o.mx || 3) + .2)), oy = h - n * u, ox = w / 2; return {u, p: (x, y, z) => [ox + (x - y) * u * .866, oy + (x + y) * u * .5 - z * u]}; };
const yol = p => 'M' + p.map(q => q.map(n1).join(' ')).join('L') + 'Z';
M.kup = {ad: 'Birim küp yapısı', boy: [7, 7], tasma: (o, s) => o.gor ? (60 + 2 * o.n * Math.max(11, kupGeom(o, o.w * s, o.h * s).u * .42)) / s : 0, v: {n: 4, mx: 4, k: [[3, 2, 1, 0], [2, 1, 0, 0], [1, 0, 0, 0], [0, 0, 0, 0]], kip: 'ekle', gor: true}, ayar: [SEC('kip', 'Dokununca', {ekle: 'Küp ekle', cikar: 'Küp çıkar'}), S_('n', 'Taban', 2, 6), ONAY('gor', 'Görünümleri göster')],
  ciz(o, w, h){ const {u, p} = kupGeom(o, w, h), n = o.n; let s = '', top = 0; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) s += `<path d="${yol([p(x, y, 0), p(x + 1, y, 0), p(x + 1, y + 1, 0), p(x, y + 1, 0)])}" fill="#eef1fb" stroke="#aeb6d6"/>`;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++){ const k = kupAt(o, x, y); top += k; for (let z = 0; z < k; z++) s += `<g stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"><path d="${yol([p(x, y + 1, z), p(x + 1, y + 1, z), p(x + 1, y + 1, z + 1), p(x, y + 1, z + 1)])}" fill="#f5b942"/><path d="${yol([p(x + 1, y, z), p(x + 1, y + 1, z), p(x + 1, y + 1, z + 1), p(x + 1, y, z + 1)])}" fill="#d9860f"/><path d="${yol([p(x, y, z + 1), p(x + 1, y, z + 1), p(x + 1, y + 1, z + 1), p(x, y + 1, z + 1)])}" fill="#ffe08a"/></g>`; }
    s += zt(p(n / 2, n, 0)[0] - 22, p(n / 2, n, 0)[1] + 18, 'ön', {b: 13}) + zt(p(n, n / 2, 0)[0] + 24, p(n, n / 2, 0)[1] + 18, 'sağ', {b: 13}) + zt(w / 2, h + 30, `${top} birimküp`, {b: 15});
    if (o.gor){ const b = Math.max(11, u * .42), g = (gx, ad, f) => { let t = zt(gx + n * b / 2, -12, ad, {b: 13}); const H = Math.max(n, o.mx); for (let r = 0; r < (ad === 'Üst' ? n : H); r++) for (let c = 0; c < n; c++) t += `<rect x="${n1(gx + c * b)}" y="${n1(r * b)}" width="${n1(b)}" height="${n1(b)}" fill="${f(c, ad === 'Üst' ? r : H - 1 - r) ? '#f5b942' : '#fff'}" stroke="#8b93b5"/>`; return t; };
      const mx = (c, y) => Math.max(...Array.from({length: n}, (_, i) => y ? kupAt(o, i, c) : kupAt(o, c, i))), a = w + 24, k = n * b + 18, yy = Math.max(n, o.mx) * b + 40, alt = q => `<g transform="translate(0 ${n1(yy)})">${q}</g>`; s += g(a, 'Ön', (c, z) => mx(c) > z) + g(a + k, 'Üst', (c, r) => kupAt(o, c, r) > 0) + alt(g(a, 'Sol', (c, z) => mx(c, 1) > z) + g(a + k, 'Sağ', (c, z) => mx(n - 1 - c, 1) > z)); }
    return s; },
  tikla(o, mx, my, w, h){ const {p} = kupGeom(o, w, h), n = o.n, ic = q => DG.icinde({x: mx, y: my}, q.map(([x, y]) => ({x, y}))); 
    for (let y = n - 1; y >= 0; y--) for (let x = n - 1; x >= 0; x--) for (let z = kupAt(o, x, y); z >= 0; z--){ const ust = ic([p(x, y, z), p(x + 1, y, z), p(x + 1, y + 1, z), p(x, y + 1, z)]) && z === kupAt(o, x, y), yan = z > 0 && (ic([p(x, y + 1, z - 1), p(x + 1, y + 1, z - 1), p(x + 1, y + 1, z), p(x, y + 1, z)]) || ic([p(x + 1, y, z - 1), p(x + 1, y + 1, z - 1), p(x + 1, y + 1, z), p(x + 1, y, z)]));
      if (!ust && !yan) continue; while (o.k.length <= y) o.k.push([]); let q = kupAt(o, x, y); q += o.kip === 'cikar' ? -1 : 1; if (q < 0 || q > 6) return false; o.k[y][x] = q; o.mx = Math.max(4, ...o.k.flat().map(v => v || 0)); return true; }
    return false; }};

/* ---------- üç boyutlu cisimler ----------
   Hepsi dışbükey: yüzleri köşe listesidir. Görünmeyen ayrıtlar kesik çizilir. */
const CISIM = {kup: 'Küp', kareprizma: 'Kare prizma', dikdprizma: 'Dikdörtgenler prizması', ucgenprizma: 'Üçgen prizma', cokprizma: 'Düzgün çokgen prizma', egik: 'Eğik prizma', silindir: 'Silindir', koni: 'Koni', kesikkoni: 'Kesik koni', karepiramit: 'Kare piramit', ucgenpiramit: 'Üçgen piramit', kure: 'Küre'};
DG.CISIM = CISIM;
function govde(o){
  const {c, a, b, y: hh} = o; let n = 4, alt = [], k = 1, kay = 0, duz = false; const dik = (x, z) => [[-x, -z], [x, -z], [x, z], [-x, z]].map(q => [q[0] / 2, q[1] / 2]), cok = (n, r) => Array.from({length: n}, (_, i) => [r * Math.cos(TAU * i / n + Math.PI / 2 + Math.PI / n), r * Math.sin(TAU * i / n + Math.PI / 2 + Math.PI / n)]);
  let H = hh; if (c === 'kup'){ alt = dik(a, a); H = a; } else if (c === 'kareprizma') alt = dik(a, a); else if (c === 'dikdprizma') alt = dik(a, b); else if (c === 'egik'){ alt = dik(a, b); kay = a * .45; } else if (c === 'karepiramit'){ alt = dik(a, a); k = 0; }
  else if (c === 'ucgenprizma') alt = cok(3, a / Math.sqrt(3)); else if (c === 'ucgenpiramit'){ alt = cok(3, a / Math.sqrt(3)); k = 0; } else if (c === 'cokprizma') alt = cok(o.n || 6, a / 2 / Math.sin(Math.PI / (o.n || 6))); else { alt = cok(60, a); duz = true; k = c === 'koni' ? 0 : c === 'kesikkoni' ? (o.b || a / 2) / a : 1; }
  n = alt.length; const v = alt.map(([x, z]) => [x, -H / 2, z]); let yz = [Array.from({length: n}, (_, i) => i)];
  if (k){ alt.forEach(([x, z]) => v.push([x * k + kay, H / 2, z * k])); yz.push(Array.from({length: n}, (_, i) => n + i)); for (let i = 0; i < n; i++) yz.push([i, (i + 1) % n, n + (i + 1) % n, n + i]); }
  else { v.push([0, H / 2, 0]); for (let i = 0; i < n; i++) yz.push([i, (i + 1) % n, n]); }
  return {v, yz, duz, H, n, k};
}
const hacimMetni = o => { const p = Math.PI, {c, a, b, y: h} = o, n = o.n || 6, A3 = Math.sqrt(3) / 4 * a * a, t = {kup: [a ** 3, 6 * a * a], kareprizma: [a * a * h, 2 * a * a + 4 * a * h], dikdprizma: [a * b * h, 2 * (a * b + a * h + b * h)], ucgenprizma: [A3 * h, 2 * A3 + 3 * a * h], egik: [a * b * h], silindir: [p * a * a * h, 2 * p * a * (a + h)], koni: [p * a * a * h / 3, p * a * (a + Math.hypot(a, h))],
    kesikkoni: [p * h * (a * a + a * b + b * b) / 3, p * (a * a + b * b + (a + b) * Math.hypot(a - b, h))], karepiramit: [a * a * h / 3, a * a + 2 * a * Math.hypot(h, a / 2)], ucgenpiramit: [A3 * h / 3, A3 + 1.5 * a * Math.hypot(h, a / 2 / Math.sqrt(3))], kure: [4 / 3 * p * a ** 3, 4 * p * a * a]}; const K = n * a * a / 4 / Math.tan(p / n); t.cokprizma = [K * h, 2 * K + n * a * h];
  const [V, Y] = t[c]; return `V = ${sayi(V)} cm³${Y ? ` · Yüzey alanı = ${sayi(Y)} cm²` : ''}`; };
function acinim(o, w, h){ /* yüzey açınımı */
  const {c, a, b, y: H0} = o, H = c === 'kup' ? a : H0, D = [], f = '#ffe9b0', cok = []; const kr = (x, y, u, v) => D.push([[x, y], [x + u, y], [x + u, y + v], [x, y + v]]);
  if (['kup', 'kareprizma', 'dikdprizma'].includes(c)){ const q = c === 'dikdprizma' ? b : a; kr(q, 0, a, q); kr(0, q, q, H); kr(q, q, a, H); kr(q + a, q, q, H); kr(2 * q + a, q, a, H); kr(q, q + H, a, q); }
  else if (c === 'ucgenprizma' || c === 'cokprizma'){ const n = c === 'ucgenprizma' ? 3 : o.n || 6; for (let i = 0; i < n; i++) kr(i * a, 0, a, H); for (const s of [-1, 1]){ let x = 0, y = s < 0 ? 0 : H, t = 0; const p = [[x, y]]; for (let i = 0; i < n - 1; i++){ x += a * Math.cos(t); y += a * Math.sin(t); p.push([x, y]); t += s * TAU / n; } D.push(p); } }
  else if (c === 'karepiramit' || c === 'ucgenpiramit'){ const n = c === 'karepiramit' ? 4 : 3, l = Math.hypot(H, a / 2 / Math.tan(Math.PI / n)); let x = 0, y = 0, t = 0; const p = []; for (let i = 0; i < n; i++){ p.push([x, y]); const X = x + a * Math.cos(t), Y = y + a * Math.sin(t), mx = (x + X) / 2 + l * Math.sin(t), my = (y + Y) / 2 - l * Math.cos(t); D.push([[x, y], [X, Y], [mx, my]]); x = X; y = Y; t += TAU / n; } D.push(p); }
  else if (c === 'silindir'){ kr(0, 0, TAU * a, H); cok.push([a, -a, a], [a, H + a, a]); }
  else if (c === 'koni'){ const l = Math.hypot(a, H), t = TAU * a / l, p = [[0, 0]]; for (let i = 0; i <= 40; i++){ const q = Math.PI / 2 - t / 2 + t * i / 40; p.push([l * Math.cos(q), l * Math.sin(q)]); } D.push(p); cok.push([0, l + a, a]); }
  else return zt(w / 2, h / 2, 'Bu cismin düzlem açınımı yok', {b: 14});
  const X = [...D.flat().map(q => q[0]), ...cok.flatMap(q => [q[0] - q[2], q[0] + q[2]])], Y = [...D.flat().map(q => q[1]), ...cok.flatMap(q => [q[1] - q[2], q[1] + q[2]])], x0 = Math.min(...X), y0 = Math.min(...Y), k = Math.min(w / (Math.max(...X) - x0), h / (Math.max(...Y) - y0));
  return D.map(p => `<path d="${yol(p.map(q => [(q[0] - x0) * k, (q[1] - y0) * k]))}" fill="${f}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>`).join('') + cok.map(q => `<circle cx="${n1((q[0] - x0) * k)}" cy="${n1((q[1] - y0) * k)}" r="${n1(q[2] * k)}" fill="${f}" stroke="${INK}" stroke-width="2"/>`).join('');
}
M.cisim = {ad: 'Üç boyutlu cisim', boy: [6, 6], cevir: true, v: {c: 'dikdprizma', a: 4, b: 3, y: 5, n: 6, yaw: -.55, pit: .38, kagit: false, olc: true, acin: false},
  ayar: [SEC('c', 'Cisim', CISIM), S_('a', 'a (ayrıt ya da yarıçap)', .5, 30), S_('b', 'b (derinlik ya da üst yarıçap)', .5, 30), S_('y', 'Yükseklik', .5, 30), S_('n', 'Taban kenar sayısı', 3, 12), ONAY('acin', 'Yüzey açınımı'), ONAY('olc', 'Hacim ve yüzey alanı'), ONAY('kagit', 'Kâğıt çizimi (dolgusuz)')],
  ciz(o, w, h){ const alt = o.olc ? zt(w / 2, h + 20, hacimMetni(o), {b: 14}) : ''; if (o.acin) return acinim(o, w, h) + alt;
    const cr = o.renk || RENK.turuncu, hz = 'stroke-dasharray="6 6" stroke-opacity=".6"', ink = o.kagit ? DG.murekkep() : INK, inkD = DG.murekkep();
    if (o.c === 'kure'){ const r = Math.min(w, h) / 2 - 2, cx = w / 2, cy = h / 2, e = Math.max(2, r * Math.abs(Math.sin(o.pit))); return `<circle cx="${n1(cx)}" cy="${n1(cy)}" r="${n1(r)}" fill="${o.kagit ? 'none' : cr}" fill-opacity=".35" stroke="${inkD}" stroke-width="2.2"/><path d="M${n1(cx - r)} ${n1(cy)}A${n1(r)} ${n1(e)} 0 0 0 ${n1(cx + r)} ${n1(cy)}" fill="none" stroke="${inkD}" stroke-width="1.8"/><path d="M${n1(cx - r)} ${n1(cy)}A${n1(r)} ${n1(e)} 0 0 1 ${n1(cx + r)} ${n1(cy)}" fill="none" stroke="${inkD}" stroke-width="1.8" ${hz}/><path d="M${n1(cx)} ${n1(cy)}H${n1(cx + r)}" stroke="${inkD}" stroke-width="1.8" ${hz}/>` + zt(cx + r / 2, cy - 12, `r = ${sayi(o.a)}`, {b: 13}) + alt; }
    const g = govde(o), cy = Math.cos(o.yaw), sy = Math.sin(o.yaw), cp = Math.cos(o.pit), sp = Math.sin(o.pit), P3 = g.v.map(([x, y, z]) => { const X = x * cy + z * sy, Z = -x * sy + z * cy; return [X, -(y * cp - Z * sp), y * sp + Z * cp]; });
    const xs = P3.map(q => q[0]), ys = P3.map(q => q[1]), x0 = Math.min(...xs), y0 = Math.min(...ys), k = Math.min(w / (Math.max(...xs) - x0), h / (Math.max(...ys) - y0)), dx = (w - k * (Math.max(...xs) - x0)) / 2, dy = (h - k * (Math.max(...ys) - y0)) / 2, p = P3.map(q => [dx + (q[0] - x0) * k, dy + (q[1] - y0) * k]);
    const O = P3.reduce((t, q) => t.map((v, i) => v + q[i] / P3.length), [0, 0, 0]);
    const on = g.yz.map(f => { const [A, B, C] = [f[0], f[1], f[2]].map(i => P3[i]), u = B.map((v, i) => v - A[i]), v = C.map((q, i) => q - A[i]), nn = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], m = A.map((q, i) => q - O[i]); const s = nn[0] * m[0] + nn[1] * m[1] + nn[2] * m[2]; return (s > 0 ? nn[2] : -nn[2]) > 1e-9; });
    const ay = new Map(); g.yz.forEach((f, i) => f.forEach((a, j) => { const b = f[(j + 1) % f.length], q = a < b ? `${a}-${b}` : `${b}-${a}`; (ay.get(q) || ay.set(q, []).get(q)).push(i); }));
    let s = '', giz = '', gor = ''; if (!o.kagit) g.yz.forEach((f, i) => { if (on[i]) s += `<path d="${yol(f.map(q => p[q]))}" fill="${cr}" fill-opacity="${i < (g.k ? 2 : 1) ? .3 : .45}" ${g.duz ? `stroke="${cr}" stroke-opacity=".02"` : ''}/>`; });
    ay.forEach((f, q) => { const [a, b] = q.split('-').map(Number), yanal = g.duz && !(b < g.n || (g.k && a >= g.n)), gorunur = f.some(i => on[i]); if (yanal && on[f[0]] === on[f[1]]) return; const d = `M${p[a].map(n1).join(' ')}L${p[b].map(n1).join(' ')}`; if (gorunur) gor += d; else giz += d; });
    s += `<path d="${giz}" fill="none" stroke="${o.kagit ? inkD : ink}" stroke-width="1.7" stroke-dasharray="${g.duz ? '3 5' : '6 6'}" stroke-opacity=".65"/><path d="${gor}" fill="none" stroke="${o.kagit ? inkD : ink}" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>`;
    const orta = (a, b, t, x = 0, y = 0) => zt((p[a][0] + p[b][0]) / 2 + x, (p[a][1] + p[b][1]) / 2 + y, t, {b: 13});
    if (o.olc && !g.duz){ s += orta(2, 3 % g.n, `${sayi(o.a)}`, 0, 15); if (g.k) s += orta(2, g.n + 2, sayi(g.H), 18); if (['dikdprizma', 'egik'].includes(o.c)) s += orta(1, 2, sayi(o.b), 16, 8); }
    if (o.olc && g.duz) s += zt(w + 26, h / 2, `h = ${sayi(g.H)}`, {b: 13}) + zt(w / 2, h - 4 - k * .2, `r = ${sayi(o.a)}`, {b: 13});
    return s + alt; }};

/* ---------- akış: tablo ve basamak ---------- */
M.basamak = {ad: 'Basamak tablosu', boy: [12, 3], v: {sayi: '4305,27'}, ayar: [METIN('sayi', 'Sayı')],
  ciz(o, w, h){ const [t, d = ''] = String(o.sayi).replace('.', ',').replace(/[^\d,]/g, '').split(','), A = ['Birler', 'Onlar', 'Yüzler', 'Binler', 'On binler', 'Yüz binler', 'Milyonlar', 'On milyonlar', 'Yüz milyonlar'], B = ['Onda birler', 'Yüzde birler', 'Binde birler', 'On binde birler'], n = t.slice(-9).length, q = [...t.slice(-9)].map((r, i) => [A[n - 1 - i], r, 10 ** (n - 1 - i)]).concat([...d.slice(0, 4)].map((r, i) => [B[i], r, 10 ** -(i + 1)])), bw = w / (q.length || 1);
    return q.map(([a, r, k], i) => kare(i * bw, 0, bw, h * .3, i < n ? '#e0e8ff' : '#ffe9d6') + T((i + .5) * bw, h * .15, a, {b: Math.min(13, bw / a.length * 1.7 / S1())}) + kare(i * bw, h * .3, bw, h * .42, '#fff') + T((i + .5) * bw, h * .51, r, {b: 26}) + zt((i + .5) * bw, h * .86, sayi(r * k, 4), {b: 13})).join('') + (d ? `<circle cx="${n1(n * bw)}" cy="${n1(h * .66)}" r="5" fill="${RENK.kirmizi}"/>` : ''); }};

/* ---------- karolar ve tangram ---------- */
const X_ = 2.3, h3 = Math.sqrt(3) / 2, D = (w, h) => [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]];
DG.KARO = {
  cebir: {ad: 'Cebir karoları', k: [['x²', D(X_, X_), RENK.mavi, 'x²'], ['x', D(X_, 1), RENK.yesil, 'x'], ['1', D(1, 1), '#e0a800', '1'], ['−x²', D(X_, X_), RENK.kirmizi, '−x²'], ['−x', D(X_, 1), RENK.kirmizi, '−x'], ['−1', D(1, 1), RENK.kirmizi, '−1']]},
  oruntu: {ad: 'Örüntü blokları', k: [['Altıgen', [0, 1, 2, 3, 4, 5].map(i => [2 * Math.cos(i * 60 * R), 2 * Math.sin(i * 60 * R)]), '#e0a800'], ['Yamuk', [[-2, -h3], [2, -h3], [1, h3], [-1, h3]], RENK.kirmizi], ['Üçgen', [[-1, -h3 * .667], [1, -h3 * .667], [0, h3 * 1.333]], RENK.yesil], ['Eşkenar dörtgen', [[-1.5, -h3], [.5, -h3], [1.5, h3], [-.5, h3]], RENK.mavi], ['Kare', D(2, 2), RENK.turuncu], ['İnce eşkenar', [[-1.866, -.5], [.134, -.5], [1.866, .5], [-.134, .5]], '#b89a6a']]},
  sayma: {ad: 'Sayma pulları', k: [['+1', Array.from({length: 24}, (_, i) => [.5 * Math.cos(i * 15 * R), .5 * Math.sin(i * 15 * R)]), RENK.mavi, '+'], ['−1', Array.from({length: 24}, (_, i) => [.5 * Math.cos(i * 15 * R), .5 * Math.sin(i * 15 * R)]), RENK.kirmizi, '−']]},
  onluk: {ad: 'Onluk taban blokları', k: [['100', D(5, 5), RENK.yesil, '100'], ['10', D(5, .5), RENK.mavi, '10'], ['1', D(.5, .5), '#e0a800', '1']]},
};
const q2 = Math.SQRT2;
DG.karoEkle = (x, y, [adi, pts, dolgu, yaz], a = 0) => DG.ekle('karo', null, {x, y, pts, adi, dolgu, yaz, a, sayd: .75, renk: INK, kalin: 1.6});
DG.tangram = (x, y, k = 4) => { /* köşeleri tam karede duran 7 parça; k = karenin yarısı */
  const r = [RENK.mavi, RENK.kirmizi, RENK.yesil, RENK.turuncu, RENK.mor, '#e0a800', RENK.turkuaz], p = [[[-1, 1], [1, 1], [0, 0]], [[-1, 1], [0, 0], [-1, -1]], [[1, 1], [1, 0], [.5, .5]], [[0, 0], [.5, .5], [1, 0], [.5, -.5]], [[0, 0], [.5, -.5], [-.5, -.5]], [[-1, -1], [-.5, -.5], [.5, -.5], [0, -1]], [[0, -1], [1, 0], [1, -1]]];
  return p.map((q, i) => { const c = [q.reduce((t, v) => t + v[0], 0) / q.length, q.reduce((t, v) => t + v[1], 0) / q.length]; return DG.ekle('karo', null, {x: x + c[0] * k, y: y + c[1] * k, pts: q.map(v => [(v[0] - c[0]) * k, (v[1] - c[1]) * k]), adi: 'Tangram parçası', dolgu: r[i], sayd: .8, a: 0, renk: INK, kalin: 1.6}); }); };
DG.modelEkle = (m, x, y, oz = {}) => { const t = M[m]; return DG.ekle('model', null, {m, x, y, w: t.boy[0], h: t.boy[1], ...JSON.parse(JSON.stringify(t.v)), ...oz}); };
})();
