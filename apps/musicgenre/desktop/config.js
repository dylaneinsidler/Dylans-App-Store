// Dylan's Music Genre of the Day: the settings.
window.DAILY_CONFIG = {
  title: 'Music Genre of the Day',
  icon: 'musicgenre.ico', // the window's icon
  accent: '#7b5cd6',      // violet
  theme: 'dark',          // 'dark' or 'light' to start with; the Light / Dark switch changes both screens
  fit: 'contain',         // the album cover is shown whole, framed
  galleryTitle: 'Key artists, one song each',
  factsLeft: true,        // the facts under the key artists (the right side has the songs)
  // Its own fonts, like a gig poster: no other daily app uses them (daily.css lists every setting).
  fonts: {
    google: 'family=Anton&family=Libre+Franklin:ital,wght@0,400..800;1,400..600',
    display: "Anton, Impact, 'Arial Narrow', sans-serif",                // the genre's name, poster letters
    text: "'Libre Franklin', 'Franklin Gothic', 'Segoe UI', sans-serif", // the story, the songs: an American poster gothic
    label: "'Libre Franklin', 'Franklin Gothic', 'Segoe UI', sans-serif", // labels, dates, captions (not Archivo: its & looks like an E)
    displayWeight: 400, displayCase: 'uppercase', displaySpacing: '0.01em', displayLine: 1, displaySize: 1.15,
    brandWeight: 400, brandSpacing: '.2em',
  },
};
