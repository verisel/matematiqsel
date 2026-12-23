/* =====================================================================
   TUVAL — araç pencerelerinin ortak çalışma alanı
   Pencere boş bir tuvalle ve aracın bir bütünüyle açılır; kenarda palet yoktur.
   Ortak davranış: dokunarak seçme, sürükleyerek taşıma (mıknatıslı), boş alanda sol tuşla
   kutu seçimi, Shift/Ctrl ile seçime ekleme, seçili nesnelerin altında Polypad benzeri işlem çubuğu,
   köşede küçük yüzen kutu (etiket, geri al, yakınlaştır, yeni bütün).
   Her araç bir tanım (T) verir:
     bas(S)              → başlangıç nesneleri (bir bütün)
     ekle(S)             → "+ Bütün" ile eklenecek yeni nesne
     boyut(o, S)         → [genişlik, yükseklik]
     ciz(o, S)           → nesnenin içi (HTML);  sinif(o), stil(o) → ek sınıf / stil
     isler(liste, S)     → [{k, ad, svg?, kosul?}] işlem çubuğu düğmeleri
     menu(k, liste, S)   → (isteğe bağlı) düğmenin açtığı küçük menünün HTML'i ([data-alt] düğmeleri)
     yap(k, liste, S, api, deger) → işlemi uygular
     tutamac(o, S, px)   → (isteğe bağlı) sağ uç tutamacı sürüklenince
     modlar [[kod, yazı]], U (ölçek), ara (alt alta boşluk)
   ===================================================================== */
