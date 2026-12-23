/* =====================================================================
   DİNAMİK GEOMETRİ · 3) ARAYÜZ
   Araçlar, dokunma/fare, seçim paneli, çizim aletleri, pencereler.
   ===================================================================== */
(() => {
'use strict';
const DG = window.DG, {S, P, R, TAU, RENK, ZRENK, esc, sayi, uz, N, L, iz, ustunde, siniri, yon, don, geo, bul, ekle, X, Y, dunya, n1, metin, merkez, icinde, noktaMi, islem, isaretle, bitir, ciz, kesis} = DG;
const $ = s => DG.kok.querySelector(s), $$ = s => [...DG.kok.querySelectorAll(s)];
const svgI = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`, yolI = d => svgI(`<path d="${d}"/>`);
DG.svgI = svgI; DG.yolI = yolI;
const nk = (x, y) => `<circle cx="${x}" cy="${y}" r="2.1" class="d"/>`;

/* ---------- şekil kurucuları ---------- */
const Nn = (x, y, oz) => ekle('n', null, {x: Math.round(x * 1e4) / 1e4, y: Math.round(y * 1e4) / 1e4, ...oz});
const cokgen = (p, oz = {}) => ekle('cokgen', p, {dolgu: RENK.mavi, sayd: .12, ...oz});
function duzgun(a, b, k, oz){ const p = [a, b]; for (let i = 2; i < k; i++) p.push(ekle('dgn', [a, b], {k, i})); return cokgen(p, oz); }
const SEKIL = {dikdortgen: 'Dikdörtgen', kare: 'Kare', cember: 'Çember', daire: 'Daire', elips: 'Elips', eskenar: 'Eşkenar üçgen', ikizkenar: 'İkizkenar üçgen', dikucgen: 'Dik üçgen', cesit: 'Çeşitkenar üçgen', paralelkenar: 'Paralelkenar', eskdort: 'Eşkenar dörtgen', yamuk: 'Yamuk', ikizyamuk: 'İkizkenar yamuk', dikyamuk: 'Dik yamuk', duzgun: 'Düzgün çokgen'};
function sekil(t, p, q){
  const x0 = Math.min(p.x, q.x), x1 = Math.max(p.x, q.x), y0 = Math.min(p.y, q.y), y1 = Math.max(p.y, q.y), w = x1 - x0, h = y1 - y0;
  if (t === 'cember' || t === 'daire') return ekle('cember', [Nn(p.x, p.y), Nn(q.x, q.y)], t === 'daire' ? {dolgu: RENK.turuncu, sayd: .25} : {});
  if (t === 'elips') return ekle('elips', [Nn((x0 + x1) / 2, (y0 + y1) / 2), Nn(x1, y1, {ad: ''})]);
  if (t === 'cesit') return cokgen([Nn(x0, y0), Nn(x1, y0), Nn(x0 + w * .3, y1)]);
  const a = Nn(x0, y0), b = Nn(x1, y0);
  if (t === 'kare') return duzgun(a, b, 4); if (t === 'eskenar') return duzgun(a, b, 3);
  if (t === 'dikdortgen'){ const c = ekle('bagil', [a, b], {u: 1, v: h, ku: 1}); return cokgen([a, b, c, ekle('vek', [c, b, a])]); }
  if (t === 'ikizkenar') return cokgen([a, b, ekle('bagil', [a, b], {u: .5, v: h, ku: 1})]);
  if (t === 'dikucgen') return cokgen([a, b, ekle('bagil', [a, b], {u: 0, v: h, ku: 1})]);
  if (t === 'paralelkenar'){ const c = Nn(x1 + w * .3, y1); return cokgen([a, b, c, ekle('vek', [c, b, a])]); }
  if (t === 'eskdort'){ const c = ekle('esit', [b, a], {a: -115 * R}); return cokgen([a, b, c, ekle('vek', [c, b, a])]); }
  if (t === 'yamuk'){ const d = Nn(x0 + w * .25, y1), c = ekle('par', [d, a, b], {u: .5}); return cokgen([a, b, c, d]); }
  if (t === 'dikyamuk'){ const d = ekle('bagil', [a, b], {u: 0, v: h, ku: 1}), c = ekle('par', [d, a, b], {u: .6}); return cokgen([a, b, c, d]); }
  if (t === 'ikizyamuk'){ const d = ekle('bagil', [a, b], {u: .2, v: h}), c = ekle('simet', [d, a, b]); return cokgen([a, b, c, d]); }
}
Object.assign(DG, {Nn, cokgen, duzgun, sekil});

/* dönüşüm: nesnenin noktalarının görüntüsünü alır, aynı türde görüntü kurar */
function donusum(ref, ust, oz){
  const o = bul(ref); if (!o) return; const grup = P().sira + 1;
  if (o.t === 'karo'){ DG.uyar('Karoları sürükleyip panelden döndürebilirsiniz.'); return; }
  const g = id => { const q = bul(id); return ekle('gor', [id, ...ust], {...oz, grup, ad: q.ad ? q.ad + '′' : ''}); };
  if (noktaMi(o)){ const r = g(o.id); S.sonDonusum = grup; return r; }
  const tas = {parca: 1, isin: 1, dogru: 1, cember: 1, cemberr: 1, cokgen: 1, dilim: 1, elips: 0}[o.t]; if (!tas){ DG.uyar('Bu nesnenin görüntüsü alınamıyor; çokgen, doğru, çember ya da nokta seçin.'); return; }
  let p = o.p; if (String(ref).includes(':')){ const k = +ref.split(':')[1]; if (o.t !== 'cokgen') return; }
  p = p.map(g); if (o.t === 'dilim' && oz.d === 'yansi' && !(geo(ust[0])?.k === 'nokta')) p = [p[0], p[2], p[1]];
  S.sonDonusum = grup; return ekle(o.t, p, {...(o.r !== undefined ? {r: o.r} : {}), ...(o.yay ? {yay: 1} : {}), renk: RENK.turkuaz, ...(o.dolgu ? {dolgu: RENK.turkuaz, sayd: o.sayd} : {})});
}
DG.donusum = donusum;
DG.canlandir = () => { const g = S.sonDonusum && P().n.some(o => o.grup === S.sonDonusum) ? S.sonDonusum : P().n.filter(o => o.t === 'gor').pop()?.grup; if (!g) return DG.uyar('Önce bir yansıma, öteleme ya da döndürme yapın.'); S.canli = g; const t0 = performance.now(), f = t => { const k = Math.min(1, (t - t0) / 1600); S.anim = k < .5 ? 2 * k * k : 1 - 2 * (1 - k) ** 2; ciz(); if (k < 1) requestAnimationFrame(f); else S.canli = null; }; requestAnimationFrame(f); };

/* ---------- araçlar ----------
   adim: N nokta, L doğru, C doğru ya da çember, O nesne.  tek(ref): ilk dokunuşta nesneye dokunulduysa */
const iki = (t, oz) => p => ekle(t, p, oz);
const parcaUc = r => { const o = bul(r); if (String(r).includes(':')){ const k = +r.split(':')[1]; return [o.p[k], o.p[(k + 1) % o.p.length]]; } return o.t === 'parca' ? o.p : null; };
const ucgenKose = id => { const c = P().n.find(o => o.t === 'cokgen' && o.p.length === 3 && o.p.includes(String(id))); if (!c) return null; const i = c.p.indexOf(String(id)); return [c.p[i], c.p[(i + 1) % 3], c.p[(i + 2) % 3]]; };
const YARICAP = {1: '1', 1.5: '1,5', 2: '2', 2.5: '2,5', 3: '3', 4: '4', 5: '5', 6: '6'};
const ARAC = DG.ARAC = {
  sec: {ad: 'Seç', g: 'Seç', i: '<path d="M6 3l12 9-5.5 1L15 19l-2.5 1.2L10 14l-4 3.5z"/>', ip: 'Nesneye dokunup sürükleyin. Boş yeri sürüklemek masayı kaydırır, iki parmak yakınlaştırır.'},
  kutu: {ad: 'Kutu seç', g: 'Seç', i: '<rect x="4" y="4" width="16" height="16" stroke-dasharray="3 3"/>', ip: 'Seçmek istediklerinizin çevresine bir kutu sürükleyin.'},
  nokta: {ad: 'Nokta', g: 'Çiz', i: nk(12, 12) + '<circle cx="12" cy="12" r="5.5"/>', adim: 'N', yap: p => p[0], ip: 'Dokunduğunuz yere nokta koyar; doğru ya da çember üstünde ona bağlanır.'},
  parca: {ad: 'Doğru parçası', g: 'Çiz', i: '<path d="M5 19L19 5"/>' + nk(5, 19) + nk(19, 5), adim: 'NN', yap: iki('parca'), ip: 'İki uç noktayı seçin ya da sürükleyin.'},
  isin: {ad: 'Işın', g: 'Çiz', i: '<path d="M5 19L20 4M14 4h6v6"/>' + nk(5, 19), adim: 'NN', yap: iki('isin'), ip: 'Önce başlangıç noktası, sonra geçtiği nokta.'},
  dogru: {ad: 'Doğru', g: 'Çiz', i: '<path d="M4 20L20 4M15 4h5v5M9 20H4v-5"/>', adim: 'NN', yap: iki('dogru'), ip: 'Doğrunun geçtiği iki noktayı seçin.'},
  cokgen: {ad: 'Çokgen', g: 'Çiz', i: '<path d="M5 9l8-5 7 7-4 9H7z"/>', adim: '*', yap: p => cokgen(p), ip: 'Köşeleri sırayla seçin, ilk köşeye dönünce kapanır.'},
  sekil: {ad: 'Şekil', g: 'Çiz', i: '<rect x="3.5" y="5" width="11" height="9"/><circle cx="15.5" cy="14.5" r="5"/>', sec: SEKIL, var: 'dikdortgen', get surukle(){ return opsiyon('sekil') !== 'duzgun'; }, adim: 'NN', yap: p => duzgun(p[0], p[1], +(S.ops.kenar || 5)), get ip(){ return this.surukle ? 'Türünü üstten seçip masada sürükleyerek çizin.' : 'Kenar sayısını üstten seçin, sonra bir kenarın iki ucuna dokunun.'; }},
  dilim: {ad: 'Dilim / yay', g: 'Çiz', i: '<path d="M5 19V6a13 13 0 0113 13z"/>', adim: 'NNN', sec: {dilim: 'Daire dilimi', yay: 'Yay'}, var: 'dilim', yap: (p, o) => ekle('dilim', p, o === 'yay' ? {yay: 1} : {dolgu: RENK.turuncu, sayd: .3}), ip: 'Merkez, başlangıç ve bitiş noktası (saat yönünün tersine).'},
  olcuyle: {ad: 'Ölçüyle çiz', g: 'Çiz', i: '<path d="M3 16L16 3l5 5L8 21zM7 12l2 2M10 9l3 3M13 6l2 2"/>', an: () => DG.olcuyleCiz()},
  cember: {ad: 'Çember', g: 'Çiz', i: '<circle cx="12" cy="12" r="8.5"/>' + nk(12, 12), sec: {serbest: 'Serbest', ...Object.fromEntries(Object.entries(YARICAP).map(([k, v]) => ['r' + k, v + ' cm']))}, var: 'serbest', get adim(){ return opsiyon('cember') === 'serbest' ? 'NN' : 'N'; }, yap: (p, o) => o === 'serbest' ? ekle('cember', p) : ekle('cemberr', p, {r: +o.slice(1)}), get ip(){ return this.adim === 'N' ? 'Seçtiğiniz yarıçapla çizmek için merkeze dokunun.' : 'Merkezi ve çemberin geçtiği noktayı seçin ya da üstten yarıçap verin.'; }},
  orta: {ad: 'Orta nokta', g: 'İnşa', i: '<path d="M4 18L20 6"/>' + nk(12, 12), adim: 'NN', tek: r => { const u = parcaUc(r); return u && ekle('orta', u); }, yap: iki('orta'), ip: 'İki nokta ya da bir doğru parçası seçin.'},
  dikme: {ad: 'Dikme', g: 'İnşa', i: '<path d="M4 19h16M12 19V4M12 15h4v4"/>', adim: 'NL', yap: iki('dikme'), ip: 'Bir nokta ve bir doğru seçin.'},
  paralel: {ad: 'Paralel', g: 'İnşa', i: '<path d="M4 14L18 5M6 20l14-9"/>', adim: 'NL', yap: iki('paralel'), ip: 'Bir nokta ve bir doğru seçin.'},
  ortadik: {ad: 'Orta dikme', g: 'İnşa', i: '<path d="M4 12h16M12 3v18" /><path d="M8 10v4M16 10v4"/>', adim: 'NN', tek: r => { const u = parcaUc(r); return u && ekle('ortadik', u); }, yap: iki('ortadik'), ip: 'İki nokta ya da bir doğru parçası seçin.'},
  aciort: {ad: 'Açıortay', g: 'İnşa', i: '<path d="M4 20L18 4M4 20h17M4 20l16-8" />', adim: 'NNN', yap: iki('aciort'), ip: 'Açının üç noktasını seçin, köşe ikinci olsun.'},
  kenarort: {ad: 'Kenarortay', g: 'İnşa', i: '<path d="M4 20h16L10 4zM10 4l2 16"/>', adim: 'NNN', tekN: id => { const u = ucgenKose(id); return u && ekle('kenarort', u); }, yap: iki('kenarort'), ip: 'Üçgenin bir köşesine dokunun.'},
  yuks: {ad: 'Yükseklik', g: 'İnşa', i: '<path d="M4 20h16L9 4zM9 4v16M9 16h4v4"/>', adim: 'NNN', tekN: id => { const u = ucgenKose(id); return u && ekle('yuks', u); }, yap: iki('yuks'), ip: 'Üçgenin bir köşesine dokunun.'},
  kesisim: {ad: 'Kesişim', g: 'İnşa', i: '<path d="M4 5l16 14M4 19L20 5"/>' + nk(12, 12), adim: 'CC', yap: p => { const k = kesis(geo(p[0]), geo(p[1])); let r; k.forEach((q, i) => { if (q) r = ekle('kes', p, {i}); }); if (!r) DG.uyar('Bu iki nesne kesişmiyor.'); return r; }, ip: 'Kesişen iki doğru ya da çember seçin.'},
  aci: {ad: 'Açı', g: 'Ölç', i: '<path d="M4 20L17 5M4 20h17M12 20a8 8 0 00-2.6-6"/>', adim: 'NNN', tek: r => { const o = bul(r); if (o?.t !== 'cokgen' || String(r).includes(':')) return; const n = o.p.length; let k; o.p.forEach((_, i) => k = ekle('aci', [o.p[(i + n - 1) % n], o.p[i], o.p[(i + 1) % n]])); return k; }, yap: iki('aci'), ip: 'Üç nokta seçin (köşe ikinci) ya da çokgenin içine dokunun.'},
  olcu: {ad: 'Ölçü', g: 'Ölç', i: '<path d="M3 8v8M21 8v8M3 12h18M7 9l-4 3 4 3M17 9l4 3-4 3"/>', adim: 'O', sec: {uzunluk: 'Uzunluk', alan: 'Alan', cevre: 'Çevre', yaricap: 'Yarıçap'}, var: 'uzunluk', yap: (p, ne) => { const g = geo(p[0]); if (g?.k === 'dogru' && g.s === 'parca') ne = 'uzunluk'; if (g?.pts && ne === 'uzunluk') ne = 'cevre'; const id = ekle('olcu', p, {ne}); if (DG.olcuDeger(bul(id)) === null){ DG.sil([id]); DG.uyar('Bu nesnede bu ölçü yok.'); return; } return id; }, ip: 'Kenara, çembere ya da çokgenin içine dokunun.'},
  kaydirici: {ad: 'Kaydırıcı', g: 'Ölç', i: '<path d="M3 12h18"/><circle cx="9" cy="12" r="3.5" class="d"/>', yer: q => { const v = new Set(P().n.map(o => o.ad)); return ekle('kaydirici', null, {x: q.x, y: q.y, ad: [...'abcnkmst'].find(h => !v.has(h)) || 'a', v: 3, min: 0, max: 10, adim: .5}); }, ip: 'Masaya dokunun. Kaydırıcıyı çember yarıçapına ya da dönme açısına bağlayabilirsiniz.'},
  cetvel: {ad: 'Cetvel', g: 'Alet', i: '<path d="M2 9h20v7H2zM6 9v3M10 9v4M14 9v3M18 9v4"/>', an: () => aletAc('cetvel')},
  gonye: {ad: 'Gönye', g: 'Alet', i: '<path d="M4 4v16h16zM8 13v3h3z"/>', an: () => { if (GON.some(q => S.aletler[q])){ GON.forEach(q => delete S.aletler[q]); aracCiz(); ciz(); } else aletAc('gonye45'); }},
  aciolcer: {ad: 'Açıölçer', g: 'Alet', i: '<path d="M3 17a9 9 0 0118 0zM12 17V8M5.6 10.6l1.8 1.8M18.4 10.6l-1.8 1.8"/>', an: () => aletAc('aciolcer')},
  pergel: {ad: 'Pergel', g: 'Alet', i: '<path d="M12 3v3M12 6L6 21M12 6l6 15M8.5 14.5a6 6 0 007 0"/><circle cx="12" cy="5" r="1.6"/>', an: () => aletAc('pergel')},
  yansima: {ad: 'Yansıma', g: 'Dönüşüm', i: '<path d="M12 3v18" stroke-dasharray="3 3"/><path d="M9 7v10l-6-2zM15 7v10l6-2z"/>', adim: 'OS', yap: p => donusum(p[0], [p[1]], {d: 'yansi'}), ip: 'Önce şekli, sonra yansıma doğrusunu (ya da noktasını) seçin.'},
  oteleme: {ad: 'Öteleme', g: 'Dönüşüm', i: '<path d="M3 20h7l-3-7zM14 12h7l-3-7zM9 11l5-5M10.5 5.5H14.5V9.5"/>', adim: 'ONN', yap: p => donusum(p[0], [p[1], p[2]], {d: 'otele'}), ip: 'Şekli, sonra öteleme okunun başını ve ucunu seçin.'},
  dondurme: {ad: 'Döndürme', g: 'Dönüşüm', i: '<path d="M19 12a7 7 0 11-2.5-5.4M17 2.5v4.5h-4.5"/>' + nk(12, 12), adim: 'ON', sec: {45: '45°', 60: '60°', 90: '90°', 120: '120°', 180: '180°', '-90': '−90°', '@': 'Kaydırıcı'}, var: '90', yap: (p, o) => { let a = +o; if (o === '@'){ let k = P().n.filter(q => q.t === 'kaydirici').pop(); const id = k && k.max >= 180 ? k.id : ekle('kaydirici', null, {...DG.dunya(30, S.h - 60), ad: 'α', v: 60, min: 0, max: 360, adim: 5}); a = '@' + id; } return donusum(p[0], [p[1]], {d: 'dondur', a}); }, ip: 'Açıyı üstten seçin; şekle, sonra dönme merkezine dokunun.'},
  kesir: {ad: 'Kesir', g: 'Model', i: '<circle cx="12" cy="12" r="8.5"/><path d="M12 12V3.5M12 12l7.4 4.2M12 12l-7.4 4.2"/>', sec: {daire: 'Daire', serit: 'Şerit', dikd: 'Dikdörtgen', duvar: 'Kesir duvarı', carpma: 'Çarpma (alan)'}, var: 'daire', yer: (q, o) => DG.modelEkle(o, q.x, q.y, {}), ip: 'Türünü seçip masaya dokunun; parçalara dokunarak boyayın.'},
  sayid: {ad: 'Sayı doğrusu', g: 'Model', i: '<path d="M2 12h20M6 9v6M12 9v6M18 9v6"/>', sec: {tam: 'Tam sayılar', kesir: 'Kesirler'}, var: 'tam', yer: (q, o) => DG.modelEkle('sayid', q.x, q.y, o === 'kesir' ? {min: 0, max: 2, bol: 4, bicim: 'kesir', isaret: [.75]} : {}), ip: 'Masaya dokunun; doğru üstüne dokundukça sayı işaretlenir.'},
  grafik: {ad: 'Grafik', g: 'Model', i: '<path d="M4 3v17h17M8 20v-7M13 20V7M18 20v-10"/>', yer: q => DG.modelEkle('grafik', q.x, q.y), ip: 'Masaya dokunun, veriyi panelden yazın.'},
  koordinat: {ad: 'Koordinat', g: 'Model', i: '<path d="M12 21V3M3 12h18M9.5 5.5L12 3l2.5 2.5M18.5 9.5L21 12l-2.5 2.5"/>', an: () => DG.koordinatAc()},
  karolar: {ad: 'Karolar', g: 'Model', i: '<rect x="3" y="3" width="10" height="10"/><rect x="15" y="3" width="5" height="10"/><rect x="3" y="15" width="10" height="5"/>', an: () => DG.karoAc()},
  tangram: {ad: 'Tangram', g: 'Model', i: '<path d="M3 3h18v18H3zM3 3l18 18M3 21l9-9M16.5 16.5L12 21M12 12l4.5 4.5"/>', yer: q => { DG.tangram(q.x, q.y); return null; }, ip: 'Masaya dokunun; parçaları sürükleyin, seçip döndürün.'},
  kup: {ad: 'Küp', g: 'Model', i: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 12l8-4.5M12 12v9M12 12L4 7.5"/>', yer: q => DG.modelEkle('kup', q.x, q.y), ip: 'Masaya dokunun; yapıya dokunarak küp ekleyin ya da çıkarın.'},
  cisim: {ad: '3B cisim', g: 'Model', i: '<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v12c0 1.7 3.1 3 7 3s7-1.3 7-3V6"/>', sec: DG.CISIM, var: 'dikdprizma', yer: (q, c) => DG.modelEkle('cisim', q.x, q.y, {c, kagit: !!S.ops.kagit, ...(/silindir|koni|kure/i.test(c) ? {a: 2.5, b: 1.5} : {})}), ip: 'Cismi seçip masaya dokunun; altındaki tutamakla çevirin. “Defter çizimi” görünmeyen ayrıtları kesik çizer.'},
  yazi: {ad: 'Yazı', g: 'Yaz', i: '<path d="M5 6V4h14v2M12 4v16M9 20h6"/>', sec: {yazi: 'Metin', kesiry: 'Kesir', soru: 'Soru kutusu'}, var: 'yazi', yer: async (q, t) => { const A = {yazi: ['Metin', [{k: 'm', ad: 'Metin', tur: 'alan'}]], kesiry: ['Kesir yazısı', [{k: 'tam', ad: 'Tam kısım (boş olabilir)'}, {k: 'pay', ad: 'Pay', v: '3'}, {k: 'payda', ad: 'Payda', v: '4'}]], soru: ['Soru kutusu', [{k: 'm', ad: 'Gizli cevap'}]]}[t], c = await DG.sor(...A); return c && (t !== 'yazi' || c.m) ? ekle(t, null, {x: q.x, y: q.y, ...c}) : null; }, ip: 'Türünü seçip yerine dokunun. Soru kutusunda cevap gizli durur, dokununca açılır.'},
  parantez: {ad: 'Parantez', g: 'Yaz', i: '<path d="M3 16c0-4 1-5 4-5h2c2 0 3-1 3-4 0 3 1 4 3 4h2c3 0 4 1 4 5"/>', adim: 'NN', tek: r => { const u = parcaUc(r); return u && ekle('parantez', u); }, yap: iki('parantez'), ip: 'İki nokta seçin; yazısını panelden değiştirin.'},
  kalem: {ad: 'Kalem', g: 'Yaz', i: '<path d="M4 20l1.2-4.2L16 5a2 2 0 013 3L8.2 18.8z"/>', sec: {'#141a3a': 'Siyah', '#d92d20': 'Kırmızı', '#2346d8': 'Mavi', '#138a4b': 'Yeşil', f: 'Fosforlu'}, var: '#141a3a', ip: 'Serbest çizin. Cetvel ya da gönye kenarında çizgi düz gider.'},
  boya: {ad: 'Boya', g: 'Yaz', i: '<path d="M5 12l7-7 7 7-7 7zM12 5L9 2M20 15s2 2.4 2 4a2 2 0 01-4 0c0-1.6 2-4 2-4z"/>', sec: {...Object.fromEntries(Object.entries(RENK).filter(([k]) => k !== 'siyah').map(([k, v]) => [v, {mavi: 'Mavi', kirmizi: 'Kırmızı', yesil: 'Yeşil', turuncu: 'Turuncu', mor: 'Mor', turkuaz: 'Turkuaz', pembe: 'Pembe'}[k]])), '': 'Boyayı sil'}, var: RENK.turuncu, ip: 'Kapalı bir şeklin içine dokunun.'},
  silgi: {ad: 'Silgi', g: 'Yaz', i: '<path d="M8.5 20L4 15.5 14 5l6 6-9 9zM8 20h12M9 10l6 6"/>', ip: 'Silinecek nesneye dokunun ya da üstünden geçin.'},
  buyutec: {ad: 'Büyüteç', gizli: 1, ip: 'Yakınlaştırmak istediğiniz yere dokunun.'},
};
const GRUP = {'Seç': '#5a6185', 'Çiz': RENK.mavi, 'İnşa': RENK.mor, 'Ölç': RENK.yesil, 'Alet': '#b26a00', 'Dönüşüm': RENK.turkuaz, 'Model': RENK.turuncu, 'Yaz': RENK.pembe};
const opsiyon = a => S.ops[a] ?? ARAC[a].var, GON = ['gonye45', 'gonye30'];

/* ---------- dokunulan nesneyi bulma ---------- */
function uzak(g, q){
  if (g.k === 'nokta') return uz(g, q); if (g.k === 'dogru') return uz(q, ustunde(g, siniri(g, iz(g, q)))); if (g.k === 'cember') return Math.abs(uz(g, q) - g.r);
  if (g.k === 'dilim'){ let a = yon(g, q) - g.s; while (a < 0) a += TAU; return a <= g.e ? Math.abs(uz(g, q) - g.r) : Math.min(uz(q, N(g.x + g.r * Math.cos(g.s), g.y + g.r * Math.sin(g.s))), uz(q, N(g.x + g.r * Math.cos(g.s + g.e), g.y + g.r * Math.sin(g.s + g.e)))); }
  if (g.k === 'elips'){ const t = Math.atan2((q.y - g.y) / (g.b || 1), (q.x - g.x) / (g.a || 1)); return uz(q, N(g.x + g.a * Math.cos(t), g.y + g.b * Math.sin(t))); } return 1e9;
}
const gorunen = () => P().n.filter(o => !o.gizli || S.gizliGoster);
function vurNokta(q, tol){ let e = null, d = tol; gorunen().forEach(o => { if (!noktaMi(o)) return; const g = geo(o.id); if (g && uz(g, q) < d){ d = uz(g, q); e = String(o.id); } }); return e; }
function vurCizgi(q, tol, cember = true){
  const r = []; gorunen().forEach(o => { const g = geo(o.id); if (!g) return; if (g.k === 'cokgen') g.pts.forEach((_, i) => { const k = geo(`${o.id}:${i}`), d = k ? uzak(k, q) : 1e9; if (d < tol) r.push([d + 1e-6, `${o.id}:${i}`]); }); else if (g.k === 'dogru' || (cember && g.k === 'cember')){ const d = uzak(g, q); if (d < tol) r.push([d, String(o.id)]); } });
  return r.sort((a, b) => a[0] - b[0]).map(x => x[1]);
}
const kutuIci = (q, x, y, w, h) => q.x >= x && q.x <= x + w && q.y <= y && q.y >= y - h;
function vurAlan(q, tol){ /* yazı, model, resim, dolu şekil */
  const ls = gorunen(), v = P().v.s, f = b => DG.YB(b) / v;
  for (const o of [...ls].reverse()){ if (o.t === 'yazi' && kutuIci(q, o.x, o.y + f(o.b || 20) * .7, Math.max(...o.m.split('\n').map(s => s.length)) * f(o.b || 20) * .6, f(o.b || 20) * 1.3 * o.m.split('\n').length)) return String(o.id);
    if (o.t === 'kesiry' && kutuIci(q, o.x, o.y + f(30), f(60), f(60))) return String(o.id); if (o.t === 'soru' && kutuIci(q, o.x, o.y + f(20), f(54), f(40))) return String(o.id); if (o.t === 'kaydirici' && kutuIci(q, o.x - 12 / v, o.y + 30 / v, 174 / v, 44 / v)) return String(o.id);
    if (o.t === 'olcu'){ const y = DG.olcuYeri(o); if (y && Math.abs(X(q.x) - y.x) < 46 && Math.abs(Y(q.y) - y.y) < 13) return String(o.id); }
    const g = geo(o.id); if (o.t === 'aci' && g && uz(g.b, q) < 30 / v) return String(o.id);
    if (g && (g.k === 'dilim' || g.k === 'elips') && uzak(g, q) < tol) return String(o.id);
    if (o.t === 'kalem' && o.c.some((c, i) => uzak(o.c[i + 1] && (c[0] !== o.c[i + 1][0] || c[1] !== o.c[i + 1][1]) ? L(N(...c), N(...o.c[i + 1]), 'parca') : N(...c), q) < tol)) return String(o.id);
    if (o.t === 'parantez' && g && uzak(L(g.a, g.b, 'parca') || g.a, q) < tol * 1.6) return String(o.id);
    if (o.t === 'fonk'){ const F = DG.ifade(o.f); if (F && Math.abs(F(q.x) - q.y) < tol * 1.5) return String(o.id); } }
  for (const o of [...ls].reverse()){ const g = geo(o.id); if (g?.pts && icinde(q, g.pts)) return String(o.id); if (g?.k === 'dilim' && o.dolgu && uz(g, q) < g.r){ let a = yon(g, q) - g.s; while (a < 0) a += TAU; if (a < g.e) return String(o.id); } if (g && o.dolgu && (g.k === 'cember' && uz(g, q) < g.r || g.k === 'elips' && ((q.x - g.x) / g.a) ** 2 + ((q.y - g.y) / g.b) ** 2 < 1)) return String(o.id); if ((o.t === 'model' || o.t === 'resim') && kutuIci(q, o.x, o.y, o.w, o.h)) return String(o.id); }
  return null;
}
const tolB = e => (e?.pointerType === 'touch' ? 22 : 12) / P().v.s;
const vur = (q, t) => vurNokta(q, t) || vurCizgi(q, t)[0] || vurAlan(q, t);
/* var olan noktayı döndürür ya da oluşturur */
function noktaAl(q, t){
  const v = vurNokta(q, t); if (v) return v; const c = vurCizgi(q, t);
  if (c.length > 1){ const k = kesis(geo(c[0]), geo(c[1])); let en = -1, d = t * 1.6; k.forEach((p, i) => { if (p && uz(p, q) < d){ d = uz(p, q); en = i; } }); if (en >= 0) return String(ekle('kes', [c[0], c[1]], {i: en})); }
  if (c.length){ const g = geo(c[0]); return String(ekle('nu', [c[0]], {u: g.k === 'dogru' ? siniri(g, iz(g, q)) : Math.atan2(q.y - g.y, q.x - g.x)})); }
  const y = aletKenar(q) || DG.yapistir(q); return String(Nn(y.x, y.y));
}

/* ---------- araç adımları ---------- */
function aracSec(a){
  const A = ARAC[a]; if (!A) return; if (S.bekle.length) DG.vazgec(); S.bekle = [];
  if (A.an) return A.an();
  S.arac = a; if (a !== 'sec') S.secili = []; aracCiz(); ozCiz(); ciz();
}
DG.aracSec = aracSec;
function aracCiz(){
  $$('[data-arac]').forEach(b => b.setAttribute('aria-pressed', b.dataset.arac === S.arac || !!S.aletler[b.dataset.arac] || (b.dataset.arac === 'gonye' && GON.some(q => S.aletler[q]))));
  const A = ARAC[S.arac], s = $('#dgSec'); $('#dgIpucu').textContent = A.ip || ''; const gon = ['sec', 'kalem'].includes(S.arac) && GON.some(q => S.aletler[q]); s.hidden = !A.sec && !gon;
  s.innerHTML = Object.entries(A.sec || {}).map(([k, v]) => { const r = k[0] === '#' ? `<i style="background:${k}"></i>` : ''; return `<button data-ops="${esc(k)}" aria-pressed="${String(opsiyon(S.arac)) === k}">${r}${esc(v)}</button>`; }).join('')
    + (S.arac === 'sekil' && opsiyon('sekil') === 'duzgun' ? `<select id="dgKenar" aria-label="Kenar sayısı">${[3, 4, 5, 6, 7, 8, 9, 10, 12].map(n => `<option value="${n}"${n === +(S.ops.kenar || 5) ? ' selected' : ''}>${n} kenar</option>`).join('')}</select>` : '')
    + (S.arac === 'cisim' ? `<button data-kagit aria-pressed="${!!S.ops.kagit}">Defter çizimi</button>` : '')
    + (gon ? GON.map((q, i) => `<button data-gon="${q}" aria-pressed="${!!S.aletler[q]}">${['45-45-90 gönye', '30-60-90 gönye'][i]}</button>`).join('') : '');
  DG.svg.style.cursor = S.arac === 'sec' ? 'default' : 'crosshair';
}
function besle(q, e){
  const A = ARAC[S.arac], t = tolB(e), i = S.bekle.length; if (!i) isaretle();
  const son = async r => { S.bekle = []; r = await r; bitir(); if (r && A.yer){ S.arac = 'sec'; S.secili = [r]; aracCiz(); ozCiz(); ciz(); } };
  if (A.yer) return son(A.yer(q, opsiyon(S.arac)));
  if (A.adim === '*'){ const n = noktaAl(q, t); if (i > 2 && n === S.bekle[0]) return son(A.yap(S.bekle)); if (S.bekle.includes(n)) return; S.bekle.push(n); return ciz(); }
  if (!i && A.tekN){ const n = vurNokta(q, t), r = n && A.tekN(n); if (r) return son(r); }
  if (!i && A.tek && !vurNokta(q, t)){ const h = vurCizgi(q, t, false)[0] || vurAlan(q, t), r = h && A.tek(h); if (r) return son(r); }
  const k = A.adim[i]; let r = null;
  /* "NL" iki sırada da seçilebilir */
  if (A.adim === 'NL'){ const n = vurNokta(q, t), c = vurCizgi(q, t, false)[0]; if (i === 0) r = n ? n : c ? c : noktaAl(q, t); else { const ilkN = noktaMi(bul(S.bekle[0])); r = ilkN ? c : noktaAl(q, t); if (ilkN && !c) return DG.uyar('Şimdi bir doğru, ışın ya da kenar seçin.'); if (!ilkN) return son(A.yap([r, S.bekle[0]])); } }
  else if (k === 'N') r = noktaAl(q, t);
  else if (k === 'C'){ r = vurCizgi(q, t)[0]; if (!r) return DG.uyar('Bir doğru ya da çember seçin.'); }
  else if (k === 'O'){ r = S.arac === 'olcu' ? vurCizgi(q, t)[0] || vurAlan(q, t) : vurAlan(q, t) || vur(q, t); if (r && S.arac !== 'olcu') r = r.split(':')[0]; if (S.arac !== 'olcu' && vurNokta(q, t)) r = vurNokta(q, t); if (!r) return DG.uyar('Bir şeklin üstüne dokunun.'); }
  else if (k === 'S'){ r = vurNokta(q, t) || vurCizgi(q, t, false)[0]; if (!r) return DG.uyar('Yansıma doğrusunu ya da noktasını seçin.'); }
  if (S.bekle.includes(r)) return; S.bekle.push(r);
  if (S.bekle.length === A.adim.length) return son(A.yap(S.bekle, opsiyon(S.arac)));
  ciz();
}

/* ---------- çizim aletleri (masa üstünde, cm cinsinden) ---------- */
const ALET = {cetvel: {k: [[0, 0, 15, 0]], sekil: [[-.3, 0], [15.3, 0], [15.3, -1.9], [-.3, -1.9]], tut: [15.9, -.95]}, gonye45: {k: [[0, 0, 7, 0], [0, 0, 0, 7], [7, 0, 0, 7]], sekil: [[0, 0], [7, 0], [0, 7]], ic: [[1.3, 1.3], [3.8, 1.3], [1.3, 3.8]], tut: [7.6, -.2]}, gonye30: {k: [[0, 0, 9, 0], [0, 0, 0, 5.196], [9, 0, 0, 5.196]], sekil: [[0, 0], [9, 0], [0, 5.196]], ic: [[1.1, 1.1], [4.9, 1.1], [1.1, 3.3]], tut: [9.6, -.2]}, aciolcer: {tut: [5.8, 0]}, pergel: {}};
function aletAc(a){ if (S.aletler[a]) delete S.aletler[a]; else { const c = dunya(S.w / 2, S.h / 2); S.aletler[a] = {x: c.x - (a === 'cetvel' ? 6 : 2), y: c.y - {cetvel: 2, aciolcer: 1, pergel: -1}[a] || c.y, a: 0, r: 3, k: 60}; } if (S.arac !== 'kalem') { S.arac = 'sec'; } aracCiz(); if (S.aletler[a]) $('#dgIpucu').textContent = a === 'pergel' ? 'Sivri ucu sürükleyip yerleştirin, kalem ucuyla açıklığı ayarlayın, tepeden tutup çevirince yay çizilir.' : 'Gövdeden sürükleyin, yuvarlak tutamaktan döndürün. Kalemle kenarı boyunca çizebilirsiniz.'; ciz(); }
DG.aletAc = aletAc;
const aletDunya = (A, x, y) => don(N(A.x + x, A.y + y), A, A.a);
function aletKenar(q){ for (const [ad, A] of Object.entries(S.aletler)) for (const [x1, y1, x2, y2] of ALET[ad].k || []){ const g = L(aletDunya(A, x1, y1), aletDunya(A, x2, y2), 'parca'), t = iz(g, q); if (t >= -.02 && t <= 1.02 && uzak(g, q) < 16 / P().v.s) return ustunde(g, t); } return null; }
function aletCiz(){
  const s = P().v.s; let t = '';
  for (const [ad, A] of Object.entries(S.aletler)){
    const T = ALET[ad], y = p => 'M' + p.map(([x, y]) => `${n1(x * s)} ${n1(-y * s)}`).join('L') + 'Z', tx = (x, y, m, b = 11, d = 0) => `<text x="${n1(x * s)}" y="${n1(-y * s)}" font-size="${b}" text-anchor="middle" dominant-baseline="central" fill="#5b3b00" font-weight="700"${d ? ` transform="rotate(${d} ${n1(x * s)} ${n1(-y * s)})"` : ''}>${m}</text>`; let g = '';
    if (ad === 'pergel'){ const kx = A.r * Math.cos(A.a), ky = A.r * Math.sin(A.a), H = Math.sqrt(Math.max(.5, 25 - A.r * A.r / 4)), tx0 = kx / 2 , ty0 = ky / 2 + H; g = `<path d="M0 0L${n1(tx0 * s)} ${n1(-ty0 * s)}L${n1(kx * s)} ${n1(-ky * s)}" fill="none" stroke="#6b7390" stroke-width="7" stroke-linejoin="round"/><path d="M0 0L${n1(tx0 * s)} ${n1(-ty0 * s)}" stroke="#a9b1cc" stroke-width="3"/><circle data-al="pergel" data-tur="govde" r="13" fill="#5b3b00" fill-opacity=".25" stroke="#5b3b00" stroke-width="2"/><circle data-al="pergel" data-tur="aciklik" cx="${n1(kx * s)}" cy="${n1(-ky * s)}" r="13" fill="${RENK.kirmizi}" fill-opacity=".3" stroke="${RENK.kirmizi}" stroke-width="2"/><circle data-al="pergel" data-tur="cevir" cx="${n1(tx0 * s)}" cy="${n1(-ty0 * s)}" r="17" fill="#ffd23f" stroke="#5b3b00" stroke-width="2.5"/>` + tx(kx / 2, ky / 2 - .6, `${sayi(A.r, 1)} cm`, 13); }
    else { if (ad === 'aciolcer'){ let d = ''; for (let i = 0; i <= 180; i++){ const c = Math.cos(i * R), q = Math.sin(i * R), k = i % 10 ? i % 5 ? 4.75 : 4.6 : 4.4; d += `M${n1(5 * c * s)} ${n1(-5 * q * s)}L${n1(k * c * s)} ${n1(-k * q * s)}`; if (i % 10 === 0 && (s > 26 || i % 30 === 0)) g += tx(4.05 * c, 4.05 * q, i, 11, 90 - i) + (s > 30 ? tx(3.4 * c, 3.4 * q, 180 - i, 9, 90 - i) : ''); }
        g = `<path data-al="${ad}" data-tur="govde" d="M${n1(-5 * s)} 0A${n1(5 * s)} ${n1(5 * s)} 0 0 1 ${n1(5 * s)} 0L${n1(5 * s)} ${n1(.5 * s)}H${n1(-5 * s)}Z" fill="#ffe9b0" fill-opacity=".55" stroke="#b26a00" stroke-width="1.6"/><path d="${d}M${n1(-5 * s)} 0H${n1(5 * s)}M0 -7V7" stroke="#5b3b00" stroke-width="1" pointer-events="none"/>` + g + `<path d="M0 0L${n1(5.6 * Math.cos(A.k * R) * s)} ${n1(-5.6 * Math.sin(A.k * R) * s)}" stroke="${RENK.kirmizi}" stroke-width="2.4"/><circle data-al="${ad}" data-tur="kol" cx="${n1(5.6 * Math.cos(A.k * R) * s)}" cy="${n1(-5.6 * Math.sin(A.k * R) * s)}" r="12" fill="${RENK.kirmizi}" stroke="#fff" stroke-width="2"/>` + `<g transform="rotate(${n1(A.a / R)} 0 ${n1(-1.6 * s)})">${tx(0, 1.6, sayi(A.k, 0) + '°', 20)}</g>`; }
      else { let d = '', nn = ''; const u = T.k[0][2]; for (let i = 0; i <= u * 10; i++){ d += `M${n1(i / 10 * s)} 0V${n1((i % 10 ? i % 5 ? .2 : .32 : .48) * s * (ad === 'cetvel' ? 1 : -1))}`; if (i % 10 === 0 && ad === 'cetvel') nn += tx(i / 10, -.85, i / 10, 12); }
        g = `<path data-al="${ad}" data-tur="govde" d="${y(T.sekil)}${T.ic ? y(T.ic) : ''}" fill-rule="evenodd" fill="#ffe9b0" fill-opacity=".6" stroke="#b26a00" stroke-width="1.8" stroke-linejoin="round"/><path d="${d}" stroke="#5b3b00" pointer-events="none"/>` + nn; }
      g += `<circle data-al="${ad}" data-tur="don" cx="${n1(T.tut[0] * s)}" cy="${n1(-T.tut[1] * s)}" r="14" fill="#ffd23f" stroke="#5b3b00" stroke-width="2"/><g pointer-events="none">${tx(T.tut[0], T.tut[1], '↻', 17)}</g>`; }
    t += `<g transform="translate(${n1(X(A.x))} ${n1(Y(A.y))})${ad === 'pergel' ? '' : ` rotate(${n1(-A.a / R)})`}" style="cursor:grab">${g}</g>`;
  }
  return t;
}
function aletSurukle(ad, tur, q, q0, A0, e){
  const A = S.aletler[ad]; if (!A) return;
  if (tur === 'govde'){ A.x = A0.x + q.x - q0.x; A.y = A0.y + q.y - q0.y; const v = vurNokta(N(A.x, A.y), 14 / P().v.s); if (v){ const g = geo(v); A.x = g.x; A.y = g.y; if (ad === 'aciolcer' && !A0.oturdu){ const a = P().n.find(o => o.t === 'aci' && o.p[1] === v), ag = a && geo(a.id); if (ag){ const u = yon(ag.b, ag.a), w = yon(ag.b, ag.c); let f = w - u; while (f < 0) f += TAU; A.a = f <= Math.PI ? u : w; A.k = Math.round(ag.d); } } } else if (ad === 'cetvel'){ const y = DG.yapistir(A); A.x = y.x; A.y = y.y; } }
  else if (tur === 'don'){ const T = ALET[ad].tut; let a = yon(A, q) - Math.atan2(T[1], T[0]); const d = Math.round(a / R / 15) * 15 * R; if (Math.abs(a - d) < 2 * R) a = d; A.a = a; }
  else if (tur === 'kol'){ let k = (yon(A, q) - A.a) / R; k = ((k % 360) + 360) % 360; A.k = Math.round(k > 270 ? 0 : Math.min(180, k)); }
  else if (tur === 'aciklik'){ const v = vurNokta(q, 14 / P().v.s), g = v ? geo(v) : q; A.r = Math.min(9.5, Math.max(.3, v ? uz(A, g) : Math.round(uz(A, g) * 10) / 10)); A.a = yon(A, g); }
  else if (tur === 'cevir'){ const y = yon(N(A.x, A.y), q), o0 = A0.son ?? y; let d = y - o0; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; A0.son = y; A.a += d; A0.top = (A0.top || 0) + d; A0.mn = Math.min(A0.mn || 0, A0.top); A0.mx = Math.max(A0.mx || 0, A0.top); const s = A0.a + A0.mn, w = Math.min(TAU, A0.mx - A0.mn); if (w > .03){ if (!A0.yay) A0.yay = ekle('yayc', null, {x: A.x, y: A.y, r: A.r, s, e: w}); Object.assign(bul(A0.yay), {s, e: w}); } }
}

/* ---------- masa üstündeki geçici çizimler ---------- */
DG.ustCiz = () => {
  let s = ''; const v = P().v.s;
  S.secili.forEach(id => { const o = bul(id), g = geo(id); if (!o) return;
    const h = `fill="none" stroke="#ffb300" stroke-width="9" stroke-opacity=".45" stroke-linecap="round" stroke-linejoin="round"`;
    if (noktaMi(o) && g) s += `<circle cx="${n1(X(g.x))}" cy="${n1(Y(g.y))}" r="12" ${h.replace('"9"', '"4"')}/>`;
    else if (g?.pts) s += `<path d="M${g.pts.map(q => `${n1(X(q.x))} ${n1(Y(q.y))}`).join('L')}Z" ${h}/>`;
    else if (g?.k === 'dogru'){ const [a, b, c, d] = DG.uclar(g); s += `<path d="M${n1(a)} ${n1(b)}L${n1(c)} ${n1(d)}" ${h}/>`; } else if (g?.k === 'cember') s += `<circle cx="${n1(X(g.x))}" cy="${n1(Y(g.y))}" r="${n1(g.r * v)}" ${h}/>`;
    else if (o.w) s += `<rect x="${n1(X(o.x) - 6)}" y="${n1(Y(o.y) - 6)}" width="${n1(o.w * v + 12)}" height="${n1(o.h * v + 12)}" rx="8" fill="none" stroke="#ffb300" stroke-width="2" stroke-dasharray="6 5"/>`;
    if (S.secili.length === 1 && o.w){ const x = X(o.x) + o.w * v + 6, y = Y(o.y) + o.h * v + 6; s += `<circle data-tut="boyut" cx="${n1(x)}" cy="${n1(y)}" r="11" fill="#ffd23f" stroke="#141a3a" stroke-width="2" style="cursor:nwse-resize"/>`; if (o.m === 'cisim' && !o.acin) s += `<circle data-tut="cevir" cx="${n1(X(o.x) - 6)}" cy="${n1(y)}" r="14" fill="#fff" stroke="#141a3a" stroke-width="2" style="cursor:grab"/>` + `<g pointer-events="none">${metin(X(o.x) - 6, y, '↻', {b: 16 / S.yazi, hale: false, r: '#141a3a'})}</g>`; }
    if (S.secili.length === 1 && o.t === 'karo' && g){ const ym = Math.max(...g.pts.map(q => q.y)); s += `<circle data-tut="karo" cx="${n1(X(o.x))}" cy="${n1(Y(ym) - 26)}" r="13" fill="#ffd23f" stroke="#141a3a" stroke-width="2"/><g pointer-events="none">${metin(X(o.x), Y(ym) - 26, '↻', {b: 16 / S.yazi, hale: false, r: '#141a3a'})}</g>`; } });
  if (S.bekle.length){ const c = `fill="none" stroke="#ffb300" stroke-width="2.6" stroke-dasharray="7 6"`; const g = S.bekle.map(geo); g.forEach(q => { if (q?.k === 'nokta') s += `<circle cx="${n1(X(q.x))}" cy="${n1(Y(q.y))}" r="11" ${c}/>`; else if (q?.k === 'dogru'){ const [a, b, e, d] = DG.uclar(q); s += `<path d="M${n1(a)} ${n1(b)}L${n1(e)} ${n1(d)}" stroke="#ffb300" stroke-width="9" stroke-opacity=".4"/>`; } else if (q?.pts) s += `<path d="M${q.pts.map(p => `${n1(X(p.x))} ${n1(Y(p.y))}`).join('L')}Z" stroke="#ffb300" stroke-width="8" stroke-opacity=".4" fill="none"/>`; });
    const p = g.filter(q => q?.k === 'nokta'), i = S.imlec; if (p.length && i){ if (S.arac === 'cember' || S.arac === 'dilim' && p.length < 2) s += `<circle cx="${n1(X(p[0].x))}" cy="${n1(Y(p[0].y))}" r="${n1(uz(p[0], i) * v)}" ${c}/>`; else if (ARAC[S.arac].adim !== 'NL') s += `<path d="M${[...p, i].map(q => `${n1(X(q.x))} ${n1(Y(q.y))}`).join('L')}" ${c}/>`; } }
  if (S.kutu){ const [a, b] = S.kutu; s += `<rect x="${n1(X(Math.min(a.x, b.x)))}" y="${n1(Y(Math.max(a.y, b.y)))}" width="${n1(Math.abs(a.x - b.x) * v)}" height="${n1(Math.abs(a.y - b.y) * v)}" fill="#2346d8" fill-opacity=".08" stroke="#2346d8" stroke-width="2" stroke-dasharray="6 5"/>`; }
  return s + aletCiz();
};

/* ---------- işaretçi olayları ---------- */
const parmak = new Map(); let is = null;
const yer = e => { const r = DG.svg.getBoundingClientRect(); return [(e.clientX - r.left) * S.w / r.width, (e.clientY - r.top) * S.h / r.height]; };
function bas(e){
  if (S.adim !== null) DG.oynatBitir?.(); DG.kok.querySelector('.dg-menu')?.remove();
  try { DG.svg.setPointerCapture(e.pointerId); } catch(_) {} DG.svg.focus({preventScroll: true});
  const [px, py] = yer(e); parmak.set(e.pointerId, [px, py]); const q = dunya(px, py);
  if (parmak.size === 2){ if (is?.tur === 'tasi' || is?.tur === 'kalem' || is?.tur === 'alet' || is?.tur === 'silgi'){ DG.vazgec(); } const [a, b] = [...parmak.values()]; is = {tur: 'kistir', d: Math.hypot(a[0] - b[0], a[1] - b[1]), m: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]}; S.kutu = null; return; }
  if (parmak.size > 2) return;
  const al = e.target.closest?.('[data-al]'), tut = e.target.closest?.('[data-tut]'); S.imlec = q;
  if (al && !(S.arac === 'kalem' && al.dataset.tur === 'govde')){ isaretle(); is = {tur: 'alet', ad: al.dataset.al, ne: al.dataset.tur, q0: q, A0: {...S.aletler[al.dataset.al]}}; return; }
  if (e.button === 1 || e.button === 2) { is = {tur: 'kaydir', p: [px, py]}; return; }
  if (tut && S.secili.length === 1){ const o = bul(S.secili[0]); isaretle(); is = {tur: 'tut', ne: tut.dataset.tut, o, k: {...o}, p: [px, py]}; return; }
  const a = S.arac, t = tolB(e);
  if (a === 'sec'){ const h = vur(q, t); if (!h){ is = {tur: 'kaydir', p: [px, py], bos: 1}; return; }
    const id = +h.split(':')[0], o = bul(id); isaretle(); if (e.shiftKey){ S.secili = S.secili.includes(id) ? S.secili.filter(x => x !== id) : [...S.secili, id]; } else if (!S.secili.includes(id)) S.secili = [id];
    const kay = o.t === 'kaydirici' && py > Y(o.y) - 14; is = {tur: kay ? 'kayd' : 'tasi', o, q0: q, p: [px, py], kok: DG.kokler(S.secili).map(k => [k, k.x, k.y]), kk: [o.kx || 0, o.ky || 0], c: o.c}; ciz(); return; }
  if (a === 'kutu'){ S.kutu = [q, q]; is = {tur: 'kutu'}; return; }
  if (a === 'buyutec'){ DG.yakinlas(1.6, px, py); return; }
  if (a === 'kalem'){ isaretle(); const f = opsiyon('kalem'), k = aletKenar(q) || q; is = {tur: 'kalem', id: ekle('kalem', null, {c: [[k.x, k.y]], renk: f === 'f' ? '#e0a800' : f, ...(f === 'f' ? {fosfor: 1, kalin: 16} : {})})}; ciz(); return; }
  if (a === 'silgi'){ isaretle(); is = {tur: 'silgi'}; silgi(q, t); return; }
  if (a === 'boya'){ const h = vurAlan(q, t) || kapaliCember(q); if (!h) return DG.uyar('Kapalı bir şeklin içine dokunun.'); islem(() => { const o = bul(h), r = opsiyon('boya'); if (o.t === 'model' || o.t === 'yazi') o.renk = r || undefined; else { o.dolgu = r || undefined; o.sayd = .45; } }); return; }
  if (ARAC[a].surukle){ S.kutu = [DG.yapistir(q), DG.yapistir(q)]; is = {tur: 'sekil', p: [px, py]}; return; }
  is = {tur: 'adim', p: [px, py], n: S.bekle.length}; besle(q, e);
}
const kapaliCember = q => { const c = gorunen().filter(o => { const g = geo(o.id); return g && ((g.k === 'cember' && uz(g, q) < g.r) || (g.k === 'elips' && ((q.x - g.x) / g.a) ** 2 + ((q.y - g.y) / g.b) ** 2 < 1)); }).sort((a, b) => (geo(a.id).r || 0) - (geo(b.id).r || 0))[0]; return c && String(c.id); };
function silgi(q, t){ const h = vur(q, t); if (h){ DG.sil([+h.split(':')[0]]); ciz(); } }
function oynat_(e){
  const [px, py] = yer(e), q = dunya(px, py); if (parmak.has(e.pointerId)) parmak.set(e.pointerId, [px, py]); S.imlec = q;
  if (!is){ if (S.bekle.length) ciz(); return; }
  const v = P().v;
  if (is.tur === 'kistir'){ if (parmak.size < 2) return; const [a, b] = [...parmak.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; v.ox += m[0] - is.m[0]; v.oy += m[1] - is.m[1]; is.m = m; if (is.d > 5) DG.yakinlas(d / is.d, ...m); is.d = d; return; }
  if (is.tur === 'kaydir'){ v.ox += px - is.p[0]; v.oy += py - is.p[1]; if (Math.hypot(px - is.p[0], py - is.p[1]) > 1) is.oynadi = 1; is.p = [px, py]; return ciz(); }
  if (is.tur === 'alet'){ aletSurukle(is.ad, is.ne, q, is.q0, is.A0, e); return ciz(); }
  if (is.tur === 'kutu' || is.tur === 'sekil'){ S.kutu[1] = is.tur === 'sekil' ? DG.yapistir(q) : q; return ciz(); }
  if (is.tur === 'kalem'){ const o = bul(is.id), k = aletKenar(q) || q, s = o.c[o.c.length - 1]; if (Math.hypot(k.x - s[0], k.y - s[1]) * v.s > 2){ o.c.push([Math.round(k.x * 1e3) / 1e3, Math.round(k.y * 1e3) / 1e3]); ciz(); } return; }
  if (is.tur === 'silgi') return silgi(q, tolB(e));
  if (is.tur === 'kayd'){ const o = is.o, t = Math.min(1, Math.max(0, (px - X(o.x)) / 150)); o.v = Math.round((o.min + t * (o.max - o.min)) / (o.adim || .1)) * (o.adim || .1); o.v = Math.min(o.max, Math.max(o.min, Math.round(o.v * 1e6) / 1e6)); is.oynadi = 1; return ciz(); }
  if (is.tur === 'tut'){ const o = is.o, k = is.k, dx = px - is.p[0], dy = py - is.p[1]; if (is.ne === 'boyut'){ if (o.t === 'resim'){ const f = Math.max(.1, 1 + dx / (k.w * v.s)); o.w = k.w * f; o.h = k.h * f; } else { o.w = Math.max(1.5, k.w + dx / v.s); o.h = Math.max(.8, k.h + dy / v.s); } } else if (is.ne === 'cevir'){ o.yaw = k.yaw + dx * .012; o.pit = Math.max(-1.5, Math.min(1.5, k.pit + dy * .01)); } else o.a = Math.round((yon(o, q) / R - 90) / 15) * 15; return ciz(); }
  if (is.tur === 'tasi'){ if (!is.oynadi && Math.hypot(px - is.p[0], py - is.p[1]) < 4) return; is.oynadi = 1; const o = is.o, dx = q.x - is.q0.x, dy = q.y - is.q0.y;
    if (S.secili.length === 1 && noktaMi(o)){ if (!DG.noktaTasi(o, q) && !is.dedi){ is.dedi = 1; DG.uyar('Bu nokta diğerlerine bağlı; bağlı olduğu noktaları sürükleyin.'); } }
    else if (o.t === 'olcu'){ o.kx = is.kk[0] + dx; o.ky = is.kk[1] + dy; }
    else { let sx = dx, sy = dy; if (is.kok.length && S.yapis && (is.kok[0][0].t === 'n' || o.t === 'karo')){ const y = DG.yapistir(N(is.kok[0][1] + dx, is.kok[0][2] + dy)); if (is.kok[0][0].t === 'n'){ sx = y.x - is.kok[0][1]; sy = y.y - is.kok[0][2]; } } is.kok.forEach(([k, x, y]) => { k.x = x + sx; k.y = y + sy; }); S.secili.forEach((id, i) => { const k = bul(id); if (k.t === 'kalem'){ is.cc = is.cc || {}; const c = is.cc[id] = is.cc[id] || k.c; k.c = c.map(([x, y]) => [x + sx, y + sy]); } }); if (!is.kok.length && !is.o.c && !is.dedi){ is.dedi = 1; } }
    return ciz(); }
}
function karoOturt(o){ const g = geo(o.id), tol = 12 / P().v.s; let en = tol, d = null; P().n.forEach(k => { if (k === o || k.t !== 'karo') return; geo(k.id).pts.forEach(a => g.pts.forEach(b => { const u = uz(a, b); if (u < en){ en = u; d = [a.x - b.x, a.y - b.y]; } })); }); if (d){ o.x += d[0]; o.y += d[1]; } }
function birak(e){
  parmak.delete(e.pointerId); const i = is; if (!i) return; if (i.tur === 'kistir'){ if (!parmak.size) is = null; return; } is = null;
  const [px, py] = yer(e), q = dunya(px, py);
  if (i.tur === 'kaydir'){ if (i.bos && !i.oynadi && S.secili.length){ S.secili = []; ozCiz(); ciz(); } DG.degisti?.(); return; }
  if (i.tur === 'kutu'){ const [a, b] = S.kutu, x0 = Math.min(a.x, b.x), x1 = Math.max(a.x, b.x), y0 = Math.min(a.y, b.y), y1 = Math.max(a.y, b.y), ic = p => p.x >= x0 && p.x <= x1 && p.y >= y0 && p.y <= y1; S.kutu = null;
    S.secili = gorunen().filter(o => { const g = geo(o.id); if (o.t === 'kalem') return o.c.every(c => ic(N(...c))); if (!g) return o.x !== undefined && ic(o); if (g.k === 'nokta') return ic(g); if (g.pts) return g.pts.every(ic); if (g.k === 'dogru') return ic(g.a) && (g.s !== 'parca' || ic(g.b)); return ic(N(g.x - (g.r || g.a), g.y - (g.r || g.b))) && ic(N(g.x + (g.r || g.a), g.y + (g.r || g.b))); }).map(o => o.id); S.arac = 'sec'; aracCiz(); ozCiz(); return ciz(); }
  if (i.tur === 'sekil'){ let [a, b] = S.kutu; S.kutu = null; if (Math.abs(a.x - b.x) < .3 || Math.abs(a.y - b.y) < .3) { if (Math.hypot(px - i.p[0], py - i.p[1]) > 8 && !['cember', 'daire'].includes(opsiyon('sekil'))){ DG.uyar('Köşeden köşeye çapraz sürükleyin.'); return ciz(); } b = N(a.x + 4, a.y + 3); } islem(() => sekil(opsiyon('sekil'), a, b)); return; }
  if (i.tur === 'adim'){ /* basılı sürükleme: ikinci noktayı bırakılan yere koy */ const A = ARAC[S.arac]; if (S.bekle.length > i.n && A.adim && 'N*S'.includes(A.adim[S.bekle.length] || (A.adim === '*' ? '*' : 'x')) && Math.hypot(px - i.p[0], py - i.p[1]) > 16) besle(q, e); return; }
  if (i.tur === 'tasi' && !i.oynadi){ const o = i.o; if (o.t === 'model' && DG.MODEL[o.m].tikla && S.secili.length === 1){ const s = P().v.s; DG.MODEL[o.m].tikla(o, px - X(o.x), py - Y(o.y), o.w * s, o.h * s); } else if (o.t === 'soru') o.ac = !o.ac; }
  if (i.tur === 'tasi' && i.oynadi && i.o.t === 'karo') karoOturt(i.o);
  bitir(); ozCiz();
}
function iptal(e){ parmak.delete(e.pointerId); if (is){ is = null; S.kutu = null; bitir(); } }

/* ---------- seçim paneli ---------- */
const AYAR = {kaydirici: [['ad', 'Ad', 'metin'], ['min', 'En küçük', 'sayi'], ['max', 'En büyük', 'sayi'], ['adim', 'Adım', 'sayi'], ['v', 'Değer', 'sayi']], yazi: [['m', 'Metin', 'alan'], ['b', 'Yazı boyu', 'sayi']], kesiry: [['tam', 'Tam', 'metin'], ['pay', 'Pay', 'metin'], ['payda', 'Payda', 'metin'], ['b', 'Boy', 'sayi']], soru: [['m', 'Cevap', 'metin']], parantez: [['m', 'Yazı (boşsa uzunluk)', 'metin'], ['ters', 'Öbür yana', 'onay']], fonk: [['f', 'y =', 'metin']], aci: [['yaz', 'Yazı (boşsa ölçü)', 'metin'], ['es', 'Yay sayısı', 'sayi'], ['dis', 'Dış açı', 'onay']], parca: [['es', 'Eşlik çizgisi', 'sayi']], resim: [['sol', 'Görünürlük (0–1)', 'sayi']]};
const ayarlar = o => o.t === 'model' ? DG.MODEL[o.m].ayar : o.t === 'cemberr' ? [{k: 'r', ad: 'Yarıçap (cm) ya da kaydırıcı adı', tur: 'deger'}] : o.t === 'uzak' ? [{k: 'r', ad: 'Uzunluk (cm)', tur: 'deger'}] : o.t === 'acili' ? [{k: 'd', ad: 'Açı (°)', tur: 'deger'}] : (AYAR[o.t] || []).map(([k, ad, tur]) => ({k, ad, tur}));
const degerYaz = v => typeof v === 'string' && v[0] === '@' ? bul(v.slice(1))?.ad || '' : v ?? '';
const gorGrup = o => o.t === 'gor' ? o.grup : ['cokgen', 'cember', 'cemberr', 'parca', 'isin', 'dogru', 'dilim', 'elips'].includes(o.t) && (o.p || []).every(q => bul(q)?.t === 'gor') ? bul(o.p[0])?.grup : 0;
function ozCiz(){
  const k = $('#dgOz'); if (!S.secili.length){ k.hidden = true; k.innerHTML = ''; return; } if (k.contains(document.activeElement) && document.activeElement.matches('input[type=text],input[type=number],textarea') && k.dataset.id === String(S.secili)) return;
  const cok = S.secili.length > 1, o = bul(S.secili[0]), g = geo(o.id), nokta = noktaMi(o), r = DG.VRENK(o); k.hidden = false; k.dataset.id = String(S.secili);
  const bilgi = cok ? '' : nokta && g ? `Konum (${sayi(g.x)}; ${sayi(g.y)})` : g?.k === 'dogru' && g.s === 'parca' ? `Uzunluk ${sayi(uz(g.a, g.b))} cm` : g?.pts ? `Çevre ${sayi(DG.cevre(g.pts))} cm · Alan ${sayi(DG.alan(g.pts))} cm²` : g?.k === 'cember' ? `r = ${sayi(g.r)} cm · Çevre ${sayi(TAU * g.r)} cm · Alan ${sayi(Math.PI * g.r ** 2)} cm²` : g?.k === 'dilim' ? `Merkez açı ${sayi(g.e / R, 0)}° · Yay ${sayi(g.r * g.e)} cm` : '';
  const dugme = (d, t, x = '') => `<button data-oz="${d}"${x}>${t}</button>`;
  k.innerHTML = `<div class="dg-ozust"><b>${esc(cok ? `${S.secili.length} nesne` : DG.tanim(o))}</b>${dugme('gizle', yolI('M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 110 6 3 3 0 010-6z'), ' title="Gizle ya da göster" aria-label="Gizle ya da göster"')}${dugme('kopya', yolI('M9 9h11v11H9zM5 15H4V4h11v1'), ' title="Kopyala" aria-label="Kopyala"')}${dugme('sil', yolI('M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13'), ' title="Sil" aria-label="Sil" class="kir"')}${dugme('kapat', yolI('M6 6l12 12M18 6L6 18'), ' title="Paneli kapat" aria-label="Paneli kapat"')}</div>
    ${bilgi ? `<p>${bilgi}</p>` : ''}
    ${!cok && o.ad !== undefined && o.t !== 'kaydirici' ? `<div class="dg-sat"><label for="ozAd">Ad</label><input type="text" id="ozAd" data-ay="ad" data-tur="metin" maxlength="12" value="${esc(o.ad)}"><label class="on"><input type="checkbox" data-ay="adGizli" data-tur="onay"${o.adGizli ? ' checked' : ''}>Gizle</label></div>` : ''}
    ${cok ? '' : ayarlar(o).map((a, i) => `<div class="dg-sat"><label for="ozA${i}">${esc(a.ad)}</label>${a.tur === 'secim' ? `<select id="ozA${i}" data-ay="${a.k}" data-tur="metin">${Object.entries(a.d).map(([k, v]) => `<option value="${k}"${o[a.k] === k ? ' selected' : ''}>${esc(v)}</option>`).join('')}</select>` : a.tur === 'onay' ? `<input type="checkbox" id="ozA${i}" data-ay="${a.k}" data-tur="onay"${o[a.k] ? ' checked' : ''}>` : a.tur === 'alan' ? `<textarea id="ozA${i}" data-ay="${a.k}" data-tur="metin" rows="2">${esc(o[a.k])}</textarea>` : `<input id="ozA${i}" type="${a.tur === 'sayi' ? 'number' : 'text'}" step="any"${a.min !== undefined ? ` min="${a.min}" max="${a.max}"` : ''} data-ay="${a.k}" data-tur="${a.tur}" value="${esc(degerYaz(o[a.k]))}">`}</div>`).join('')}
    ${!cok && gorGrup(o) ? `<div class="dg-dz">${dugme('canlan', 'Dönüşümü canlandır')}</div>` : ''}${!cok && o.t === 'karo' ? `<div class="dg-dz">${dugme('don15', '15° döndür')}${dugme('don45', '45° döndür')}${dugme('ters', 'Ters çevir')}</div>` : ''}${!cok && o.t === 'kaydirici' ? `<div class="dg-dz">${dugme('oynat', S.kayOyn ? 'Durdur' : 'Oynat')}</div>` : ''}${!cok && g?.pts && o.t === 'cokgen' ? `<div class="dg-dz">${dugme('kosegen', 'Köşegenler')}${dugme('acilar', 'Açılar')}${dugme('kenarlar', 'Kenarlar')}</div>` : ''}
    <div class="dg-renk" role="group" aria-label="Renk">${Object.values(RENK).map(c => `<button data-renk="${c}" style="--c:${c}" aria-pressed="${c === r}" aria-label="Renk"></button>`).join('')}</div>
    ${o.t === 'model' ? '' : `<div class="dg-dz">${dugme('ince', 'İnce')}${dugme('kalin', 'Kalın')}${nokta ? '' : dugme('kesik', 'Kesik')}${g?.pts || g?.k === 'cember' || g?.k === 'elips' ? dugme('dolgu', o.dolgu ? 'Dolguyu kaldır' : 'Doldur') : ''}</div>`}<div class="dg-dz">${dugme('one', 'Öne al')}${dugme('arka', 'Arkaya al')}</div>`;
}
DG.ozCiz = ozCiz;
function ozTik(b){
  const d = b.dataset.oz, os = S.secili.map(bul).filter(Boolean); if (b.dataset.renk) return islem(() => os.forEach(o => { o.renk = b.dataset.renk; if (o.dolgu) o.dolgu = b.dataset.renk; })), ozCiz();
  if (d === 'kapat'){ S.secili = []; ozCiz(); return ciz(); } if (d === 'oynat') return kayOynat(os[0]); if (d === 'canlan'){ S.sonDonusum = gorGrup(os[0]); return DG.canlandir(); }
  if (d === 'kopya'){ kopyala(); return; }
  islem(() => { if (d === 'sil') DG.sil(S.secili); else if (d === 'gizle') os.forEach(o => o.gizli = !o.gizli); else if (d === 'don15') os[0].a += 15; else if (d === 'don45') os[0].a += 45; else if (d === 'ters') os[0].ters = !os[0].ters; else if (d === 'ince' || d === 'kalin') os.forEach(o => { const k = d === 'kalin' ? 1 : -1; if (noktaMi(o)) o.boy = Math.min(12, Math.max(3, (o.boy || 5) + k)); else o.kalin = Math.min(9, Math.max(1, (o.kalin || 2.4) + k)); }); else if (d === 'kesik') os.forEach(o => o.kesik = ((o.kesik || 0) + 1) % 3); else if (d === 'dolgu'){ const v = !os[0].dolgu; os.forEach(o => { o.dolgu = v ? DG.VRENK(o) : undefined; o.sayd = .3; }); }
    else if (d === 'one' || d === 'arka'){ const s = new Set(os), k = P().n.filter(o => !s.has(o)); P().n = d === 'one' ? [...k, ...os] : [...os, ...k]; }
    else { const p = os[0].p, n = p.length; if (d === 'kosegen'){ for (let i = 0; i < n; i++) for (let j = i + 2; j < n; j++) if (!(i === 0 && j === n - 1)) ekle('parca', [p[i], p[j]], {renk: RENK.mor, kesik: 1}); } else if (d === 'acilar') p.forEach((_, i) => ekle('aci', [p[(i + n - 1) % n], p[i], p[(i + 1) % n]])); else p.forEach((_, i) => ekle('olcu', [`${os[0].id}:${i}`], {ne: 'uzunluk'})); } });
  if (d === 'gizle' && !S.gizliGoster && os.some(o => o.gizli)){ S.secili = []; DG.uyar('Gizlendi. Menüden “Gizlileri göster” ile geri getirebilirsiniz.'); ciz(); } ozCiz();
}
function kopyala(){ islem(() => { const s = new Set(), gez = r => { const o = bul(r); if (!o || s.has(o.id)) return; (o.p || []).forEach(gez); s.add(o.id); }; S.secili.forEach(gez); const es = {}, yeni = []; P().n.filter(o => s.has(o.id)).forEach(o => { const k = JSON.parse(JSON.stringify(o)), eski = k.id; delete k.id; const t = k.t; delete k.t; const p = k.p?.map(q => { const [i, j] = q.split(':'); return es[i] + (j === undefined ? '' : ':' + j); }); delete k.p; if (k.x !== undefined){ k.x += 1; k.y -= 1; } if (k.c && t === 'kalem') k.c = k.c.map(([x, y]) => [x + 1, y - 1]); if (k.ad && noktaMi(o)) k.ad = undefined; es[eski] = ekle(t, p, k); yeni.push(eski); }); S.secili = S.secili.map(i => es[i]); }); ozCiz(); ciz(); }
let kayZ = 0; function kayOynat(o){ if (kayZ){ clearInterval(kayZ); kayZ = 0; S.kayOyn = false; return ozCiz(); } let y = 1; const id = o.id; S.kayOyn = true; ozCiz(); kayZ = setInterval(() => { const k = bul(id); if (!k || !DG.acik){ clearInterval(kayZ); kayZ = 0; S.kayOyn = false; return; } k.v = Math.round((k.v + y * (k.adim || .1)) * 1e6) / 1e6; if (k.v >= k.max){ k.v = k.max; y = -1; } if (k.v <= k.min){ k.v = k.min; y = 1; } ciz(); }, 90); }
function ozDegis(i){
  const o = bul(S.secili[0]); if (!o) return; const k = i.dataset.ay, t = i.dataset.tur; let v = t === 'onay' ? i.checked : i.value;
  if (t === 'sayi'){ v = parseFloat(String(v).replace(',', '.')); if (!Number.isFinite(v)) return; if (i.min !== '') v = Math.max(+i.min, v); if (i.max !== '') v = Math.min(+i.max, v); if (['n', 'payda', 'adet', 'sat', 'sut', 'bol', 'p1', 'p2', 'q1', 'q2'].includes(k)) v = Math.round(v); }
  if (t === 'deger'){ const s = P().n.find(q => q.t === 'kaydirici' && q.ad === String(v).trim()); v = s ? '@' + s.id : parseFloat(String(v).replace(',', '.')); if (typeof v === 'number' && !(Number.isFinite(v))) return DG.uyar('Bir sayı ya da kaydırıcı adı yazın.'); }
  if (o.t === 'model' && k === 'payda') o.sec = (o.sec || []).filter(x => x < v * (o.adet || 1) || o.m === 'duvar');
  islem(() => { o[k] = v; if (o.t === 'model' && o.m === 'kup' && k === 'n') o.k = o.k.slice(0, v).map(r => r.slice(0, v)); }); 
}

/* ---------- pencere, soru ve uyarı ---------- */
DG.uyar = m => { const u = $('#dgUyar'); u.textContent = m; u.hidden = false; clearTimeout(DG.uyar.z); DG.uyar.z = setTimeout(() => u.hidden = true, 3600); };
DG.pencere = (baslik, ic, {genis = false, kapandi} = {}) => {
  DG.kok.querySelector('.dg-pen')?.remove(); const onceki = document.activeElement, d = document.createElement('div'); d.className = 'dg-pen'; d.innerHTML = `<div class="dg-kutu${genis ? ' genis' : ''}" role="dialog" aria-modal="true" aria-label="${esc(baslik)}"><div class="dg-pust"><h3>${esc(baslik)}</h3><button data-kapa aria-label="Kapat">${yolI('M6 6l12 12M18 6L6 18')}</button></div><div class="dg-pic">${ic}</div></div>`;
  d.kapat = () => { if (!d.isConnected) return; d.remove(); kapandi?.(); if (onceki?.isConnected) onceki.focus({preventScroll: true}); }; d.addEventListener('pointerdown', e => { if (e.target === d) d.kapat(); }); d.addEventListener('click', e => { if (e.target.closest('[data-kapa]')) d.kapat(); }); DG.kok.append(d); (d.querySelector('.dg-pic input,.dg-pic button,.dg-pic textarea,.dg-pic select') || d.querySelector('button')).focus({preventScroll: true}); return d;
};
DG.alanlar = a => a.map(f => `<div class="dg-sat"><label for="f_${f.k}">${esc(f.ad)}</label>${f.tur === 'alan' ? `<textarea id="f_${f.k}" name="${f.k}" rows="${f.satir || 3}">${esc(f.v)}</textarea>` : f.tur === 'secim' ? `<select id="f_${f.k}" name="${f.k}">${Object.entries(f.d).map(([k, v]) => `<option value="${esc(k)}"${String(f.v) === k ? ' selected' : ''}>${esc(v)}</option>`).join('')}</select>` : f.tur === 'onay' ? `<input type="checkbox" id="f_${f.k}" name="${f.k}"${f.v ? ' checked' : ''}>` : `<input type="text" id="f_${f.k}" name="${f.k}" value="${esc(f.v)}" autocomplete="off"${f.tur === 'sayi' ? ' inputmode="decimal"' : ''}>`}</div>`).join('');
DG.formOku = f => Object.fromEntries([...f.elements].filter(e => e.name).map(e => [e.name, e.type === 'checkbox' ? e.checked : e.value.trim()]));
DG.sor = (baslik, a, dugme = 'Ekle') => new Promise(ok => { let c = null; const d = DG.pencere(baslik, `<form>${DG.alanlar(a)}<div class="dg-dz son"><button class="ana">${esc(dugme)}</button></div></form>`, {kapandi: () => ok(c)}); d.querySelector('form').onsubmit = e => { e.preventDefault(); c = DG.formOku(e.target); d.kapat(); }; });

Object.assign(DG, {opsiyon, aracCiz, vur, kopyala, GRUP, SEKIL, olay: {bas, oynat: oynat_, birak, iptal}, ozTik, ozDegis, besle});
})();
