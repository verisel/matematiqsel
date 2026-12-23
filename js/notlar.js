/* =====================================================================
   NOTLAR — "Notlar" düğmesine basınca kitabın üstünde sürüklenerek bir alan
   seçilir ve orada boş bir yazı sayfası açılır. Sayfanın kendi kalemi yoktur:
   üst çubuktaki kalem, fosforlu, silgi, renk, kalınlık ve geri al kullanılır.
   Başlığından taşınır, köşesinden boyutlanır. Sayfalar bu tarayıcıda saklanır.
   ===================================================================== */
(function(){
  const KEY = 'mat-notlar-v2', ESKI = 'mat-notlar-v1', ENAZ_W = 120, ENAZ_H = 100;
  const ZEMIN = [['bos', 'Boş'], ['kare', 'Kareli'], ['cizgi', 'Çizgili']];
  const oku = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch(_) { return d; } };
  const {G, cizgi, basla, onayla, toast} = window.Kalem;
  const kat = document.getElementById('notKat'), dugme = document.getElementById('zNot'), bar = document.querySelector('#player .bar');
  const sinir = (v, a, b) => Math.max(a, Math.min(Math.max(a, b), v));

  let L = oku(KEY, null), sec = null, kayitZ = 0, uyari = false;
  if (!Array.isArray(L)) L = eskidenAl();
  L = L.filter(o => o && [o.x, o.y, o.w, o.h].every(Number.isFinite));
  L.forEach((o, i) => { o.id = 'not-' + (i + 1); G.cizim[o.id] = Array.isArray(o.s) ? o.s : []; });
  let sira = L.length + 1;

  /* önceki sürümdeki tek not penceresi, yazılarıyla birlikte bir sayfaya dönüşür */
  function eskidenAl(){
    const d = oku(ESKI, null); if (!d || !Array.isArray(d.c) || !d.c.length) return [];
    const k = oku('mat-gpen-not', {}) || {};
    const s = d.c.filter(c => Array.isArray(c.p) && c.p.length).map(c => { const p = c.p.flat(); if (p.length === 2) p.push(p[0] + .5, p[1]);
      return {t: c.silgi ? 'x' : 'k', c: c.r, w: c.k, p}; });
    return [{x: +k.x || 24, y: +k.y || 70, w: 720, h: 480, zemin: d.zemin || 'bos', s}];
  }
  function yaz(){
    clearTimeout(kayitZ); kayitZ = 0;
    try { localStorage.setItem(KEY, JSON.stringify(L.map(({x, y, w, h, zemin, id}) => ({x, y, w, h, zemin, s: G.cizim[id] || []})))); }
    catch(_) { if (!uyari){ uyari = true; toast('Notlar kaydedilemedi; bu oturumda ekranda kalır.'); } }
  }
  const kaydet = () => { clearTimeout(kayitZ); kayitZ = setTimeout(yaz, 300); };
  addEventListener('pagehide', () => { if (kayitZ) yaz(); });

  /* ---------- sayfa ---------- */
  const el = id => kat.querySelector(`.not-sayfa[data-id="${id}"]`);
  function yerlestir(o){
    const e = el(o.id), W = kat.clientWidth, H = kat.clientHeight; if (!e || !W) return;
    const ust = bar.offsetHeight, w = Math.min(o.w, W), h = Math.min(o.h, H - ust);
    Object.assign(e.style, {left: sinir(o.x, 60 - w, W - 60) + 'px', top: sinir(o.y, ust, H - 34) + 'px', width: w + 'px', height: h + 'px'});
  }
  function ciz(id, canli){
    const e = el(id); if (!e) return;
    const c = e.querySelector('canvas'), a = c.parentElement, dpr = Math.min(devicePixelRatio || 1, 2);
    const w = Math.round(a.clientWidth * dpr), h = Math.round(a.clientHeight * dpr); if (!w || !h) return;
    if (c.width !== w || c.height !== h){ c.width = w; c.height = h; c.style.width = a.clientWidth + 'px'; c.style.height = a.clientHeight + 'px'; }
    const x = c.getContext('2d'); x.clearRect(0, 0, w, h);
    for (const st of G.cizim[id] || []) cizgi(x, st, dpr, dpr);
    if (canli) cizgi(x, canli, dpr, dpr);
  }
  const etkin = id => kat.querySelectorAll('.not-sayfa').forEach(e => e.classList.toggle('etkin', e.dataset.id === id));
  const oneAl = e => { if (e.nextElementSibling?.classList.contains('not-sayfa')) kat.append(e); };
  function surukle(e, tut, f){
    e.preventDefault(); tut.setPointerCapture(e.pointerId);
    const x0 = e.clientX, y0 = e.clientY;
    const mv = ev => f(ev.clientX - x0, ev.clientY - y0);
    const up = () => { tut.removeEventListener('pointermove', mv); tut.removeEventListener('pointerup', up); tut.removeEventListener('pointercancel', up); kaydet(); };
    tut.addEventListener('pointermove', mv); tut.addEventListener('pointerup', up); tut.addEventListener('pointercancel', up);
  }
  const tasi = (e, tut, o) => { const x = parseFloat(el(o.id).style.left), y = parseFloat(el(o.id).style.top);
    surukle(e, tut, (dx, dy) => { o.x = sinir(x + dx, 60 - o.w, kat.clientWidth - 60); o.y = sinir(y + dy, bar.offsetHeight, kat.clientHeight - 34); yerlestir(o); }); };

  function kur(o){
    const e = document.createElement('section'); e.className = 'not-sayfa'; e.dataset.id = o.id; e.setAttribute('aria-label', 'Not sayfası');
    const zAd = () => (ZEMIN.find(z => z[0] === o.zemin) || ZEMIN[0])[1];
    e.innerHTML = `<div class="not-bas"><span aria-hidden="true">⋮⋮</span><button data-zemin title="Zemini değiştir: boş, kareli, çizgili"></button><button data-sil title="Not sayfasını sil" aria-label="Not sayfasını sil">✕</button></div>
      <div class="not-alan"><canvas></canvas></div><div class="not-boy" title="Boyutlandır"></div>`;
    kat.append(e);
    const bas = e.querySelector('.not-bas'), alan = e.querySelector('.not-alan'), c = e.querySelector('canvas'), zb = e.querySelector('[data-zemin]');
    const zemin = () => { alan.dataset.zemin = o.zemin; zb.textContent = zAd(); }; zemin();
    zb.onclick = () => { o.zemin = ZEMIN[(ZEMIN.findIndex(z => z[0] === o.zemin) + 1) % ZEMIN.length][0]; zemin(); kaydet(); };
    e.querySelector('[data-sil]').onclick = ev => { if (!(G.cizim[o.id] || []).length || onayla(ev.currentTarget, 'Silinsin mi?')) sil(o); };
    bas.addEventListener('pointerdown', ev => { if (ev.button > 0 || ev.target.closest('button')) return; oneAl(e); tasi(ev, bas, o); });
    c.addEventListener('pointerdown', ev => { if (ev.button > 0) return; oneAl(e);
      if (G.arac === 'kaydir') return tasi(ev, c, o);
      etkin(o.id); basla(ev, c, o.id); });
    e.querySelector('.not-boy').addEventListener('pointerdown', ev => { if (ev.button > 0) return;
      const w = e.offsetWidth, h = e.offsetHeight;
      surukle(ev, ev.currentTarget, (dx, dy) => { o.w = Math.max(ENAZ_W, w + dx); o.h = Math.max(ENAZ_H, h + dy); yerlestir(o); }); });
    new ResizeObserver(() => ciz(o.id)).observe(alan);
    yerlestir(o);
  }
  function sil(o){
    el(o.id)?.remove(); L = L.filter(x => x !== o); delete G.cizim[o.id];
    const kalan = l => l.filter(h => h.n !== o.id && !(h.parca || []).some(p => p.n === o.id));
    G.geri = kalan(G.geri); G.ileri = kalan(G.ileri); if (G.hedef === o.id) G.hedef = null;
    yaz();
  }

  /* ---------- alan seçme ---------- */
  function secimBitir(){ sec?.remove(); sec = null; dugme.setAttribute('aria-pressed', 'false'); }
  function secimAc(){
    if (sec) return secimBitir();
    dugme.setAttribute('aria-pressed', 'true');
    sec = document.createElement('div'); sec.className = 'not-sec'; sec.style.top = bar.offsetHeight + 'px';
    sec.innerHTML = '<p>Boş sayfanın yerini sürükleyerek seçin</p>'; kat.append(sec);
    const s = sec; let kutu = null;
    s.addEventListener('pointerdown', e => {
      if (e.button > 0 || kutu) return;
      e.preventDefault(); s.setPointerCapture(e.pointerId);
      const r = s.getBoundingClientRect(), px = ev => [sinir(ev.clientX - r.left, 0, r.width), sinir(ev.clientY - r.top, 0, r.height)], [ax, ay] = px(e);
      let k = {x: ax, y: ay, w: 0, h: 0};
      kutu = document.createElement('i'); s.append(kutu); s.querySelector('p').hidden = true;
      const mv = ev => { const [bx, by] = px(ev); k = {x: Math.min(ax, bx), y: Math.min(ay, by), w: Math.abs(bx - ax), h: Math.abs(by - ay)};
        Object.assign(kutu.style, {left: k.x + 'px', top: k.y + 'px', width: k.w + 'px', height: k.h + 'px'}); };
      const birak = () => { s.removeEventListener('pointermove', mv); s.removeEventListener('pointerup', up); s.removeEventListener('pointercancel', iptal);
        kutu.remove(); kutu = null; s.querySelector('p').hidden = false; };
      const iptal = birak;
      const up = ev => { mv(ev); birak();
        if (sec !== s) return;
        if (k.w < 30 || k.h < 30) return;                       // yalnızca dokunuldu: seçim açık kalır
        const o = {id: 'not-' + sira++, x: k.x, y: k.y + bar.offsetHeight, w: Math.max(ENAZ_W, k.w), h: Math.max(ENAZ_H, k.h), zemin: 'bos'};
        L.push(o); G.cizim[o.id] = []; secimBitir(); kur(o); etkin(o.id); G.hedef = o.id;
        if (G.arac === 'silgi' || G.arac === 'kaydir') document.querySelector('#pArac [data-arac=kalem]').click();
        kaydet(); };
      s.addEventListener('pointermove', mv); s.addEventListener('pointerup', up); s.addEventListener('pointercancel', iptal);
    });
  }
  dugme.addEventListener('click', secimAc);
  /* Esc önce alan seçmeyi iptal eder, kitabı kapatmaz */
  addEventListener('keydown', e => { if (sec && e.key === 'Escape'){ e.preventDefault(); e.stopImmediatePropagation(); secimBitir(); } }, true);
  document.getElementById('pClose').addEventListener('click', secimBitir);
  document.getElementById('pdfView').addEventListener('pointerdown', () => etkin(null));

  L.forEach(kur);
  new ResizeObserver(() => L.forEach(yerlestir)).observe(kat);
  window.Notlar = {ac: secimAc, ciz, kaydet};
})();
