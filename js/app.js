{
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const MEB = window.KADEMELER || {}, SITE = window.SITE || {};
/* K: her sınıfın şu an kullanılan başlıkları (MEB programı ya da ders kitabının içindekiler sayfası) */
const K = {}; [5, 6, 7, 8].forEach(s => K[s] = MEB[s] || []);   // ders kitabı eklenene kadar MEB programındaki başlıklar
const KADEME = [5, 6, 7, 8];
const stage = $('#stage'), pan = $('#pan');
const azHareket = matchMedia('(prefers-reduced-motion: reduce)');
let acikS = 0, acikI = -1, kart = null;

if (SITE.baslik){ document.title = SITE.baslik; }
if (SITE.alt) $('#altbaslik').textContent = SITE.alt;

function toast(m){ const t = $('#toast'); t.textContent = m; t.style.display = 'block'; clearTimeout(toast.h); toast.h = setTimeout(() => t.style.display = 'none', 3200); }

/* ---------- bu tarayıcıda saklanan küçük ayarlar ---------- */
const oku = (k, d) => { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch(_) { return d; } };
/* şubeler, seçili şube, şubelerin kaldığı yer ve kalınan sayfalar claude.ai'de bulutta da tutulur:
   başka bir bilgisayarda açınca da aynı görünür */
const BULUT_AYAR = /^mat-(sube-|sube-sec-|son-sube-|konum-)/;
let ayarDb = null, ayarMap = {}, ayarZaman = 0;
const ayarGonder = () => { if (ayarDb) ayarDb.doc('ayar/durum').set({v: ayarMap}).catch(() => {}); };
const yaz = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch(_) {}
  if (ayarDb && BULUT_AYAR.test(k)){ if (v == null) delete ayarMap[k]; else ayarMap[k] = v; clearTimeout(ayarZaman); ayarZaman = setTimeout(ayarGonder, 700); } };
async function ayarYukle(db){
  try {
    const sn = await db.doc('ayar/durum').get(), v = sn.exists ? sn.data()?.v : null;
    if (v && typeof v === 'object'){
      ayarMap = v;
      Object.keys(localStorage).filter(k => BULUT_AYAR.test(k) && !(k in v)).forEach(k => localStorage.removeItem(k));
      for (const k in v) if (BULUT_AYAR.test(k)) try { localStorage.setItem(k, JSON.stringify(v[k])); } catch(_) {}
    } else {                                   // ilk kez: bu tarayıcıdaki ayarlar buluta taşınır
      ayarMap = {}; Object.keys(localStorage).filter(k => BULUT_AYAR.test(k)).forEach(k => { ayarMap[k] = oku(k, null); });
      ayarDb = db; ayarGonder();
    }
  } catch(_) {}
  ayarDb = db;
  if (acikS){ subeNav(); yenile(); }
}
/* kaldığım yer: açık kademe, tema ve görüntüleyici */
/* her şubenin kendi kaldığı yeri: son açık tema ve son açılan kitap/etkinlik */
const subeKod = s => String(s ? subeSec(s) || '' : '').replace(/[^\w-]/g, c => '_' + c.charCodeAt(0).toString(36));
const ilkSubeMi = s => !!s && subeSec(s) === subeler(s)[0];
const subeSon = (s = acikS) => 'mat-son-sube-' + s + '-' + subeKod(s);
const sonDurum = p => { yaz('mat-son', {...oku('mat-son', {}), ...p});
  if (acikS && (p.ac || (Number.isInteger(p.i) && p.i >= 0))){ const e = {...oku(subeSon(), {}), ...p};
    if (p.ac && p.ac.tur === 'pdf') e.kitap = p.ac;          // şubenin son açık kitap sayfası ayrıca tutulur
    yaz(subeSon(), e); } };

/* ---------- şubeler ---------- */
const subeler = s => { const l = oku('mat-sube-' + s, null);
  return Array.isArray(l) && l.length ? l.filter(x => typeof x === 'string' && x).slice(0, 40) : [s + '-A']; };
const subeSec = s => { const l = subeler(s), v = oku('mat-sube-sec-' + s, ''); return l.includes(v) ? v : l[0]; };

/* her kademeye küçük bir matematik çizimi */
const MOTIF = {
  5: `<svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="80" fill="#ffffff26" stroke="#fff" stroke-width="5"/><path d="M100 100V20A80 80 0 1 1 20 100Z" fill="#ffffff55" stroke="#fff" stroke-width="5" stroke-linejoin="round"/></svg>`,
  6: `<svg viewBox="0 0 200 200" aria-hidden="true" fill="none" stroke="#2a1d00" stroke-width="5" stroke-linecap="round" opacity=".55"><path d="M10 130H190"/>${[20,55,90,125,160].map(x=>`<path d="M${x} 118v24"/>`).join('')}<path d="M55 118C70 70 110 70 125 118"/><path d="M116 108l9 10 4-13"/></svg>`,
  7: `<svg viewBox="0 0 200 200" aria-hidden="true" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" opacity=".85"><path d="M100 60V170M70 170H130M30 70H170"/><path d="M30 70L12 120H48ZM170 70L152 120H188Z" fill="#ffffff33"/><circle cx="100" cy="60" r="8" fill="#fff"/></svg>`,
  8: `<svg viewBox="0 0 200 200" aria-hidden="true" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".85"><path d="M40 20V180M20 160H190"/><path d="M30 175L180 40" stroke-width="7"/><circle cx="85" cy="125" r="8" fill="#fff"/><circle cx="130" cy="85" r="8" fill="#fff"/></svg>`
};

/* =====================================================================
   DEPO
   claude.ai'de: PDF dosyaları artifact deposunda (assets); liste, kitap sayfa aralıkları ve
   çizimler veritabanında (db) tutulur, her cihazdan görünür.
   Başka bir yerde açılırsa her şey bu tarayıcıda (IndexedDB ve localStorage) kalır.
   ===================================================================== */
const D = { hazir: false, bulut: false, yaz: false, hata: '', db: null, as: null, pdf: {}, aralik: {}, yuk: {} };
const altAnahtar = (s, i, j) => { const t = K[s][i]; return `${s}|${t.kod || ''}|${t.ad}|${t.alt[j].ad}`; };
const kitapAnahtar = s => `${s}|kitap`;
const kimlik = k => { let h = 5381; for (const c of k) h = (Math.imul(h, 33) ^ c.codePointAt(0)) >>> 0; return 'a' + h.toString(36) + k.length.toString(36); };
const kitaplar = s => (D.pdf[kitapAnahtar(s)] || []).slice().sort((a, b) => a.ad.localeCompare(b.ad, 'tr', {numeric: true}) || a.t - b.t);
const pdfBul = id => { for (const k in D.pdf){ const p = D.pdf[k].find(x => x.id === id); if (p) return p; } return null; };

let idbP = null;
const idb = () => idbP ||= new Promise((ok, no) => {
  if (!window.indexedDB) return no(new Error('IndexedDB yok'));
  const r = indexedDB.open('matematiksel', 2);
  r.onupgradeneeded = () => { const db = r.result;
    if (!db.objectStoreNames.contains('pdf')) db.createObjectStore('pdf', {keyPath: 'id'});
    if (!db.objectStoreNames.contains('cizim')) db.createObjectStore('cizim', {keyPath: 'id'}); };
  r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
});
const idbIs = (depo, mod, f) => idb().then(db => new Promise((ok, no) => {
  const tx = db.transaction(depo, mod), r = f(tx.objectStore(depo));
  tx.oncomplete = () => ok(r && r.result); tx.onerror = () => no(tx.error);
}));
const sirala = m => { for (const k in m) m[k].sort((a, b) => a.t - b.t); return m; };
const aralikDuzelt = v => v && typeof v.kitap === 'string' && Number.isInteger(v.bas) && Number.isInteger(v.son) && v.bas >= 1 && v.son >= v.bas
  ? {kitap: v.kitap, bas: v.bas, son: v.son} : null;

async function yerelBaslat(){
  try {
    const l = await idbIs('pdf', 'readonly', st => st.getAll()), m = {};
    (l || []).forEach(v => (m[v.key] ||= []).push({id: v.id, ad: v.ad, blob: v.blob, t: v.t}));
    D.pdf = sirala(m); D.yaz = true;
  } catch(_) { D.yaz = false; }
  const a = oku('mat-aralik', {}), m = {};
  for (const k in a){ const v = aralikDuzelt(a[k]); if (v) m[k] = v; }
  D.aralik = m;
  KADEME.forEach(s => { const v = oku('mat-yapi-' + s, null); if (v) yapiUygula(s, v); });
  D.hazir = true; yenile(); devamEt();
}
async function bulutBaslat(){
  let db = null, as = null;
  try { [db, as] = await Promise.all([claude.use('db'), claude.use('assets')]); } catch(_) {}
  if (!db) return yerelBaslat();
  Object.assign(D, {db, as, bulut: true, yaz: !!as});
  await ayarYukle(db);
  const zaman = setTimeout(() => { if (!D.hazir){ D.hazir = true; D.hata = 'Liste henüz alınamadı.'; yenile(); } }, 10000);
  db.collection('pdfler').onSnapshot(snap => {
    const m = {};
    snap.docs.forEach(d => { const v = d.data() || {};
      if (typeof v.key !== 'string' || typeof v.asset !== 'string') return;
      (m[v.key] ||= []).push({id: d.id, ad: String(v.ad || 'PDF').slice(0, 80), asset: v.asset, t: +v.t || 0}); });
    D.pdf = sirala(m);
    KADEME.forEach(s => { if (D.yapi[s]) yapiUygula(s, D.yapi[s]); });
    const ilk = !D.hazir; D.hazir = true;
    if (!snap.metadata.fromCache){ clearTimeout(zaman); D.hata = ''; }
    yenile(); if (ilk) devamEt();
  }, () => { clearTimeout(zaman); D.hazir = true; D.hata = 'Liste alınamadı.'; yenile(); });
  db.collection('yapi').onSnapshot(snap => {
    const m = {}; snap.docs.forEach(d => { m[d.id] = d.data(); });
    KADEME.forEach(s => { const v = m['k' + s] || null, eski = K[s] !== MEB[s];
      if (v || eski) yapiUygula(s, v); });
  }, () => {});
  db.collection('araliklar').onSnapshot(snap => {
    const m = {};
    snap.docs.forEach(d => { const v = d.data() || {}; const a = aralikDuzelt(v);
      if (a && typeof v.key === 'string' && kimlik(v.key) === d.id) m[v.key] = a; });
    D.aralik = m; yenile();
  }, () => {});
}
const basla = () => (window.claude && typeof window.claude.use === 'function') ? bulutBaslat() : yerelBaslat();
document.readyState === 'complete' ? basla() : addEventListener('load', basla, {once: true});

async function aralikKaydet(key, v){
  if (D.bulut){
    const ref = D.db.doc('araliklar/' + kimlik(key));
    v ? await ref.set({key, ...v}) : await ref.delete();
  } else {
    const m = oku('mat-aralik', {}); v ? m[key] = v : delete m[key]; yaz('mat-aralik', m);
  }
  if (v) D.aralik[key] = v; else delete D.aralik[key];
  yenile();
}

/* çizimler: her PDF sayfası için ayrı kayıt */
/* her şubenin kendi çizimi: kimlik pid~şube~sayfa. Eski (şubesiz) çizimler sınıfın ilk şubesinde görünür */
const cizimId = (pid, n) => `${pid}~${subeKod(acikS)}~${n}`;
async function cizimOku(pid, n){
  const tek = async id => {
    if (D.bulut){ const sn = await D.db.doc('cizim/' + id).get(); const v = sn.exists ? sn.data() : null; return Array.isArray(v?.s) ? v.s.map(x => ({...x, p: [...x.p]})) : null; }
    const v = await idbIs('cizim', 'readonly', st => st.get(id)); return v?.s || null;
  };
  try {
    const v = await tek(cizimId(pid, n)); if (v) return v;
    return ilkSubeMi(acikS) ? (await tek(`${pid}~${n}`)) || [] : [];
  } catch(_) { return []; }
}
let cizimUyari = false;
async function cizimYaz(pid, n, s){
  try {
    if (D.bulut){ const ref = D.db.doc('cizim/' + cizimId(pid, n)); s.length ? await ref.set({s}) : await ref.delete(); }
    else await idbIs('cizim', 'readwrite', st => s.length ? st.put({id: cizimId(pid, n), s}) : st.delete(cizimId(pid, n)));
  } catch(_) { if (!cizimUyari){ cizimUyari = true; toast('Çizimler kaydedilemedi; bu oturumda ekranda kalır.'); } }
}

/* =====================================================================
   KARTLAR VE PANEL
   ===================================================================== */
const temaBilgi = (s, i) => { const t = K[s][i];
  /* aynı içerik birden çok başlıkta geçse de temada bir kez sayılır */
  const say = tur => new Set(t.alt.flatMap((a, j) => etkListe(s, i, j, tur).map(e => e.link))).size, tst = say('test'), etk = say('etkinlik');
  return `${t.cilt ? `${t.cilt}. kitap · ` : ''}${t.alt.length} başlık${tst ? ` · ${tst} mini test` : ''}${etk ? ` · ${etk} etkinlik` : ''}`; };

const kitapMi = s => !!(K[s] && K[s][0] && K[s][0].kitapYapi);
const on = s => `<div class="yuz on">
  <span class="n">${s}</span><span class="ad">${s}. sınıf</span>
  <span class="tm">${K[s].length ? `${K[s].length} tema · ${K[s].reduce((n, t) => n + t.alt.length, 0)} başlık` : 'Ders kitabı eklenmedi'}</span>
  ${MOTIF[s] || ''}
  <span class="ip">Temaları gör ↻</span>
</div>`;

stage.insertAdjacentHTML('afterbegin', KADEME.map(s =>
  `<button class="k g${s}" data-s="${s}" aria-label="${s}. sınıf temalarını aç">${on(s)}</button>`).join(''));

