// Music Genre of the Day on a phone: the genre's songs (the start-here song, then one by each key artist), each with a
// play button for Deezer's free 30-second preview. Deezer's preview addresses expire, so they're asked for (through a
// script tag: Deezer's "JSONP") when the page opens and again if one has gone stale; a phone only plays sound straight
// from a tap, so the address has to be ready before the tap.
window.OFDAY = (() => {
  let audio = null, playing = -1, urls = [];
  function preview(id) {
    return new Promise(resolve => {
      const cb = '__dz' + Date.now() + Math.floor(Math.random() * 1e6), s = document.createElement('script');
      const done = v => { clearTimeout(t); delete window[cb]; s.remove(); resolve(v); };
      const t = setTimeout(() => done(null), 8000);
      window[cb] = j => done(j && j.preview || null);
      s.onerror = () => done(null);
      s.src = `https://api.deezer.com/track/${encodeURIComponent(id)}?output=jsonp&callback=${cb}`;
      document.head.append(s);
    });
  }
  const fetchAll = songs => Promise.all(songs.map(s => preview(s.id))).then(u => { urls = u; });
  function mark() {
    document.querySelectorAll('.o-song').forEach((r, i) => {
      r.classList.toggle('on', i === playing);
      r.querySelector('.o-play').innerHTML = i === playing ? '&#10073;&#10073;' : '&#9654;';
    });
  }
  return {
    id: 'musicgenre',
    noGallery: true,   // the songs carry the albums' covers
    cards(item, api) {
      const songs = item.songs || [];
      if (!songs.length) return '';
      return api.card('Listen: 30 seconds each', songs.map((s, i) => `
        <div class="o-song" data-i="${i}"><img src="${api.esc(s.cover || '')}" alt="" loading="lazy">
          <div class="o-song-t"><b>${api.esc(s.title)}</b><span>${api.esc(s.artist)}</span></div>
          <button class="o-play" aria-label="Play">&#9654;</button><i class="o-bar"></i></div>`).join('')
        + '<p class="o-note">Previews from Deezer. Tap one to play it, tap again to stop.</p>');
    },
    after(item) {
      const songs = item.songs || [];
      if (!songs.length) return;
      if (audio) audio.pause();
      audio = new Audio(); playing = -1; urls = [];
      audio.setAttribute('playsinline', '');
      audio.onended = () => { playing = -1; mark(); };
      audio.ontimeupdate = () => {
        const bar = document.querySelector(`.o-song[data-i="${playing}"] .o-bar`);
        if (bar) bar.style.width = `${100 * audio.currentTime / (audio.duration || 30)}%`;
      };
      audio.onerror = () => { if (playing >= 0) { playing = -1; mark(); fetchAll(songs); } };   // gone stale: ask again
      fetchAll(songs);
      document.querySelectorAll('.o-song').forEach(row => row.onclick = () => {
        const i = +row.dataset.i;
        if (i === playing) { audio.pause(); playing = -1; mark(); return; }
        if (!urls[i]) { Phone.toast && Phone.toast('Getting the song ready, tap again in a moment'); fetchAll(songs); return; }
        document.querySelectorAll('.o-bar').forEach(b => { b.style.width = '0'; });
        audio.src = urls[i];
        audio.play().then(() => { playing = i; mark(); }).catch(() => { playing = -1; mark(); });
      });
    },
  };
})();
