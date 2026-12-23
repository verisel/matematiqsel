/* Ekrana sığdır: ölçüler rem olduğundan, içerik ekrandan uzunsa kök yazı boyu
   sığana kadar küçültülür (kaydırma gerekmez).
   Sigdir(() => içerik öğesi, () => kullanılabilir yükseklik, () => kaydırılan öğe) */
window.Sigdir = function(ogeAl, yukseklikAl, kaydirici){
  const kok = document.documentElement;
  let zaman = 0;
  const sigdir = () => {
    const el = ogeAl(); if (!el) return;
    kok.style.fontSize = '';
    const ust = parseFloat(getComputedStyle(kok).fontSize);
    const sigar = () => el.getBoundingClientRect().height <= yukseklikAl() + 1;
    let tamam = sigar();
    if (!tamam){
      let az = Math.min(ust, Math.max(8, ust * 0.45)), cok = ust;
      kok.style.fontSize = az + 'px'; tamam = sigar();
      if (tamam){
        for (let i = 0; i < 7; i++){
          const o = (az + cok) / 2; kok.style.fontSize = o + 'px';
          if (sigar()) az = o; else cok = o;
        }
        kok.style.fontSize = az + 'px';
      } else kok.style.fontSize = Math.max(az, Math.min(ust, 12)) + 'px';   // telefon: okunur kalsın, kaydırılsın
    }
    const k = kaydirici ? kaydirici() : kok;
    k.style.overflowY = tamam ? '' : 'auto';
    if (!kaydirici) document.body.style.overflowY = tamam ? '' : 'auto';
  };
  const planla = () => { clearTimeout(zaman); zaman = setTimeout(sigdir, 16); };
  addEventListener('resize', planla);
  new MutationObserver(planla).observe(document.body, {subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['hidden', 'class']});
  if (document.fonts) document.fonts.ready.then(planla);
  addEventListener('load', planla);
  planla();
  return planla;
};