/* bir alt başlık satırı: başlığa dokununca kitap sayfaları açılır; yanındaki düğme o başlığın etkinlikleridir */
const aralikAl = (s, i, j) => { const a = K[s][i].alt[j], ar = D.aralik[altAnahtar(s, i, j)] || a.kitap; return ar && pdfBul(ar.kitap) ? ar : null; };
/* hazır (sitede gelen) etkinlikler başlık adıyla eşleşir */
const nrm = t => String(t || '').toLocaleLowerCase('tr').replace(/[^a-zçğıöşü0-9]/g, '');
const hazirEtk = (s, i, j) => { const ad = nrm(K[s][i].alt[j].ad), tema = nrm(K[s][i].ad);
  return (window.HAZIR_ETKINLIK || []).filter(e => /^etkinlikler\/[\w-]+\.html$/.test(e.link)
    && (!e.tema || tema.includes(nrm(e.tema)))
    && (e.anahtar
      ? (e.siniflar || []).includes(s) && (e.anahtar.some(k => ad.includes(nrm(k))) || ad === tema)
      : e.sinif === s && nrm(e.baslik) === ad)); };
/* tur: 'test' (soru soranlar) ya da 'etkinlik'. Alt başlığın kendi bağlantısı etkinlik sayılır. */
const TUR_YOK = {test: 'Bu başlık için henüz mini test yok.', etkinlik: 'Bu başlık için henüz etkinlik yok.'};
const etkListe = (s, i, j, tur) => { const a = K[s][i].alt[j];
  return [...(tur === 'etkinlik' && a.link ? [{ad: a.ad, link: a.link}] : []), ...hazirEtk(s, i, j).filter(e => (e.tur === 'test' ? 'test' : 'etkinlik') === tur)]; };
const basPdf = (s, i, j) => (D.pdf[altAnahtar(s, i, j)] || []).slice().sort((a, b) => (b.t || 0) - (a.t || 0));
function altKart(s, i, j){
  const a = K[s][i].alt[j], ar = aralikAl(s, i, j), nt = etkListe(s, i, j, 'test').length, n = etkListe(s, i, j, 'etkinlik').length, ij = `${i}-${j}`;
  const yuk = D.yuk[altAnahtar(s, i, j)], np = basPdf(s, i, j).length;
  return `<div class="altk altsatir" data-ak="${ij}">
    <button class="dg kt bas${ar ? ' var' : ''}" data-acsayfa="${ij}" aria-label="${esc(a.ad)}: kitap sayfası"><span>Kitap sayfası</span>${ar ? `<b>s. ${ar.bas}${ar.son > ar.bas ? '–' + ar.son : ''}</b>` : ''}</button>
    <button class="altb" data-acsayfa="${ij}"><span class="aa">${esc(a.ad)}</span></button>
    <div class="dugmeler">
      <button class="dg mt${nt ? ' var' : ''}" data-test="${ij}" aria-label="${esc(a.ad)}: mini testler">Mini test${nt ? ` <b>${nt}</b>` : ''}</button>
      <button class="dg${n ? ' var' : ''}" data-etk="${ij}" aria-label="${esc(a.ad)}: etkinlikler">Etkinlik${n ? ` <b>${n}</b>` : ''}</button>
      <button class="dg" data-yarisma="${ij}">Yarışma</button>
      <i class="dg-ayrac" aria-hidden="true"></i>
      ${D.yaz ? `<button class="dg" data-ekle="${ij}">${yuk ? 'Yükleniyor…' : 'PDF yükle'}</button>` : ''}
      <button class="dg${np ? ' var' : ''}" data-pdfac="${ij}"${np ? '' : ' disabled title="Bu başlığa henüz PDF yüklenmedi"'}>PDF aç${np > 1 ? ` <b>${np}</b>` : ''}</button>
      <button class="dg" data-pdfindir="${ij}"${np ? '' : ' disabled title="Bu başlığa henüz PDF yüklenmedi"'} aria-label="${esc(a.ad)}: PDF indir">PDF indir</button>
    </div></div>`;
}

const subeSekme = s => { const sec = subeSec(s);
  return `<nav class="sekmeler" aria-label="Şubeler">${subeler(s).map(x =>
    `<button class="sek" data-subesec="${esc(x)}"${x === sec ? ' aria-current="true"' : ''}>${esc(x)}</button>`).join('')}<button class="sek arti" data-sube aria-haspopup="dialog" aria-label="Şube ekle veya çıkar" title="Şube ekle veya çıkar">+</button></nav>`; };
const subeNav = () => { const n = pan.querySelector('.sekmeler'); if (n) n.outerHTML = subeSekme(acikS); };
const arka = s => `<div class="yuz arka">
  <div class="ust">
    <h2>${s}. sınıf<small>${kitapMi(s) ? 'Ders kitabının içindekilerine göre' : 'MEB öğretim programına göre'}</small></h2>
    <button class="kitapb" data-kitaplar aria-haspopup="dialog" title="Bilgisayarınızdaki ders kitabı PDF'ini ekleyin">+ Ders kitabı ekle</button>
    ${subeSekme(s)}
    <button class="geri" data-geri aria-label="Kademelere dön">← <span>Kademeler</span></button></div>
  <div class="govde"><div class="temalar">${temaListe(s)}</div><div class="detay" aria-live="polite">${bos(s)}</div></div>
</div>`;
const kitapYok = s => `<div class="kbos"><p>${s}. sınıfın ders kitabı henüz eklenmedi. Kitabı ekleyince temalar burada görünür.</p>${D.yaz
  ? '<button class="sunb" data-kitapekle>+ Ders kitabı ekle</button>' : D.hazir ? '' : '<p class="kucuk">Yükleniyor…</p>'}</div>`;
const temaListe = s => !K[s].length ? kitapYok(s) : K[s].map((t, i) => `<div class="tema" data-i="${i}">
      <button aria-expanded="false"><span class="no">${i+1}</span>
        <span class="ta">${esc(t.ad)}<small>${temaBilgi(s, i)}</small></span>
        <span class="ok" aria-hidden="true">▾</span></button>
      <div class="altlar"></div>
    </div>`).join('');
const bos = s => `<div class="bos"><div>${(MOTIF[s] || '').replace(/stroke="#fff"/g, 'stroke="currentColor"').replace(/fill="#fff"/g, 'fill="currentColor"')}${K[s].length ? 'Soldan bir tema seçin' : ''}</div></div>`;
function detay(s, i){
  const t = K[s][i];
  return `<h3>${i+1}. ${esc(t.ad)}</h3><p class="ac">${t.cilt ? `${t.cilt}. kitap · ` : ''}${t.alt.length} başlık${D.hata ? ` · ${esc(D.hata)}` : ''}</p>
  <div class="kutu">${t.alt.map((_, j) => altKart(s, i, j)).join('')}</div>`;
}

/* açık temayı gösterir (geniş ekranda sağda, dar ekranda temanın altında) */
function temaSec(i, kaydir = true){
  pan.querySelectorAll('.tema.acik').forEach(x => { x.classList.remove('acik'); x.firstElementChild.setAttribute('aria-expanded', 'false'); x.querySelector('.altlar').innerHTML = ''; });
  acikI = i; sonDurum({i});
  const d = pan.querySelector('.detay');
  if (i < 0){ d.innerHTML = bos(acikS); return; }
  const t = pan.querySelector(`.tema[data-i="${i}"]`); if (!t) return;
  t.classList.add('acik'); t.firstElementChild.setAttribute('aria-expanded', 'true');
  t.querySelector('.altlar').innerHTML = K[acikS][i].alt.map((_, j) => altKart(acikS, i, j)).join('');
  d.innerHTML = detay(acikS, i);
  if (kaydir) t.scrollIntoView({block: 'nearest', behavior: azHareket.matches ? 'auto' : 'smooth'});
}

/* depo değişince açık paneli yerinde günceller */
function yenile(){
  if (!acikS) return;
  const odak = document.activeElement, sec = odak && pan.contains(odak)
    ? ['data-acsayfa','data-test','data-etk'].map(a => odak.getAttribute(a) && `[${a}="${odak.getAttribute(a)}"]`).find(Boolean) : null;
  if (!K[acikS].length){ const tl = pan.querySelector('.temalar'); if (tl) tl.innerHTML = kitapYok(acikS); }
  pan.querySelectorAll('.tema').forEach(t => { const sm = t.querySelector('.ta small'); if (sm) sm.innerHTML = temaBilgi(acikS, +t.dataset.i); });
  if ($('#etkDlg').classList.contains('open')) etkCiz();
  if (acikI >= 0){
    const t = pan.querySelector(`.tema[data-i="${acikI}"] .altlar`), d = pan.querySelector('.detay');
    if (t) t.innerHTML = K[acikS][acikI].alt.map((_, j) => altKart(acikS, acikI, j)).join('');
    if (d && !d.querySelector('#etkGomu')) d.innerHTML = detay(acikS, acikI);
  }
  if (sec && !pan.contains(document.activeElement)){
    const el = [...pan.querySelectorAll(sec)].find(x => x.offsetParent); el?.focus({preventScroll: true});
  }
  if ($('#kitapDlg').classList.contains('open')) kitapCiz();
}

/* ---------- kartı döndürüp büyütme ---------- */
const kutu = el => { const r = el.getBoundingClientRect(), p = stage.getBoundingClientRect();
  return {left: r.left - p.left, top: r.top - p.top, width: r.width, height: r.height}; };
const yerlestir = b => Object.assign(pan.style, {left: b.left + 'px', top: b.top + 'px', width: b.width + 'px', height: b.height + 'px'});
const tamAlan = () => { const cs = getComputedStyle(stage);
  return {left: parseFloat(cs.paddingLeft), top: parseFloat(cs.paddingTop),
    width: stage.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight),
    height: stage.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom)}; };

function ac(s, animasyon = true){
  if (acikS === s) return;
  if (acikS) return sekmeGec(s);
  acikS = s; acikI = -1; kart = stage.querySelector(`.k[data-s="${s}"]`);
  sonDurum({s, i: -1});
  pan.className = `g${s}`;
  pan.innerHTML = `<div class="ic">${on(s)}${arka(s)}</div>`;
  const hizli = !animasyon || azHareket.matches;
  pan.style.transition = hizli ? 'none' : '';
  pan.querySelector('.ic').style.transition = hizli ? 'none' : '';
  yerlestir(kutu(kart));
  pan.classList.add('var');
  kart.classList.add('gizli');
  stage.classList.add('acik');
  pan.offsetWidth;                      // tarayıcı başlangıç konumunu çizsin
  yerlestir(tamAlan());
  pan.classList.add('buyuk');
  setTimeout(() => pan.querySelector('[data-geri]')?.focus({preventScroll:true}), hizli ? 0 : 600);
  if (location.hash !== '#sinif-' + s) history.replaceState(null, '', '#sinif-' + s);
}

/* sekmeyle başka kademeye geçiş: panel açık kalır, yalnızca içerik değişir */
function sekmeGec(s){
  if (!acikS || acikS === s) return;
  kart?.classList.remove('gizli');
  acikS = s; acikI = -1; kart = stage.querySelector(`.k[data-s="${s}"]`); kart.classList.add('gizli');
  sonDurum({s, i: -1});
  pan.className = `g${s} var buyuk`;
  const ic = pan.querySelector('.ic'); ic.style.transition = 'none';
  ic.innerHTML = on(s) + arka(s);
  pan.querySelector('[data-geri]')?.focus({preventScroll: true});
  if (location.hash !== '#sinif-' + s) history.replaceState(null, '', '#sinif-' + s);
}

function kapat(animasyon = true){
  if (!acikS) return;
  const k = kart, hizli = !animasyon || azHareket.matches;
  acikS = 0; acikI = -1; kart = null;
  yaz('mat-son', null);
  pan.style.transition = hizli ? 'none' : '';
  pan.querySelector('.ic').style.transition = hizli ? 'none' : '';
  pan.classList.remove('buyuk');
  yerlestir(kutu(k));
  stage.classList.remove('acik');
  const bitir = () => { if (acikS) return; pan.className = ''; pan.innerHTML = ''; k.classList.remove('gizli'); k.focus({preventScroll:true}); };
  hizli ? bitir() : setTimeout(bitir, 620);
  if (location.hash) history.replaceState(null, '', location.pathname + location.search);
}

window.addEventListener('resize', () => { if (acikS){ pan.style.transition = 'none'; yerlestir(tamAlan()); } });

/* =====================================================================
   PDF EKLEME VE SİLME (etkinlik PDF'leri ve ders kitabı)
   ===================================================================== */
let hedefKey = null;
const bul = ij => { const [i, j] = ij.split('-').map(Number); return {i, j, key: altAnahtar(acikS, i, j)}; };
function pdfSec(key){ if (!D.yaz) return toast('Bu görünümde dosya eklenemiyor.'); hedefKey = key; $('#pdfIn').click(); }

$('#pdfIn').onchange = async e => {
  const dosyalar = [...e.target.files]; e.target.value = '';
  const key = hedefKey; if (!key || !dosyalar.length) return;
  const kitapSirasi = [];
  for (const f of dosyalar){
    let yeni = null;
    if (!(f.type === 'application/pdf' || /\.pdf$/i.test(f.name))){ toast(`“${f.name}” bir PDF dosyası değil.`); continue; }
    if (D.bulut && f.size > 32 * 1024 * 1024){ toast(`“${f.name}” 32 MB'tan büyük. Kitabı parçalara bölüp parça parça ekleyin.`); continue; }
    const ad = f.name.replace(/\.pdf$/i, '').trim().slice(0, 80) || 'PDF';
    D.yuk[key] = (D.yuk[key] || 0) + 1; yenile();
    try {
      if (D.bulut){
        const blob = f.type === 'application/pdf' ? f : new Blob([f], {type: 'application/pdf'});
        const r = await D.as.upload(blob);
        const ref = await D.db.collection('pdfler').add({key, ad, asset: r.id, t: Date.now()});
        yeni = {id: ref.id, ad, asset: r.id};
      } else {
        const id = 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 7), t = Date.now();
        navigator.storage?.persist?.().catch(() => {});   // tarayıcı yer açarken kitabı silmesin
        await idbIs('pdf', 'readwrite', st => st.put({id, key, ad, blob: f, t}));
        (D.pdf[key] ||= []).push(yeni = {id, ad, blob: f, t});
      }
      toast(`“${ad}” eklendi.`);
      if (key.endsWith('|kitap')) kitapSirasi.push([+key.split('|')[0], yeni]);
    } catch(err){
      toast(err?.code === 'unsupported_type' ? String(err.message) : err?.code === 'quota_exceeded'
        ? 'Depolama alanı dolu. Önce kullanmadığınız PDF\'leri silin.' : `“${ad}” yüklenemedi. Tekrar deneyin.`);
    }
    D.yuk[key]--; yenile();
  }
  for (const [s, p] of kitapSirasi) await kitapIsle(s, p);
};

