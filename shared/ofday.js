// The seven "of the day" apps of December 2026 on a phone (Art Genre, Music Genre, Fashion Style, Graffiti Artist, Car,
// Mixology, Florida Hidden Gem). Each shows the same pick as its desktop app on the same day (desktop/data.js: DAILY_DATA,
// one a day from its start date in its shuffled order, exactly as the desktop daily.js picks), its picture, then what the
// desktop's right screen says, as cards. desktop/config.js (DAILY_CONFIG) gives the title, the color and the app's own
// fonts. An app's own app.js can set window.OFDAY first: { id, cards(item, api) -> extra cards' HTML (after the first
// card), after(item, api) once they're on the page, noGallery, listsFirst }.  ?date=2026-12-25 or #n=12 shows another pick.
(function () {
  'use strict';
  const cfg = window.DAILY_CONFIG || {}, data = window.DAILY_DATA || { items: [] }, app = window.OFDAY || {};
  const q = Phone.params, html = document.documentElement, key = `${app.id || 'ofday'}.theme`;
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  html.style.setProperty('--accent', cfg.accent || '#d9a066');

  // ---- The app's own fonts, as on the desktop (config.js fonts: { google, display, text, label, ... }; the desktop
  // daily.js does the same): one Google Fonts link from `google`, and every other setting becomes the CSS variable of
  // the same name (display -> --display, displaySize -> --display-size; ofday.css uses them). The page waits for its
  // fonts (at most 2.5 seconds) rather than jump from one to another; the browser keeps them for next time (sw.js).
  const fonts = cfg.fonts || {};
  Object.entries(fonts).forEach(([k, v]) => {
    if (k !== 'google' && v != null) html.style.setProperty('--' + k.replace(/[A-Z]/g, c => '-' + c.toLowerCase()), String(v));
  });
  if (fonts.brandSize) html.style.setProperty('--brand-scale', String(parseFloat(fonts.brandSize) / 18 || 1));   // the desktop's is 18px
  let fontsIn = !fonts.google;
  const fontsDone = () => { if (fontsIn) return; fontsIn = true; fit(); html.classList.remove('fonts-wait'); };
  if (fonts.google) {
    html.classList.add('fonts-wait');
    const link = Object.assign(document.createElement('link'), { rel: 'stylesheet', href: `https://fonts.googleapis.com/css2?${fonts.google}&display=swap` });
    link.onload = () => { void document.body.offsetWidth; document.fonts.ready.then(fontsDone); };
    link.onerror = fontsDone;
    document.head.append(link);
    setTimeout(fontsDone, 2500);
  }
  if (document.fonts) document.fonts.addEventListener('loadingdone', () => fit());

  // A long name shrinks until no word is wider than the screen, and it takes three lines at most (each app's display
  // font is a different width: Anton is narrow, Shrikhand and Limelight wide).
  function fit() {
    const h = document.querySelector('.d-title h1');
    if (!h) return;
    h.style.fontSize = '';
    let size = parseFloat(getComputedStyle(h).fontSize);
    const lines = () => h.offsetHeight / (parseFloat(getComputedStyle(h).lineHeight) || size);
    while (size > 22 && (h.scrollWidth > h.clientWidth + 1 || lines() > 3.2)) { size -= 2; h.style.fontSize = size + 'px'; }
    // The app's name at the top on one line beside Light / Dark, a little smaller if need be (a script one, like
    // Florida Hidden Gem's, would get too small: it keeps two lines instead).
    const k = document.querySelector('.d-head .k');
    if (!k) return;
    k.style.fontSize = '';
    const start = parseFloat(getComputedStyle(k).fontSize), one = () => k.offsetHeight < 1.6 * (parseFloat(getComputedStyle(k).lineHeight) || start);
    let ks = start;
    while (!one() && ks > start * 0.8) { ks -= 0.5; k.style.fontSize = ks + 'px'; }
    if (!one()) k.style.fontSize = '';
  }
  addEventListener('resize', () => fit());

  let theme = q.get('theme') || Phone.store.get(key, cfg.theme || 'dark');
  function setTheme(t) {
    theme = t === 'light' ? 'light' : 'dark';
    html.dataset.theme = theme;
    Phone.store.set(key, theme);
    document.querySelectorAll('.d-theme button').forEach(b => b.classList.toggle('on', b.dataset.t === theme));
    document.querySelector('meta[name="theme-color"]').content = theme === 'dark' ? '#0e0f12' : '#f5f3ee';
  }
  function today() {
    const d = q.get('date') ? new Date(q.get('date') + 'T12:00:00') : new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }
  function pick(day) {
    const items = data.items || [], order = data.order && data.order.length === items.length ? data.order : items.map((_, i) => i);
    const asked = (location.hash.match(/n=(\d+)/) || [])[1];
    if (asked != null) return items[+asked % items.length];
    const n = Math.round((day - new Date((data.start || '2026-12-02') + 'T00:00:00')) / 864e5);
    return items[order[((n % order.length) + order.length) % order.length]];
  }
  // Wikimedia makes a few sizes itself (960 is one; others are refused): a phone needs no more than 960 pixels.
  const thumb = src => {
    src = String(src || '').split('?')[0];
    let m = /^https:\/\/[^/]*wikimedia\.org\/wikipedia\/commons\/thumb\/(\w)\/(\w\w)\/([^/]+)\/\d+px-/.exec(src);
    if (!m) m = /^https:\/\/upload\.wikimedia\.org\/wikipedia\/commons\/(\w)\/(\w\w)\/([^/?]+)$/.exec(src);
    return m ? `https://upload.wikimedia.org/wikipedia/commons/thumb/${m[1]}/${m[2]}/${m[3]}/960px-${m[3]}${/\.(svg|tiff?)$/i.test(m[3]) ? '.jpg' : ''}` : src;
  };
  const credit = p => !p ? '' : p.caption ? p.caption
    : [p.credit && `Photo: ${p.credit}`, p.license, 'Wikimedia Commons'].filter(Boolean).join(' · ');
  const card = (title, body, cls = '') => `<div class="d-card${cls ? ' ' + cls : ''}">${title ? `<h2>${esc(title)}</h2>` : ''}${body}</div>`;

  function draw() {
    const day = today(), it = pick(day) || {};
    const api = { cfg, data, esc, thumb, card, day, theme: () => theme };
    const p = it.photo || {};
    const lists = (it.lists || []).filter(l => (l.items || []).length).map(l =>
      card(l.title, `<ul class="o-list${l.one ? ' one' : ''}">${l.items.map(x => `<li>${esc(x)}</li>`).join('')}</ul>`));
    const facts = (it.facts || []).filter(f => f && f[1]);
    const gallery = app.noGallery ? [] : (it.gallery || []).filter(g => g && g.src).slice(0, 4);
    const note = it.note ? card(it.note.title, `<p class="big">${esc(it.note.text)}</p>`) : '';
    // Where it's from (Music Genre, Graffiti Artist: the desktop's where.js and mapdata.js, copied into desktop/).
    const where = it.where && (it.where.places || []).length && window.WhereMap
      ? card(it.where.title || 'Where it is', '<div class="o-where"><div class="where-map"></div></div>') : '';
    const about = it.about ? card('About', `<p>${esc(it.about)}</p>${it.wiki ? `<a class="o-more" href="${esc(it.wiki)}" target="_blank" rel="noopener">More on Wikipedia</a>` : ''}`) : '';
    document.getElementById('ofday').innerHTML = `
      <div class="d-head"><div><div class="k">${esc(cfg.title || '')}</div>
        <div class="date">${esc(day.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }))}</div></div>
        <div class="d-theme"><button data-t="light">Light</button><button data-t="dark">Dark</button></div></div>
      <div class="d-title">${it.kicker ? `<span class="d-tag">${esc(it.kicker)}</span>` : ''}
        <h1 class="serif" style="margin-top:10px">${esc(it.name)}</h1>${it.sub ? `<div class="sub">${esc(it.sub)}</div>` : ''}
        ${/n=\d/.test(location.hash) ? '<a class="o-back" href="#">&larr; Back to today</a>' : ''}</div>
      ${p.src ? `<div class="d-pic"><img src="${esc(thumb(p.src))}" alt="" referrerpolicy="no-referrer">
        <div class="credit">${esc(credit(p))}</div></div>` : ''}
      ${app.listsFirst ? lists.join('') + note : note}${where}
      ${app.cards ? app.cards(it, api) || '' : ''}
      ${about}
      ${app.listsFirst ? '' : lists.join('')}
      ${facts.length ? card('', `<div class="d-facts">${facts.map(([k, v]) => `<div>${esc(k)}<b>${esc(v)}</b></div>`).join('')}</div>`) : ''}
      ${gallery.length ? card(cfg.galleryTitle || 'More to see', `<div class="o-gallery">${gallery.map(g => `
        <figure><img src="${esc(thumb(g.src))}" alt="" loading="lazy" referrerpolicy="no-referrer">${g.caption ? `<figcaption>${esc(g.caption)}</figcaption>` : ''}</figure>`).join('')}</div>`) : ''}
      <p class="o-source">${esc(it.source || (it.wiki ? 'Words: Wikipedia (CC BY-SA)' : ''))}${gallery.some(g => g.credit) || (p.credit && !p.caption) ? ' · Pictures: Wikimedia Commons and their photographers' : ''}</p>`;
    // A picture that won't load leaves no empty box.
    document.querySelectorAll('.o-gallery img').forEach(img => img.addEventListener('error', () => {
      const g = img.closest('.o-gallery'); img.closest('figure').remove();
      if (!g.children.length) g.closest('.d-card').remove();
    }));
    document.querySelector('.d-theme').onclick = ev => { const b = ev.target.closest('button'); if (b) setTheme(b.dataset.t); };
    setTheme(theme);
    fit();
    if (where) drawWhere(it.where);
    if (app.after) app.after(it, api);
  }
  // The map is drawn at a size where its names suit a phone (its own text is sized for a 1920-wide screen), then
  // scaled to the card: about two thirds, at any width.
  let whereNow = null;
  function drawWhere(w) {
    const box = document.querySelector('.o-where'), map = box && box.querySelector('.where-map');
    if (!map) return;
    const size = () => {
      const W = Math.round(box.clientWidth / 0.65), H = Math.round(W * 0.66), k = box.clientWidth / W;
      map.style.width = W + 'px'; map.style.height = H + 'px'; map.style.transform = `scale(${k})`;
      box.style.height = (H * k).toFixed(1) + 'px';
    };
    size();
    whereNow = () => { size(); window.WhereMap.draw(map, w); };
    window.WhereMap.show(map, w);
  }
  addEventListener('resize', () => whereNow && document.querySelector('.o-where') && whereNow());

  draw();
  addEventListener('hashchange', () => { draw(); scrollTo(0, 0); });
  let shown = today().toDateString();
  setInterval(() => { if (today().toDateString() !== shown) { shown = today().toDateString(); draw(); } }, 60e3);
})();
