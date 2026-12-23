/* =====================================================================
   YÜZLÜK TABLO ve KÜPLER (onluk taban blokları) — ortak tuval (tuval.js) üzerinde
   Yüzlük tablo: 10×10'luk bir bütünle açılır.  Böl → 10 onluk (satır), onluk Böl → 10 birlik (kare).
   Küpler:       bir binlik küple açılır.        Böl → 10 yüzlük, yüzlük → 10 onluk, onluk → 10 birim küp.
   Seçilen aynı türden 10 parça Birleştir ile bir üst basamağa döner. Boya seçili parçaları renklendirir.
   Etiket: yüzlük tabloda 1 · 0,1 · 0,01 ya da 1 · 1/10 · 1/100; küplerde 1000 · 100 · 10 · 1 ya da 1 · 0,1 · 0,01 · 0,001.
   ===================================================================== */
(function(){
  const BOS = 3;                       // bölünen parçalar arası boşluk
  const BOLAD = ['', '10 birliğe böl', '10 onluğa böl', '10 yüzlüğe böl'];

  /* eğik izdüşümle blok: nx genişlik, ny yükseklik, nz derinlik (birim küp sayısı) */
  function blok(nx, ny, nz, c, boyali){
    const d = c * 0.5, W = nx * c + nz * d, Hh = ny * c + nz * d;
    const R = boyali ? ['#f7c35a', '#fbe0a3', '#d99a1e', '#8a5a00'] : ['#7fd3c8', '#bdeae3', '#45a99c', '#1d6f66'];
    const on = R[0], ust = R[1], yan = R[2], cz = R[3];
    let s = `<svg viewBox="0 0 ${W} ${Hh}" width="${W}" height="${Hh}" aria-hidden="true">`;
    s += `<rect x="0" y="${nz * d}" width="${nx * c}" height="${ny * c}" fill="${on}"/>`;
    s += `<polygon points="0,${nz * d} ${nz * d},0 ${nz * d + nx * c},0 ${nx * c},${nz * d}" fill="${ust}"/>`;
    s += `<polygon points="${nx * c},${nz * d} ${nx * c + nz * d},0 ${nx * c + nz * d},${ny * c} ${nx * c},${nz * d + ny * c}" fill="${yan}"/>`;
    let p = '';
    for (let i = 1; i < nx; i++) p += `M${i * c} ${nz * d}v${ny * c}M${i * c} ${nz * d}l${nz * d} ${-nz * d}`;
    for (let j = 1; j < ny; j++) p += `M0 ${nz * d + j * c}h${nx * c}M${nx * c} ${nz * d + j * c}l${nz * d} ${-nz * d}`;
    for (let k = 1; k < nz; k++) p += `M${k * d} ${nz * d - k * d}h${nx * c}M${nx * c + k * d} ${nz * d - k * d}v${ny * c}`;
    s += `<path d="${p}" stroke="${cz}" stroke-width="${c > 12 ? .9 : .6}" stroke-opacity=".75" fill="none"/>`;
    s += `<path d="M0 ${nz * d}h${nx * c}v${ny * c}H0zM0 ${nz * d}l${nz * d} ${-nz * d}h${nx * c}v${ny * c}l${-nz * d} ${nz * d}M${nx * c} ${nz * d}l${nz * d} ${-nz * d}" stroke="${cz}" stroke-width="1.6" fill="none" stroke-linejoin="round"/>`;
    return s + '</svg>';
  }

  function tanim(kup){
    const UST = kup ? 3 : 2;
    const c = S => S.U / 10;
    /* parça boyutu: düz (yüzlük tablo) ya da küp */
    const OLCU = kup ? [[1, 1, 1], [10, 1, 1], [10, 10, 1], [10, 10, 10]] : [[1, 1], [10, 1], [10, 10]];
    const boyut = (o, S) => { const u = c(S), [nx, ny, nz] = OLCU[o.s];
      return kup ? [nx * u + nz * u * .5, ny * u + nz * u * .5] : [nx * u, ny * u]; };
    const deger = (s, mod) => {
      if (kup) return mod === 'sayi' ? String(10 ** s) : String(10 ** (s - 3)).replace('.', ',');
      if (mod === 'kesir') return s === 2 ? '1' : `<span class="kcr"><i>1</i><i>${10 ** (2 - s)}</i></span>`;
      return String(+(10 ** (s - 2)).toFixed(2)).replace('.', ',');
    };
    /* bölünen parçaların yerleşimi */
    function bolYer(o, S, i){
      const u = c(S);
      if (!kup) return o.s === 2 ? [o.x, o.y + i * (u + BOS)] : [o.x + i * (u + BOS), o.y];
      if (o.s === 3) return [o.x + i * u * 1.6, o.y + i * u * .2];        // yüzlükler: yelpaze
      if (o.s === 2) return [o.x, o.y + i * (u * 1.5 + BOS)];              // onluklar alt alta
      return [o.x + i * (u * 1.5 + BOS), o.y];                             // birim küpler yan yana
    }
    return {
      U: kup ? 160 : 240, ara: kup ? 10 : 6,
      modlar: kup ? [['sayi', '1000', 'sayı (binlik = 1000)'], ['ondalik', '0,1', 'ondalık (binlik = 1)'], ['gizli', '—', 'gizli']]
                  : [['ondalik', '0,1', 'ondalık'], ['kesir', '1/10', 'kesir'], ['gizli', '—', 'gizli']],
      bas: () => [{x: 24, y: 24, s: UST, b: false}],
      ekle: () => ({s: UST, b: false}),
      boyut,
      sinif: o => (kup ? 'ok-kup' : 'ok-duz') + ' ok-s' + o.s + (o.b ? ' boyali' : ''),
      stil: (o, S) => kup ? '' : `--u:${c(S)}px`,
      ciz(o, S){
        const [w, h] = boyut(o, S), et = S.mod === 'gizli' ? '' : deger(o.s, S.mod);
        const etH = et && w >= 34 ? `<span class="ok-et">${et}</span>` : '';
        if (kup){ const [nx, ny, nz] = OLCU[o.s]; return blok(nx, ny, nz, c(S), o.b) + etH; }
        return etH;
      },
      isler(l){
        const boyaAd = l.every(o => o.b) ? 'Boyayı kaldır' : 'Boya';
        if (l.length === 1){ const o = l[0];
          return [{k: 'bol', ad: BOLAD[o.s], kosul: o.s > 0}, {k: 'boya', ad: boyaAd},
            {k: '|'}, {k: 'kopyala', ad: 'Kopyala'}, {k: 'sil', ad: 'Sil'}]; }
        const say = {}; l.forEach(o => { say[o.s] = (say[o.s] || 0) + 1; });
        const birlesir = Object.entries(say).some(([s, n]) => +s < UST && n >= 10);
        return [{k: 'birlestir', ad: '10 parçayı bir üst basamakta birleştir', kosul: birlesir}, {k: 'bol', ad: 'Hepsini 10\'a böl', kosul: l.some(o => o.s > 0)},
          {k: 'boya', ad: boyaAd}, {k: 'diz', ad: 'Yan yana diz'}, {k: '|'}, {k: 'kopyala', ad: 'Kopyala'}, {k: 'sil', ad: 'Sil'}];
      },
      yap(k, l, S, api){
        if (k === 'boya'){ const hepsi = l.every(o => o.b); l.forEach(o => { o.b = !hepsi; }); }
        if (k === 'bol'){ const yeni = [];
          l.filter(o => o.s > 0).forEach(o => { api.kaldir([o]);
            for (let i = 0; i < 10; i++){ const [x, y] = bolYer(o, S, i); yeni.push(api.yeni({s: o.s - 1, b: o.b, x, y})); } });
          api.sec([]); }
        if (k === 'birlestir'){ const yeni = [];
          for (let s = 0; s < UST; s++){ const g = l.filter(o => o.s === s).sort((p, q) => p.y - q.y || p.x - q.x);
            for (let i = 0; i + 10 <= g.length; i += 10){ const on = g.slice(i, i + 10);
              const x = Math.min(...on.map(o => o.x)), y = Math.min(...on.map(o => o.y));
              api.kaldir(on); yeni.push(api.yeni({s: s + 1, b: on.every(o => o.b), x, y})); } }
          api.sec(yeni); }
      }
    };
  }
  const tY = tanim(false), tK = tanim(true);
  window.YuzlukTablo = {kur: (el, veri, degisti) => window.Tuval.kur(el, veri, degisti, tY)};
  window.Kupler = {kur: (el, veri, degisti) => window.Tuval.kur(el, veri, degisti, tK)};
})();