/* başlığa yüklenen PDF: aç, indir; birden çoksa küçük seçim listesi */
const pdfAc = p => goster({pid: p.id, baslik: p.ad, konum: 'pdf-' + p.id});
async function pdfIndir(p){
  try {
    let blob = p.blob;
    if (!blob){ if (!/^[\w.~:@+-]+$/.test(p.asset)) throw new Error('kimlik'); const r = await fetch('/_blob/' + p.asset); if (!r.ok) throw new Error('indirme'); blob = await r.blob(); }
    const u = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = u; a.download = (p.ad || 'belge').replace(/[\\/:*?"<>|]+/g, '-') + '.pdf'; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 60000);
    toast(`“${p.ad}” indiriliyor.`);
  } catch(_) { toast('PDF indirilemedi. Tekrar deneyin.'); }
}
function pdfSecici(btn, l, indir){
  document.querySelector('.pdfsec')?.remove();
  const m = document.createElement('div'); m.className = 'pdfsec'; m.setAttribute('role', 'menu');
  m.innerHTML = `<b>${indir ? 'Hangi PDF indirilsin?' : 'Hangi PDF açılsın?'}</b>` + l.map((p, k) => `<button role="menuitem" data-k="${k}">${esc(p.ad)}</button>`).join('');
  document.body.append(m);
  const r = btn.getBoundingClientRect();
  m.style.left = Math.max(8, Math.min(innerWidth - m.offsetWidth - 8, r.right - m.offsetWidth)) + 'px';
  m.style.top = (r.bottom + 6 + m.offsetHeight < innerHeight ? r.bottom + 6 : r.top - m.offsetHeight - 6) + 'px';
  m.querySelector('button').focus();
  const kapa = ev => { if (!m.contains(ev.target)){ m.remove(); document.removeEventListener('pointerdown', kapa, true); } };
  document.addEventListener('pointerdown', kapa, true);
  m.addEventListener('keydown', ev => { if (ev.key === 'Escape'){ m.remove(); btn.focus(); } });
  m.onclick = ev => { const b = ev.target.closest('[data-k]'); if (!b) return; m.remove(); document.removeEventListener('pointerdown', kapa, true);
    const p = l[+b.dataset.k]; indir ? pdfIndir(p) : pdfAc(p); };
}

async function pdfSil(id){
  const p = pdfBul(id); if (!p) return;
  try {
    if (D.bulut){
      await D.db.doc('pdfler/' + id).delete();
      if (D.as && p.asset) D.as.delete(p.asset).catch(() => {});
    } else {
      await idbIs('pdf', 'readwrite', st => st.delete(id));
      for (const k in D.pdf) D.pdf[k] = D.pdf[k].filter(x => x.id !== id);
    }
    belgeler.delete(id);
    for (const s of KADEME){ const v = D.yapi[s]; if (v && v.parcalar.some(pr => pr.kitap === id)){
      const kalan = v.parcalar.filter(pr => pr.kitap !== id); await yapiKaydet(s, kalan.length ? {parcalar: kalan} : null).catch(() => {}); } }
    toast(`“${p.ad}” silindi.`);
  } catch(_) { toast('PDF silinemedi.'); }
  yenile();
}
/* iki dokunuşla onay (tarayıcı onay pencereleri bu sayfada çalışmaz) */
function onayla(b, metin){
  if (b.classList.contains('arm')) return true;
  const eski = b.innerHTML; b.dataset.eski = eski; b.classList.add('arm'); b.textContent = metin;
  setTimeout(() => { if (b.isConnected && b.classList.contains('arm')){ b.classList.remove('arm'); b.innerHTML = eski; } }, 3500);
  return false;
}

/* =====================================================================
   TIKLAMALAR
   ===================================================================== */
stage.addEventListener('click', e => {
  const k = e.target.closest('.k');
  if (k) return ac(+k.dataset.s);
  const ss = e.target.closest('[data-subesec]');
  if (ss){ if (ss.dataset.subesec === subeSec(acikS)) return;
    yaz('mat-sube-sec-' + acikS, ss.dataset.subesec); subeNav(); pan.querySelector(`[data-subesec="${CSS.escape(ss.dataset.subesec)}"]`)?.focus();
    return subeYeriAc(true); }
  if (e.target.closest('[data-kitapekle]')) return pdfSec(kitapAnahtar(acikS));
  const as = e.target.closest('[data-acsayfa]');
  if (as){
    const {i, j} = bul(as.dataset.acsayfa), ar = aralikAl(acikS, i, j), a = K[acikS][i].alt[j];
    if (ar) return goster({pid: ar.kitap, bas: ar.bas, son: ar.son, baslik: a.ad, konum: 'ara-' + kimlik(altAnahtar(acikS, i, j))});
    return D.yaz ? araAc(bul(as.dataset.acsayfa)) : toast('Bu başlığın kitap sayfaları bulunamadı.');
  }
  const yr = e.target.closest('[data-yarisma]');
  if (yr){ const {i, j} = bul(yr.dataset.yarisma); return toast(`“${K[acikS][i].alt[j].ad}” yarışması yakında eklenecek.`); }
  const et = e.target.closest('[data-test],[data-etk]');
  if (et){ etkTur = et.hasAttribute('data-test') ? 'test' : 'etkinlik';
    etkHedef = bul(et.dataset.test || et.dataset.etk); oyHedef = {i: etkHedef.i, j: etkHedef.j};
    /* tek içerik varsa doğrudan açılır; birden çoksa ya da hiç yoksa liste penceresi */
    const l = etkListe(acikS, etkHedef.i, etkHedef.j, etkTur);
    return l.length === 1 ? etkinlikAc(l[0].ad, l[0].link) : dlgAc('#etkDlg', etkCiz); }
  if (e.target.closest('[data-egtam]')) return egTam(!$('#etkGomu')?.classList.contains('tam'));
  if (e.target.closest('[data-egkapat]')){ egTam(false); sonDurum({ac: null}); return temaSec(acikI, false); }
  if (e.target.closest('[data-geri]')) return kapat();
  if (e.target.closest('[data-sube]')) return dlgAc('#subeDlg', subeCiz);
  if (e.target.closest('[data-kitaplar]')) return dlgAc('#kitapDlg', kitapCiz);
  const ek = e.target.closest('[data-ekle]');
  if (ek) return pdfSec(bul(ek.dataset.ekle).key);
  const pa = e.target.closest('[data-pdfac], [data-pdfindir]');
  if (pa){ const indir = pa.hasAttribute('data-pdfindir'), {i, j} = bul(pa.dataset.pdfac || pa.dataset.pdfindir), l = basPdf(acikS, i, j);
    if (!l.length) return toast('Bu başlığa henüz PDF yüklenmedi.');
    if (l.length === 1) return indir ? pdfIndir(l[0]) : pdfAc(l[0]);
    return pdfSecici(pa, l, indir); }
  const ps = e.target.closest('[data-pdf]');
  if (ps){ const p = pdfBul(ps.dataset.pdf); return p && goster({pid: p.id, baslik: p.ad, konum: 'pdf-' + p.id}); }
  const sl = e.target.closest('[data-pdfsil]');
  if (sl) return onayla(sl, 'Sil?') && pdfSil(sl.dataset.pdfsil);
  const kb = e.target.closest('[data-kitap]');
  if (kb){
    const {i, j, key} = bul(kb.dataset.kitap), ar = D.aralik[key];
    return ar && goster({pid: ar.kitap, bas: ar.bas, son: ar.son, baslik: `${K[acikS][i].alt[j].ad} · Kitap`, konum: 'ara-' + kimlik(key)});
  }
  const ar = e.target.closest('[data-aralik]');
  if (ar) return araAc(bul(ar.dataset.aralik));
  const a = e.target.closest('[data-a]');
  if (a){ const {i, j} = bul(a.dataset.a), alt = K[acikS][i].alt[j]; oyHedef = {i, j}; return alt.link && etkinlikAc(alt.ad, alt.link); }
  const tb = e.target.closest('.tema > button');
  if (tb){ const i = +tb.parentElement.dataset.i; temaSec(acikI === i ? -1 : i); }
});

/* =====================================================================
   PENCERELER: şube, ders kitabı, sayfa aralığı
   ===================================================================== */
let dlgDonus = null;
function dlgAc(sec, ciz){
  dlgDonus = document.activeElement; ciz && ciz();
  const d = $(sec); d.classList.add('open');
  setTimeout(() => (d.querySelector('[aria-pressed="true"],input,select,button'))?.focus(), 0);
}
function dlgKapat(d){ d.classList.remove('open'); dlgDonus?.isConnected && dlgDonus.focus({preventScroll: true}); }
document.querySelectorAll('.dlg').forEach(d => {
  d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-kapat]')) dlgKapat(d); });
});

/* bir başlığın mini testleri ya da etkinlikleri */
let etkHedef = null, etkTur = 'etkinlik';
function etkCiz(){
  const h = etkHedef; if (!h || !K[acikS][h.i]) return;
  const a = K[acikS][h.i].alt[h.j], ar = aralikAl(acikS, h.i, h.j);
  $('#etkT').textContent = etkTur === 'test' ? 'Mini testler' : 'Etkinlikler';
  $('#etkAlt').textContent = a.ad + (ar ? ` · Kitap s. ${ar.bas}${ar.son > ar.bas ? '–' + ar.son : ''}` : '');
  const l = etkListe(acikS, h.i, h.j, etkTur);
  $('#etkList').innerHTML = l.map((e, k) => `<div class="ksatir"><b class="sirano" aria-hidden="true">${k + 1}</b><span>${esc(e.ad)}</span><button type="button" data-hz="${k}" aria-label="${esc(e.ad)}: ${etkTur === 'test' ? 'başla' : 'aç'}">${etkTur === 'test' ? 'Başla' : 'Aç'}</button></div>`).join('')
    || `<p class="kucuk">${TUR_YOK[etkTur]}</p>`;
  $('#etkSayfa').hidden = !D.yaz;
}
$('#etkList').addEventListener('click', e => {
  const h = etkHedef; if (!h) return;
  const hb = e.target.closest('[data-hz]');
  if (hb){ const ev = etkListe(acikS, h.i, h.j, etkTur)[+hb.dataset.hz]; if (!ev) return; dlgKapat($('#etkDlg')); return etkinlikAc(ev.ad, ev.link); }
  const ps = e.target.closest('[data-pdf]');
  if (ps){ const p = pdfBul(ps.dataset.pdf); if (!p) return; dlgKapat($('#etkDlg')); return goster({pid: p.id, baslik: p.ad, konum: 'pdf-' + p.id}); }
  const sl = e.target.closest('[data-pdfsil]');
  if (sl && onayla(sl, 'Sil?')) pdfSil(sl.dataset.pdfsil);
});
$('#etkSayfa').onclick = () => { if (!etkHedef) return; dlgKapat($('#etkDlg')); araAc(etkHedef); };

/* şube */
function subeCiz(){
  const s = acikS, l = subeler(s), sec = subeSec(s);
  $('#subeT').textContent = `${s}. sınıf şubeleri`;
  $('#subeIn').placeholder = `ör. ${s}-${String.fromCharCode(65 + Math.min(l.length, 25))}`;
  $('#subeList').innerHTML = l.map(x => `<span class="sb${x === sec ? ' on' : ''}"><button type="button" data-sb="${esc(x)}" aria-pressed="${x === sec}">${esc(x)}</button>${l.length > 1
    ? `<button type="button" class="x" data-sbsil="${esc(x)}" aria-label="${esc(x)} şubesini listeden çıkar">✕</button>` : ''}</span>`).join('');
  subeNav();
}
$('#subeList').addEventListener('click', e => {
  const s = acikS, sb = e.target.closest('[data-sb]');
  if (sb){ yaz('mat-sube-sec-' + s, sb.dataset.sb); subeCiz(); $('#subeList [aria-pressed="true"]')?.focus(); return; }
  const x = e.target.closest('[data-sbsil]');
  if (x && onayla(x, 'Çıkar?')){
    const l = subeler(s).filter(v => v !== x.dataset.sbsil);
    yaz('mat-sube-' + s, l); if (subeSec(s) === x.dataset.sbsil) yaz('mat-sube-sec-' + s, l[0]);
    subeCiz();
  }
});
$('#subeForm').addEventListener('submit', e => {
  e.preventDefault();
  const s = acikS, v = $('#subeIn').value.trim().replace(/\s+/g, ' ').toLocaleUpperCase('tr').slice(0, 12);
  if (!v) return;
  const l = subeler(s);
  if (!l.includes(v)){ if (l.length >= 40) return toast('En fazla 40 şube eklenebilir.'); l.push(v); yaz('mat-sube-' + s, l); }
  yaz('mat-sube-sec-' + s, v); $('#subeIn').value = ''; subeCiz();
  toast(`${v} şubesi seçildi.`);
});

/* ders kitabı */
function kitapCiz(){
  const s = acikS, l = kitaplar(s), yuk = D.yuk[kitapAnahtar(s)];
  $('#kitapT').textContent = `${s}. sınıf ders kitabı`;
  $('#kitapNot').textContent = D.yaz
    ? `MEB ${s}. sınıf matematik ders kitabının PDF'ini ekleyin. Kitap eklenince içindekiler sayfası okunur; soldaki temalar, sağdaki başlıklar ve sayfaları kendiliğinden oluşur. İki kitaplı derslerde iki PDF'i de ekleyin (birlikte seçebilirsiniz); dosya adlarındaki sıraya göre 1. kitabın temaları önce, 2. kitabınkiler sonra gelir. Yanlış bağlanan sayfayı başlıktaki “Değiştir” ile düzeltebilirsiniz.${D.bulut ? ' Bir dosya en fazla 32 MB olabilir; daha büyük kitabı parçalara bölüp ayrı ayrı ekleyin.' : ' Kitap bilgisayarınızdan açılır, internete yüklenmez; bu tarayıcıda saklanır.'}`
    : 'Bu sınıfın ders kitabı sayfaları.';
  $('#kitapList').innerHTML = (l.length ? l.map(p => `<div class="ksatir"><span>${esc(p.ad)}</span><button type="button" data-kac="${esc(p.id)}">Aç</button>${D.yaz ? `<button type="button" data-kkur="${esc(p.id)}" title="Başlıkları ve sayfaları bu kitabın içindekilerinden yeniden oluşturur">Başlıkları kur</button>` : ''}${D.yaz
    ? `<button type="button" class="x" data-ksil="${esc(p.id)}" aria-label="${esc(p.ad)} kitabını sil">✕</button>` : ''}</div>`).join('') : '<p class="kucuk">Henüz kitap eklenmedi.</p>')
    + (yuk ? '<p class="yk">Yükleniyor…</p>' : '');
  $('#kitapEkle').hidden = !D.yaz;
  $('#kitapYapi').innerHTML = '';
}
$('#kitapEkle').onclick = () => pdfSec(kitapAnahtar(acikS));
$('#kitapYapi').addEventListener('click', async e => {
  const b = e.target.closest('#mebDon'); if (!b || !onayla(b, 'Emin misiniz?')) return;
  try { await yapiKaydet(acikS, null); kitapCiz(); toast('MEB başlıklarına dönüldü.'); } catch(_) { toast('Değiştirilemedi.'); }
});
$('#kitapList').addEventListener('click', e => {
  const a = e.target.closest('[data-kac]');
  if (a){ const p = pdfBul(a.dataset.kac); if (!p) return; dlgKapat($('#kitapDlg')); return goster({pid: p.id, baslik: p.ad, konum: 'kitap-' + p.id}); }
  const y = e.target.closest('[data-kkur]');
  if (y && onayla(y, 'Yeniden kurulsun mu?')){ const p = pdfBul(y.dataset.kkur); return p && kitapIsle(acikS, p); }
  const x = e.target.closest('[data-ksil]');
  if (x && onayla(x, 'Sil?')) pdfSil(x.dataset.ksil);
});

/* sayfa aralığı */
let araHedef = null, araIs = 0;
function araAc(h){
  if (!D.yaz) return toast('Kitap sayfaları henüz belirlenmedi.');
  araHedef = {...h, s: acikS}; ++araIs;
  const s = acikS, l = kitaplar(s), ar = D.aralik[h.key];
  $('#araAlt').textContent = K[s][h.i].alt[h.j].ad;
  $('#araDurum').textContent = '';
  if (!l.length){
    $('#araIc').hidden = true; $('#araBul').hidden = true; $('#araKaldir').hidden = true; $('#araKaydet').textContent = 'Kitap ekle';
    $('#araDurum').textContent = '';
    $('#araAlt').textContent += ` · Önce ${s}. sınıf ders kitabının PDF'ini ekleyin.`;
  } else {
    $('#araIc').hidden = false; $('#araBul').hidden = false; $('#araKaydet').textContent = 'Kaydet';
    $('#araKitap').innerHTML = l.map(p => `<option value="${esc(p.id)}">${esc(p.ad)}</option>`).join('');
    $('#araKitapS').hidden = l.length < 2;
    $('#araKitap').value = ar && l.some(p => p.id === ar.kitap) ? ar.kitap : l[0].id;
    $('#araBas').value = ar ? ar.bas : ''; $('#araSon').value = ar ? ar.son : '';
    $('#araKaldir').hidden = !ar;
  }
  dlgAc('#araDlg');
}
$('#araForm').addEventListener('submit', async e => {
  e.preventDefault();
  const h = araHedef; if (!h) return;
  if (!kitaplar(h.s).length){ dlgKapat($('#araDlg')); return pdfSec(kitapAnahtar(h.s)); }
  const bas = parseInt($('#araBas').value, 10), son = parseInt($('#araSon').value, 10);
  if (!(bas >= 1) || !(son >= bas)) return $('#araDurum').textContent = 'Son sayfa, ilk sayfadan küçük olamaz.';
  ++araIs;
  try { await aralikKaydet(h.key, {kitap: $('#araKitap').value, bas, son}); dlgKapat($('#araDlg')); toast('Kitap sayfaları kaydedildi.'); }
  catch(_) { $('#araDurum').textContent = 'Kaydedilemedi. Tekrar deneyin.'; }
});
$('#araKaldir').onclick = async e => {
  if (!onayla(e.currentTarget, 'Emin misiniz?')) return;
  try { await aralikKaydet(araHedef.key, null); dlgKapat($('#araDlg')); } catch(_) { $('#araDurum').textContent = 'Kaldırılamadı.'; }
};

/* "Kitapta bul" ve otomatik yerleştirme: kitabın sayfa içlerine bakar */
const normS = s => ' ' + s.toLocaleLowerCase('tr').normalize('NFC').replace(/[^a-zçğıöşü0-9]+/g, ' ').trim() + ' ';
const norm = s => normS(s).replace(/ /g, '');
const metinler = new Map();     // pid → Promise<sayfa bilgisi[]>
/* Her sayfanın metni okunur; yazı boyutu sayfanın gövde yazısından belirgin büyük olan satırlar
   o sayfanın başlıkları sayılır (alt alta iki satıra bölünmüş başlıklar birleştirilir). */
function kitapMetni(p, ilerle){
  if (!metinler.has(p.id)) metinler.set(p.id, (async () => {
    const doc = await belge(p), out = [];
    for (let n = 1; n <= doc.numPages; n++){
      const tc = await (await doc.getPage(n)).getTextContent();
      const it = tc.items.filter(x => x.str && x.str.trim());
      const boy = x => Math.round((Math.hypot(x.transform[2], x.transform[3]) || x.height || 0) * 2) / 2;
      const say = {}; it.forEach(x => say[boy(x)] = (say[boy(x)] || 0) + x.str.length);
      const govde = +(Object.entries(say).sort((a, b) => b[1] - a[1])[0] || [0])[0];
      const satirlar = new Map();
      it.filter(x => govde && boy(x) >= govde * 1.18).forEach(x => {
        const k = boy(x) + '|' + Math.round(x.transform[5] / 2); (satirlar.get(k) || satirlar.set(k, []).get(k)).push(x); });
      const sl = [...satirlar.values()].map(l => ({b: boy(l[0]), y: l[0].transform[5],
        t: l.sort((a, b) => a.transform[4] - b.transform[4]).map(x => x.str).join(' ')})).sort((a, b) => b.y - a.y);
      const basliklar = [];
      for (const l of sl){
        const o = basliklar[basliklar.length - 1];
        if (o && Math.abs(o.b - l.b) <= .5 && o.y - l.y <= l.b * 1.9){ o.t += ' ' + l.t; o.y = l.y; } else basliklar.push({...l});
      }
      const tum = new Map();
      it.forEach(x => { const k = Math.round(x.transform[5] / 2); (tum.get(k) || tum.set(k, []).get(k)).push(x); });
      const sat = [...tum.entries()].sort((a, b) => b[0] - a[0]).map(([, l]) => ({b: Math.max(...l.map(boy)), x: Math.min(...l.map(i => i.transform[4])),
        t: l.sort((a, b) => a.transform[4] - b.transform[4]).map(x => x.str).join(' ').replace(/\s+/g, ' ').trim()})).filter(l => l.t);
      const t = normS(it.map(x => x.str).join(' '));
      out.push({s: t, c: t.replace(/ /g, ''), sat, govde, b: basliklar.map(x => normS(x.t)).filter(x => x.trim().length >= 3),
        kod: [...new Set([...t.matchAll(/ mat (\d) (\d+) /g)].map(m => m[1] + '.' + m[2]))]});
      if (n % 5 === 0) ilerle(n, doc.numPages);
    }
    return out;
  })().catch(e => { metinler.delete(p.id); throw e; }));
  return metinler.get(p.id);
}

/* Sayfa içlerine göre dağıtım:
   1. Her sayfanın başlıkları alt başlık adlarıyla karşılaştırılır (kelime kökleri, Türkçe eklere dayanıklı).
   2. Başlığı bir alt başlığa uyan sayfa o alt başlığı başlatır; başlıksız sayfalar önceki alt başlığın devamıdır.
   3. Sayfadaki öğrenme çıktısı kodları (MAT.7.1… gibi) başka temayı gösteriyorsa devam kesilir.
   4. İçindekiler, cevap anahtarı, sözlük ve kaynakça sayfaları hiçbir alt başlığa verilmez. */
const DUR = new Set('ve ile bir bu için icin de da ki ya veya olan gibi ilişkin iliskin'.split(' '));
const kok = w => w.length > 5 ? w.slice(0, 5) : w;
const kelimeler = t => [...new Set(t.trim().split(' ').filter(w => w.length > 1 && !DUR.has(w) && !/^\d+$/.test(w)).map(kok))];
function yerlesim(s, sayfalar, liste = K[s]){
  const tum = liste.flatMap((t, i) => t.alt.map((a, j) => ({i, j, k: kelimeler(normS(a.ad)), c: norm(a.ad), kod: (t.kod || '').replace(/^MAT\./, '')})));
  const puan = (x, satir) => {
    if (x.c.length >= 6 && satir.replace(/ /g, '').includes(x.c)) return 1;
    const w = new Set(kelimeler(satir)); return x.k.filter(k => w.has(k)).length / (x.k.length || 1);
  };
  const esik = x => x.k.length <= 2 ? 1 : x.k.length <= 4 ? .75 : .6;
  const SON = / (cevap anahtar|cevaplar|sözlük|kaynakça|kaynaklar|dizin|görsel kaynak)/;
  const bilgi = sayfalar.map(sf => {
    const bas = sf.b.length ? sf.b : [];
    const uyan = new Map();
    for (const satir of bas) for (const x of tum){ const p = puan(x, satir); if (p >= esik(x) && p > (uyan.get(x) || 0)) uyan.set(x, p); }
    const tamAd = tum.filter(x => x.c.length >= 6 && sf.c.includes(x.c)).length;
    const icindekiler = sf.s.includes(' içindekiler ') || uyan.size >= 4 || tamAd >= 5;
    const bitis = bas.some(b => SON.test(b));
    let en = null;
    for (const [x, p] of uyan){
      const d = p * 10 + x.k.length + (sf.kod.includes(x.kod) ? 3 : 0);
      if (!en || d > en.d) en = {x, d};
    }
    return {icindekiler, bitis, en: en && en.x, kod: sf.kod};
  });
  const atama = []; let cur = null;
  bilgi.forEach((b, n) => {
    if (b.icindekiler){ atama[n] = null; return; }
    if (b.bitis){ cur = null; atama[n] = null; return; }
    if (b.en) cur = b.en;
    else if (cur && b.kod.length && !b.kod.includes(cur.kod)) cur = null;
    atama[n] = cur;
  });
  const bulunan = [];
  for (const x of tum){
    const ns = atama.map((a, n) => a === x ? n : -1).filter(n => n >= 0);
    if (!ns.length) continue;
    /* en uzun kesintisiz bölüm (1 sayfalık boşluğa izin verilir) */
    let enIyi = [ns[0], ns[0]], bas = ns[0], onceki = ns[0];
    for (const n of ns.slice(1)){
      if (n - onceki > 2) bas = n;
      onceki = n;
      if (n - bas > enIyi[1] - enIyi[0]) enIyi = [bas, n];
    }
    bulunan.push({i: x.i, j: x.j, bas: enIyi[0] + 1, son: enIyi[1] + 1});
  }
  return {toplam: tum.length, bulunan};
}
/* =====================================================================
   İÇİNDEKİLERDEN BAŞLIK KURMA
   Kitabın baştaki "İçindekiler" sayfası okunur. Sayfa numarası taşıyan satırlar başlıktır;
   TEMA / ÜNİTE / BÖLÜM yazanlar, büyük harfle ya da daha büyük yazılanlar ve "1." gibi tek
   numaralı satırlar tema, ötekiler alt başlık sayılır. Basılı sayfa numarası ile PDF sayfa sırası
   arasındaki fark, başlıkların kitabın içinde bulunduğu sayfalara bakılarak hesaplanır.
   ===================================================================== */
const TEMA_RE = /^\d+\s*[.)\-–]?\s*(tema|ünite|ünıte|bölüm|kısım)\b|^(tema|ünite|ünıte|bölüm|kısım)\s*\d+/iu;
const GENEL = /^(hazır mıyız|hazır mıyız|başlayalım|izleme testi|kitabımızı tanıyalım|içindekiler|ön ?söz|sunuş|hazırlık|hazırlanalım|alıştırma|uygulama|etkinlik|örnek|ölçme|değerlendirme|tema değerlendirme|ünite değerlendirme|öz ?değerlendirme|proje|okuma|neler öğrendik|kontrol listesi|tema sonu|ünite sonu|haydi|sıra sizde|düşünelim|araştıralım)/;
const genelMi = t => GENEL.test(t.toLocaleLowerCase('tr').replace(/^\d+(\.\d+)*[.)]?\s*/, ''));
const buyukHarf = t => { const h = t.replace(/[^a-zA-ZçğıöşüÇĞİÖŞÜ]/g, ''); return h.length >= 4 && h === h.toLocaleUpperCase('tr'); };
const duzgunAd = t => {
  t = t.replace(/[.…·_\-–\s]+$/, '').replace(/\s+/g, ' ').trim();
  if (buyukHarf(t)) t = t.toLocaleLowerCase('tr').replace(/(^|[\s(“"])(\p{L}+)/gu, (m, a, w) =>
    a + (/^(ve|ile|veya|ya|da|de|ki|için)$/.test(w) && a ? w : w[0].toLocaleUpperCase('tr') + w.slice(1)));
  return t.slice(0, 150);
};
const SON_RE = / (cevap anahtar|cevaplar|sözlük|kaynakça|kaynaklar|dizin|görsel kaynak|ek[- ]?\d|öz değerlendirme formu|harita|istiklal marşı|gençliğe hitabe)/;
async function icindekilerKur(s, p, ilerle){
  const sayfalar = await kitapMetni(p, ilerle), N = sayfalar.length;
  const bas = sayfalar.findIndex((x, n) => n < 40 && x.s.includes(' içindekiler '));
  if (bas < 0) return null;
  const girdi = [];
  let tocSon = bas;
  for (let n = bas; n < Math.min(N, bas + 10); n++){
    let say = 0, bekleyen = '', bekleyenHam = '', bekleyenX = null;
    for (const l of sayfalar[n].sat){
      if (/içindekiler/i.test(l.t)) continue;
      const m = l.t.match(/^(.*?\p{L}.*?)[\s.…·_\-–]*(\d{1,3})$/u);
      if (m && !/^\d/.test(m[1].trim()) || (m && /^\d+(\.\d+)*[.)]?\s+\p{L}/u.test(m[1].trim()))){
        const ad = duzgunAd((bekleyen ? bekleyen + ' ' : '') + m[1]); bekleyen = '';
        if (norm(ad).length < 3) continue;
        girdi.push({ad, ham: (bekleyenHam || m[1]).trim(), sayfa: +m[2], b: l.b, x: bekleyenX ?? l.x}); say++; bekleyenHam = ''; bekleyenX = null;
      } else if (/\p{L}/u.test(l.t) && l.t.length < 140){
        if (!genelMi(l.t) && (TEMA_RE.test(l.t) || buyukHarf(l.t))) { girdi.push({ad: duzgunAd(l.t), ham: l.t, sayfa: null, b: l.b, x: l.x, tema: true}); bekleyen = ''; }
        else { if (!bekleyen){ bekleyenHam = l.t; bekleyenX = l.x; } bekleyen = bekleyen ? bekleyen + ' ' + l.t : l.t; }
      }
    }
    if (n > bas && say < 3) break;
    tocSon = n;
  }
  if (girdi.filter(g => g.sayfa != null).length < 2) return null;
  return yapiHesapla(s, girdi, sayfalar, tocSon, p.id);
}
function yapiHesapla(s, girdi, sayfalar, tocSon, pid){
  const N = sayfalar.length;
  /* sayfa numarası geriye giden (yanlış okunan) satırlar atılır; numarasız tema satırı sonraki satırın sayfasını alır */
  let onceki = 0;
  const temiz = [];
  girdi.forEach((g, k) => {
    if (g.sayfa == null){ const sn = girdi.slice(k + 1).find(x => x.sayfa != null); if (!sn) return; g = {...g, sayfa: sn.sayfa}; }
    if (g.sayfa < onceki) return;
    onceki = g.sayfa; temiz.push(g);
  });
  /* tema mı alt başlık mı: MEB kitaplarında temalar programdaki tema adlarıyla aynıdır; öyleyse yalnız onlar tema olur */
  const temaKok = t => normS(t.replace(/^\d+\s*[.)\-–]?\s*((tema|ünite|bölüm)\s*\d*\s*[:.\-–]?\s*)?/iu, '')).trim().replace(/\s\d+$/, '');
  const mebAdlar = [...new Set((MEB[s] || []).map(t => temaKok(t.ad)))];
  const mebTema = g => { const a = temaKok(g.ad); return mebAdlar.some(m => a === m || a.startsWith(m + ' ')); };
  const mebVar = temiz.some(mebTema);
  const boylar = temiz.map(g => g.b).sort((a, b) => a - b), orta = boylar[Math.floor(boylar.length / 2)];
  temiz.forEach(g => {
    if (mebVar) g.tema = mebTema(g);
    else if (genelMi(g.ham)) g.tema = false;
    else if (g.tema == null) g.tema = TEMA_RE.test(g.ham) || buyukHarf(g.ham) || g.b > orta + .9 || /^\d+\s*[.)]\s+\p{L}/u.test(g.ham) && !/^\d+\.\d+/.test(g.ham);
  });
  /* Temanın içinde yalnızca ana başlıklar kalır. Daha alttaki satırlar (1.1.1 gibi numaralı, ana başlıklardan
     daha içeriden başlayan, daha küçük yazılan ya da "Alıştırmalar", "Tema Değerlendirme" gibi genel bölümler)
     ayrı başlık olmaz; sayfaları üstteki ana başlığa dahil edilir. */
  const derin = g => { const m = g.ham.match(/^(\d+(?:\.\d+)+)/); return m ? m[1].split('.').filter(Boolean).length : 0; };
  const altlar = temiz.filter(g => !g.tema && !SON_RE.test(' ' + g.ad.toLocaleLowerCase('tr')));
  if (altlar.length){
    const xs = altlar.map(g => g.x).filter(Number.isFinite), solX = xs.length ? Math.min(...xs) : 0;
    const anaBoy = Math.max(...altlar.filter(g => !Number.isFinite(g.x) || g.x <= solX + 8).map(g => g.b));
    const enAz = Math.min(...altlar.filter(g => derin(g)).map(derin).concat([9]));
    altlar.forEach(g => {
      g.ic = (derin(g) > enAz && enAz < 9) || (Number.isFinite(g.x) && g.x > solX + 8) || g.b < anaBoy - .9
        || genelMi(g.ad);
    });
  }
  const ana = temiz.filter(g => !g.ic);
  /* basılı sayfa → PDF sayfası farkı */
  /* her başlık, kitapta adının geçtiği sayfalar için bir fark önerir; en çok önerilen fark seçilir */
  const oy = new Map();
  for (const g of ana){
    const c = norm(g.ad.replace(/^\d+(\.\d+)*[.)]?\s+/, '')).slice(0, 18); if (c.length < 4) continue;
    const goruldu = new Set();
    for (let n = tocSon + 1; n < N; n++) if (sayfalar[n].c.includes(c)){ const f = n + 1 - g.sayfa; if (!goruldu.has(f)){ goruldu.add(f); oy.set(f, (oy.get(f) || 0) + 1); } }
  }
  let fark = 0, en = 0;
  for (const [f, v] of oy) if (v > en || (v === en && Math.abs(f) < Math.abs(fark))){ en = v; fark = f; }
  if (!en){ const ilk = ana.find(g => g.sayfa != null); if (ilk) fark = tocSon + 2 - ilk.sayfa; }
  /* bu kitabın dışına düşen satırlar (öbür cildin içindekileri) atılır */
  const icerde = g => g.sayfa + fark >= 1 && g.sayfa + fark <= N;
  ana.splice(0, ana.length, ...ana.filter(icerde));
  const pdfSayfa = g => Math.max(1, Math.min(N, g.sayfa + fark));
  const SON = SON_RE;
  const temalar = [], temaVar = ana.some(g => g.tema);
  let bitti = false;
  ana.forEach((g, k) => {
    if (bitti) return;
    const sonraki = ana[k + 1];
    let b = pdfSayfa(g), e = sonraki ? Math.max(b, pdfSayfa(sonraki) - 1) : N;
    if (!sonraki){ const kes = sayfalar.findIndex((x, n) => n >= b && x.b.some(h => SON.test(h))); if (kes >= 0) e = Math.max(b, kes); }
    if (SON.test(' ' + g.ad.toLocaleLowerCase('tr'))){ bitti = true; return; }   // cevap anahtarı, ekler, haritalar: kitap sonu
    if (g.tema){ temalar.push({ad: g.ad.replace(/^\d+\s*[.)\-–]?\s*((tema|ünite|bölüm|kısım)\s*\d*\s*[:.\-–]?\s*)?/iu, '').trim() || g.ad, bas: b, alt: []}); return; }
    if (!temalar.length){ if (temaVar) return; temalar.push({ad: 'Kitap', bas: b, alt: []}); }   // ilk temadan önceki giriş sayfaları alınmaz
    temalar[temalar.length - 1].alt.push({ad: g.ad.replace(/^\d+(\.\d+)*[.)]?\s+/, '').trim() || g.ad, kitap: {kitap: pid, bas: b, son: e}});
  });
  temalar.forEach((t, k) => { if (!t.alt.length){ const sn = temalar[k + 1];
    t.alt.push({ad: t.ad, kitap: {kitap: pid, bas: t.bas, son: sn ? Math.max(t.bas, sn.bas - 1) : N}}); } delete t.bas; });
  const altSay = temalar.reduce((n, t) => n + t.alt.length, 0);
  return altSay >= 2 ? {kitap: pid, temalar, fark} : null;
}