(function(){
  const MIK = 16;
  const IKON = {
    bol: '<circle cx="6" cy="7" r="2.5"/><circle cx="6" cy="17" r="2.5"/><path d="M8.2 8.4L20 16.5M8.2 15.6L20 7.5"/>',
    azalt: '<rect x="3" y="7" width="18" height="10" rx="1.5"/><path d="M12 7v10"/>',
    ayir: '<rect x="2" y="8" width="6" height="8" rx="1"/><rect x="9" y="8" width="6" height="8" rx="1"/><rect x="16" y="8" width="6" height="8" rx="1"/>',
    birlestir: '<rect x="3" y="8" width="18" height="8" rx="1.5"/><path d="M7 4l5 3 5-3M7 20l5-3 5 3"/>',
    tekAc: '<rect x="3" y="7" width="18" height="10" rx="1.5"/><path d="M7.5 7v10M12 7v10M16.5 7v10"/>',
    tekKapa: '<rect x="3" y="7" width="18" height="10" rx="1.5"/>',
    boya: '<path d="M4 20c2.5 0 4-1.3 4-3.5a2.5 2.5 0 0 0-5 0"/><path d="M7.5 14.5L18 4l2 2L9.5 16.5"/>',
    diz: '<rect x="2" y="9" width="7" height="6" rx="1"/><rect x="9" y="9" width="5" height="6" rx="1"/><rect x="14" y="9" width="8" height="6" rx="1"/>',
    altalta: '<rect x="4" y="4" width="16" height="4" rx="1"/><rect x="4" y="10" width="10" height="4" rx="1"/><rect x="4" y="16" width="13" height="4" rx="1"/>',
    kopyala: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',
    sil: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>'
  };

  window.Tuval = {IKON, kur(el, veri, degisti, T){
    let S = (() => { try { const v = JSON.parse(veri || ''); if (Array.isArray(v.c)) return v; } catch(_) {} return null; })();
    if (!S){ S = {c: [], mod: T.modlar ? T.modlar[0][0] : '', U: T.U, sira: 1};
      T.bas(S).forEach(o => { o.id = S.sira++; S.c.push(o); }); }
    S.sira = Math.max(S.sira || 1, ...S.c.map(o => o.id + 1));
    const ARA = T.ara ?? 8;
    let sel = new Set(), menu = null;
    const gecmis = [], yedek = () => { gecmis.push(JSON.stringify(S.c)); if (gecmis.length > 80) gecmis.shift(); };
    el.innerHTML = `<div class="tv">
      <div class="tv-tuval" tabindex="0" aria-label="Çalışma alanı"><div class="tv-alan"></div></div>
      <div class="tv-kose">
        ${T.modlar ? '<button data-u="mod" title="Etiket türü"></button><i></i>' : ''}
        <button data-u="geri" title="Geri al (Ctrl+Z)" aria-label="Geri al">↶</button>
        <button data-u="kucult" title="Küçült" aria-label="Küçült">−</button><button data-u="buyut" title="Büyüt" aria-label="Büyüt">+</button><i></i>
        <button data-u="ekle" class="tv-ekle" title="Yeni bir bütün ekle">+ Bütün</button>
      </div></div>`;
    const tuval = el.querySelector('.tv-tuval'), alan = el.querySelector('.tv-alan');
    const boy = o => T.boyut(o, S);
    const bul = id => S.c.find(o => o.id === id);
    const secili = () => S.c.filter(o => sel.has(o.id));
    const api = {
      yeni(o){ o.id = S.sira++; S.c.push(o); return o; },
      kaldir(l){ const k = new Set(l.map(o => o.id)); S.c = S.c.filter(o => !k.has(o.id)); },
      sec(l){ sel = new Set(l.map(o => o.id)); },
      boy
    };

    function ciz(){
      const mb = el.querySelector('[data-u="mod"]');
      if (mb){ const m = T.modlar.find(x => x[0] === S.mod) || T.modlar[0]; mb.textContent = m[1]; mb.title = 'Etiket: ' + (m[2] || m[1]) + ' (değiştirmek için dokunun)'; }
      const l = secili(), tek = l.length === 1 ? l[0] : null;
      let h = S.c.map(o => { const [w, hh] = boy(o);
        return `<div class="tv-o ${T.sinif ? T.sinif(o, S) : ''}${sel.has(o.id) ? ' sec' : ''}" data-id="${o.id}" style="left:${o.x}px;top:${o.y}px;width:${w}px;height:${hh}px;${T.stil ? T.stil(o, S) : ''}">${T.ciz(o, S)}${
          tek === o && T.tutamac && !o.tur ? '<div class="kc-tut" title="Çekerek uzatın ya da kısaltın"></div>' : ''}</div>`; }).join('');
      if (l.length){
        const kutu = l.map(o => { const [w, hh] = boy(o); return [o.x, o.y, o.x + w, o.y + hh]; });
        const sx = Math.min(...kutu.map(k => k[0])), ust = Math.min(...kutu.map(k => k[1])), alt = Math.max(...kutu.map(k => k[3]));
        const bos = y => !S.c.some(o => { if (sel.has(o.id)) return false; const [w, hh] = boy(o); return o.y - 22 < y + 44 && o.y + hh > y && o.x < sx + 300 && o.x + w > sx; });
        const pay = T.altPay ?? 10, ty = bos(alt + pay) || ust - 54 < 0 ? alt + pay : ust - 54;
        const dg = T.isler(l, S).filter(d => d.kosul !== false);
        h += `<div class="kc-is sade" style="left:${sx}px;top:${ty}px">${l.length > 1 ? `<span class="kc-sayi">${l.length} parça</span>` : ''}${
          dg.map(d => d.k === '|' ? '<i class="kc-ayrac"></i>' : `<button data-is="${d.k}" title="${d.ad}" aria-label="${d.ad}"${menu === d.k ? ' aria-pressed="true"' : ''}><svg viewBox="0 0 24 24">${d.svg || IKON[d.k] || ''}</svg></button>`).join('')}${
          menu && T.menu ? T.menu(menu, l, S) : ''}</div>`;
      }
      alan.innerHTML = h;
      degisti(JSON.stringify(S));
    }
    function miknatis(o, x, y){
      const [w, hh] = boy(o); let bx = x, by = y, enX = MIK, enY = MIK;
      for (const p of S.c){ if (p.id === o.id || sel.has(p.id)) continue;
        const [pw, ph] = boy(p);
        for (const ty of [p.y, p.y + ph + ARA, p.y - hh - ARA, p.y + ph - hh]) if (Math.abs(y - ty) < enY){ enY = Math.abs(y - ty); by = ty; }
        for (const tx of [p.x, p.x + pw, p.x - w, p.x + pw - w]) if (Math.abs(x - tx) < enX){ enX = Math.abs(x - tx); bx = tx; }
      }
      return [Math.max(0, bx), Math.max(0, by)];
    }
    function bosYer(){ let y = 24; S.c.forEach(o => { y = Math.max(y, o.y + boy(o)[1] + 24); }); return [24, y]; }
    /* genel işlemler */
    function genel(k, l){
      const sx = Math.min(...l.map(o => o.x)), sy = Math.min(...l.map(o => o.y));
      if (k === 'kopyala'){ const alt = Math.max(...l.map(o => o.y + boy(o)[1])) + ARA + 4, dy = alt - sy;
        const yeni = l.map(o => api.yeni({...JSON.parse(JSON.stringify(o)), y: o.y + dy})); api.sec(yeni); return true; }
      if (k === 'sil'){ api.kaldir(l); sel.clear(); return true; }
      if (k === 'diz'){ let x = sx; [...l].sort((p, q) => p.y - q.y || p.x - q.x).forEach(o => { o.x = x; o.y = sy; x += boy(o)[0]; }); return true; }
      if (k === 'altalta'){ let y = sy; [...l].sort((p, q) => p.y - q.y || p.x - q.x).forEach(o => { o.x = sx; o.y = y; y += boy(o)[1] + ARA; }); return true; }
      return false;
    }

    el.querySelector('.tv-kose').addEventListener('click', e => {
      const u = e.target.closest('[data-u]'); if (!u) return;
      const k = u.dataset.u;
      if (k === 'mod'){ const i = T.modlar.findIndex(x => x[0] === S.mod); S.mod = T.modlar[(i + 1) % T.modlar.length][0]; }
      if (k === 'geri'){ const g = gecmis.pop(); if (g){ S.c = JSON.parse(g); sel.clear(); } }
      if (k === 'buyut') S.U = Math.min(T.U * 2.2, Math.round(S.U * 1.15));
      if (k === 'kucult') S.U = Math.max(T.U * 0.4, Math.round(S.U / 1.15));
      if (k === 'ekle'){ yedek(); const [x, y] = bosYer(); const o = api.yeni({...T.ekle(S), x, y}); api.sec([o]);
        requestAnimationFrame(() => tuval.scrollTo({top: Math.max(0, y - 20), behavior: 'smooth'})); }
      menu = null; ciz();
    });
    alan.addEventListener('click', e => {
      const l = secili(); if (!l.length) return;
      if (e.target.closest('.kc-is input')) return;
      const gir = e.target.closest('.kc-is [data-alt-gir]');
      if (gir){ const i = gir.parentElement.querySelector('input');
        /* araç kendi okuyucusunu verirse (ör. kesirli giriş) onu kullan */
        const v = T.oku ? T.oku(menu, i.value, l, S) : parseInt(i.value, 10);
        if (T.oku ? v == null : !(v >= +i.min && v <= +i.max)){ i.focus(); i.select(); return; }
        yedek(); T.yap(menu, l, S, api, v); menu = null; return ciz(); }
      const al = e.target.closest('.kc-is [data-alt]');
      if (al){ if (al.disabled) return; yedek(); T.yap(menu, l, S, api, al.dataset.alt); menu = null; return ciz(); }
      const is = e.target.closest('.kc-is [data-is]'); if (!is) return;
      const k = is.dataset.is;
      if (T.menu && T.menu(k, l, S)){ menu = menu === k ? null : k; return ciz(); }
      menu = null; yedek();
      if (!genel(k, l)) T.yap(k, l, S, api);
      ciz();
    });
    alan.addEventListener('pointerdown', e => {
      if (e.target.closest('.kc-is') || e.button > 0) return;
      menu = null;
      const tut = e.target.closest('.kc-tut'), c = e.target.closest('.tv-o');
      e.preventDefault(); tuval.focus({preventScroll: true});
      if (!c){ kutuSec(e); return; }
      const o = bul(+c.dataset.id), x0 = e.clientX, y0 = e.clientY;
      if (e.shiftKey || e.ctrlKey || e.metaKey){ sel.has(o.id) ? sel.delete(o.id) : sel.add(o.id); ciz(); return; }
      if (!sel.has(o.id)) sel = new Set([o.id]);
      const grup = secili().map(p => [p, p.x, p.y]), sol = c.getBoundingClientRect().left;
      let oynadi = false, yedeklendi = false;
      const mv = ev => {
        if (!oynadi && Math.hypot(ev.clientX - x0, ev.clientY - y0) < 3) return;
        oynadi = true; if (!yedeklendi){ yedek(); yedeklendi = true; }
        if (tut) T.tutamac(o, S, ev.clientX - sol);
        else if (grup.length > 1){
          const dx = Math.max(ev.clientX - x0, -Math.min(...grup.map(g => g[1]))), dy = Math.max(ev.clientY - y0, -Math.min(...grup.map(g => g[2])));
          grup.forEach(([p, px, py]) => { p.x = px + dx; p.y = py + dy; }); }
        else { const [x, y] = miknatis(o, grup[0][1] + ev.clientX - x0, grup[0][2] + ev.clientY - y0); o.x = x; o.y = y; }
        ciz();
      };
      const up = () => { document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', up);
        if (!oynadi && grup.length > 1) sel = new Set([o.id]); ciz(); };
      document.addEventListener('pointermove', mv); document.addEventListener('pointerup', up);
      ciz();
    });
    function kutuSec(e){
      const r0 = alan.getBoundingClientRect(), ax = e.clientX - r0.left, ay = e.clientY - r0.top;
      const ek = e.shiftKey || e.ctrlKey || e.metaKey, onceki = new Set(ek ? sel : []);
      if (!ek && sel.size){ sel.clear(); ciz(); }
      const kutu = document.createElement('div'); kutu.className = 'kc-kutu'; kutu.hidden = true; alan.append(kutu);
      let son = new Set(onceki);
      const mv = ev => {
        const r = alan.getBoundingClientRect(), bx = ev.clientX - r.left, by = ev.clientY - r.top;
        const x1 = Math.min(ax, bx), y1 = Math.min(ay, by), x2 = Math.max(ax, bx), y2 = Math.max(ay, by);
        if (x2 - x1 < 4 && y2 - y1 < 4) return;
        Object.assign(kutu.style, {left: x1 + 'px', top: y1 + 'px', width: x2 - x1 + 'px', height: y2 - y1 + 'px'}); kutu.hidden = false;
        son = new Set(onceki);
        S.c.forEach(o => { const [w, hh] = boy(o); if (o.x < x2 && o.x + w > x1 && o.y < y2 && o.y + hh > y1) son.add(o.id); });
        alan.querySelectorAll('.tv-o').forEach(d => d.classList.toggle('sec', son.has(+d.dataset.id)));
      };
      const up = () => { document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', up);
        kutu.remove(); sel = son; ciz(); };
      document.addEventListener('pointermove', mv); document.addEventListener('pointerup', up);
    }
    tuval.addEventListener('keydown', e => {
      if (e.target.closest('input')){ if (e.key === 'Enter'){ e.preventDefault(); e.target.parentElement.querySelector('[data-alt-gir]')?.click(); }
        if (e.key === 'Escape'){ menu = null; ciz(); } return; }
      if ((e.key === 'Delete' || e.key === 'Backspace') && sel.size){ e.preventDefault(); yedek(); api.kaldir(secili()); sel.clear(); ciz(); }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'a'){ e.preventDefault(); sel = new Set(S.c.map(o => o.id)); ciz(); }
      if (e.key === 'Escape' && (sel.size || menu)){ sel.clear(); menu = null; ciz(); }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z'){ e.preventDefault(); e.stopPropagation(); const g = gecmis.pop(); if (g){ S.c = JSON.parse(g); sel.clear(); ciz(); } }
    });
    ciz();
    return () => {};
  }};
})();
