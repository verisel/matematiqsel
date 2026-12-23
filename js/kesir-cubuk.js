/* =====================================================================
   KESİR ŞERİDİ — ortak tuval (tuval.js) üzerinde
   Pencere tek bir bütün şeritle açılır. Şeride dokununca Polypad benzeri işlem çubuğu:
   Böl (her parçayı 2–10'a; ya da bir kesre böl: "içinde kaç tane 1/4 var?"), parçaları birleştirerek azalt, Ayır, Birleştir, tek parça / parçalı,
   Kopyala, Sil. Sağ uçtaki tutamaç parça ekler ya da çıkarır.
   Çoklu seçimde: Böl, uç uca diz, alt alta hizala, aynı paydalıları birleştir, kopyala, sil.
   ===================================================================== */
(function(){
  const ebob = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
  const sade = (n, d) => { const g = ebob(n, d); return [n / g, d / g]; };
  const RENK = ['', '#d1495b', '#ec7d10', '#e0a100', '#6aa84f', '#1aa39a', '#1d8bd1', '#3c5ad6', '#6c4fd0', '#9a48c9', '#c23f8f', '#7d5a3c', '#4f6d7a'];
  const renk = d => RENK[d] || `hsl(${(d * 47) % 360} 55% 46%)`;
  const H = 46, DSON = 600;
  const kesirH = (n, d) => { [n, d] = sade(n, d); if (d === 1) return `<b>${n}</b>`; const t = Math.floor(n / d), k = n % d;
    return `${t ? `<b>${t}</b>` : ''}<span class="kcr"><i>${k}</i><i>${d}</i></span>`; };
  const hamH = (n, d) => `<span class="kcr"><i>${n}</i><i>${d}</i></span>`;
  const etiketH = (n, d, mod, ham) => mod === 'gizli' ? '' : mod === 'yuzde' ? `%${String(+(n / d * 100).toFixed(1)).replace('.', ',')}`
    : mod === 'ondalik' ? String(+(n / d).toFixed(3)).replace('.', ',') : ham ? hamH(n, d) : kesirH(n, d);
  const A = o => o.a || 1;                      // bir parçanın payı (birim kesirde 1)
  const paydaAdim = (o, yon) => { if (A(o) !== 1) return null; for (let e = o.d + yon; e >= 1 && e <= DSON; e += yon) if ((o.k * e) % o.d === 0) return e; return null; };
  /* şeridi n eşit parçaya bölünce bir parçanın değeri a/d */
  const bolunmus = (o, n) => { const [a, d] = sade(o.k * A(o), o.d * n); return {a, d}; };
  const gen = (o, S) => o.k * A(o) / o.d * S.U;
  /* aynı satırda uç uca duran aynı paydalı şeritler */
  function komsular(o, S){
    const ayni = S.c.filter(p => p !== o && p.d === o.d && A(p) === A(o) && Math.abs(p.y - o.y) < 1.5), z = [o];
    let ekl = true;
    while (ekl){ ekl = false;
      for (const p of ayni) if (!z.includes(p) && z.some(q => Math.abs(p.x - (q.x + gen(q, S))) < 1.5 || Math.abs(q.x - (p.x + gen(p, S))) < 1.5)){ z.push(p); ekl = true; } }
    return z.filter(p => p !== o);
  }

  /* "3/4", "1 1/2", "2", "0,25" → [pay, payda] (sade, sıfırdan büyük) */
  function kesirOku(t){
    let m = t.match(/^(\d+) (\d+)\/(\d+)$/); if (m && +m[3]) return sade(+m[1] * +m[3] + +m[2], +m[3]);
    m = t.match(/^(\d+)\/(\d+)$/); if (m && +m[1] && +m[2]) return sade(+m[1], +m[2]);
    m = t.match(/^(\d+)[,.](\d{1,3})$/); if (m){ const d = 10 ** m[2].length, n = +m[1] * d + +m[2]; return n ? sade(n, d) : null; }
    return null;
  }
  /* sonuç kutusunda büyük kesir yazımı (tam sayılı kesir de olur) */
  const kesirB = (n, d) => { [n, d] = sade(n, d); if (d === 1) return `<b>${n}</b>`; const t = Math.floor(n / d), k = n % d;
    const st = 'font-style:normal;padding:0 3px';
    return `${t ? `<b>${t}</b>` : ''}<span style="display:inline-flex;flex-direction:column;align-items:center;line-height:1.05;font-size:17px"><i style="${st};border-bottom:2px solid currentColor">${k}</i><i style="${st}">${d}</i></span>`; };
  /* ölçme anlamında bölme: şeridin altına p/q'luk parçalar dizilir, artan kısım "kaçta kaç tane" diye yazılır */
  function olcBol(l, p, q, S, api){
    const yeni = [];
    l.forEach(o => {
      const [Vn, Vd] = sade(o.k * A(o), o.d);                 // şeridin değeri
      const [Qn, Qd] = sade(Vn * q, Vd * p);                  // bölüm = V ÷ (p/q)
      const tam = Math.floor(Qn / Qd), [Rn, Rd] = sade(Qn - tam * Qd, Qd);   // artan: parçanın Rn/Rd'si
      let y = 0; S.c.forEach(c => { y = Math.max(y, c.y + api.boy(c)[1]); });
      y = Math.max(o.y + H, y) + 14;
      const w = p / q * S.U;
      for (let i = 0; i < tam; i++) yeni.push(api.yeni({k: 1, a: p, d: q, t: false, x: o.x + i * w, y, olc: i % 2 ? 2 : 1, no: i + 1}));
      if (Rn){ const [an, ad] = sade(Rn * p, Rd * q);         // artan parçanın bütüne göre değeri
        yeni.push(api.yeni({k: 1, a: an, d: ad, t: false, x: o.x + tam * w, y, olc: 3, kn: Rn, kd: Rd})); }
      const metin = `${kesirB(Vn, Vd)} <span>÷</span> ${kesirB(p, q)} <span>=</span> ${kesirB(Qn, Qd)}`;
      yeni.push(api.yeni({tur: 'sonuc', h: metin, uz: 9, x: o.x, y: y + H + 10}));
    });
    api.sec(yeni.filter(o => o.tur === 'sonuc'));
  }

  const T = {
    U: 420, ara: 30, altPay: 26,
    modlar: [['kesir', '½', 'kesir'], ['yuzde', '%', 'yüzde'], ['ondalik', '0,5', 'ondalık'], ['gizli', '—', 'gizli']],
    bas: () => [{x: 24, y: 24, k: 1, d: 1, t: false}],
    ekle: () => ({k: 1, d: 1, t: false}),
    boyut: (o, S) => o.tur === 'sonuc' ? [Math.max(220, 26 * o.uz), 48] : [gen(o, S), H],
    sinif: o => o.tur === 'sonuc' ? 'kc-sonuc' : 'kc-c' + (o.d === 3 ? ' koyu' : ''),
    stil: o => o.tur === 'sonuc' ? 'background:#fff;color:#0d1530;border:2px solid #0d1530;border-radius:10px;display:flex;align-items:center;justify-content:center;gap:6px;font:800 20px Inter,sans-serif;padding:0 10px'
      : `--r:${o.olc === 2 || o.olc === 3 ? `color-mix(in srgb,${renk(o.d)} 55%,#fff)` : renk(o.d)}`,
    ciz(o, S){
      if (o.tur === 'sonuc') return o.h;
      /* ölçme ile bölmede dizilen parçalar: sıra numarası; artan parçada "kaçta kaç tane" */
      if (o.olc && o.k === 1) return `<div class="kc-p" style="display:flex;flex-direction:column;align-items:center;justify-content:center;line-height:1.1"><b style="font-size:17px">${o.olc === 3 ? kesirH(o.kn, o.kd) : o.no}</b>${o.olc === 3 ? '<small style="font-size:11px">tane</small>' : ''}</div>`;
      const w = gen(o, S), esik = S.mod === 'kesir' ? 26 : S.mod === 'yuzde' ? 58 : 46;
      /* bütün olmayan dilimin altına kaçta kaç olduğu */
      const yapisik = S.c.some(p => p !== o && Math.abs(p.y - o.y) < 1.5 && (Math.abs(p.x + gen(p, S) - o.x) < 1.5 || Math.abs(o.x + w - p.x) < 1.5));
      const pay = o.k * A(o);
      const et = w / o.k >= esik + (A(o) > 9 ? 8 : 0) ? (S.mod === 'kesir' ? hamH(A(o), o.d) : etiketH(A(o), o.d, S.mod)) : '';
      /* üstünde değeri yazmıyorsa (birden çok parça ya da sığmayan yazı) altına kaçta kaç olduğu */
      const ustteYazili = o.t || (o.k === 1 && et);
      const alt = S.mod !== 'gizli' && pay % o.d && !yapisik && !ustteYazili ? `<div class="kc-alt-et">${S.mod === 'kesir' ? (A(o) > 1 ? kesirH(pay, o.d) : hamH(pay, o.d)) : etiketH(pay, o.d, S.mod)}</div>` : '';
      if (o.t) return `<div class="kc-p">${etiketH(pay, o.d, S.mod, true)}</div>`;
      return Array.from({length: o.k}, () => `<div class="kc-p">${et}</div>`).join('') + alt;
    },
    isler(l, S){
      if (l.some(o => o.tur === 'sonuc')) return [{k: 'kopyala', ad: 'Kopyala'}, {k: 'sil', ad: 'Sil'}];
      if (l.length === 1){ const o = l[0];
        return [{k: 'bol', ad: 'Böl'}, {k: 'azalt', ad: 'Parçaları birleştirerek azalt (boyu aynı kalır)', kosul: !!paydaAdim(o, -1)},
          {k: '|'}, {k: 'ayir', ad: 'Parçalara ayır', kosul: o.k > 1}, {k: 'birlestir', ad: 'Yanındakilerle birleştir', kosul: komsular(o, S).length > 0},
          {k: o.t ? 'tekAc' : 'tekKapa', ad: o.t ? 'Parçaları göster' : 'Tek parça göster', kosul: o.k > 1},
          {k: '|'}, {k: 'kopyala', ad: 'Kopyala'}, {k: 'sil', ad: 'Sil'}]; }
      return [{k: 'bol', ad: 'Böl'}, {k: 'diz', ad: 'Uç uca diz'}, {k: 'altalta', ad: 'Alt alta hizala'},
        {k: 'birlestir', ad: 'Tek şeritte birleştir'}, {k: '|'}, {k: 'kopyala', ad: 'Kopyala'}, {k: 'sil', ad: 'Sil'}];
    },
    /* Böl: şeridin TAMAMI n eşit parçaya bölünür (7/8 → 14 parça = 14 tane 1/16) */
    menu(k, l){
      if (k !== 'bol') return '';
      const olur = n => l.every(o => bolunmus(o, n).d <= DSON);
      let ust = 2; while (ust < 200 && olur(ust + 1)) ust++;
      return `<div class="kc-bolmenu"><span>${l.length > 1 ? 'Her şeridi' : 'Şeridi'} kaç eşit parçaya böleyim?</span><div>${[2, 3, 4, 5, 6, 7, 8, 9, 10].map(n =>
        `<button data-alt="${n}"${olur(n) ? '' : ' disabled title="Parçalar çok küçülür"'}>${n}</button>`).join('')}</div>
        <label class="kc-bolgir">ya da yazın: <input type="text" inputmode="text" autocomplete="off" data-ust="${ust}" placeholder="ör. 14 ya da 3/4" style="width:9em"><button data-alt-gir>Böl</button></label>
        <span style="font-size:12px;opacity:.8">Tam sayı: eşit parçalara böler · Kesir (3/4, 1 1/2, 0,25): içinde kaç tane olduğunu gösterir</span></div>`;
    },
    /* "Böl" kutusuna yazılan: tam sayı (2…) ya da kesir "3/4", "1 1/2", ondalık "0,25" */
    oku(k, metin, l){
      const t = String(metin).trim().replace(/\s+/g, ' ');
      if (/^\d+$/.test(t)){ const n = +t, ust = +(document.querySelector('.kc-bolgir input')?.dataset.ust || 200); return n >= 2 && n <= ust ? n : null; }
      const kes = kesirOku(t); if (!kes) return null;
      const [p, q] = kes;
      /* her şeritte en çok 60 parça ve paydası sınır içinde olmalı */
      return l.every(o => { const [n, d] = sade(o.k * A(o) * q, o.d * p); return n / d <= 60 && d <= DSON && q <= DSON; }) ? p + '/' + q : null;
    },
    yap(k, l, S, api, v){
      const o = l[0];
      if (k === 'bol' && String(v).includes('/')){ const [p, q] = String(v).split('/').map(Number); olcBol(l, p, q, S, api); return; }
      if (k === 'bol'){ const n = +v; l.forEach(p => { const b = bolunmus(p, n); if (b.d <= DSON){ p.k = n; p.a = b.a; p.d = b.d; p.t = false; delete p.olc; } }); }
      if (k === 'azalt'){ const e = paydaAdim(o, -1); if (e){ o.k = o.k * e / o.d; o.d = e; } }
      if (k === 'tekAc' || k === 'tekKapa') o.t = !o.t;
      if (k === 'ayir'){ api.kaldir([o]); const w = A(o) / o.d * S.U;
        for (let i = 0; i < o.k; i++) api.yeni({k: 1, a: A(o), d: o.d, t: false, x: o.x + i * w, y: o.y});
        api.sec([]); }
      if (k === 'birlestir'){
        const z = (l.length === 1 ? [o, ...komsular(o, S)] : [...l]).sort((p, q) => p.y - q.y || p.x - q.x);
        const x = Math.min(...z.map(p => p.x)), y = Math.min(...z.map(p => p.y));
        let yeni;
        if (z.every(p => p.d === z[0].d && A(p) === A(z[0]))) yeni = {k: z.reduce((t, p) => t + p.k, 0), a: A(z[0]), d: z[0].d};
        else { let N = 0, D = 1; z.forEach(p => { N = N * p.d + p.k * A(p) * D; D *= p.d; [N, D] = sade(N, D); });
          if (D > DSON) return; yeni = {k: N, a: 1, d: D}; }
        api.kaldir(z); api.sec([api.yeni({...yeni, t: false, x, y})]);
      }
    },
    tutamac(o, S, px){ if (o.tur) return; o.k = Math.max(1, Math.min(Math.ceil(3 * o.d / A(o)), Math.round(px / (S.U * A(o) / o.d)))); }
  };

  window.KesirCubuk = {kur: (el, veri, degisti) => window.Tuval.kur(el, veri, degisti, T)};
})();