/* kitap yapısını kaydeder / kaldırır ve ekrana uygular */
/* Bir sınıfın kitap yapısı: her ders kitabı (cilt) için bir parça. İki kitaplı derslerde
   parçalar kitap sırasıyla (adına göre: 1. kitap, 2. kitap) arka arkaya dizilir. */
const parcaDuzelt = v => {
  if (!v || typeof v.kitap !== 'string' || !Array.isArray(v.temalar) || !v.temalar.length) return null;
  const temalar = v.temalar.slice(0, 80).map(t => ({ad: String(t?.ad || '').slice(0, 150), alt: (Array.isArray(t?.alt) ? t.alt : []).slice(0, 120)
    .map(a => ({ad: String(a?.ad || '').slice(0, 150), kitap: aralikDuzelt(a?.kitap)})).filter(a => a.ad)})).filter(t => t.ad && t.alt.length);
  return temalar.length ? {kitap: v.kitap, temalar} : null;
};
const yapiDuzelt = v => {
  if (!v) return null;
  const parcalar = (Array.isArray(v.parcalar) ? v.parcalar : [v]).slice(0, 6).map(parcaDuzelt).filter(Boolean);
  return parcalar.length ? {parcalar} : null;
};
D.yapi = {};
function yapiUygula(s, v){
  v = yapiDuzelt(v); D.yapi[s] = v;
  let sira = kitaplar(s).map(p => p.id);
  const parcalar = v ? v.parcalar.filter(pr => !D.hazir || pdfBul(pr.kitap)).sort((a, b) => (sira.indexOf(a.kitap) + 1 || 99) - (sira.indexOf(b.kitap) + 1 || 99)) : [];
  const coklu = parcalar.length > 1;
  K[s] = parcalar.length ? parcalar.flatMap((pr, k) => pr.temalar.map(t => ({ad: t.ad, kod: '', saat: 0, kitapYapi: true, cilt: coklu ? k + 1 : 0,
    alt: t.alt.map(a => ({ad: a.ad, link: '', kitap: a.kitap}))}))) : MEB[s] || [];
  const k = stage.querySelector(`.k[data-s="${s}"]`); if (k) k.innerHTML = on(s);
  if (acikS === s){
    acikI = -1;
    const ic = pan.querySelector('.ic'); if (ic){ ic.style.transition = 'none'; ic.innerHTML = on(s) + arka(s); }
    const si = oku('mat-son', {}).i; if (Number.isInteger(si) && si >= 0 && si < K[s].length) temaSec(si, false);
  }
}
async function yapiKaydet(s, v){
  if (D.bulut){ const ref = D.db.doc('yapi/k' + s); v ? await ref.set(v) : await ref.delete(); }
  else yaz('mat-yapi-' + s, v);
  yapiUygula(s, v);
}

