// Florida Hidden Gem of the Day on a phone: "Where it is", the desktop app's map (its counties from the US Census,
// desktop/mapdata.js) with today's place pinned and every other gem a dot, and the gems nearby with how far they are.
window.OFDAY = (() => {
  const CITIES = [['West Palm Beach', 26.715, -80.053], ['Fort Lauderdale', 26.122, -80.137], ['Miami', 25.774, -80.194],
                  ['Naples', 26.142, -81.795], ['Key West', 24.555, -81.780], ['Key Largo', 25.087, -80.447]];
  const miles = (a, b) => {
    const r = x => x * Math.PI / 180, dLat = r(b[0] - a[0]), dLon = r(b[1] - a[1]);
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(r(a[0])) * Math.cos(r(b[0])) * Math.sin(dLon / 2) ** 2;
    return 3959 * 2 * Math.asin(Math.sqrt(h));
  };
  // Where a town's name goes (as in the desktop app.js, 1.2): beside its square (a Gulf-side town's to its right, the
  // rest to its left), unless today's pin would cover it, as it did West Palm Beach's on the days of the gems around it
  // (Mounts Botanical Garden, Ann Norton, the Flagler Museum): then just above the square, or below it. `pin` is [x, y,
  // how far the name has to stay from its middle]; the name's box is guessed from its letters (size: the font's, in px).
  function cityLabel(x, y, name, west, pin, size) {
    const w = name.length * size * 0.56, up = size * 0.78, down = size * 0.26, side = west ? 1 : -1;
    const spots = [[9 * side, 6], [5 * side, -15], [5 * side, -19], [5 * side, 27], [5 * side, -24], [5 * side, 33]];
    const clear = ([dx, dy]) => {
      if (!pin) return true;
      const x0 = west ? x + dx : x + dx - w, x1 = x0 + w, y0 = y + dy - up, y1 = y + dy + down;
      const nx = Math.max(x0, Math.min(pin[0], x1)), ny = Math.max(y0, Math.min(pin[1], y1));
      return Math.hypot(pin[0] - nx, pin[1] - ny) > pin[2];
    };
    const [dx, dy] = spots.find(clear) || spots[0];
    return { x: x + dx, y: y + dy, anchor: west ? 'start' : 'end' };
  }
  function map(item, items, esc) {
    const at = item.at, far = ring => Math.max(...ring.map(p => p[0])) < -82.3, showFar = at && at[1] < -82.3;
    const rings = Object.entries(window.GEM_MAP || {}).flatMap(([c, rs]) => rs.filter(r => showFar || !far(r)).map(r => [c, r]));
    if (!rings.length) return '';
    const pts = rings.flatMap(([, r]) => r), pad = 14, k = 220, kx = Math.cos(26 * Math.PI / 180);
    const x0 = Math.min(...pts.map(p => p[0])), x1 = Math.max(...pts.map(p => p[0]));
    const y0 = Math.min(...pts.map(p => p[1])), y1 = Math.max(...pts.map(p => p[1]));
    const X = lon => pad + (lon - x0) * kx * k, Y = lat => pad + (y1 - lat) * k;
    const w = X(x1) + pad, h = Y(y0) + pad, f = v => v.toFixed(1);
    const inMap = s => s && s[1] >= x0 && s[1] <= x1 && s[0] >= y0 && s[0] <= y1;
    const pin = inMap(at) ? [X(at[1]), Y(at[0]), 10 + 1.75 + 3] : null;   // the pin's size and its white edge, and a little room
    return `<svg class="o-map" viewBox="0 0 ${f(w)} ${f(h)}">
      ${rings.map(([c, r]) => `<path class="county${c === item.county ? ' here' : ''}" d="M${r.map(p => `${f(X(p[0]))},${f(Y(p[1]))}`).join('L')}Z"/>`).join('')}
      ${items.filter(i => i !== item && inMap(i.at)).map(i => `<circle class="other" cx="${f(X(i.at[1]))}" cy="${f(Y(i.at[0]))}" r="4"/>`).join('')}
      ${CITIES.filter(c => inMap([c[1], c[2]])).map(([n, lat, lon]) => { const t = cityLabel(X(lon), Y(lat), n, lon < -81, pin, 17);
        return `<g class="city"><rect x="${f(X(lon) - 3)}" y="${f(Y(lat) - 3)}" width="6" height="6"/>
        <text x="${f(t.x)}" y="${f(t.y)}" text-anchor="${t.anchor}">${esc(n)}</text></g>`; }).join('')}
      ${inMap(at) ? `<circle class="pin-ring" cx="${f(X(at[1]))}" cy="${f(Y(at[0]))}" r="18"/><circle class="pin" cx="${f(X(at[1]))}" cy="${f(Y(at[0]))}" r="10"/>` : ''}
    </svg>`;
  }
  return {
    id: 'gem',
    cards(item, api) {
      const items = api.data.items || [];
      const near = item.at ? items.filter(i => i !== item && i.at).map(i => [i, miles(item.at, i.at)]).sort((a, b) => a[1] - b[1]).slice(0, 4) : [];
      const m = Math.round;
      return api.card('Where it is', map(item, items, api.esc)
        + (near.length ? `<div class="o-near"><h2>Gems nearby</h2>${near.map(([i, d]) => `
          <a class="o-near-row" href="#n=${items.indexOf(i)}"><span>${api.esc(i.name)}</span><b>${d < 1 ? 'under a mile' : m(d) + (m(d) === 1 ? ' mile' : ' miles')}</b></a>`).join('')}</div>` : ''));
    },
  };
})();
