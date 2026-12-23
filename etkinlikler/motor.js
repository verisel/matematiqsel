/* Matematiqsel soru motoru
   Her etkinlik Motor({baslik, alt, turler:[{ad, uret(R)}]}) çağırır.
   uret bir soru döndürür: {soru, gorsel, secenek:[doğru, yanlış…], aciklama}
   ya da görsel üzerinde tıklanacak soru: {soru, gorsel, tikla:true, aciklama}
   (tıklanabilir öğeler data-sec taşır, doğru olan data-c="1"). */
(function(){
  const $ = s => document.querySelector(s);
  const R = {
    ri: (a, b) => a + Math.floor(Math.random() * (b - a + 1)),
    sec: a => a[Math.floor(Math.random() * a.length)],
    karistir: a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--){ const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; },
    ebob: (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; },
  };
  /* sayı biçimleri */
  R.dc = (x, k = 3) => { const t = (Math.round(x * 10 ** k) / 10 ** k).toFixed(k).replace(/\.?0+$/, ''); return t.replace('.', ','); };
  R.para = x => (Math.round(x * 100) / 100).toFixed(2).replace('.', ',');
  R.kesir = (a, b, sade = true) => {
    if (sade){ const g = R.ebob(a, b) || 1; a /= g; b /= g; }
    if (b === 1) return String(a);
    return `<span class="kr"><i>${a}</i><i>${b}</i></span>`;
  };
  R.tam = (a, b) => { const g = R.ebob(a, b) || 1; a /= g; b /= g; const t = Math.floor(a / b), k = a % b;
    return t && k ? `${t}${R.kesir(k, b)}` : R.kesir(a, b); };
  window.R = R;

  window.Motor = function(cfg){
    const q = new URLSearchParams(location.search), sube = (q.get('sube') || '').slice(0, 12);
    document.title = cfg.baslik;
    document.body.innerHTML = `
      <header><div class="bas"><h1></h1><p></p></div><div class="skor">${sube ? '<span id="sube"></span>' : ''}<b id="skor">0 / 0</b></div></header>
      <nav id="turler" aria-label="Soru türü"></nav>
      <main><section class="kart" aria-live="polite">
        <div class="ust"><span class="tur" id="tur"></span><span class="no" id="no"></span></div>
        <h2 class="soru" id="soru"></h2>
        <div class="gorsel" id="gorsel"></div>
        <div class="secenekler" id="secenekler"></div>
        <div class="geri" id="geri"></div>
        <div class="alt"><button id="kontrol" disabled>Kontrol et</button><button id="sonraki">Sonraki soru →</button></div>
      </section></main>`;
    $('header h1').textContent = cfg.baslik; $('header p').textContent = cfg.alt || '';
    if (sube) $('#sube').textContent = sube;
    let tur = -1, s = null, secili = null, bitti = false, dogru = 0, toplam = 0, sira = 0;
    const turlar = cfg.turler;
    $('#turler').innerHTML = `<button data-t="-1" aria-pressed="true">Karışık</button>` + turlar.map((t, i) => `<button data-t="${i}" aria-pressed="false">${t.ad}</button>`).join('');
    $('#turler').onclick = e => { const b = e.target.closest('[data-t]'); if (!b) return; tur = +b.dataset.t;
      document.querySelectorAll('#turler button').forEach(x => x.setAttribute('aria-pressed', x === b)); yeni(); };

    function yeni(){
      const ti = tur >= 0 ? tur : R.ri(0, turlar.length - 1);
      for (let d = 0; d < 30; d++){ s = turlar[ti].uret(R); if (s && (s.tikla || new Set(s.secenek.map(String)).size === s.secenek.length)) break; }
      secili = null; bitti = false; sira++;
      try { parent !== window && parent.postMessage({mq: 'yeniSoru'}, '*'); } catch(_) {}
      $('#tur').textContent = turlar[ti].ad; $('#no').textContent = `${sira}. soru`;
      $('#soru').innerHTML = s.soru; $('#gorsel').innerHTML = s.gorsel || ''; $('#gorsel').hidden = !s.gorsel;
      $('#geri').className = 'geri'; $('#geri').innerHTML = '';
      $('#kontrol').disabled = true;
      if (s.tikla){
        $('#secenekler').innerHTML = '<p class="ipucu">Cevabı görselin üzerinde seçin.</p>';
      } else {
        const sec = R.karistir(s.secenek.map((h, i) => ({h, i})));
        $('#secenekler').innerHTML = sec.map((o, k) => `<button data-i="${o.i}" aria-pressed="false"><span class="h">${'ABCD'[k]}</span><span>${o.h}</span></button>`).join('');
      }
    }
    $('#secenekler').onclick = e => { const b = e.target.closest('button[data-i]'); if (!b || bitti) return;
      secili = +b.dataset.i; document.querySelectorAll('#secenekler button').forEach(x => x.setAttribute('aria-pressed', x === b)); $('#kontrol').disabled = false; };
    $('#gorsel').onclick = e => { if (!s || !s.tikla || bitti) return; const g = e.target.closest('[data-sec]'); if (!g) return;
      document.querySelectorAll('#gorsel [data-sec]').forEach(x => x.classList.toggle('secili', x === g)); secili = g; $('#kontrol').disabled = false; };
    function kontrol(){
      if (bitti || secili == null) return; bitti = true; toplam++;
      let ok;
      if (s.tikla){ ok = secili.dataset.c === '1';
        document.querySelectorAll('#gorsel [data-c="1"]').forEach(x => x.classList.add('dogru')); if (!ok) secili.classList.add('yanlis'); }
      else { ok = secili === 0;
        document.querySelectorAll('#secenekler button').forEach(b => { b.disabled = true; if (+b.dataset.i === 0) b.classList.add('dogru'); else if (+b.dataset.i === secili) b.classList.add('yanlis'); }); }
      if (ok) dogru++;
      $('#skor').textContent = `${dogru} / ${toplam}`;
      $('#geri').className = 'geri on ' + (ok ? 'iyi' : 'kotu');
      $('#geri').innerHTML = (ok ? 'Doğru! ' : 'Tekrar bakalım. ') + (s.aciklama || '');
      $('#kontrol').disabled = true; $('#sonraki').focus();
    }
    $('#kontrol').onclick = kontrol;
    $('#sonraki').onclick = yeni;
    document.addEventListener('keydown', e => {
      if (e.target.closest && e.target.closest('input')) return;
      if (e.key === 'Enter'){ e.preventDefault(); bitti ? yeni() : kontrol(); }
      const n = '1234abcd'.indexOf(e.key.toLowerCase()); if (n >= 0 && !bitti && !s.tikla){ const b = document.querySelectorAll('#secenekler button')[n % 4]; b && b.click(); }
    });
    yeni();
  };
})();