/* ders kitabı yüklenince: önce içindekilerden başlıklar kurulur, olmazsa MEB başlıklarına sayfa yerleştirilir */
async function kitapIsle(s, p){
  const durum = m => { $('#kitapDurum').textContent = m; };
  durum('Kitabın içindekiler sayfası okunuyor…'); toast(`${s}. sınıf kitabı okunuyor; başlıklar ve sayfalar oluşturulacak.`);
  try {
    const y = await icindekilerKur(s, p, (n, N) => durum(`Kitap okunuyor… ${n} / ${N}`));
    if (y){
      /* aynı sınıfın öbür kitabının başlıkları korunur, bu kitabınki yenilenir */
      const eski = (D.yapi[s]?.parcalar || []).filter(pr => pr.kitap !== p.id && pdfBul(pr.kitap));
      await yapiKaydet(s, {parcalar: [...eski, {kitap: p.id, temalar: y.temalar}]});
      const m = `“${p.ad}” içindekilerinden ${y.temalar.length} tema ve ${y.temalar.reduce((n, t) => n + t.alt.length, 0)} başlık oluşturuldu; sayfalar bağlandı.`;
      durum(m); toast(m); return;
    }
    durum('İçindekiler sayfası okunamadı; başlıklar sayfa içlerinden çıkarılıyor…');
    const sayfalar = await kitapMetni(p, () => {});
    const {bulunan} = yerlesim(s, sayfalar, MEB[s] || []);
    const temalar = (MEB[s] || []).map((t, i) => ({ad: t.ad, alt: bulunan.filter(x => x.i === i)
      .map(x => ({ad: t.alt[x.j].ad, kitap: {kitap: p.id, bas: x.bas, son: x.son}}))})).filter(t => t.alt.length);
    if (temalar.length){
      const eski = (D.yapi[s]?.parcalar || []).filter(pr => pr.kitap !== p.id && pdfBul(pr.kitap));
      await yapiKaydet(s, {parcalar: [...eski, {kitap: p.id, temalar}]});
      const m = `İçindekiler okunamadı; sayfa içlerine bakılarak ${temalar.length} tema ve ${bulunan.length} başlık oluşturuldu.`;
      durum(m); toast(m); return;
    }
    const m = 'Bu kitaptan başlık çıkarılamadı. PDF taranmış (resim) sayfalardan oluşuyor olabilir.'; durum(m); toast(m);
  } catch(_) { durum('Kitap okunamadı.'); toast('Kitap okunamadı.'); }
}

