// Dylan's Graffiti Artist of the Day: the settings.
window.DAILY_CONFIG = {
  title: 'Graffiti Artist of the Day',
  icon: 'graffiti.ico',   // the window's icon
  accent: '#e0482f',      // spray-paint red
  theme: 'dark',          // 'dark' or 'light' to start with; the Light / Dark switch changes both screens
  fit: 'contain',         // walls are shown whole, framed
  galleryTitle: 'More of their work',
  // Its own fonts, off the street: no other daily app uses them (daily.css lists every setting). Sedgwick Ave is
  // named after the Bronx street where hip hop was born.
  fonts: {
    google: 'family=Sedgwick+Ave+Display&family=Rubik:ital,wght@0,400..800;1,400..600',
    display: "'Sedgwick Ave Display', 'Comic Sans MS', cursive",   // the artist's name, a marker tag
    text: "Rubik, 'Segoe UI', sans-serif",                        // the story
    label: "Rubik, 'Segoe UI', sans-serif",                       // labels, dates, captions
    displayWeight: 400, displaySpacing: '0', displayLine: 1.12, displaySize: 1.15, displayGap: '.24em',
    brandWeight: 400, brandSpacing: '.12em',
  },
};
