/* Dinamik geometri: dosyalar ilk açılışta yüklenir, ana sayfa hafif kalır. */
{
  const DOSYA = ['cekirdek', 'modeller', 'arayuz', 'konular', 'kutu', 'kabuk'], SURUM = 2; let yuk = null;
  const yukle = () => yuk ||= DOSYA.reduce((p, d) => p.then(() => new Promise((ok, no) => { const s = document.createElement('script'); s.src = `js/geo/${d}.js?v=${SURUM}`; s.onload = ok; s.onerror = no; document.body.append(s); })), Promise.resolve()).catch(e => { yuk = null; throw e; });
  const b = document.getElementById('geoAc');
  const ac = () => { b.setAttribute('aria-busy', 'true'); yukle().then(() => window.DG.ac(), () => { const t = document.getElementById('toast'); t.textContent = 'Dinamik geometri yüklenemedi. Yeniden deneyin.'; t.style.display = 'block'; setTimeout(() => t.style.display = 'none', 3200); }).finally(() => b.removeAttribute('aria-busy')); };
  b.addEventListener('click', ac);
  const bak = () => { if (/^#dg/.test(location.hash) && !window.DG?.acik) ac(); };
  addEventListener('hashchange', bak); bak();
}