$('#araBul').onclick = async () => {
  const h = araHedef, p = pdfBul($('#araKitap').value); if (!h || !p) return;
  const is = ++araIs, durum = m => { if (is === araIs) $('#araDurum').textContent = m; };
  durum('Kitap okunuyor…');
  try {
    const sayfalar = await kitapMetni(p, (n, N) => durum(`Kitap okunuyor… ${n} / ${N}`));
    if (is !== araIs) return;
    const x = yerlesim(h.s, sayfalar).bulunan.find(x => x.i === h.i && x.j === h.j);
    if (!x) return durum('Başlık kitapta bulunamadı. Sayfaları elle yazın.');
    $('#araBas').value = x.bas; $('#araSon').value = x.son;
    durum(`Bulundu: ${x.bas}${x.son > x.bas ? '–' + x.son : ''}. sayfa. Kontrol edip kaydedin.`);
  } catch(_) { durum('Kitap okunamadı. Sayfaları elle yazın.'); }
};

/* bütün alt başlıklara kitap sayfalarını yerleştirir; hepsi=false iken yalnızca boş olanlara */
let yerlesIs = 0;
async function otomatikYerlestir(s, p, hepsi){
  const is = ++yerlesIs, durum = m => { if (is === yerlesIs){ const el = $('#kitapDurum'); el.textContent = m; } };
  durum('Kitap okunuyor…'); toast(`${s}. sınıf kitabı okunuyor; sayfalar başlıklara yerleştirilecek.`);
  try {
    const sayfalar = await kitapMetni(p, (n, N) => durum(`Kitap okunuyor… ${n} / ${N}`));
    if (is !== yerlesIs) return;
    const {toplam, bulunan} = yerlesim(s, sayfalar);
    let yazilan = 0;
    for (const x of bulunan){
      const key = altAnahtar(s, x.i, x.j), eski = D.aralik[key];
      if (!hepsi && eski && pdfBul(eski.kitap)) continue;
      durum(`Sayfalar yerleştiriliyor… ${++yazilan}`);
      await aralikKaydet(key, {kitap: p.id, bas: x.bas, son: x.son});
    }
    const m = bulunan.length
      ? `Sayfa içlerindeki başlıklara bakılarak ${yazilan} alt başlığa sayfa yerleştirildi.${toplam - bulunan.length ? ` ${toplam - bulunan.length} başlık bu kitapta bulunamadı; onları elle ekleyebilirsiniz.` : ''}`
      : 'Bu kitapta alt başlık adları bulunamadı. Kitabın PDF\'i metin içermiyor olabilir (taranmış sayfa). Sayfaları elle ekleyin.';
    durum(m); toast(m);
  } catch(_) { durum('Kitap okunamadı.'); toast('Kitap okunamadı; sayfalar yerleştirilemedi.'); }
}

/* =====================================================================
   OYNATICI: etkinlik (çerçeve) ya da PDF sayfaları (kalem araçlarıyla)
   ===================================================================== */
const player = $('#player'), frame = $('#pFrame'), view = $('#pdfView');
function oynaticiAc(baslik, pdfMi){
  $('#pTitle').textContent = baslik;
  frame.hidden = pdfMi; view.hidden = !pdfMi; $('#pArac').hidden = !pdfMi;
  pAlan.hidden = pdfMi; pKalemCubuk.hidden = pdfMi;
  $('#pOnce').hidden = $('#pSonra').hidden = !pdfMi;
  player.classList.add('open');
  if (pdfMi) paletKonum();
  $('#pClose').focus();
}
/* araç barı sığdırma: yer yetmezse önce Araçlar/Notlar, sonra Mini test/Etkinlikler yazısı gizlenir, en son araçlar ikinci satıra iner */
function barSigdir(bar){
  const tasar = () => bar.scrollWidth > bar.clientWidth + 1 || [...bar.querySelectorAll('.ustarac,.eg-kalem,b')].some(e => e.scrollWidth > e.clientWidth + 1 || (e.tagName === 'B' && e.scrollHeight > e.clientHeight + 2));
  const aracTasar = () => bar.scrollWidth > bar.clientWidth + 1 || [...bar.querySelectorAll('.ustarac,.eg-kalem')].some(e => e.scrollWidth > e.clientWidth + 1);
  const olc = () => { if (!bar.clientWidth) return;
    bar.classList.remove('dar1', 'dar2', 'dar3');
    if (tasar()) bar.classList.add('dar1');
    if (tasar()) bar.classList.add('dar2');
    if (aracTasar()) bar.classList.add('dar3'); };
  new ResizeObserver(olc).observe(bar);
  new MutationObserver(k => { if (k.some(x => x.target !== bar)) olc(); }).observe(bar, {subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['hidden', 'class']});
  document.fonts?.ready.then(olc); olc();
}
barSigdir(player.querySelector('.bar'));
/* ---------- etkinlik üstüne kalem: imleç seçiliyken etkinlik kullanılır, kalemle üstüne çizilir ---------- */
const EG_KALEM = `<div class="eg-kalem" role="toolbar" aria-label="Kalem araçları">
  <button data-ek="imlec" aria-pressed="true" title="İmleç: etkinliği kullan" aria-label="İmleç"><svg viewBox="0 0 24 24"><path d="M6 3l12 9-5.5 1L16 20l-2.5 1-3-6.5L6 18z"/></svg></button>
  <button data-ek="kalem" aria-pressed="false" title="Kalem" aria-label="Kalem"><svg viewBox="0 0 24 24"><path d="M4 20l1.2-4.2L15.6 5.4a2 2 0 012.8 0l.2.2a2 2 0 010 2.8L8.2 18.8z"/><path d="M13.5 7.5l3 3"/></svg></button>
  <button data-ek="fosforlu" aria-pressed="false" title="Fosforlu kalem" aria-label="Fosforlu kalem"><svg viewBox="0 0 24 24"><path d="M9.5 14.5l-3 3V20h3l3-3"/><path d="M9.5 14.5l7.8-7.8a1.6 1.6 0 012.2 0l.8.8a1.6 1.6 0 010 2.2l-7.8 7.8z"/><path d="M3.5 21h7" class="vurgu"/></svg></button>
  <button data-ek="silgi" aria-pressed="false" title="Silgi" aria-label="Silgi"><svg viewBox="0 0 24 24"><path d="M8.5 20L4 15.5a1.8 1.8 0 010-2.5L13 4a1.8 1.8 0 012.5 0L20 8.5a1.8 1.8 0 010 2.5L11 20z"/><path d="M9 20h11"/><path d="M8.5 8.5l7 7"/></svg></button>
  <i class="ay"></i>
  ${[[0, 4, 'İnce'], [1, 8, 'Orta'], [2, 13, 'Kalın']].map(([k, d, t]) => `<button class="kl" data-ekalin="${k}" aria-pressed="${k === 1}" title="${t}" aria-label="${t}"><i style="--d:${d}px"></i></button>`).join('')}
  <i class="ay"></i>
  ${[['#111827', 'Siyah'], ['#e5332a', 'Kırmızı'], ['#1d4ed8', 'Mavi'], ['#16a34a', 'Yeşil']].map(([c, t]) => `<button class="rk" data-erenk="${c}" style="--r:${c}" aria-pressed="${c === '#e5332a'}" title="${t}" aria-label="${t}"></button>`).join('')}
  <i class="ay"></i>
  <button data-ek="geri" title="Geri al" aria-label="Geri al"><svg viewBox="0 0 24 24"><path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 010 11H11"/></svg></button>
  <button data-ek="temizle" title="Çizimleri sil" aria-label="Çizimleri sil"><svg viewBox="0 0 24 24"><path d="M4 7h16"/><path d="M9 7V4.5h6V7"/><path d="M6.5 7l1 13h9l1-13"/><path d="M10 11v5.5M14 11v5.5"/></svg></button>
</div>`;
function egKalemKur(g){
  const cv = g.querySelector('.eg-ciz'), ctx = cv.getContext('2d'), alanEl = g.querySelector('.eg-alan');
  const K2 = {arac: 'imlec', renk: '#e5332a', kalin: 1, cizgiler: []};
  const KAL = [0.003, 0.006, 0.011];
  const boyut = () => { const r = alanEl.getBoundingClientRect(), o = devicePixelRatio || 1;
    cv.width = Math.max(1, Math.round(r.width * o)); cv.height = Math.max(1, Math.round(r.height * o)); ciz(); };
  function cizgiCiz(st){ const W = cv.width, H = cv.height; if (st.p.length < 2) return;
    ctx.globalAlpha = st.t === 'f' ? .35 : 1; ctx.strokeStyle = st.c; ctx.lineWidth = st.w * W * (st.t === 'f' ? 3 : 1); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(st.p[0] * W, st.p[1] * H); for (let k = 2; k < st.p.length; k += 2) ctx.lineTo(st.p[k] * W, st.p[k + 1] * H); ctx.stroke(); ctx.globalAlpha = 1; }
  function ciz(){ ctx.clearRect(0, 0, cv.width, cv.height); K2.cizgiler.forEach(cizgiCiz); }
  const sec = () => {
    g.querySelectorAll('[data-ek]').forEach(b => { if (['imlec', 'kalem', 'fosforlu', 'silgi'].includes(b.dataset.ek)) b.setAttribute('aria-pressed', b.dataset.ek === K2.arac); });
    g.querySelectorAll('[data-erenk]').forEach(b => b.setAttribute('aria-pressed', b.dataset.erenk === K2.renk));
    g.querySelectorAll('[data-ekalin]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.ekalin === K2.kalin));
    cv.classList.toggle('aktif', K2.arac !== 'imlec'); cv.dataset.arac = K2.arac;
  };
  g.querySelector('.eg-kalem').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.erenk){ K2.renk = b.dataset.erenk; if (K2.arac === 'imlec' || K2.arac === 'silgi') K2.arac = 'kalem'; }
    else if (b.dataset.ekalin) { K2.kalin = +b.dataset.ekalin; if (K2.arac === 'imlec' || K2.arac === 'silgi') K2.arac = 'kalem'; }
    else if (b.dataset.ek === 'geri'){ K2.cizgiler.pop(); ciz(); }
    else if (b.dataset.ek === 'temizle'){ K2.cizgiler = []; ciz(); }
    else if (b.dataset.ek) K2.arac = b.dataset.ek;
    sec();
  });
  const nokta = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]; };
  cv.addEventListener('pointerdown', e => {
    if (K2.arac === 'imlec') return; e.preventDefault(); cv.setPointerCapture(e.pointerId);
    let st = null;
    const sil = ev => { const [x, y] = nokta(ev), r = cv.getBoundingClientRect(), esik = 14 / r.width, oran = r.width / r.height;
      const once = K2.cizgiler.length;
      K2.cizgiler = K2.cizgiler.filter(c => { for (let k = 0; k < c.p.length; k += 2) if (Math.hypot(c.p[k] - x, (c.p[k + 1] - y) / oran) < esik) return false; return true; });
      if (K2.cizgiler.length !== once) ciz(); };
    if (K2.arac === 'silgi') sil(e);
    else { st = {t: K2.arac === 'fosforlu' ? 'f' : 'k', c: K2.renk, w: KAL[K2.kalin], p: nokta(e)}; K2.cizgiler.push(st); }
    const mv = ev => { if (st){ st.p.push(...nokta(ev)); ciz(); } else sil(ev); };
    const up = () => { cv.removeEventListener('pointermove', mv); cv.removeEventListener('pointerup', up); cv.removeEventListener('pointercancel', up); };
    cv.addEventListener('pointermove', mv); cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  });
  new ResizeObserver(boyut).observe(alanEl);
  sec(); boyut();
  return {temizle(){ K2.cizgiler = []; ciz(); }};
}

/* kitap görüntüleyicisinde açılan etkinliklerde de kalem araçları görünsün */
const pAlan = document.createElement('div'); pAlan.className = 'eg-alan';
frame.before(pAlan); pAlan.append(frame); pAlan.insertAdjacentHTML('beforeend', '<canvas class="eg-ciz" aria-hidden="true"></canvas>');
$('#pFull').insertAdjacentHTML('beforebegin', EG_KALEM);
const pKalemCubuk = player.querySelector('.eg-kalem'); pAlan.hidden = pKalemCubuk.hidden = true;
const pKalem = egKalemKur(player);
let egKalem = null;
/* etkinlikte yeni soruya geçilince o etkinliğin üstündeki çizimler silinir */
addEventListener('message', e => {
  if (!e.data || e.data.mq !== 'yeniSoru') return;
  if (e.source === frame.contentWindow) pKalem.temizle();
  else if (egKalem) egKalem.temizle();
});

/* seçili şubenin kaldığı yeri açar: tema, ardından son kitap sayfası ya da etkinlik */
function subeYeriAc(bildir){
  if (!acikS) return;
  egTam(false);
  const r = oku(subeSon(), {}), sb = subeSec(acikS);
  const i = Number.isInteger(r.i) && r.i >= 0 && r.i < K[acikS].length ? r.i : -1;
  temaSec(i, false);
  const a = r.kitap || (r.ac && r.ac.tur === 'pdf' ? r.ac : null);   // yalnızca kitap sayfası açılır
  if (a && pdfBul(a.pid)){ goster(a); bildir && toast(`${sb}: kitapta kaldığınız sayfa açıldı.`); }
  else if (bildir) toast(`${sb} şubesi seçildi. Bu şubede henüz kitap açılmadı.`);
}

