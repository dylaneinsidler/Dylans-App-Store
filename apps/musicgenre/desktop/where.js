// The "where" map: the same file in Dylan's Music Genre of the Day and Dylan's Graffiti Artist of the Day (copy a
// change to the other). app.js loads it with mapdata.js (Natural Earth's outlines, tools\make-map.py) and calls
//   WhereMap.show(box, where, { avoid: [elements laid over the map, kept clear] })
// where = { places: [{ name, at: [lat, lon], tint: ['US-IL'], area }], view: [lat, lon, degrees tall] }:
// a pin and its name for each place (a whole area, `area: true`, is lit up with its name across it instead), the
// state or country each one is in lit up in the app's color, and a small globe in a corner with the map's patch of
// the world marked on it, so it's plain where on Earth it is. Drawn as a picture (SVG) the size of the box, in an
// orthographic projection (the Earth as seen from space) centred on the places; the colors come from app.css.
window.WhereMap = (() => {
  const RAD = Math.PI / 180;
  const MIN_SPAN = 10;          // degrees from top to bottom of the map, at the closest (a single city)
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // ---- The outlines (mapdata.js): whole hundredths of a degree, each point a step from the one before.
  const M = () => window.WHERE_MAP || { countries: {}, states: {}, units: {} };
  const find = code => M().countries[code] || M().states[code] || M().units[code];
  function rings(a) {
    if (!a._r) a._r = a.p.map(poly => poly.map(enc => {
      const out = []; let x = 0, y = 0;
      for (let i = 0; i < enc.length; i += 2) { x += enc[i]; y += enc[i + 1]; out.push([x / 100, y / 100]); }
      return out;
    }));
    return a._r;
  }
  // The biggest piece of an area (the mainland: not Alaska, Hawaii or the Arctic islands), for fitting the map to it.
  function mainland(a) {
    let best = null, size = -1;
    rings(a).forEach(poly => {
      const r = poly[0]; let s = 0;
      for (let i = 0; i < r.length; i++) { const p = r[i], q = r[(i + 1) % r.length]; s += p[0] * q[1] - q[0] * p[1]; }
      if (Math.abs(s) > size) { size = Math.abs(s); best = r; }
    });
    return best || [];
  }

  // ---- The Earth seen from space above (lon0, lat0): [x, y, seen] on a unit disc; the far side is pressed onto
  // the rim (seen false).
  function ortho(lon0, lat0) {
    const s0 = Math.sin(lat0 * RAD), c0 = Math.cos(lat0 * RAD);
    return (lon, lat) => {
      const l = (lon - lon0) * RAD, p = lat * RAD, cp = Math.cos(p), sp = Math.sin(p), cl = Math.cos(l);
      const x = cp * Math.sin(l), y = c0 * sp - s0 * cp * cl;
      if (s0 * sp + c0 * cp * cl >= 0) return [x, y, true];
      const n = Math.hypot(x, y) || 1;
      return [x / n, y / n, false];
    };
  }

  // An outline as an SVG path, in the frame [0..w] x [0..h]: pieces wholly outside it are left out, points far
  // outside it are pulled in to its edge (plus pad), and points closer than `step` pixels to the last are skipped.
  function pathOf(polys, P, X, Y, w, h, pad = 40, step = .8) {
    let d = '';
    polys.forEach(poly => {
      let seen = false;
      const pts = poly.map(r => r.map(([lon, lat]) => { const [x, y, v] = P(lon, lat); seen = seen || v; return [X(x), Y(y)]; }));
      // A country wholly on the far side is left out (pressed onto the rim, China seen from Chile would ring the
      // whole Earth).
      if (!seen) return;
      let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
      pts[0].forEach(([x, y]) => { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; });
      if (x1 < -pad || x0 > w + pad || y1 < -pad || y0 > h + pad) return;
      pts.forEach(r => {
        let seg = '', n = 0, lx = 0, ly = 0;
        r.forEach(([x, y]) => {
          x = x < -pad ? -pad : x > w + pad ? w + pad : x;
          y = y < -pad ? -pad : y > h + pad ? h + pad : y;
          if (n && Math.abs(x - lx) < step && Math.abs(y - ly) < step) return;
          seg += (n ? 'L' : 'M') + x.toFixed(1) + ',' + y.toFixed(1);
          lx = x; ly = y; n++;
        });
        if (n > 2) d += seg + 'Z';
      });
    });
    return d;
  }
  // Lines of latitude and longitude every `step` degrees.
  function graticule(P, X, Y, step) {
    let d = '';
    for (let lon = -180; lon < 180; lon += step) {
      d += 'M' + Array.from({ length: 33 }, (_, i) => { const [x, y] = P(lon, -80 + i * 5); return `${X(x).toFixed(1)},${Y(y).toFixed(1)}`; }).join('L');
    }
    for (let lat = -80; lat <= 80; lat += step) {
      d += 'M' + Array.from({ length: 73 }, (_, i) => { const [x, y] = P(-180 + i * 5, lat); return `${X(x).toFixed(1)},${Y(y).toFixed(1)}`; }).join('L');
    }
    return d;
  }

  // How wide a line of text is, in the box's own font.
  const ctx = document.createElement('canvas').getContext('2d');
  function width(text, font) { ctx.font = font; return ctx.measureText(text).width; }
  const hits = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

  function draw(box, where, opts = {}) {
    const w = Math.round(box.clientWidth), h = Math.round(box.clientHeight);
    const places = (where && where.places || []).filter(p => p.at || p.area);
    if (!w || !h || !places.length || !window.WHERE_MAP) { box.innerHTML = ''; return; }
    const css = getComputedStyle(box);
    const fam = css.getPropertyValue('--sans').trim() || 'sans-serif';
    const pinFont = `600 21px ${fam}`, areaFont = `700 15px ${fam}`, ctxFont = `600 12px ${fam}`;

    // The places that light up: every place's own tint (its state or country, or the whole area).
    const tints = [...new Set(places.flatMap(p => p.tint || []))].filter(find);
    // Where each place's name goes: its pin, or an area's own middle (from Natural Earth) unless given.
    const spots = places.map(p => p.at ? [p.at[1], p.at[0]]
      : (p.tint && find(p.tint[0]) ? find(p.tint[0]).l : null)).map(s => s || [0, 0]);
    const isPin = p => p.at && !p.area;

    // ---- What the map must show: the pins, and the whole of each area named on it.
    const groups = places.map((p, i) => {
      const g = isPin(p) ? [spots[i]] : [];
      if (p.area) (p.tint || []).map(find).filter(Boolean).forEach(a => g.push(...mainland(a)));
      return g;
    }).filter(g => g.length);
    const must = groups.flat();
    let lon0, lat0, span = MIN_SPAN;
    if (where.view) { [lat0, lon0, span] = where.view; }
    else {
      // The middle: each place's own middle, then the middle of those on the globe (New York and Tokyo meet over
      // Alaska, not over Europe).
      const v = groups.map(g => {
        const lons = g.map(q => q[0]), lats = g.map(q => q[1]);
        const lon = (Math.min(...lons) + Math.max(...lons)) / 2 * RAD, lat = (Math.min(...lats) + Math.max(...lats)) / 2 * RAD;
        return [Math.cos(lat) * Math.cos(lon), Math.cos(lat) * Math.sin(lon), Math.sin(lat)];
      }).reduce((a, b) => a.map((x, k) => x + b[k]));
      lon0 = Math.atan2(v[1], v[0]) / RAD; lat0 = Math.atan2(v[2], Math.hypot(v[0], v[1])) / RAD;
    }
    const P = ortho(lon0, lat0);
    // Room around the pins for their names (left and right) and above and below.
    const padX = Math.min(190, w * .22), padY = Math.min(46, h * .2);
    const xy = where.view ? [] : must.map(q => P(q[0], q[1]));
    const xs = xy.map(q => q[0]), ys = xy.map(q => q[1]);
    const dx = xy.length ? Math.max(...xs) - Math.min(...xs) : 0, dy = xy.length ? Math.max(...ys) - Math.min(...ys) : 0;
    const Rmax = h / (span * RAD);
    const R = Math.min(Rmax, dx ? (w - 2 * padX) / dx : Infinity, dy ? (h - 2 * padY) / dy : Infinity);
    const mx = xy.length ? (Math.max(...xs) + Math.min(...xs)) / 2 : 0, my = xy.length ? (Math.max(...ys) + Math.min(...ys)) / 2 : 0;
    const X = x => w / 2 + (x - mx) * R, Y = y => h / 2 - (y - my) * R;

    const world = Object.values(M().countries);
    const pin = places.map((p, i) => isPin(p) ? { x: X(P(...spots[i])[0]), y: Y(P(...spots[i])[1]) } : null);

    // ---- The names: each pin's beside it (right, left, above or below: wherever it fits and hits nothing),
    // an area's across its middle, then a few faint country names for bearings where there's room.
    const taken = pin.filter(Boolean).map(q => ({ x: q.x - 14, y: q.y - 14, w: 28, h: 28 }));
    // Anything laid over the map (its title) is kept clear too.
    const at0 = box.getBoundingClientRect(), k = at0.width / w || 1;
    (opts.avoid || []).forEach(el => { const b = el.getBoundingClientRect();
      taken.push({ x: (b.left - at0.left) / k - 6, y: (b.top - at0.top) / k - 6, w: b.width / k + 12, h: b.height / k + 12 }); });
    const inside = b => b.x >= 8 && b.y >= 6 && b.x + b.w <= w - 8 && b.y + b.h <= h - 6;
    const labels = [];
    places.forEach((p, i) => {
      if (isPin(p)) return;
      const [x, y] = P(...spots[i]), tw = width(p.name.toUpperCase(), areaFont) + p.name.length * 2.2;
      // Across the area's middle, or a little above or below it when a pin is there.
      const tries = [0, 30, -30, 60, -60].map(dy => ({ x: X(x), y: Y(y) + 5 + dy, b: { x: X(x) - tw / 2, y: Y(y) - 11 + dy, w: tw, h: 22 } }));
      const ok = tries.find(t => inside(t.b) && !taken.some(o => hits(o, t.b))) || tries.find(t => inside(t.b)) || tries[0];
      labels.push({ cls: 'area-name', text: p.name, anchor: 'middle', ...ok }); taken.push(ok.b);
    });
    places.forEach((p, i) => {
      if (!isPin(p)) return;
      const q = pin[i], tw = width(p.name, pinFont);
      const tries = [
        { x: q.x + 17, y: q.y + 7, anchor: 'start', b: { x: q.x + 15, y: q.y - 13, w: tw + 4, h: 27 } },
        { x: q.x - 17, y: q.y + 7, anchor: 'end', b: { x: q.x - 19 - tw, y: q.y - 13, w: tw + 4, h: 27 } },
        { x: q.x, y: q.y - 20, anchor: 'middle', b: { x: q.x - tw / 2 - 2, y: q.y - 40, w: tw + 4, h: 27 } },
        { x: q.x, y: q.y + 35, anchor: 'middle', b: { x: q.x - tw / 2 - 2, y: q.y + 15, w: tw + 4, h: 27 } },
      ];
      const ok = tries.find(t => inside(t.b) && !taken.some(o => hits(o, t.b))) || tries.find(t => inside(t.b)) || tries[0];
      labels.push({ cls: 'pin-name', text: p.name, ...ok }); taken.push(ok.b);
    });

    // ---- The globe, in whichever corner is clear of the pins and names.
    const D = Math.round(Math.min(h * .52, 124)), m = 12;
    const corners = [[w - D - m, h - D - m], [w - D - m, m], [m, h - D - m], [m, m]];
    const gb = c => ({ x: c[0] - 4, y: c[1] - 4, w: D + 8, h: D + 8 });
    const corner = corners.find(c => !taken.some(o => hits(o, gb(c)))) ||
      corners.map(c => [c, taken.filter(o => hits(o, gb(c))).length]).sort((a, b) => a[1] - b[1])[0][0];
    // A map of a whole country or an ocean (New York to London) shows the Earth's curve itself: no globe needed.
    const globe = w / R < 1;
    if (globe) taken.push(gb(corner));
    const r = D / 2, gx = corner[0] + r, gy = corner[1] + r;
    const GX = x => gx + x * r, GY = y => gy - y * r;
    // The map's own patch of the world on the globe: the same projection, so it's a plain rectangle.
    const vx0 = mx - (w / 2) / R, vx1 = mx + (w / 2) / R, vy0 = my - (h / 2) / R, vy1 = my + (h / 2) / R;
    let rx = GX(vx0), ry = GY(vy1), rw = (vx1 - vx0) * r, rh = (vy1 - vy0) * r;
    if (rw < 7) { rx -= (7 - rw) / 2; rw = 7; } if (rh < 5) { ry -= (5 - rh) / 2; rh = 5; }
    const showView = rw < D * .7;   // a map of half the world needs no box on the globe

    // A few faint country names where there's room, the biggest countries first.
    const named = new Set(tints);
    Object.entries(M().countries).filter(([code, c]) => c.l && !named.has(code)).map(([, c]) => c)
      .map(c => { const [x, y] = P(c.l[0], c.l[1]); return { c, x: X(x), y: Y(y) }; })
      .filter(o => o.x > 30 && o.x < w - 30 && o.y > 16 && o.y < h - 16)
      .sort((a, b) => a.c.r - b.c.r)
      .forEach(o => {
        if (labels.filter(l => l.cls === 'ctx-name').length >= 4) return;
        const t = o.c.n.toUpperCase(), tw = width(t, ctxFont) + t.length * 1.8;
        const b = { x: o.x - tw / 2 - 3, y: o.y - 9, w: tw + 6, h: 17 };
        const room = { x: b.x - 12, y: b.y - 8, w: b.w + 24, h: b.h + 16 };   // and not crowding another name
        if (!inside(b) || taken.some(x => hits(x, room))) return;
        // Only where the country is big enough on the map to hold its name.
        const d = pathOf(rings(o.c), P, X, Y, w, h, 0);
        const nums = d.match(/-?[\d.]+/g) || [];
        let x0 = Infinity, x1 = -Infinity;
        for (let k = 0; k < nums.length; k += 2) { const v = +nums[k]; if (v < x0) x0 = v; if (v > x1) x1 = v; }
        if (x1 - x0 < tw * 1.1) return;
        labels.push({ cls: 'ctx-name', text: o.c.n, x: o.x, y: o.y + 4, anchor: 'middle', b }); taken.push(b);
      });

    const id = 'wm' + Math.random().toString(36).slice(2, 8);
    const land = world.map(c => pathOf(rings(c), P, X, Y, w, h)).join('');
    const lit = tints.map(c => pathOf(rings(find(c)), P, X, Y, w, h)).join('');
    const states = Object.values(M().states).map(s => pathOf(rings(s), P, X, Y, w, h)).join('');
    const gland = globe ? world.map(c => pathOf(rings(c), P, GX, GY, 1e4, 1e4, 1e4, 1.5)).join('') : '';
    const glit = globe ? tints.map(c => pathOf(rings(find(c)), P, GX, GY, 1e4, 1e4, 1e4, 1.5)).join('') : '';
    box.innerHTML = `<svg class="where-svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}">
      <defs><clipPath id="${id}g"><circle cx="${gx}" cy="${gy}" r="${r}"/></clipPath>
        <radialGradient id="${id}s" cx="38%" cy="32%" r="75%"><stop offset="0" stop-color="#fff" stop-opacity=".16"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></radialGradient></defs>
      <circle class="sea" cx="${X(0).toFixed(1)}" cy="${Y(0).toFixed(1)}" r="${R.toFixed(1)}"/>
      <path class="grid" d="${graticule(P, X, Y, 10)}"/>
      <path class="land" fill-rule="evenodd" d="${land}"/>
      ${lit ? `<path class="lit" fill-rule="evenodd" d="${lit}"/>` : ''}
      ${states ? `<path class="states" d="${states}"/>` : ''}
      <path class="borders" d="${land}"/>
      ${lit ? `<path class="lit-edge" d="${lit}"/>` : ''}
      ${labels.filter(l => l.cls !== 'pin-name').map(l => `<text class="${l.cls}" x="${l.x.toFixed(1)}" y="${l.y.toFixed(1)}" text-anchor="${l.anchor}">${esc(l.text)}</text>`).join('')}
      ${pin.filter(Boolean).map(q => `<circle class="pin-ring" cx="${q.x.toFixed(1)}" cy="${q.y.toFixed(1)}" r="16"/>
        <circle class="pin" cx="${q.x.toFixed(1)}" cy="${q.y.toFixed(1)}" r="8.5"/>`).join('')}
      ${labels.filter(l => l.cls === 'pin-name').map(l => `<text class="${l.cls}" x="${l.x.toFixed(1)}" y="${l.y.toFixed(1)}" text-anchor="${l.anchor}">${esc(l.text)}</text>`).join('')}
      ${globe ? `<g class="globe">
        <circle class="globe-sea" cx="${gx}" cy="${gy}" r="${r}"/>
        <g clip-path="url(#${id}g)">
          <path class="grid" d="${graticule(P, GX, GY, 30)}"/>
          <path class="globe-land" fill-rule="evenodd" d="${gland}"/>
          ${glit ? `<path class="globe-lit" fill-rule="evenodd" d="${glit}"/>` : ''}
          ${showView ? `<rect class="globe-view" x="${rx.toFixed(1)}" y="${ry.toFixed(1)}" width="${rw.toFixed(1)}" height="${rh.toFixed(1)}" rx="2"/>` : ''}
          <circle cx="${gx}" cy="${gy}" r="${r}" fill="url(#${id}s)"/>
        </g>
        <circle class="globe-rim" cx="${gx}" cy="${gy}" r="${r}"/>
      </g>` : ''}
    </svg>`;
  }

  // Load mapdata.js once, then draw; drawn again once the page's fonts are in, and whenever another font finishes
  // loading (the names are measured in them, and the app's fonts list may arrive after the first fonts.ready).
  function show(box, where, opts) {
    const again = () => draw(box, where, opts);
    const go = () => { again(); if (document.fonts) { document.fonts.ready.then(again); document.fonts.addEventListener('loadingdone', again); } };
    if (window.WHERE_MAP) return go();
    const s = document.createElement('script');
    s.src = 'mapdata.js'; s.onload = go; s.onerror = () => { box.innerHTML = ''; };
    document.head.append(s);
  }
  return { draw, show };
})();
