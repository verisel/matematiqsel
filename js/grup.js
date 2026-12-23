/* =====================================================================
   GRUP YARIŞMASI
   Kitap görüntüleyicinin üst araç çubuğundaki "Grup yarışması" düğmesiyle
   taşınabilir küçük bir pencerede açılır.
   - Sınıf listesi öğretmenin tarayıcısında saklanır (sayfanın içinde değil).
   - Öğrenciler gruplara elle yerleştirilir; gruplar eşit olmak zorunda değil.
   - Süre bitince bir öğrenci seçilir. Bir grup, diğer bütün gruplar seçilene
     kadar yeniden seçilmez; bu kural ekranda gösterilmez.
   - Doğru cevap gruba 10 puan; puanlar grup çerçevesinde tuğla olarak birikir.
   ===================================================================== */
(function(){
  const KEY = 'mat-grup-v1';
  const RENK = ['#e5332a', '#2346d8', '#16a34a', '#f4b400', '#ff6b4a', '#7a4fe0', '#12a4a8', '#e0558f'];
  const SURE = [30, 60, 90, 120, 180];
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const oku = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch(_) { return d; } };
  const yaz = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch(_) {} };
  const buyukHarf = s => s.toLocaleLowerCase('tr').split(/\s+/).filter(Boolean).map(w => w.charAt(0).toLocaleUpperCase('tr') + w.slice(1)).join(' ');
  const kisa = ad => { const p = ad.split(' '); return p.length > 1 ? `${p[0]} ${p[p.length - 1].charAt(0)}.` : ad; };
  const rastgele = a => a[Math.floor(Math.random() * a.length)];

  /* ---------- durum ---------- */
  function varsayilanSube(){
    for (const s of ['6', '5', '7', '8']){ const v = oku('mat-sube-sec-' + s, ''); if (v) return String(v); }
    return '6-B';
  }
  let D = oku(KEY, null);
  if (!D || typeof D !== 'object') D = {};
  D.listeler = D.listeler || {};
  D.ayar = D.ayar || {};
  D.sure = D.sure || 60;
  D.mod = D.mod || 'kur';
  if (!D.secili) D.secili = varsayilanSube();
  const kaydet = () => yaz(KEY, D);
  const ogr = () => D.listeler[D.secili] || [];
  const ayar = () => {
    const a = D.ayar[D.secili] = D.ayar[D.secili] || {};
    a.n = a.n || 4; a.yer = a.yer || {}; a.puan = a.puan || []; a.havuz = a.havuz || []; a.sayac = a.sayac || {}; a.gecmis = a.gecmis || []; a.soru = a.soru || 1;
    return a;
  };
  const grubu = id => { const g = ayar().yer[id]; return g == null || g >= ayar().n ? null : g; };
  const uyeler = g => ogr().filter(o => grubu(o.id) === g);

  /* ---------- sesler (tarayıcıda üretilir, dosya yok) ---------- */
  let ctx = null;
  function sesBaglam(){
    if (D.sessiz) return null;
    if (!ctx){ const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; try { ctx = new C(); } catch(_) { return null; } }
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    return ctx;
  }
  function ton(f, bas, sure, o = {}){
    const c = sesBaglam(); if (!c) return;
    const t = c.currentTime + bas, os = c.createOscillator(), g = c.createGain();
    os.type = o.tip || 'sine'; os.frequency.setValueAtTime(f, t);
    if (o.f2) os.frequency.exponentialRampToValueAtTime(o.f2, t + sure);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(o.ses || 0.18, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + sure);
    os.connect(g).connect(c.destination); os.start(t); os.stop(t + sure + 0.05);
  }
  const SES = {
    yerles(){ ton(520, 0, 0.09, {f2: 880, ses: 0.12}); },
    cikar(){ ton(700, 0, 0.09, {f2: 420, ses: 0.1}); },
    basla(){ ton(660, 0, 0.1, {tip: 'triangle'}); ton(990, 0.1, 0.16, {tip: 'triangle'}); },
    say(son){ ton(son ? 1046 : 784, 0, 0.09, {tip: 'square', ses: 0.06}); },
    bitti(){ ton(392, 0, 0.45, {tip: 'sawtooth', ses: 0.07, f2: 196}); ton(294, 0.02, 0.45, {tip: 'sawtooth', ses: 0.06, f2: 147}); },
    tik(){ ton(1500, 0, 0.035, {tip: 'square', ses: 0.04}); },
    secildi(){ [523, 659, 784, 1046].forEach((f, i) => ton(f, i * 0.09, 0.22, {tip: 'triangle', ses: 0.14})); },
    dogru(){ ton(988, 0, 0.12, {tip: 'square', ses: 0.07}); ton(1319, 0.09, 0.5, {tip: 'square', ses: 0.07}); [784, 988, 1175, 1568].forEach((f, i) => ton(f, 0.2 + i * 0.07, 0.3, {tip: 'triangle', ses: 0.1})); },
    yanlis(){ ton(330, 0, 0.28, {tip: 'triangle', f2: 262, ses: 0.16}); ton(247, 0.26, 0.45, {tip: 'triangle', f2: 185, ses: 0.16}); },
    geri(){ ton(600, 0, 0.12, {f2: 300, ses: 0.1}); }
  };
  const HOP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z"/><path class="sesdalga" d="M16 9a4 4 0 010 6M18.5 6.5a7.5 7.5 0 010 11"/><path class="sesyok" d="M16 9l6 6M22 9l-6 6"/></svg>';

  /* ---------- lego figürü ---------- */
  function lego(c){
    return `<svg viewBox="0 0 60 92" aria-hidden="true">
      <rect x="22" y="0" width="16" height="7" rx="2" fill="#f2c200" stroke="#b58e00" stroke-width="1.2"/>
      <rect x="14" y="5" width="32" height="26" rx="8" fill="#ffd21f" stroke="#b58e00" stroke-width="1.5"/>
      <rect x="16" y="7" width="6" height="20" rx="3" fill="#fff3a6" opacity=".7"/>
      <circle cx="24.5" cy="16" r="2.5" fill="#1a1a1a"/><circle cx="35.5" cy="16" r="2.5" fill="#1a1a1a"/>
      <path d="M23 22.5q7 6 14 0" stroke="#1a1a1a" stroke-width="2.2" fill="none" stroke-linecap="round"/>
      <rect x="24" y="30" width="12" height="5" fill="#e0b400"/>
      <path d="M8 56L13 35" stroke="${c}" stroke-width="8" stroke-linecap="round"/><path d="M52 56L47 35" stroke="${c}" stroke-width="8" stroke-linecap="round"/>
      <circle cx="7.5" cy="58" r="4" fill="#ffd21f" stroke="#b58e00"/><circle cx="52.5" cy="58" r="4" fill="#ffd21f" stroke="#b58e00"/>
      <path d="M14 34h32l4 26H10z" fill="${c}" stroke="rgba(0,0,0,.25)" stroke-width="1.2"/>
      <path d="M16 36h6l-3 22h-6z" fill="#fff" opacity=".22"/>
      <rect x="10" y="59" width="40" height="7" rx="1.5" fill="#3a3f4b"/>
      <rect x="11" y="66" width="18.5" height="25" rx="2" fill="#2b3a55"/><rect x="30.5" y="66" width="18.5" height="25" rx="2" fill="#2b3a55"/>
    </svg>`;
  }
  const renk = g => g == null ? '#9aa3b2' : RENK[g % RENK.length];
  const fig = (o, sec) => `<button class="gr-lego${sec ? ' sec' : ''}" data-o="${esc(o.id)}" title="${esc(o.ad)}" aria-label="${esc(o.ad)}">${lego(renk(grubu(o.id)))}<span>${esc(kisa(o.ad))}</span></button>`;

  /* ---------- liste ayrıştırma (PDF tablosundan yapıştırma da olur) ---------- */
  function ayristir(metin){
    const satir = metin.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
    const tablo = satir.filter(s => /^\d+\s+\d+\s+\D/.test(s));
    const kaynak = tablo.length >= 2 ? tablo : satir;
    const cikti = [];
    kaynak.forEach(s => {
      let t = s.replace(/^(\d+[\s.)-]+)+/, '').replace(/(\s+\d+)+\s*$/, '').replace(/[^\p{L}\s'-]/gu, ' ').replace(/\s+/g, ' ').trim();
      if (t && !s.includes(':')) cikti.push(buyukHarf(t));
    });
    return cikti.slice(0, 60);
  }

  /* ---------- pencere ---------- */
  let el = null, secO = null, ustZ = 70;
  function yerlestir(x, y){
    const w = el.offsetWidth, h = el.offsetHeight;
    el.style.left = Math.max(6, Math.min(innerWidth - w - 6, x)) + 'px';
    el.style.top = Math.max(6, Math.min(innerHeight - Math.min(h, 80), y)) + 'px';
  }
  function ac(){
    if (el){ el.hidden = !el.hidden; if (!el.hidden){ el.style.zIndex = ++ustZ; ciz(); } return; }
    el = document.createElement('section');
    el.className = 'arac-pen genis gr-pen'; el.id = 'grupPen'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Grup yarışması');
    el.innerHTML = `<header class="gp-ust"><span class="gp-tut" aria-hidden="true">⋮⋮</span>${KUPA}<b>Grup yarışması</b><button data-ses aria-label="Sesler" title="Sesleri aç / kapat" aria-pressed="${!D.sessiz}">${HOP}</button><button data-kapat aria-label="Kapat" title="Kapat">✕</button></header>
      <div class="gr-serit" id="grSerit"></div><div class="gr-ic" id="grIc"></div><div class="gr-sec" id="grSec" hidden></div>`;
    document.body.append(el);
    el.addEventListener('pointerdown', () => { el.style.zIndex = ++ustZ; }, true);
    el.querySelector('[data-kapat]').onclick = () => { yenidenIptal(); el.hidden = true; };
    el.querySelector('[data-ses]').onclick = e => { D.sessiz = !D.sessiz; e.currentTarget.setAttribute('aria-pressed', String(!D.sessiz)); kaydet(); SES.yerles(); };
    const bas = el.querySelector('.gp-ust');
    bas.addEventListener('pointerdown', e => {
      if (e.target.closest('button')) return;
      e.preventDefault(); bas.setPointerCapture(e.pointerId);
      const dx = e.clientX - el.offsetLeft, dy = e.clientY - el.offsetTop;
      const mv = ev => yerlestir(ev.clientX - dx, ev.clientY - dy);
      const up = () => { bas.removeEventListener('pointermove', mv); bas.removeEventListener('pointerup', up); yaz('mat-gpen-grup', {x: el.offsetLeft, y: el.offsetTop}); };
      bas.addEventListener('pointermove', mv); bas.addEventListener('pointerup', up);
    });
    el.addEventListener('click', tikla);
    el.addEventListener('change', degis);
    olayKur();
    ciz(); el.style.zIndex = ++ustZ;
    const kz = oku('mat-gpen-grup', null);
    requestAnimationFrame(() => yerlestir(kz && isFinite(kz.x) ? kz.x : innerWidth - el.offsetWidth - 24, kz && isFinite(kz.y) ? kz.y : 70));
  }
  const KUPA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4h10v5a5 5 0 01-10 0z"/><path d="M7 6H4v1a3 3 0 003 3M17 6h3v1a3 3 0 01-3 3M12 14v4M8 21h8M9 18h6"/></svg>';

  /* ---------- çizim ---------- */
  function ciz(){
    if (!el) return;
    const a = ayar(), L = ogr();
    const siniflar = [...new Set([D.secili, ...Object.keys(D.listeler)])];
    el.querySelector('#grSerit').innerHTML = `
      <label>Sınıf <select data-k="sinif">${siniflar.map(s => `<option${s === D.secili ? ' selected' : ''}>${esc(s)}</option>`).join('')}<option value="__yeni">+ Yeni sınıf</option></select></label>
      ${D.mod === 'kur' ? `<span class="gr-n">Grup <button data-a="n-" aria-label="Grup azalt"${a.n <= 2 ? ' disabled' : ''}>−</button><b>${a.n}</b><button data-a="n+" aria-label="Grup artır"${a.n >= 8 ? ' disabled' : ''}>+</button></span>
        <button data-a="liste">Öğrenci listesi</button>` : ''}
      <span class="gr-bos"></span>
      <div class="gr-mod" role="group" aria-label="Görünüm"><button data-a="kur" aria-pressed="${D.mod !== 'oyun'}">Gruplar</button><button data-a="oyun" aria-pressed="${D.mod === 'oyun'}">Yarışma</button></div>`;
    const ic = el.querySelector('#grIc');
    if (D.mod === 'liste'){ ic.innerHTML = listeHTML(); return; }
    if (!L.length){
      ic.innerHTML = `<div class="gr-yok"><p><b>${esc(D.secili)}</b> için öğrenci listesi yok.</p><button class="sunb" data-a="liste">Öğrenci listesini gir</button></div>`; return;
    }
    if (D.mod === 'oyun'){ ic.innerHTML = oyunHTML(); sureCiz(); return; }
    const bekleyen = L.filter(o => grubu(o.id) == null);
    ic.innerHTML = `<div class="gr-kur">
      <div class="gr-bekle" data-g="-1"><div class="gr-cb"><span>Sınıf listesi</span><small>${bekleyen.length} kişi bekliyor</small></div>
        <div class="gr-figs">${bekleyen.map(o => fig(o, secO === o.id)).join('') || '<p class="gr-not">Herkes bir grupta.</p>'}</div>
        <p class="gr-not">Öğrenciye dokunup bir gruba dokunun ya da sürükleyin. Gruptan çıkarmak için buraya geri sürükleyin.</p></div>
      <div class="gr-gruplar">${[...Array(a.n).keys()].map(g => cerceve(g, false)).join('')}</div></div>`;
  }
  function cerceve(g, oyun){
    const a = ayar(), u = uyeler(g), p = a.puan[g] || 0, tug = Math.round(p / 10);
    return `<div class="gr-cer" data-g="${g}" style="--c:${renk(g)}">
      <div class="gr-cb"><span>Grup ${g + 1}</span>${oyun ? `<b class="gr-puan">${p}<small> puan</small></b>` : `<small>${u.length} kişi</small>`}</div>
      <div class="gr-figs">${u.map(o => fig(o, secO === o.id)).join('') || '<p class="gr-not">Öğrenci ekleyin</p>'}</div>
      ${oyun ? `<div class="gr-tug" aria-label="${tug} kez 10 puan">${'<i></i>'.repeat(Math.min(tug, 40))}${tug > 40 ? `<em>+${tug - 40}</em>` : ''}</div>` : ''}
      ${u.length ? `<button class="gr-boz" data-a="boz" data-g="${g}" aria-label="Grup ${g + 1} grubunu boz">Grubu boz</button>` : ''}
    </div>`;
  }
  function oyunHTML(){
    const a = ayar(), dis = ogr().filter(o => grubu(o.id) == null).length;
    return `<div class="gr-kont">
        <span class="gr-soru"><button data-a="s-" aria-label="Önceki soru">‹</button><b>Soru ${a.soru}</b><button data-a="s+" aria-label="Sonraki soru">›</button></span>
        <span class="gr-sure" id="grSure" aria-live="off">1:00</span>
        <span class="gr-durs">${SURE.map(s => `<button data-sure="${s}" aria-pressed="${D.sure === s}">${s < 60 ? s + ' sn' : String(s / 60).replace('.', ',') + ' dk'}</button>`).join('')}</span>
        <button class="sunb" data-a="basla" id="grBasla">Başlat</button><button data-a="bitir">Süreyi bitir</button>
        <span class="gr-bos"></span>
        <button data-a="geri"${a.gecmis.length ? '' : ' disabled'}>Son puanı geri al</button><button data-a="sifir">Puanları sıfırla</button><button data-a="bozhepsi" class="kirmizi"${ogr().some(o => grubu(o.id) != null) ? '' : ' disabled'}>Grupları boz</button>
      </div>
      ${dis ? `<p class="gr-uyari">${dis} öğrenci henüz bir grupta değil; seçime katılmaz. <button data-a="kur">Gruplara git</button></p>` : ''}
      <div class="gr-gruplar oyun">${[...Array(a.n).keys()].map(g => cerceve(g, true)).join('')}</div>`;
  }
  function listeHTML(){
    const yeni = !D.listeler[D.secili] && !ogr().length;
    return `<div class="gr-liste">
      <label>Sınıf adı <input id="grAd" value="${esc(D.secili)}" maxlength="16" autocomplete="off"></label>
      <label>Öğrenci adları <small>Her satıra bir ad. Yazılı sonuç çizelgesindeki satırları da olduğu gibi yapıştırabilirsiniz; sıra, okul no ve puanlar atılır.</small>
        <textarea id="grMetin" rows="9" spellcheck="false">${esc(ogr().map(o => o.ad).join('\n'))}</textarea></label>
      <p class="gr-not" id="grSay"></p>
      <div class="gr-alt">${yeni ? '' : '<button data-a="sil" class="kirmizi">Bu sınıfı sil</button>'}<span class="gr-bos"></span><button data-a="vazgec">Vazgeç</button><button class="sunb" data-a="kaydet">Kaydet</button></div>
    </div>`;
  }

  /* ---------- süre ---------- */
  let kalan = null, bitis = 0, tik = null;
  const sureYaz = s => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  function sureCiz(){
    if (kalan == null) kalan = D.sure;
    const t = el && el.querySelector('#grSure'); if (!t) return;
    t.textContent = sureYaz(kalan); t.classList.toggle('az', kalan > 0 && kalan <= 10);
    const b = el.querySelector('#grBasla'); if (b) b.textContent = tik ? 'Duraklat' : kalan > 0 && kalan < D.sure ? 'Devam et' : 'Başlat';
  }
  const dur = () => { clearInterval(tik); tik = null; };
  function basla(){
    if (tik){ dur(); sureCiz(); return; }
    if (!(kalan > 0)) kalan = D.sure;
    bitis = Date.now() + kalan * 1000;
    let sonSn = Math.ceil(kalan);
    tik = setInterval(() => { kalan = (bitis - Date.now()) / 1000;
      if (kalan <= 0){ kalan = 0; dur(); sureCiz(); SES.bitti(); setTimeout(sec, 600); return; }
      const sn = Math.ceil(kalan); if (sn !== sonSn){ sonSn = sn; if (sn <= 5) SES.say(sn <= 3); }
      sureCiz(); }, 100);
    SES.basla(); sureCiz();
  }

  /* ---------- gizli seçim ---------- */
  function sec(){
    const a = ayar(), dolu = [...Array(a.n).keys()].filter(g => uyeler(g).length);
    if (!dolu.length) return;
    a.havuz = a.havuz.filter(g => dolu.includes(g));
    if (!a.havuz.length) a.havuz = dolu.slice();
    const g = rastgele(a.havuz);
    a.havuz = a.havuz.filter(x => x !== g);
    const u = uyeler(g), en = Math.min(...u.map(o => a.sayac[o.id] || 0));
    const o = rastgele(u.filter(x => (a.sayac[x.id] || 0) === en));
    a.sayac[o.id] = (a.sayac[o.id] || 0) + 1; kaydet();
    cevir(o, g);
  }
  function cevir(o, g){
    const hepsi = [...el.querySelectorAll('.gr-gruplar .gr-lego')], hedef = hepsi.find(e => e.dataset.o === o.id);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || hepsi.length < 2 || !hedef) return goster(o, g);
    let n = 0, once = null, bekle = 50; const adim = 18;
    const zipla = () => {
      if (once) once.classList.remove('isik');
      const e = n === adim ? hedef : rastgele(hepsi); e.classList.add('isik'); once = e; SES.tik();
      if (n++ < adim){ bekle *= 1.12; setTimeout(zipla, bekle); } else setTimeout(() => { e.classList.remove('isik'); goster(o, g); }, 650);
    };
    zipla();
  }
  function goster(o, g){
    const k = el.querySelector('#grSec');
    k.style.setProperty('--c', renk(g));
    k.innerHTML = `<div class="gr-kart">${lego(renk(g))}<div class="gr-ad">${esc(o.ad)}</div><div class="gr-grp">Grup ${g + 1} adına cevaplıyor</div>
      <div class="gr-alt" id="grKarar"><button class="dogru" data-a="dogru">Doğru (+10)</button><button data-a="yanlis">Yanlış</button></div></div>`;
    k.hidden = false; k.dataset.g = g; SES.secildi();
    k.querySelector('.dogru').focus();
  }
  /* yanlış cevapta aynı soru için bilgisayar kısa bir beklemeden sonra yeniden seçer
     (gizli kural geçerli: bu turda seçilmiş gruplar sıra gelmeden yeniden seçilmez) */
  let yeniden = null;
  const yenidenIptal = () => { clearTimeout(yeniden); yeniden = null; };
  function karar(dogru){
    const k = el.querySelector('#grSec'), g = +k.dataset.g, a = ayar();
    if (dogru){ a.puan[g] = (a.puan[g] || 0) + 10; a.gecmis.push(g); SES.dogru(); } else SES.yanlis();
    kaydet();
    k.querySelector('#grKarar').outerHTML = dogru
      ? `<div class="gr-sonuc iyi">Grup ${g + 1}: +10 puan</div>
        <div class="gr-alt"><button class="sunb" data-a="sonraki">Sonraki soru</button><button data-a="kapat-sec">Bu soruda kal</button></div>`
      : `<div class="gr-sonuc">Bu kez puan yok</div><div class="gr-grp">Başka bir öğrenci seçiliyor…</div>
        <div class="gr-alt"><button data-a="sonraki">Sonraki soruya geç</button><button data-a="kapat-sec">Seçimi durdur</button></div>`;
    k.querySelector('[data-a="sonraki"]').focus();
    ciz();
    if (!dogru){ yenidenIptal(); yeniden = setTimeout(() => { yeniden = null; k.hidden = true; sec(); }, 1800); }
  }

  /* ---------- tıklamalar ---------- */
  let sifirSilah = 0, bozSilah = null, bozZaman = 0;
  function tikla(e){
    const b = e.target.closest('button'); if (!b || !el.contains(b)) return;
    const a = ayar(), x = b.dataset.a;
    if (b.dataset.sure){ dur(); D.sure = +b.dataset.sure; kalan = D.sure; kaydet(); ciz(); return; }
    if (x === 'n-' || x === 'n+'){ a.n = Math.max(2, Math.min(8, a.n + (x === 'n+' ? 1 : -1))); kaydet(); ciz(); return; }
    if (x === 'kur' || x === 'oyun'){ if (x === 'kur') dur(); D.mod = x; secO = null; kaydet(); ciz(); return; }
    if (x === 'liste'){ dur(); D.mod = 'liste'; ciz(); sayGuncelle(); return; }
    if (x === 'vazgec'){ D.mod = 'kur'; if (!D.listeler[D.secili]) D.secili = Object.keys(D.listeler)[0] || D.secili; ciz(); return; }
    if (x === 'kaydet') return listeKaydet();
    if (x === 'sil'){
      if (b.dataset.arm !== '1'){ b.dataset.arm = '1'; b.textContent = 'Emin misiniz? Tekrar basın'; return; }
      delete D.listeler[D.secili]; delete D.ayar[D.secili]; D.secili = Object.keys(D.listeler)[0] || varsayilanSube(); D.mod = 'kur'; kaydet(); ciz(); return;
    }
    if (x === 's-' || x === 's+'){ a.soru = Math.max(1, a.soru + (x === 's+' ? 1 : -1)); dur(); kalan = D.sure; kaydet(); ciz(); return; }
    if (x === 'basla') return basla();
    if (x === 'bitir'){ dur(); kalan = 0; sureCiz(); SES.bitti(); setTimeout(sec, 600); return; }
    if (x === 'geri'){ const g = a.gecmis.pop(); if (g != null){ a.puan[g] = Math.max(0, (a.puan[g] || 0) - 10); SES.geri(); } kaydet(); ciz(); return; }
    if (x === 'sifir'){
      if (!sifirSilah){ sifirSilah = 1; b.textContent = 'Emin misiniz? Tekrar basın'; setTimeout(() => { sifirSilah = 0; if (b.isConnected) b.textContent = 'Puanları sıfırla'; }, 3000); return; }
      sifirSilah = 0; a.puan = []; a.gecmis = []; a.havuz = []; a.sayac = {}; a.soru = 1; kaydet(); ciz(); return;
    }
    /* grubu boz: ilk basış onay ister, ikincisinde öğrenciler boşa çıkar (puanlar korunur) */
    if (x === 'boz' || x === 'bozhepsi'){
      const g = x === 'boz' ? +b.dataset.g : null;
      if (bozSilah !== b){
        el.querySelectorAll('[data-boz-arm]').forEach(o => { o.removeAttribute('data-boz-arm'); o.textContent = o.dataset.a === 'boz' ? 'Grubu boz' : 'Grupları boz'; });
        bozSilah = b; b.dataset.bozArm = '1'; b.textContent = 'Emin misiniz?';
        clearTimeout(bozZaman); bozZaman = setTimeout(() => { bozSilah = null; if (b.isConnected){ b.removeAttribute('data-boz-arm'); b.textContent = x === 'boz' ? 'Grubu boz' : 'Grupları boz'; } }, 3000);
        return;
      }
      bozSilah = null; clearTimeout(bozZaman);
      Object.keys(a.yer).forEach(id => { if (g == null || a.yer[id] === g) delete a.yer[id]; });
      a.havuz = g == null ? [] : a.havuz.filter(v => v !== g);
      secO = null; SES.cikar(); kaydet(); ciz(); return;
    }
    if (x === 'dogru') return karar(true);
    if (x === 'yanlis') return karar(false);
    if (x === 'sonraki' || x === 'kapat-sec'){
      yenidenIptal(); el.querySelector('#grSec').hidden = true; if (x === 'sonraki') a.soru++; dur(); kalan = D.sure; kaydet(); ciz(); return;
    }
  }
  function degis(e){
    if (e.target.dataset.k !== 'sinif') return;
    const v = e.target.value; dur(); secO = null;
    if (v === '__yeni'){ let i = 1, ad; do { ad = 'Yeni sınıf' + (i > 1 ? ' ' + i : ''); i++; } while (D.listeler[ad]); D.secili = ad; D.mod = 'liste'; }
    else { D.secili = v; if (D.mod === 'liste') D.mod = 'kur'; }
    kaydet(); ciz(); if (D.mod === 'liste') sayGuncelle();
  }
  function sayGuncelle(){
    const t = el.querySelector('#grMetin'), p = el.querySelector('#grSay'); if (!t || !p) return;
    const f = () => { const l = ayristir(t.value); p.textContent = l.length ? `${l.length} öğrenci: ${l.slice(0, 4).join(', ')}${l.length > 4 ? '…' : ''}` : 'Henüz ad yok.'; };
    t.oninput = f; f(); t.focus();
  }
  function listeKaydet(){
    const ad = (el.querySelector('#grAd').value || '').trim() || D.secili;
    const adlar = ayristir(el.querySelector('#grMetin').value);
    const eski = D.listeler[D.secili] || [], eskiAyar = D.ayar[D.secili];
    if (ad !== D.secili){ delete D.listeler[D.secili]; delete D.ayar[D.secili]; }
    D.listeler[ad] = adlar.map((n, i) => (eski.find(o => o.ad === n)) || {id: 'o' + Date.now().toString(36) + i, ad: n});
    if (eskiAyar) D.ayar[ad] = eskiAyar;
    D.secili = ad; D.mod = 'kur'; kaydet(); ciz();
  }

  /* ---------- yerleştirme: dokun-seç ya da sürükle ---------- */
  function tasi(id, g){
    const a = ayar();
    if (g == null || g < 0){ delete a.yer[id]; SES.cikar(); } else { a.yer[id] = g; SES.yerles(); }
    secO = null; kaydet(); ciz();
  }
  function olayKur(){
    let s = null;
    el.addEventListener('pointerdown', e => {
      const l = e.target.closest('.gr-kur .gr-lego'); if (!l) return;
      s = {id: l.dataset.o, x: e.clientX, y: e.clientY, l, h: null}; l.setPointerCapture(e.pointerId);
    });
    el.addEventListener('pointermove', e => {
      if (!s) return;
      if (!s.h){ if (Math.hypot(e.clientX - s.x, e.clientY - s.y) < 8) return; s.h = s.l.cloneNode(true); s.h.classList.add('gr-hayalet'); document.body.append(s.h); s.l.style.opacity = .3; }
      s.h.style.left = e.clientX + 'px'; s.h.style.top = e.clientY + 'px';
      el.querySelectorAll('.birak').forEach(z => z.classList.remove('birak'));
      const t = document.elementFromPoint(e.clientX, e.clientY), z = t && t.closest('#grupPen .gr-cer, #grupPen .gr-bekle'); if (z) z.classList.add('birak');
    });
    const bitir = e => {
      if (!s) return; const d = s; s = null;
      el.querySelectorAll('.birak').forEach(z => z.classList.remove('birak'));
      if (d.h){ d.h.remove(); d.l.style.opacity = '';
        const t = e && document.elementFromPoint(e.clientX, e.clientY), z = t && t.closest('#grupPen .gr-cer, #grupPen .gr-bekle');
        if (z) tasi(d.id, +z.dataset.g); else ciz(); return; }
      if (!e) return;
      secO = secO === d.id ? null : d.id; ciz();
    };
    el.addEventListener('pointerup', bitir);
    el.addEventListener('pointercancel', () => bitir(null));
    el.addEventListener('click', e => {
      if (D.mod !== 'kur' || !secO || e.target.closest('.gr-lego, [data-a]')) return;
      const z = e.target.closest('.gr-cer, .gr-bekle'); if (z) tasi(secO, +z.dataset.g);
    });
  }

  addEventListener('resize', () => { if (el && !el.hidden) yerlestir(el.offsetLeft, el.offsetTop); });
  document.addEventListener('click', e => { if (e.target.closest('#zGrup, [data-grup-yarisma]')) ac(); });
  window.GrupYarisma = {ac};
})();