function egTam(ac){
  const g = $('#etkGomu'); if (!g) return;
  g.classList.toggle('tam', ac); document.body.classList.toggle('etk-tam', ac); const b = g.querySelector('[data-egtam]'); if (b) b.textContent = ac ? 'Tam ekrandan çık' : 'Tam ekran';
  if (ac) tamEkran().catch(() => {}); else if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
}
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && $('#etkGomu')?.classList.contains('tam')) egTam(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !document.fullscreenElement && $('#etkGomu')?.classList.contains('tam')) egTam(false); });
function etkinlikAc(ad, link){
  const sube = subeSec(acikS), url = link + (link.includes('?') ? '&' : '?') + 'sinif=' + acikS + '&sube=' + encodeURIComponent(sube);
  /* geniş ekranda etkinlik tema panelinin içinde (başlık listesinin yerinde) açılır */
  const d = pan.querySelector('.detay');
  if (d && acikI >= 0 && getComputedStyle(d).display !== 'none'){
    d.innerHTML = `<div class="etk-gomu" id="etkGomu"><div class="eg-bar"><b>${esc(ad)} · ${esc(sube)}</b>${EG_KALEM}
      <button type="button" data-araclar title="Görsel araçlar">Araçlar</button><button type="button" class="sun" data-egtam>Tam ekran</button><button type="button" data-egkapat>Kapat ✕</button></div>
      <div class="eg-alan"><iframe src="${esc(url)}" title="${esc(ad)}" allow="fullscreen"></iframe><canvas class="eg-ciz" aria-hidden="true"></canvas></div></div>`;
    egKalem = egKalemKur(d.querySelector('#etkGomu'));
    barSigdir(d.querySelector('.eg-bar'));
    sonDurum({ac: {tur: 'etkinlik', ad, link}});
    return;
  }
  etkinlikOynatici(ad, link);
}
/* etkinliği kitap görüntüleyicisinin içinde açar (tam ekran korunur) */
function etkinlikOynatici(ad, link){
  const sube = subeSec(acikS), url = link + (link.includes('?') ? '&' : '?') + 'sinif=' + acikS + '&sube=' + encodeURIComponent(sube);
  frame.src = url; pKalem.temizle();
  oynaticiAc(`${ad} · ${sube}`, false);
  sonDurum({ac: {tur: 'etkinlik', ad, link}});
}

/* Üst çubuktaki "Etkinlikler" düğmesi: açık kitap sayfasının başlığına ait etkinlikleri listeler */
let oyHedef = null, sonKitap = null, kitaptanEtk = false;
const konumHedef = k => {
  if (!k || !acikS || !K[acikS]) return null;
  for (let i = 0; i < K[acikS].length; i++) for (let j = 0; j < (K[acikS][i].alt || []).length; j++)
    if ('ara-' + kimlik(altAnahtar(acikS, i, j)) === k) return {i, j};
  return null;
};
function etkMenu(btn, tur){
  const ac = document.querySelector('.pdfsec.etkm'); if (ac){ ac.remove(); if (ac.dataset.tur === tur) return; }
  const h = oyHedef || konumHedef(G.konum);
  const l = h && K[acikS]?.[h.i]?.alt?.[h.j] ? etkListe(acikS, h.i, h.j, tur) : [];
  const kitapta = !view.hidden, geri = !kitapta && sonKitap;
  if (!l.length && !geri) return toast(h ? TUR_YOK[tur] : 'Bu sayfa bir başlığa bağlı değil.');
  const m = document.createElement('div'); m.className = 'pdfsec etkm'; m.dataset.tur = tur; m.setAttribute('role', 'menu');
  m.innerHTML = `<b>${h ? esc(K[acikS][h.i].alt[h.j].ad) + ' · ' : ''}${tur === 'test' ? 'Mini testler' : 'Etkinlikler'}</b>`
    + (geri ? `<button role="menuitem" data-kitapa>← Kitap sayfalarına dön</button>` : '')
    + l.map((e, k) => `<button role="menuitem" data-k="${k}">${esc(e.ad)}</button>`).join('')
    + (l.length ? '' : `<p class="kucuk" style="margin:4px 8px">${TUR_YOK[tur]}</p>`);
  document.body.append(m);
  const r = btn.getBoundingClientRect();
  m.style.left = Math.max(8, Math.min(innerWidth - m.offsetWidth - 8, r.right - m.offsetWidth)) + 'px';
  m.style.top = (r.bottom + 6 + m.offsetHeight < innerHeight ? r.bottom + 6 : Math.max(8, r.top - m.offsetHeight - 6)) + 'px';
  m.querySelector('button')?.focus();
  const kapa = ev => { if (!m.contains(ev.target) && !btn.contains(ev.target)){ m.remove(); document.removeEventListener('pointerdown', kapa, true); } };
  document.addEventListener('pointerdown', kapa, true);
  m.addEventListener('keydown', ev => { if (ev.key === 'Escape'){ m.remove(); btn.focus(); } });
  m.onclick = ev => {
    const b = ev.target.closest('button'); if (!b) return;
    m.remove(); document.removeEventListener('pointerdown', kapa, true);
    if (b.hasAttribute('data-kitapa')) return goster(sonKitap);
    const e = l[+b.dataset.k]; if (e){ oyHedef = h; etkinlikOynatici(e.ad, e.link); if (sonKitap){ kitaptanEtk = true; $('#pClose').textContent = 'Kitaba dön ✕'; } }
  };
}
$('#pTest').onclick = e => etkMenu(e.currentTarget, 'test');
$('#pEtk').onclick = e => etkMenu(e.currentTarget, 'etkinlik');

/* pdf.js: sayfalar tuvale çizilir (çerçeve içinde tarayıcının PDF görüntüleyicisi çalışmayabilir) */
const PJ = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
const betik = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no(new Error(src)); document.head.append(s); });
let pdfjsP = null;
const pdfjs = () => pdfjsP ||= betik(PJ + 'pdf.worker.min.js').then(() => betik(PJ + 'pdf.min.js')).then(() => {
  window.pdfjsLib.GlobalWorkerOptions.workerSrc = PJ + 'pdf.worker.min.js'; return window.pdfjsLib; }).catch(e => { pdfjsP = null; throw e; });
const belgeler = new Map();     // pid → Promise<PDFDocumentProxy>
function belge(p){
  if (!belgeler.has(p.id)) belgeler.set(p.id, (async () => {
    let veri;
    if (D.bulut){
      if (!/^[\w.~:@+-]+$/.test(p.asset)) throw new Error('kimlik');
      const r = await fetch('/_blob/' + p.asset); if (!r.ok) throw new Error('indirme');
      veri = await r.arrayBuffer();
    } else veri = await p.blob.arrayBuffer();
    const lib = await pdfjs();
    return lib.getDocument({data: veri}).promise;
  })().catch(e => { belgeler.delete(p.id); throw e; }));
  return belgeler.get(p.id);
}

const notMu = n => String(n).startsWith('not-');
const G = { is: 0, kay: 0, hedef: null, doc: null, pid: '', bas: 1, son: 1, olcek: 1, konum: '', arac: 'kalem', renk: '#e5332a', kalin: oku('mat-kalin', 1),
  cizim: {}, geri: [], ileri: [], gozcu: null, zamanlayici: {} };
let nesneUrl = '';
const bilgi = m => { view.innerHTML = ''; const p = document.createElement('p'); p.className = 'pbilgi'; p.textContent = m; view.append(p); };

async function goster({pid, bas, son, baslik, konum}){
  const p = pdfBul(pid); if (!p) return toast('PDF bulunamadı.');
  const is = ++G.is;
  frame.src = 'about:blank';
  oynaticiAc(baslik, true); bilgi('Açılıyor…');
  sonDurum({ac: {tur: 'pdf', pid, bas, son, baslik, konum}});
  sonKitap = {pid, bas, son, baslik, konum}; kitaptanEtk = false; $('#pClose').textContent = 'Kapat ✕'; { const h = konumHedef(konum); if (h) oyHedef = h; }
  if (nesneUrl){ URL.revokeObjectURL(nesneUrl); nesneUrl = ''; }
  try {
    const doc = await belge(p); if (is !== G.is) return;
    const N = doc.numPages, a = Math.max(1, Math.min(bas || 1, N)), b = Math.max(a, Math.min(son || N, N));
    const notlar = Object.fromEntries(Object.entries(G.cizim).filter(([k]) => notMu(k)));   // not sayfaları kitaptan bağımsızdır
    Object.assign(G, {doc, pid, bas: a, son: b, konum, cizim: notlar, geri: [], ileri: [], kay: 0, olcek: oku('mat-olcek', 1)});
    const yer = oku('mat-konum-' + subeKod(acikS) + '-' + konum, null) || (ilkSubeMi(acikS) ? oku('mat-konum-' + konum, null) : null);
    await sayfaGoster(yer && Number.isInteger(yer.n) ? yer.n : a, is);
  } catch(_) { if (is === G.is) bilgi('PDF açılamadı. Sayfayı yenileyip tekrar deneyin.'); }
}

/* Sayfalar kitap gibi yan yana ikişer gösterilir (dik ekranda tek sayfa); ekrana sığdırılır,
   ‹ › düğmeleri, ok tuşları ya da "Sayfaya git" ile geçilir. */
const ikili = () => false;   // tek sayfa: odak dağılmasın
const adim = () => ikili() ? 2 : 1;
const hizala = n => { n = Math.max(G.bas, Math.min(G.son, n)); return ikili() ? G.bas + Math.floor((n - G.bas) / 2) * 2 : n; };
async function sayfaHazir(n, sig, is){
  const pg = await G.doc.getPage(n);
  const vp1 = pg.getViewport({scale: 1}), W = Math.round(vp1.width * sig), H = Math.round(vp1.height * sig);
  const dpr = Math.min(devicePixelRatio || 1, 2), vp = pg.getViewport({scale: sig * dpr});
  const d = document.createElement('div'); d.className = 'sayfa'; d.dataset.n = n;
  d.style.width = W + 'px'; d.style.height = H + 'px';
  const c = document.createElement('canvas'); c.className = 'pdfc';
  c.width = Math.floor(vp.width); c.height = Math.floor(vp.height);
  c.setAttribute('role', 'img'); c.setAttribute('aria-label', `Sayfa ${n}`);
  d.append(c);
  await pg.render({canvasContext: c.getContext('2d'), viewport: vp}).promise;
  if (!G.cizim[n]) G.cizim[n] = await cizimOku(G.pid, n);
  const m = document.createElement('canvas'); m.className = 'murekkep'; m.dataset.n = n;
  m.width = c.width; m.height = c.height; d.append(m);
  return d;
}
async function sayfaGoster(n, is = G.is){
  if (!G.doc) return;
  n = hizala(n); G.n = n;
  const ns = [n]; if (ikili() && n + 1 <= G.son) ns.push(n + 1);
  G.gorunen = ns;
  if (G.konum) yaz('mat-konum-' + subeKod(acikS) + '-' + G.konum, {n});
  const t = G.son - G.bas + 1, ilk = n - G.bas + 1, sonS = ns[ns.length - 1];
  $('#pSayfa').textContent = (ns.length > 1 ? `${n}–${sonS}. sayfa` : `${n}. sayfa`) + (t > 1 ? ` · ${ilk}${ns.length > 1 ? '–' + (ilk + 1) : ''} / ${t}` : '');
  $('#gitIn').min = G.bas; $('#gitIn').max = G.son; $('#gitIn').placeholder = `${G.bas}–${G.son}`;
  $('#pOnce').disabled = n <= G.bas; $('#pSonra').disabled = sonS >= G.son;
  try {
    const p1 = await G.doc.getPage(n), v1 = p1.getViewport({scale: 1});
    if (is !== G.is || G.n !== n) return;
    const yan = 0;
    const aw = Math.max(200, view.clientWidth - 24 - yan - (ns.length - 1) * 8), ah = Math.max(200, view.clientHeight - 24);
    const sig = Math.min(aw / (v1.width * ns.length), ah / v1.height) * G.olcek;
    const sayfalar = await Promise.all(ns.map(x => sayfaHazir(x, sig, is)));
    if (is !== G.is || G.n !== n) return;
    const kap = document.createElement('div'); kap.className = 'cift'; kap.append(...sayfalar);
    view.innerHTML = ''; view.append(kap); view.scrollTop = 0; G.cw = view.clientWidth; kitapYeri(G.kay);
    if (!notMu(G.hedef)) G.hedef = null;
    ns.forEach(x => sayfaCiz(x));
    if (sonS < G.son) G.doc.getPage(sonS + 1).catch(() => {});
  } catch(_) { if (is === G.is && G.n === n) bilgi('Bu sayfa gösterilemedi.'); }
}
/* kitabın yatay yeri: sayfanın iki yanında boşluk vardır, kitap sola ya da sağa çekilebilir.
   G.kay ortadan uzaklıktır (px); sayfa çevrilince ve yakınlaştırınca korunur */
const ortaFark = () => { const s = view.querySelector('.sayfa'); if (!s) return null;
  const a = s.getBoundingClientRect(), v = view.getBoundingClientRect(); return a.left + a.width / 2 - v.left - view.clientWidth / 2; };
function kitapYeri(kay){ const f = ortaFark(); if (f !== null) view.scrollLeft += f - kay; }
view.addEventListener('scroll', () => { if (view.clientWidth !== G.cw) return; const f = ortaFark(); if (f !== null) G.kay = f; });
const sayfaGec = d => { if (G.doc && !view.hidden) sayfaGoster(G.n + d * adim()); };
$('#pOnce').onclick = () => sayfaGec(-1);
$('#pSonra').onclick = () => sayfaGec(1);
$('#gitForm').addEventListener('submit', e => {
  e.preventDefault(); if (!G.doc) return;
  const n = parseInt($('#gitIn').value, 10);
  if (!(n >= G.bas && n <= G.son)) return toast(G.son > G.bas ? `Bu bölümde ${G.bas}. ile ${G.son}. sayfalar var.` : `Bu bölümde yalnızca ${G.bas}. sayfa var.`);
  $('#gitIn').value = ''; $('#gitIn').blur(); sayfaGoster(n);
});
/* kontrol kutusu: tutamaktan sürüklenir, yeri hatırlanır */
const palet = $('#pArac');
function paletYer(x, y){
  const w = palet.offsetWidth, h = palet.offsetHeight, ust = $('#player .bar').offsetHeight + 8;
  x = Math.max(6, Math.min(player.clientWidth - w - 6, x)); y = Math.max(ust, Math.min(player.clientHeight - h - 6, y));
  palet.style.left = x + 'px'; palet.style.top = y + 'px';
}
function paletKonum(){ if (!palet.classList.contains('palet')) return; const k = oku('mat-palet', null); paletYer(k && Number.isFinite(k.x) ? k.x : 14, k && Number.isFinite(k.y) ? k.y : 70); }
$('#paletTut')?.addEventListener('pointerdown', e => {
  e.preventDefault(); const t = e.currentTarget; t.setPointerCapture(e.pointerId);
  const dx = e.clientX - palet.offsetLeft, dy = e.clientY - palet.offsetTop; palet.classList.add('tasiniyor');
  const mv = ev => paletYer(ev.clientX - dx, ev.clientY - dy);
  const up = () => { t.removeEventListener('pointermove', mv); t.removeEventListener('pointerup', up); t.removeEventListener('pointercancel', up);
    palet.classList.remove('tasiniyor'); yaz('mat-palet', {x: palet.offsetLeft, y: palet.offsetTop}); };
  t.addEventListener('pointermove', mv); t.addEventListener('pointerup', up); t.addEventListener('pointercancel', up);
});
let boyZ;
window.addEventListener('resize', () => { if (!palet.hidden) paletKonum(); });
window.addEventListener('resize', () => { clearTimeout(boyZ); boyZ = setTimeout(() => { if (G.doc && player.classList.contains('open')) sayfaGoster(G.n); }, 200); });

