/* =====================================================================
   GÖRSEL ARAÇLAR
   Öğretmenin soruya göre seçip sayılarını yazdığı görselleştirme araçları.
   Kontrol kutusundaki "Araçlar" düğmesiyle (ya da G tuşuyla) taşınabilir bir pencerede açılır.
   Son kullanılan araç ve sayılar bu tarayıcıda hatırlanır.
   ===================================================================== */
(function(){
  const $ = s => document.querySelector(s);
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const ebob = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
  const ekok = (a, b) => a / ebob(a, b) * b;
  const sayi = t => parseFloat(String(t).replace(/\./g, '').replace(',', '.'));
  const dc = (x, k = 4) => String(+(+x).toFixed(k)).replace('.', ',');

  /* ---------- araçlar ---------- */
  const RENK = ['#13998c', '#e5332a', '#3b5bdb', '#f5b942'];
  const kesirOku = s => { const m = String(s).trim().match(/^(?:(\d+)\s+)?(\d+)\s*\/\s*(\d+)$/); if (!m) return null;
    const t = +(m[1] || 0), a = +m[2], b = +m[3]; return b ? {a: t * b + a, b} : null; };
  const kesirYaz = (a, b) => { const g = ebob(a, b); a /= g; b /= g; if (b === 1) return String(a); const t = Math.floor(a / b);
    return t && a % b ? `${t} ${a % b}/${b}` : `${a}/${b}`; };
  const svgAc = (w, h) => `<svg viewBox="0 0 ${w} ${h}" role="img">`;
  const yazi = (x, y, t, o = {}) => `<text x="${x}" y="${y}" text-anchor="${o.a || 'middle'}" font-size="${o.s || 15}" font-weight="${o.w || 700}" fill="${o.f || '#0d1530'}">${esc(t)}</text>`;

  const ARAC = {
    cubuk: {ad: 'Kesir şeridi', ozel: 'KesirCubuk', alan: []},
    yuzluk: {ad: 'Yüzlük tablo', ozel: 'YuzlukTablo', alan: []},
    kup: {ad: 'Küpler (onluk taban blokları)', ozel: 'Kupler', alan: []},
    alan: {ad: 'Kesirlerle çarpma (alan modeli)', alan: [['k1', 'Bütünün', '2/3'], ['k2', 'Onun', '3/4']],
      ciz(p){
        const A = kesirOku(p.k1), C = kesirOku(p.k2);
        if (!A || !C || A.a / A.b > 4 || C.a / C.b > 3) return '<p class="gbos">Kesirleri yazın (ör. 2/3 ve 3/4 ya da 1 1/3 ve 2 1/4).</p>';
        const nA = Math.max(1, Math.ceil(A.a / A.b)), nC = Math.max(1, Math.ceil(C.a / C.b));
        const birim = Math.min(440 / nA, 250 / nC), W = birim * nA, H = birim * nC, x0 = 130, y0 = 14, cw = birim / A.b, rh = birim / C.b;
        let s = svgAc(640, H + 74);
        for (let i = 0; i < nA * A.b; i++) for (let j = 0; j < nC * C.b; j++){
          const sut = i < A.a, sat = j < C.a;
          s += `<rect x="${x0 + i * cw}" y="${y0 + j * rh}" width="${cw}" height="${rh}" fill="${sut && sat ? '#16a34a' : sut ? '#bfe8c9' : sat ? '#d7e3ff' : '#fff'}" stroke="#c3cfdd"/>`;
        }
        for (let q = 0; q <= nA; q++) s += `<line x1="${x0 + q * birim}" x2="${x0 + q * birim}" y1="${y0}" y2="${y0 + H}" stroke="#0d1530" stroke-width="2.6"/>`;
        for (let q = 0; q <= nC; q++) s += `<line x1="${x0}" x2="${x0 + W}" y1="${y0 + q * birim}" y2="${y0 + q * birim}" stroke="#0d1530" stroke-width="2.6"/>`;
        s += yazi(x0 + A.a * cw / 2, y0 + H + 22, kesirYaz(A.a, A.b), {s: 16, w: 800, f: '#2f6b3f'}) + yazi(x0 - 12, y0 + C.a * rh / 2 + 5, kesirYaz(C.a, C.b), {a: 'end', s: 16, w: 800, f: '#3b5bdb'});
        return s + yazi(320, H + 66, `${kesirYaz(A.a, A.b)} × ${kesirYaz(C.a, C.b)} = ${kesirYaz(A.a * C.a, A.b * C.b)}  (koyu yeşil ${A.a * C.a} parça; 1 birim kare = ${A.b * C.b} parça)`, {s: 15, w: 800}) + '</svg>';
      }},
    paylas: {ad: 'Paylaştırma', alan: [['butun', 'Bütün sayısı', '3'], ['kisi', 'Kişi sayısı', '4']],
      ciz(p){
        const N = Math.min(8, Math.max(1, Math.round(sayi(p.butun)))), k = Math.min(16, Math.max(2, Math.round(sayi(p.kisi))));
        if (!N || !k) return '<p class="gbos">Bütün ve kişi sayısını yazın.</p>';
        const r = 48, sut = Math.min(N, 4); let s = svgAc(640, Math.ceil(N / 4) * 120 + 40);
        for (let q = 0; q < N; q++){
          const cx = 80 + (q % sut) * 140 + (4 - sut) * 70, cy = 64 + Math.floor(q / 4) * 120;
          for (let i = 0; i < k; i++){ const a0 = -Math.PI / 2 + i * 2 * Math.PI / k, a1 = a0 + 2 * Math.PI / k, P = a => `${cx + r * Math.cos(a)},${cy + r * Math.sin(a)}`;
            s += `<path d="M${cx},${cy} L${P(a0)} A${r},${r} 0 0 1 ${P(a1)} Z" fill="${i === 0 ? '#f5b942' : '#ffe9c2'}" stroke="#b7791f" stroke-width="1.6"/>`; }
        }
        return s + yazi(320, Math.ceil(N / 4) * 120 + 26, `${N} ÷ ${k} = ${kesirYaz(N, k)} — her kişi her bütünden 1 dilim (sarı) alır`, {s: 15, w: 800}) + '</svg>';
      }},
    dogru: {ad: 'Sayı doğrusu', alan: [['sayi', 'Sayı', '6,72']],
      ciz(p){
        const x = sayi(p.sayi); if (!isFinite(x)) return '<p class="gbos">Bir sayı yazın.</p>';
        const ond = (String(p.sayi).split(',')[1] || '').length, adim = ond >= 2 ? 0.1 : 1;
        const sol = Math.floor(x / adim + 1e-9) * adim, sag = sol + adim, L = 60, Rr = 580, X = v => L + (v - sol) / adim * (Rr - L);
        let s = svgAc(640, 150) + `<line x1="20" x2="620" y1="70" y2="70" stroke="#0d1530" stroke-width="3"/><path d="M620 70 l-11 -6 v12z M20 70 l11 -6 v12z" fill="#0d1530"/>`;
        s += `<line x1="${X(sol + adim / 2)}" x2="${X(sol + adim / 2)}" y1="34" y2="106" stroke="#f5b942" stroke-width="3" stroke-dasharray="6 5"/>` + yazi(X(sol + adim / 2), 28, 'orta nokta', {s: 12, f: '#b7791f'});
        for (let i = 0; i <= 10; i++){ const v = X(sol + i * adim / 10), uc = i === 0 || i === 10;
          s += `<line x1="${v}" x2="${v}" y1="${70 - (uc ? 16 : 9)}" y2="${70 + (uc ? 16 : 9)}" stroke="#0d1530" stroke-width="${uc ? 3 : 1.8}"/>`; }
        s += yazi(X(sol), 112, dc(sol), {s: 18, w: 800}) + yazi(X(sag), 112, dc(sag), {s: 18, w: 800});
        if (x > sol && x < sag) s += `<circle cx="${X(x)}" cy="70" r="9" fill="#e5332a"/>` + yazi(X(x), 50, dc(x), {s: 16, w: 800, f: '#e5332a'});
        const yakin = Math.abs(x - sol) < Math.abs(sag - x) ? dc(sol) : Math.abs(x - sol) > Math.abs(sag - x) ? dc(sag) : 'ikisine eşit uzaklıkta';
        return s + yazi(320, 142, `${dc(x)} sayısı ${yakin === 'ikisine eşit uzaklıkta' ? 'iki uca eşit uzaklıkta' : yakin + ' sayısına daha yakın'}`, {s: 15, w: 800}) + '</svg>';
      }},
    basamak: {ad: 'Basamak tablosu', alan: [['sayi', 'Sayı', '4,725']],
      ciz(p){
        const m = String(p.sayi).trim().match(/^(\d{1,6})(?:,(\d{1,3}))?$/); if (!m) return '<p class="gbos">En çok 3 ondalık basamaklı bir sayı yazın.</p>';
        const tam = m[1].split(''), kes = (m[2] || '').padEnd(3, ' ').split('');
        const ad = ['Yüz binler', 'On binler', 'Binler', 'Yüzler', 'Onlar', 'Birler'].slice(6 - tam.length).concat(['Onda birler', 'Yüzde birler', 'Binde birler']);
        const rak = tam.concat(kes), w = Math.min(110, 620 / ad.length);
        let s = svgAc(640, 130);
        ad.forEach((a, i) => { const x = 10 + i * w + (i >= tam.length ? 14 : 0);
          s += `<rect x="${x}" y="4" width="${w - 6}" height="40" rx="7" fill="${i >= tam.length ? '#dbe4ff' : '#dfe7f2'}"/>` + yazi(x + (w - 6) / 2, 28, a, {s: Math.min(12, w / 8)});
          s += `<rect x="${x}" y="50" width="${w - 6}" height="62" rx="9" fill="#fff" stroke="#c9d3e1" stroke-width="2"/>` + yazi(x + (w - 6) / 2, 94, rak[i].trim(), {s: 34, w: 800});
          if (i === tam.length - 1) s += yazi(x + w + 2, 98, ',', {s: 38, w: 800}); });
        return s + '</svg>';
      }},
    yuzde: {ad: 'Yüzde şeridi', alan: [['tutar', 'Tutar (%100)', '600'], ['oran', 'Yüzde', '40']],
      ciz(p){
        const P = sayi(p.tutar), k = sayi(p.oran); if (!(P > 0) || !(k >= 0) || k > 100) return '<p class="gbos">Tutarı ve yüzdeyi yazın.</p>';
        const parca = k % 10 === 0 ? 10 : k % 5 === 0 ? 20 : 100, ind = Math.round(k * parca / 100), W = 560, w = W / parca;
        let s = svgAc(640, 170) + yazi(320, 22, `%100 = ${dc(P, 2)}`, {s: 16, w: 800});
        for (let i = 0; i < parca; i++) s += `<rect x="${40 + i * w}" y="36" width="${w}" height="54" fill="${i < ind ? '#e5332a' : '#13998c'}" fill-opacity=".82" stroke="#fff" stroke-width="${parca > 40 ? .4 : 2}"/>`;
        s += `<rect x="40" y="36" width="${W}" height="54" fill="none" stroke="#0d1530" stroke-width="2.5"/>`;
        if (parca <= 20) for (let i = 0; i < parca; i++) s += yazi(40 + (i + .5) * w, 108, `%${100 / parca}`, {s: 10, w: 600, f: '#5d6782'});
        return s + yazi(40 + ind * w / 2, 134, `%${dc(k)} = ${dc(P * k / 100, 2)}`, {s: 15, w: 800, f: '#e5332a'})
          + yazi(40 + ind * w + (W - ind * w) / 2, 134, `%${dc(100 - k)} = ${dc(P - P * k / 100, 2)}`, {s: 15, w: 800, f: '#0f766e'}) + '</svg>';
      }},
    birim: {ad: 'Birim merdiveni', alan: [['deger', 'Değer', '3,2'], ['dan', 'Birimden', 'm', ['km', 'm', 'cm', 'mm']], ['ya', 'Birime', 'cm', ['km', 'm', 'cm', 'mm']]],
      ciz(p){
        const B = ['km', 'm', 'cm', 'mm'], MET = {km: 1000, m: 1, cm: 0.01, mm: 0.001}, ADIM = ['× 1000', '× 100', '× 10'];
        const v = sayi(p.deger), i0 = B.indexOf(p.dan), i1 = B.indexOf(p.ya); if (!isFinite(v) || i0 < 0 || i1 < 0) return '<p class="gbos">Değer ve birimleri seçin.</p>';
        const a = Math.min(i0, i1), b = Math.max(i0, i1), sonuc = v * MET[p.dan] / MET[p.ya];
        let s = svgAc(640, 260);
        B.forEach((u, i) => { const x = 20 + i * 150, y = 16 + i * 50;
          s += `<rect x="${x}" y="${y}" width="120" height="44" rx="9" fill="${u === p.dan ? '#f5b942' : u === p.ya ? '#13998c' : i >= a && i <= b ? '#dfe7f2' : '#fff'}" stroke="#0d1530" stroke-width="2"/>` + yazi(x + 60, y + 29, u, {s: 20, w: 800, f: u === p.ya ? '#fff' : '#0d1530'});
          if (i < 3){ const on = i >= a && i < b;
            s += `<path d="M${x + 120} ${y + 22} q30 0 30 ${36}" fill="none" stroke="${on ? (i0 < i1 ? '#16a34a' : '#e5332a') : '#c9d3e1'}" stroke-width="${on ? 3.5 : 2}"/>` + yazi(x + 156, y + 28, ADIM[i], {a: 'start', s: 13, f: on ? '#0d1530' : '#9aa5c4'}); } });
        return s + yazi(320, 250, `${dc(v)} ${p.dan} = ${dc(sonuc, 6)} ${p.ya}  (${i0 < i1 ? 'aşağı inerken çarp' : i0 > i1 ? 'yukarı çıkarken böl' : 'aynı birim'})`, {s: 15, w: 800}) + '</svg>';
      }},
    carp: {ad: 'Ondalık çarpma (yüzlük)', alan: [['a', 'Birinci sayı', '0,3'], ['b', 'İkinci sayı', '0,4']],
      ciz(p){
        const a = Math.round(sayi(p.a) * 10), b = Math.round(sayi(p.b) * 10);
        if (!(a >= 1 && a <= 10 && b >= 1 && b <= 10)) return '<p class="gbos">0,1 ile 1 arasında, tek ondalık basamaklı iki sayı yazın.</p>';
        const u = 24, x0 = 200, y0 = 10; let s = svgAc(640, 290);
        for (let c = 0; c < 10; c++) for (let r = 0; r < 10; r++){ const A = c < a, Bb = r < b;
          s += `<rect x="${x0 + c * u}" y="${y0 + r * u}" width="${u}" height="${u}" fill="${A && Bb ? '#16a34a' : A ? '#a9c1ff' : Bb ? '#ffe08a' : '#fff'}" stroke="#9fb3c8"/>`; }
        s += `<rect x="${x0}" y="${y0}" width="${10 * u}" height="${10 * u}" fill="none" stroke="#0d1530" stroke-width="2.5"/>`;
        s += yazi(x0 + a * u / 2, y0 + 10 * u + 22, dc(a / 10), {s: 17, w: 800, f: '#3b5bdb'}) + yazi(x0 - 12, y0 + b * u / 2 + 6, dc(b / 10), {a: 'end', s: 17, w: 800, f: '#b7791f'});
        return s + yazi(320, 284, `${dc(a / 10)} × ${dc(b / 10)} = ${dc(a * b / 100)}  (yeşil: ${a * b} yüzde bir)`, {s: 16, w: 800}) + '</svg>';
      }},
    olcme: {ad: 'Ölçme ile bölme', alan: [['butun', 'Toplam uzunluk / miktar', '6'], ['parca', 'Bir parça', '3/4']],
      ciz(p){
        const oku = v => { const k = kesirOku(v); return k ? k.a / k.b : sayi(v); };
        const T = oku(p.butun), P = oku(p.parca);
        if (!(T > 0) || !(P > 0)) return '<p class="gbos">Toplamı ve bir parçayı yazın (kesir ya da ondalık olabilir).</p>';
        const n = Math.floor(T / P + 1e-9), kalan = T - n * P;
        if (n > 80) return '<p class="gbos">Çok fazla parça çıkıyor; daha büyük bir parça deneyin.</p>';
        const W = 580, x0 = 30, olc = W / T; let s = svgAc(640, 190);
        s += `<rect x="${x0}" y="30" width="${W}" height="44" fill="#f4f6fb" stroke="#0d1530" stroke-width="2.5"/>` + yazi(x0 + W / 2, 22, `Toplam: ${p.butun}`, {s: 15, w: 800});
        for (let i = 0; i < n; i++) s += `<rect x="${x0 + i * P * olc}" y="88" width="${P * olc}" height="40" fill="${RENK[i % 3]}" fill-opacity=".85" stroke="#fff" stroke-width="1.5"/>`
          + (P * olc > 22 ? yazi(x0 + (i + .5) * P * olc, 113, String(i + 1), {s: 12, w: 800, f: '#fff'}) : '');
        if (kalan > 1e-9) s += `<rect x="${x0 + n * P * olc}" y="88" width="${kalan * olc}" height="40" fill="none" stroke="#e5332a" stroke-width="2" stroke-dasharray="5 4"/>`;
        for (let t = 0; t <= Math.floor(T); t++) if (T <= 40) s += `<line x1="${x0 + t * olc}" x2="${x0 + t * olc}" y1="74" y2="82" stroke="#0d1530" stroke-width="1.5"/>` + yazi(x0 + t * olc, 148, String(t), {s: 11, w: 600, f: '#5d6782'});
        const kalanYaz = kalan > 1e-9 ? `, artan ${(() => { const kk = kesirOku(p.parca), tk = kesirOku(p.butun); if (kk || tk){ const b = ekok((kk || {b: 1}).b, (tk || {b: 1}).b); return kesirYaz(Math.round(kalan * b), b); } return dc(kalan); })()}` : '';
        return s + yazi(320, 180, `${p.butun} ÷ ${p.parca} → ${n} tam parça${kalanYaz}`, {s: 16, w: 800}) + '</svg>';
      }},
  };

  /* ---------- araç simgeleri ---------- */
  const SIMGE = {
    cubuk: '<rect x="2" y="4" width="20" height="4" rx="1"/><rect x="2" y="10" width="20" height="4" rx="1"/><rect x="2" y="16" width="20" height="4" rx="1"/><path d="M12 10v4M8.7 16v4M15.3 16v4"/>',
    alan: '<rect x="3" y="3" width="18" height="18" rx="1"/><path d="M9 3v18M15 3v18M3 9h18M3 15h18"/><path d="M3.5 3.5h11v11h-11z" fill="currentColor" fill-opacity=".35" stroke="none"/>',
    paylas: '<circle cx="12" cy="12" r="9"/><path d="M12 3v18M3 12h18"/><path d="M12 12V3a9 9 0 019 9z" fill="currentColor" fill-opacity=".35" stroke="none"/>',
    yuzluk: '<rect x="3" y="3" width="18" height="18" rx="1"/><path d="M7.5 3v18M12 3v18M16.5 3v18M3 7.5h18M3 12h18M3 16.5h18"/>',
    kup: '<path d="M4 8l8-4 8 4v9l-8 4-8-4z"/><path d="M4 8l8 4 8-4M12 12v9"/>',
    dogru: '<path d="M2 14h20M5 11v6M12 11v6M19 11v6M8.5 12.5v3M15.5 12.5v3"/><circle cx="15.5" cy="8" r="2" fill="currentColor"/>',
    basamak: '<rect x="2" y="6" width="20" height="12" rx="1.5"/><path d="M8.5 6v12M15.5 6v12M2 10h20"/>',
    yuzde: '<path d="M19 5L5 19"/><circle cx="7" cy="7" r="2.5"/><circle cx="17" cy="17" r="2.5"/>',
    birim: '<path d="M3 6h6v4h6v4h6"/><path d="M3 6v12M21 14v4H3"/>',
    carp: '<rect x="3" y="3" width="18" height="18" rx="1"/><path d="M3 3h8v18M3 11h18" /><path d="M3.5 3.5h7v7h-7z" fill="currentColor" fill-opacity=".45" stroke="none"/>',
    olcme: '<rect x="2" y="5" width="20" height="5" rx="1"/><path d="M2 15h5v4H2zM8 15h5v4H8zM14 15h5v4h-5z"/>'
  };
  const simge = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${SIMGE[k] || ''}</svg>`;

  /* ---------- araç takımı ---------- */
  let takim = null;
  function takimAc(cagiran){
    if (takim && !takim.hidden){ takim.hidden = true; return; }
    if (!takim){
      takim = document.createElement('div'); takim.id = 'aracTakimi'; takim.setAttribute('role', 'menu'); takim.setAttribute('aria-label', 'Araç takımı');
      takim.innerHTML = `<div class="at-ust"><b>Araç takımı</b><button class="at-kapat" aria-label="Kapat">✕</button></div>
        <div class="at-izgara">${Object.entries(ARAC).map(([k, a]) => `<button role="menuitem" data-ac="${k}">${simge(k)}<span>${a.ad}</span></button>`).join('')}
          <button role="menuitem" data-grup-yarisma><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4h10v5a5 5 0 01-10 0z"/><path d="M7 6H4v1a3 3 0 003 3M17 6h3v1a3 3 0 01-3 3M12 14v4M8 21h8M9 18h6"/></svg><span>Grup yarışması</span></button></div>`;
      document.body.append(takim);
      takim.addEventListener('click', e => {
        if (e.target.closest('.at-kapat') || e.target.closest('[data-grup-yarisma]')){ takim.hidden = true; return; }
        const b = e.target.closest('[data-ac]'); if (!b) return;
        takim.hidden = true; pencereAc(b.dataset.ac);
      });
      document.addEventListener('pointerdown', e => { if (takim && !takim.hidden && !takim.contains(e.target) && !e.target.closest('#zAraclar, [data-araclar]')) takim.hidden = true; });
    }
    takim.hidden = false;
    const r = cagiran && cagiran.getBoundingClientRect ? cagiran.getBoundingClientRect() : null;
    const w = takim.offsetWidth, h = takim.offsetHeight;
    let x = r ? (r.left + r.width / 2 > innerWidth / 2 ? r.right - w : r.left) : (innerWidth - w) / 2;
    let y = r ? (r.bottom + 8 + h < innerHeight ? r.bottom + 8 : r.top - h - 8) : 80;
    takim.style.left = Math.max(8, Math.min(innerWidth - w - 8, x)) + 'px';
    takim.style.top = Math.max(8, Math.min(innerHeight - h - 8, y)) + 'px';
    takim.querySelector('[data-ac]').focus();
  }

  /* ---------- her araç kendi yüzen penceresinde ---------- */
  const pencereler = {};          // araç → {el, durum, sok}
  let ustZ = 60;
  const oku = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch(_) { return d; } };
  const yaz = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch(_) {} };
  function oneGetir(P){ P.el.style.zIndex = ++ustZ; }
  function yer(P, x, y){
    const w = P.el.offsetWidth, h = P.el.offsetHeight;
    P.el.style.left = Math.max(6, Math.min(innerWidth - w - 6, x)) + 'px';
    P.el.style.top = Math.max(6, Math.min(innerHeight - Math.min(h, 80), y)) + 'px';
  }
  function pencereAc(k){
    const a = ARAC[k]; if (!a) return;
    if (pencereler[k]){ const P = pencereler[k]; P.el.hidden = false; oneGetir(P); return; }
    const el = document.createElement('section');
    el.className = 'arac-pen' + (a.ozel ? ' genis pen-tuval pen-' + k : ''); el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', a.ad);
    el.innerHTML = `<header class="gp-ust"><span class="gp-tut" aria-hidden="true">⋮⋮</span>${simge(k)}<b>${a.ad}</b>
        <button data-sifirla title="Başlangıç hâline döndür">Sıfırla</button><button data-kapat aria-label="Kapat" title="Kapat">✕</button></header>
      ${a.ozel ? '' : '<div class="gp-alan"></div>'}<div class="gp-ciz"></div>`;
    document.body.append(el);
    const P = pencereler[k] = {el, k, durum: oku('mat-arac-' + k, {}), sok: null};
    const ciz = () => {
      if (a.ozel){ P.sok && P.sok(); P.sok = window[a.ozel].kur(el.querySelector('.gp-ciz'), P.durum.veri, v => { P.durum.veri = v; yaz('mat-arac-' + k, P.durum); }); return; }
      el.querySelector('.gp-ciz').innerHTML = a.ciz(P.durum); yaz('mat-arac-' + k, P.durum);
    };
    const alanCiz = () => {
      if (a.ozel) return;
      a.alan.forEach(([kk, , vars]) => { if (P.durum[kk] == null) P.durum[kk] = vars; });
      el.querySelector('.gp-alan').innerHTML = a.alan.map(([kk, ad, , sec]) => `<label>${ad}${sec
        ? `<select data-k="${kk}">${sec.map(o => `<option${o === P.durum[kk] ? ' selected' : ''}>${o}</option>`).join('')}</select>`
        : `<input data-k="${kk}" value="${esc(P.durum[kk])}" autocomplete="off">`}</label>`).join('');
    };
    el.addEventListener('input', e => { const i = e.target.closest('.gp-alan [data-k]'); if (!i) return; P.durum[i.dataset.k] = i.value; if (!a.ozel) el.querySelector('.gp-ciz').innerHTML = a.ciz(P.durum); yaz('mat-arac-' + k, P.durum); });
    el.addEventListener('pointerdown', () => oneGetir(P), true);
    el.querySelector('[data-kapat]').onclick = () => { el.hidden = true; };
    el.querySelector('[data-sifirla]').onclick = () => { P.durum = {}; alanCiz(); ciz(); };
    el.querySelector('.gp-ust').addEventListener('pointerdown', e => {
      if (e.target.closest('button,select')) return;
      e.preventDefault(); const h = e.currentTarget; h.setPointerCapture(e.pointerId);
      const dx = e.clientX - el.offsetLeft, dy = e.clientY - el.offsetTop;
      const mv = ev => yer(P, ev.clientX - dx, ev.clientY - dy);
      const up = () => { h.removeEventListener('pointermove', mv); h.removeEventListener('pointerup', up); yaz('mat-gpen-' + k, {x: el.offsetLeft, y: el.offsetTop}); };
      h.addEventListener('pointermove', mv); h.addEventListener('pointerup', up);
    });
    alanCiz(); ciz(); oneGetir(P);
    const acik = Object.values(pencereler).filter(x => !x.el.hidden).length - 1;
    const kz = oku('mat-gpen-' + k, null);
    requestAnimationFrame(() => yer(P, kz && isFinite(kz.x) ? kz.x : innerWidth - el.offsetWidth - 24 - acik * 28, kz && isFinite(kz.y) ? kz.y : 70 + acik * 28));
  }
  addEventListener('resize', () => Object.values(pencereler).forEach(P => { if (!P.el.hidden) yer(P, P.el.offsetLeft, P.el.offsetTop); }));

  /* Araçlar düğmeleri (ana sayfa, sınıf paneli, kitap görüntüleyici) ve G tuşu araç takımını açar */
  document.addEventListener('click', e => { const b = e.target.closest('#zAraclar, [data-araclar]'); if (b) takimAc(b); });
  function ac(){ takimAc(null); }
  function kapat(){ if (takim) takim.hidden = true; }

  window.Gorsel = {ac, kapat, pencereAc};
})();
