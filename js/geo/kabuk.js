/* =====================================================================
   DİNAMİK GEOMETRİ · 6) KABUK
   Pencerenin iskeleti, üst çubuk, menü, klavye, otomatik kayıt.
   ===================================================================== */
(() => {
'use strict';
const DG = window.DG, {S, P, esc, yolI, svgI, ARAC, GRUP, ZRENK, ciz, uyar} = DG;
const k = DG.kok = document.createElement('div'); k.id = 'dg'; k.hidden = true; k.setAttribute('role', 'dialog'); k.setAttribute('aria-modal', 'true'); k.setAttribute('aria-label', 'Dinamik geometri');
const ust = (id, d, t, ad) => `<button data-u="${id}" title="${t}" aria-label="${t}"${ad ? ' class="yazili"' : ''}>${svgI(d)}${ad ? `<span>${ad}</span>` : ''}</button>`;
const p = d => `<path d="${d}"/>`;
const ZEMIN = {kare: 'Kareli', nokta: 'Noktalı', izometrik: 'İzometrik', cizgili: 'Çizgili', eksen: 'Koordinat', yok: 'Düz'};
k.innerHTML = `
<div class="dg-ust">
  <b class="dg-ad">Dinamik geometri</b>
  <div class="dg-sn" role="group" aria-label="Konular"><span>Konular</span>${[5, 6, 7, 8].map(s => `<button data-snf="${s}" class="s${s}" aria-label="${s}. sınıf konuları">${s}</button>`).join('')}</div>
  <div class="dg-gr">${ust('geri', p('M9 14L4 9l5-5M4 9h10.5a5.5 5.5 0 010 11H11'), 'Geri al (Ctrl+Z)')}${ust('ileri', p('M15 14l5-5-5-5M20 9H9.5a5.5 5.5 0 000 11H13'), 'Yinele (Ctrl+Y)')}${ust('temizle', p('M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13'), 'Masayı temizle')}</div>
  <select id="dgZemin" aria-label="Zemin">${Object.entries(ZEMIN).map(([a, b]) => `<option value="${a}">${b}</option>`).join('')}</select>
  <select id="dgKare" aria-label="Kare boyu"><option value="">Boy</option><option value="24">S</option><option value="36">M</option><option value="48">L</option><option value="64">XL</option></select>
  <div class="dg-gr">${ust('hazir', '<rect x="3.5" y="3.5" width="7" height="7"/><circle cx="17" cy="7" r="3.5"/><path d="M3.5 20.5l3.5-7 3.5 7zM14 14h6.5v6.5H14z"/>', 'Hazır çizimler', 'Hazır')}${ust('kutu', p('M3 8h18v12H3zM8 8V5h8v3M3 13h18M10 12v3h4v-3'), 'Araç kutusu', 'Kutu')}${ust('komut', p('M4 6l6 6-6 6M12 18h8'), 'Komut satırı ( / )')}${ust('indir', p('M12 4v11M7 11l5 5 5-5M5 20h14'), 'Resim, çalışma kâğıdı ya da soru kartı indir', 'İndir')}${ust('paylas', '<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.2 10.8l7.6-4.5M8.2 13.2l7.6 4.5"/>', 'Kaydet, karekod ya da kodla paylaş', 'Paylaş')}${ust('tahta', p('M3 4h18v12H3zM12 16v4M8 20h8'), 'Akıllı tahta görünümü')}${ust('tam', p('M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5'), 'Tam ekran')}${ust('menu', p('M4 7h16M4 12h16M4 17h16'), 'Diğer')}</div>
  <button data-u="kapat" class="dg-kpt">Kapat ✕</button>
</div>
<nav id="dgArac" aria-label="Araçlar">${Object.keys(GRUP).map(g => `<section><h4 style="--c:${GRUP[g]}">${g}</h4><div>${Object.entries(ARAC).filter(([, a]) => a.g === g).map(([i, a]) => `<button data-arac="${i}" style="--c:${GRUP[g]}" aria-pressed="false" title="${esc(a.ad)}">${svgI(a.i)}<span>${esc(a.ad)}</span></button>`).join('')}</div></section>`).join('')}</nav>
<div id="dgMasa">
  <svg id="dgSvg" tabindex="0" role="application" aria-label="Çizim masası" xmlns="http://www.w3.org/2000/svg" font-family="Inter,Arial,sans-serif"></svg>
  <div id="dgSec" class="dg-sec" role="group" aria-label="Araç seçenekleri" hidden></div>
  <div class="dg-sag"><div class="dg-gr">${ust('buyutec', '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4M8.5 11h5M11 8.5v5"/>', 'Büyüteç')}<button data-u="ortala" title="Çizimi ekrana sığdır">Ortala</button><button data-u="boy" title="Gerçek boy: 1 birim = 1 cm. Yeniden dokununca ekran ayarı açılır.">1:1</button></div><div class="dg-gr"><button data-u="onceki" aria-label="Önceki sayfa">‹</button><span id="dgSy" aria-live="polite">1 / 1</span><button data-u="sonraki" aria-label="Sonraki sayfa">›</button><button data-u="yeni" title="Yeni sayfa" aria-label="Yeni sayfa">+</button></div><div class="dg-gr"><button data-u="yk" aria-label="Yazıları küçült">A−</button><button data-u="yb" aria-label="Yazıları büyüt">A+</button></div></div>
  <div id="dgOz" class="dg-oz" hidden></div>
  <form id="dgKomut" hidden><label class="gizle" for="dgKi">Komut</label><input id="dgKi" autocomplete="off" placeholder="paralelkenar taban 8 yükseklik 5"><button class="ana">Çiz</button><button type="button" data-u="ornek" aria-label="Komut örnekleri">?</button><button type="button" data-u="komut" aria-label="Komut satırını kapat">✕</button></form>
  <div id="dgTablo" hidden></div>
  <p id="dgIpucu"></p><div id="dgUyar" role="status" hidden></div>
</div>
<aside id="dgYan" aria-label="Etkinlik paneli"><div class="dg-skm" role="tablist"><button data-sekme="etk" role="tab" aria-selected="true">Etkinlik</button><button data-sekme="adim" role="tab" aria-selected="false">İnşa adımları</button><button data-sekme="var" role="tab" aria-selected="false">Denetle</button><button data-u="panel" aria-label="Paneli kapat">›</button></div><div id="dgPanel"></div></aside>
<button id="dgPAc" data-u="panelac">Etkinlik</button>`;
document.body.append(k);
const $ = s => k.querySelector(s); DG.svg = $('#dgSvg');

DG.ustGuncel = () => { $('#dgZemin').value = P().zemin; $('#dgSy').textContent = `${S.no + 1} / ${S.sayfalar.length}`; const s = P().v.s; $('#dgKare').value = [24, 36, 48, 64].includes(Math.round(s)) ? Math.round(s) : ''; };
DG.boyutla = () => { const r = $('#dgMasa').getBoundingClientRect(); if (!r.width) return; const dx = (r.width - S.w) / 2, dy = (r.height - S.h) / 2; S.w = Math.round(r.width); S.h = Math.round(r.height); DG.svg.setAttribute('viewBox', `0 0 ${S.w} ${S.h}`); S.sayfalar.forEach(s => { s.v.ox += dx; s.v.oy += dy; }); ciz(); };
new ResizeObserver(() => DG.acik && DG.boyutla()).observe($('#dgMasa'));

/* otomatik kayıt: masa bu tarayıcıda kaldığı yerden açılır */
let kz; DG.degisti = () => { clearTimeout(kz); kz = setTimeout(kayit, 600); DG.ustGuncel(); };
const kayit = () => DG.yazK('dg-masa', {s: S.sayfalar, no: S.no, konu: S.konu, yazi: S.yazi, w: S.w, h: S.h});
addEventListener('pagehide', () => DG.acik && kayit());
let ilk = true;
DG.ac = () => { if (DG.acik) return; DG.acik = true; DG.donus = document.activeElement; k.hidden = false; const r = $('#dgMasa').getBoundingClientRect(); S.w = Math.round(r.width) || 800; S.h = Math.round(r.height) || 600; DG.svg.setAttribute('viewBox', `0 0 ${S.w} ${S.h}`);
  if (ilk){ ilk = false; const o = DG.oku('dg-masa', null); let tamam = false; if (o){ try { DG.yukle(o.s, o.no); S.yazi = Math.min(2.4, Math.max(.6, +o.yazi || 1)); if (o.konu && DG.KONU.some(q => q.id === o.konu.id)) S.konu = {id: o.konu.id, tik: Array.isArray(o.konu.tik) ? o.konu.tik : []}; tamam = P().n.length > 0; } catch(_) {} } if (!tamam) S.sayfalar.forEach(s => { s.v.ox = S.w / 2; s.v.oy = S.h / 2; }); else DG.ortala();
    if (innerWidth > 1000) DG.panelAc('etk'); }
  DG.ustGuncel(); DG.aracCiz(); DG.panelTam(); ciz(); DG.svg.focus({preventScroll: true}); if (/^#dg/.test(location.hash)) DG.adresten().then(DG.cizHemen); else DG.cizHemen(); };
DG.kapat = () => { if (!DG.acik) return; kayit(); DG.acik = false; k.hidden = true; if (/^#dg/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search); DG.donus?.isConnected && DG.donus.focus({preventScroll: true}); };

const sayfaGit = n => { if (S.bekle.length) DG.vazgec(); S.no = Math.max(0, Math.min(S.sayfalar.length - 1, n)); S.secili = []; S.bekle = []; S.adim = null; S.konu = null; DG.bayat(); DG.ozCiz(); DG.panelTam(); DG.ustGuncel(); ciz(); };
function menu(b){ const e = k.querySelector('.dg-menu'); if (e) return e.remove(); const m = document.createElement('div'); m.className = 'dg-menu';
  m.innerHTML = `<div class="dg-zr" role="group" aria-label="Zemin rengi">${Object.entries({beyaz: 'Beyaz', krem: 'Krem', sari: 'Açık sarı', yesil: 'Açık yeşil', mavi: 'Açık mavi', tahta: 'Koyu tahta'}).map(([a, t]) => `<button data-zr="${a}" style="background:${ZRENK[a]}" title="${t}" aria-label="Zemin rengi: ${t}" aria-pressed="${P().renk === a}"></button>`).join('')}</div>${[['birim', P().birim ? 'Birim göstergesini gizle' : 'Birim göstergesi'], ['yapis', S.yapis ? 'Izgaraya yapışmayı kapat' : 'Izgaraya yapıştır'], ['gizli', S.gizliGoster ? 'Gizlileri sakla' : 'Gizlileri göster'], ['tablo', 'Ölçüm tablosu'], ['canlandir', 'Son dönüşümü canlandır'], ['foto', 'Fotoğraf ekle'], ['sayfasil', 'Bu sayfayı sil'], ['yardim', 'Yardım']].map(([a, t]) => `<button data-u="${a}">${t}</button>`).join('')}`; k.append(m); const r = b.getBoundingClientRect(), g = k.getBoundingClientRect(); m.style.top = r.bottom - g.top + 6 + 'px'; m.style.right = Math.max(8, g.right - r.right) + 'px'; m.querySelector('button').focus(); }
const IS = {
  geri: () => { if (S.bekle.length) return DG.vazgec(); DG.geriAl(); DG.ozCiz(); }, ileri: () => { DG.geriAl(true); DG.ozCiz(); }, temizle: () => DG.temizle(), hazir: () => DG.hazirlar(), kutu: () => DG.kutuAc(), paylas: () => DG.dosya(), indir: () => DG.kagit('sekil'),
  komut: () => { const f = $('#dgKomut'); f.hidden = !f.hidden; f.hidden ? DG.svg.focus() : $('#dgKi').focus(); }, ornek: () => { const d = DG.pencere('Komut örnekleri', `<div class="dg-kart arac">${DG.KOMUT.map(q => `<button data-q="${esc(q)}"><b>${esc(q)}</b></button>`).join('')}</div>`); d.onclick = e => { const b = e.target.closest('[data-q]'); if (b){ d.kapat(); DG.komut(b.dataset.q); } }; },
  tahta: () => { k.classList.toggle('buyuk'); S.yazi = k.classList.contains('buyuk') ? Math.max(S.yazi, 1.4) : 1; DG.boyutla(); }, tam: () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.().catch(() => uyar('Tam ekran bu görünümde kullanılamıyor.')), kapat: () => DG.kapat(),
  buyutec: () => DG.aracSec(S.arac === 'buyutec' ? 'sec' : 'buyutec'), ortala: () => { DG.ortala(); DG.ustGuncel(); }, boy: () => { DG.gercekBoy(); DG.ustGuncel(); }, onceki: () => sayfaGit(S.no - 1), sonraki: () => sayfaGit(S.no + 1), yeni: () => { if (S.sayfalar.length >= 30) return uyar('En çok 30 sayfa açılabilir.'); const y = DG.yeniSayfa(); y.v = {ox: S.w / 2, oy: S.h / 2, s: 36}; y.zemin = P().zemin; y.renk = P().renk; S.sayfalar.push(y); sayfaGit(S.sayfalar.length - 1); DG.degisti(); },
  yk: () => { S.yazi = Math.max(.6, S.yazi - .2); ciz(); }, yb: () => { S.yazi = Math.min(2.4, S.yazi + .2); ciz(); }, panel: () => { k.classList.remove('panelli'); }, panelac: () => DG.panelAc('etk'),
  birim: () => { P().birim = !P().birim; ciz(); }, yapis: () => { S.yapis = !S.yapis; uyar(S.yapis ? 'Noktalar ızgaraya yapışır.' : 'Noktalar serbest yerleşir.'); }, gizli: () => { S.gizliGoster = !S.gizliGoster; ciz(); }, tablo: () => DG.tabloAc(), canlandir: () => DG.canlandir(), foto: () => DG.foto(), yardim: () => DG.yardim(),
  sayfasil: () => { if (S.sayfalar.length === 1) return DG.temizle(); const d = DG.pencere('Bu sayfa silinsin mi?', `<p>${S.no + 1}. sayfadaki çizimler geri alınamaz.</p><div class="dg-dz son"><button data-kapa>Vazgeç</button><button class="kir" data-ev>Sayfayı sil</button></div>`); d.querySelector('[data-ev]').onclick = () => { d.kapat(); const n = S.no; S.sayfalar.splice(n, 1); const f = q => q.filter(g => g.no !== n).map(g => ({...g, no: g.no > n ? g.no - 1 : g.no})); S.geri = f(S.geri); S.ileri = f(S.ileri); sayfaGit(n); DG.degisti(); }; },
};
k.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b){ if (!e.target.closest('.dg-menu')) k.querySelector('.dg-menu')?.remove(); return; } const d = b.dataset;
  if (d.u === 'menu') return menu(b); if (b.closest('.dg-menu')) k.querySelector('.dg-menu').remove(); else k.querySelector('.dg-menu')?.remove();
  if (d.u) return IS[d.u]?.(); if (d.arac) return DG.aracSec(d.arac); if (d.snf) return DG.konular(+d.snf); if (d.sinif) return DG.konular(+d.sinif); if (d.konu) return DG.konuBaslat(d.konu); if (d.sekme) return DG.panelAc(d.sekme); if (d.zr){ P().renk = d.zr; DG.degisti(); return ciz(); }
  if (d.ops !== undefined && b.closest('#dgSec')){ if (S.bekle.length) DG.vazgec(); S.ops[S.arac] = d.ops; return DG.aracCiz(); } if (d.kagit !== undefined){ S.ops.kagit = !S.ops.kagit; return DG.aracCiz(); } if (d.gon) return DG.aletAc(d.gon); if (b.closest('#dgOz')) return DG.ozTik(b); if (d.adim) return DG.adimla(d.adim); if (d.sec && b.closest('#dgPanel')){ S.arac = 'sec'; S.secili = [+d.sec]; DG.aracCiz(); DG.ozCiz(); return ciz(); } if (d.goster) b.textContent = d.goster;
});
k.addEventListener('change', e => { const t = e.target; if (t.id === 'dgKenar'){ if (S.bekle.length) DG.vazgec(); S.ops.kenar = +t.value; return; } if (t.id === 'dgZemin') return DG.islem(() => P().zemin = t.value); if (t.id === 'dgKare'){ if (t.value) DG.yakinlas(t.value / P().v.s); return; } if (t.dataset.ay) return DG.ozDegis(t); if (t.dataset.gor !== undefined && S.konu){ const j = +t.dataset.gor; S.konu.tik = t.checked ? [...S.konu.tik, j] : S.konu.tik.filter(q => q !== j); DG.degisti(); } });
k.addEventListener('input', e => { if (e.target.dataset.adimr !== undefined) DG.adimAyar(+e.target.value); });
$('#dgKomut').onsubmit = e => { e.preventDefault(); if (DG.komut($('#dgKi').value) !== false) $('#dgKi').select(); };
const v = DG.svg; v.addEventListener('pointerdown', DG.olay.bas); v.addEventListener('pointermove', DG.olay.oynat); v.addEventListener('pointerup', DG.olay.birak); v.addEventListener('pointercancel', DG.olay.iptal); v.addEventListener('contextmenu', e => e.preventDefault());
v.addEventListener('wheel', e => { e.preventDefault(); const r = v.getBoundingClientRect(); DG.yakinlas(Math.exp(-e.deltaY * .0014), e.clientX - r.left, e.clientY - r.top); }, {passive: false});

/* klavye: pencere açıkken sayfanın kendi kısayolları çalışmaz */
addEventListener('keydown', e => {
  if (!DG.acik) return; e.stopImmediatePropagation(); const t = e.key.toLowerCase(), c = e.ctrlKey || e.metaKey, pen = k.querySelector('.dg-pen'), giris = e.target.closest?.('input:not([type=checkbox]):not([type=range]),textarea,select');
  if (e.key === 'Tab'){ const kap = pen || k, l = [...kap.querySelectorAll('button,input,select,textarea,[tabindex="0"]')].filter(q => q.offsetParent !== null || q === v); if (!l.length) return; const i = l.indexOf(document.activeElement); if (i < 0 || (e.shiftKey ? i === 0 : i === l.length - 1)){ e.preventDefault(); l[e.shiftKey ? l.length - 1 : 0].focus(); } return; }
  if (t === 'escape'){ if (document.fullscreenElement) return; e.preventDefault(); const m = k.querySelector('.dg-menu'); if (m) return m.remove(); if (pen) return pen.kapat(); if (giris) return v.focus(); if (S.bekle.length) return DG.vazgec(); if (S.arac !== 'sec') return DG.aracSec('sec'); if (S.secili.length){ S.secili = []; DG.ozCiz(); return ciz(); } return; }
  if (giris || pen) return;
  if (c && t === 'z'){ e.preventDefault(); return e.shiftKey ? IS.ileri() : IS.geri(); } if (c && t === 'y'){ e.preventDefault(); return IS.ileri(); }
  if (c && t === 'a'){ e.preventDefault(); S.arac = 'sec'; S.secili = P().n.filter(o => !o.gizli).map(o => o.id); DG.aracCiz(); DG.ozCiz(); return ciz(); } if (c && t === 'd'){ e.preventDefault(); return S.secili.length && DG.kopyala(); } if (c) return;
  if (t === '/'){ e.preventDefault(); const f = $('#dgKomut'); f.hidden = false; return $('#dgKi').focus(); }
  if ((t === 'delete' || t === 'backspace') && S.secili.length){ e.preventDefault(); DG.islem(() => DG.sil(S.secili)); return DG.ozCiz(); }
  const y = {arrowleft: [-1, 0], arrowright: [1, 0], arrowup: [0, 1], arrowdown: [0, -1]}[t]; if (y && S.secili.length && document.activeElement === v){ e.preventDefault(); const a = e.shiftKey ? 1 : .1; DG.islem(() => DG.kokler(S.secili).forEach(o => { o.x = Math.round((o.x + y[0] * a) * 1e3) / 1e3; o.y = Math.round((o.y + y[1] * a) * 1e3) / 1e3; })); }
}, true);
addEventListener('hashchange', () => { if (DG.acik && /^#dg/.test(location.hash)) DG.adresten(); });
})();