/* ---------- kalem araçları ---------- */
const murekkep = n => view.querySelector(`.murekkep[data-n="${n}"]`);
function cizgi(ctx, st, W, H){
  if (st.p.length < 2) return;
  ctx.globalAlpha = st.t === 'f' ? .35 : 1; ctx.globalCompositeOperation = st.t === 'x' ? 'destination-out' : 'source-over';
  ctx.strokeStyle = st.c; ctx.lineWidth = st.w * W; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(st.p[0] * W, st.p[1] * H);
  for (let k = 2; k < st.p.length; k += 2) ctx.lineTo(st.p[k] * W, st.p[k+1] * H);
  ctx.stroke(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
}
function sayfaCiz(n, canli){
  if (notMu(n)) return window.Notlar?.ciz(n, canli);
  const c = murekkep(n); if (!c) return;
  const ctx = c.getContext('2d'); ctx.clearRect(0, 0, c.width, c.height);
  for (const st of G.cizim[n] || []) cizgi(ctx, st, c.width, c.height);
  if (canli) cizgi(ctx, canli, c.width, c.height);
}
function kaydetSonra(n){
  if (notMu(n)) return window.Notlar?.kaydet();
  const pid = G.pid; clearTimeout(G.zamanlayici[n]);
  G.zamanlayici[n] = setTimeout(() => cizimYaz(pid, n, G.cizim[n] || []), 700);
}
function aracSec(a){
  G.arac = a; view.dataset.arac = a;
  document.querySelectorAll('[data-arac]').forEach(b => b.setAttribute('aria-pressed', b.dataset.arac === a));
}
$('#pArac').addEventListener('click', e => {
  const a = e.target.closest('[data-arac]');
  if (a){ if (a.dataset.arac === 'kaydir' && G.arac === 'kaydir') kitapYeri(0); return aracSec(a.dataset.arac); }   // el seçiliyken yeniden dokununca ortalar
  const k = e.target.closest('[data-kalin]');
  if (k){ G.kalin = +k.dataset.kalin; yaz('mat-kalin', G.kalin); kalinCiz(); if (G.arac === 'silgi' || G.arac === 'kaydir') aracSec('kalem'); return; }
  const r = e.target.closest('[data-renk]');
  if (r){ G.renk = r.dataset.renk; document.querySelectorAll('[data-renk]').forEach(b => b.setAttribute('aria-pressed', b === r)); if (G.arac === 'silgi' || G.arac === 'kaydir') aracSec('kalem'); }
});
aracSec('kalem');
function kalinCiz(){ document.querySelectorAll('[data-kalin]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.kalin === G.kalin)); }
kalinCiz();

view.addEventListener('pointerdown', e => {
  if (e.button > 0) return;
  const c = e.target.closest('.murekkep');
  if (c && G.arac !== 'kaydir') return kalemBasla(e, c, +c.dataset.n);
  /* el aracıyla her yerden, öteki araçlarla kitabın yanındaki boşluktan tutup kitabı kaydırma */
  const v = view.getBoundingClientRect();
  if (!view.querySelector('.sayfa') || e.clientX - v.left >= view.clientWidth || e.clientY - v.top >= view.clientHeight) return;   // kaydırma çubuğu
  e.preventDefault(); view.setPointerCapture(e.pointerId); view.classList.add('tutuldu');
  const x0 = e.clientX, y0 = e.clientY, sl = view.scrollLeft, st = view.scrollTop;
  const mv = ev => { if (ev.pointerId !== e.pointerId) return; view.scrollLeft = sl - (ev.clientX - x0); view.scrollTop = st - (ev.clientY - y0); };
  const up = ev => { if (ev.pointerId !== e.pointerId) return; view.classList.remove('tutuldu');
    view.removeEventListener('pointermove', mv); view.removeEventListener('pointerup', up); view.removeEventListener('pointercancel', up); };
  view.addEventListener('pointermove', mv); view.addEventListener('pointerup', up); view.addEventListener('pointercancel', up);
});
/* seçili araçla çizer ya da siler. Kitapta noktalar sayfaya oranlıdır; not sayfasında pikseldir (sayfa büyüyünce yazı bozulmaz) */
function kalemBasla(e, c, n){
  e.preventDefault(); c.setPointerCapture(e.pointerId); G.hedef = n;
  const not = notMu(n), k0 = c.getBoundingClientRect(), r = {left: k0.left, top: k0.top, width: not ? 1 : k0.width, height: not ? 1 : k0.height};
  const nokta = ev => [+((ev.clientX - r.left) / r.width).toFixed(not ? 1 : 4), +((ev.clientY - r.top) / r.height).toFixed(not ? 1 : 4)];
  const bitir = f => { const up = () => { c.removeEventListener('pointermove', f); c.removeEventListener('pointerup', up); c.removeEventListener('pointercancel', up); son(); }; c.addEventListener('pointermove', f); c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up); };
  let son;
  if (G.arac === 'silgi'){
    const silinen = [];
    const sil = ev => { const [x, y] = nokta(ev), l = G.cizim[n] || [];
      const kalan = l.filter(st => { if (st.t === 'x') return true; for (let k = 0; k < st.p.length; k += 2) if (Math.hypot((st.p[k] - x) * r.width, (st.p[k+1] - y) * r.height) < 14) return false; return true; });
      if (kalan.length !== l.length){ silinen.push(...l.filter(st => !kalan.includes(st))); G.cizim[n] = kalan; sayfaCiz(n); } };
    sil(e);
    son = () => { if (silinen.length){ G.geri.push({n, sil: silinen}); G.ileri = []; kaydetSonra(n); } };
    return bitir(sil);
  }
  const KAL = G.arac === 'fosforlu' ? [.012, .02, .032] : [.0022, .0035, .006];
  const st = {t: G.arac === 'fosforlu' ? 'f' : 'k', c: G.renk, w: (KAL[G.kalin] ?? KAL[1]) * (not ? 800 : 1), p: nokta(e)};
  const ciz = ev => {
    for (const ce of (ev.getCoalescedEvents ? ev.getCoalescedEvents() : [ev])){
      const [x, y] = nokta(ce), L = st.p.length;
      if (Math.hypot((x - st.p[L-2]) * r.width, (y - st.p[L-1]) * r.height) > 1.5) st.p.push(x, y);
    }
    sayfaCiz(n, st);
  };
  son = () => { if (st.p.length === 2) st.p.push(st.p[0] + (not ? .5 : .0008), st.p[1]);
    (G.cizim[n] ||= []).push(st); G.geri.push({n, ekle: [st]}); G.ileri = []; sayfaCiz(n); kaydetSonra(n); };
  bitir(ciz);
}
function geriAl(ileri){
  const from = ileri ? G.ileri : G.geri, to = ileri ? G.geri : G.ileri, h = from.pop(); if (!h) return;
  for (const p of h.parca || [h]){
    const l = G.cizim[p.n] ||= [];
    const ekle = ileri ? p.ekle : p.sil, sil = ileri ? p.sil : p.ekle;
    if (sil) G.cizim[p.n] = l.filter(st => !sil.includes(st));
    if (ekle) G.cizim[p.n].push(...ekle);
    sayfaCiz(p.n); kaydetSonra(p.n);
  }
  to.push(h);
}
$('#zGeri').onclick = () => geriAl(false);
$('#zIleri').onclick = () => geriAl(true);
$('#zTemiz').onclick = e => {
  const not = notMu(G.hedef);      // en son bir not sayfasına yazıldıysa o temizlenir
  const ns = (not ? [G.hedef] : G.gorunen || []).filter(n => (G.cizim[n] || []).length);
  if (!ns.length) return toast(not ? 'Bu not sayfası boş.' : 'Görünen sayfalarda çizim yok.');
  if (!onayla(e.currentTarget, not ? 'Not silinsin mi?' : 'Silinsin mi?')) return;
  G.geri.push({parca: ns.map(n => ({n, sil: G.cizim[n]}))}); G.ileri = [];
  ns.forEach(n => { G.cizim[n] = []; sayfaCiz(n); kaydetSonra(n); });
  const b = e.currentTarget; b.classList.remove('arm'); if (b.dataset.eski) b.innerHTML = b.dataset.eski;
};

/* not sayfaları (js/notlar.js) aynı kalemi, silgiyi ve geri almayı kullanır */
window.Kalem = {G, cizgi, basla: kalemBasla, onayla, toast};

/* yakınlaştırma */
function yakinlas(d){
  if (!G.doc) return;
  G.olcek = Math.min(3, Math.max(.5, +(G.olcek + d).toFixed(2))); yaz('mat-olcek', G.olcek);
  sayfaGoster(G.n);
}
$('#zIn').onclick = () => yakinlas(.25);
$('#zOut').onclick = () => yakinlas(-.25);


function oynaticiKapat(){
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  ++G.is; G.doc = null; view.innerHTML = ''; window.Gorsel && Gorsel.kapat();
  player.classList.remove('open'); frame.src = 'about:blank';
  if (nesneUrl){ URL.revokeObjectURL(nesneUrl); nesneUrl = ''; }
  sonDurum({ac: null});
}
/* kitaptan açılan etkinlik kapatılınca kitapta kalınan sayfaya dönülür */
function kapatYaDaDon(){
  if (kitaptanEtk && sonKitap && view.hidden){ kitaptanEtk = false; return goster(sonKitap); }
  kitaptanEtk = false; $('#pClose').textContent = 'Kapat ✕'; oynaticiKapat();
}
$('#pClose').onclick = kapatYaDaDon;
/* tam ekran tüm sayfayı kaplar; böylece araç pencereleri de görünür */
const tamEkran = () => (document.documentElement.requestFullscreen ? document.documentElement.requestFullscreen() : Promise.reject());
$('#pFull').onclick = () => {
  if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  else tamEkran().catch(() => toast('Tam ekran bu görünümde kullanılamıyor.'));
};
document.addEventListener('fullscreenchange', () => { const b = $('#pFull'); if (b) b.textContent = document.fullscreenElement ? 'Tam ekrandan çık' : 'Tam ekran'; });

document.addEventListener('keydown', e => {
  if (e.key.toLowerCase() === 'g' && !e.ctrlKey && !e.metaKey && !e.altKey && !e.target.closest?.('input,select,textarea') && !document.querySelector('.dlg.open')
      && !(player.classList.contains('open') && view.hidden) && window.Gorsel){ e.preventDefault(); return Gorsel.ac(); }
  if (player.classList.contains('open') && !view.hidden && (e.ctrlKey || e.metaKey) && !e.target.closest?.('input')){
    const k = e.key.toLowerCase();
    if (k === 'z'){ e.preventDefault(); return geriAl(e.shiftKey); }
    if (k === 'y'){ e.preventDefault(); return geriAl(true); }
  }
  if (player.classList.contains('open') && !view.hidden && !document.querySelector('.dlg.open') && !e.target.closest?.('input,select,textarea')){
    if (['ArrowRight', 'PageDown'].includes(e.key)){ e.preventDefault(); return sayfaGec(1); }
    if (!e.ctrlKey && !e.metaKey && !e.altKey){ const t = {p: 'kalem', h: 'fosforlu', e: 'silgi', k: 'kaydir'}[e.key.toLowerCase()]; if (t) return aracSec(t); }
    if (['ArrowLeft', 'PageUp'].includes(e.key)){ e.preventDefault(); return sayfaGec(-1); }
  }
  if (e.key !== 'Escape' || document.fullscreenElement) return;
  const d = document.querySelector('.dlg.open');
  if (d) return dlgKapat(d);
  if (player.classList.contains('open')) kapatYaDaDon(); else kapat();
});

/* =====================================================================
   AÇILIŞ: bağlantı (#sinif-7) ya da kaldığım yer
   ===================================================================== */
const ilk = location.hash.match(/^#sinif-([5-8])$/), son = oku('mat-son', {});
if (ilk) setTimeout(() => ac(+ilk[1], false), 0);
else if (KADEME.includes(son.s)) setTimeout(() => {
  ac(son.s, false);
  if (Number.isInteger(son.i) && son.i >= 0 && son.i < K[son.s].length) temaSec(son.i, false);
});
/* depo hazır olunca açık kalan kitap/PDF/etkinlik yeniden açılır */
let devamEdildi = false;
function devamEt(){
  if (devamEdildi || ilk) return;
  if (!acikS && KADEME.includes(son.s)) return setTimeout(devamEt, 50);
  devamEdildi = true;
  const a = oku(subeSon(), {}).ac || oku('mat-son', {}).ac; if (!a || !acikS) return;
  if (a.tur === 'pdf' && pdfBul(a.pid)) goster(a);
  else if (a.tur === 'etkinlik' && typeof a.link === 'string' && /^etkinlikler\/[\w-]+\.html$/.test(a.link)) etkinlikAc(a.ad, a.link);
}
window.addEventListener('hashchange', () => { const m = location.hash.match(/^#sinif-([5-8])$/); m ? ac(+m[1]) : kapat(); });
}
