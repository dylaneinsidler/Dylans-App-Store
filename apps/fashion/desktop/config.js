// Dylan's Fashion Style of the Day: the settings.
window.DAILY_CONFIG = {
  title: 'Style of the Day',
  icon: 'fashion.ico',    // the window's icon
  accent: '#b8457a',      // berry
  theme: 'dark',          // 'dark' or 'light' to start with; the Light / Dark switch changes both screens
  fit: 'contain',         // fashion photos are tall: shown whole, framed, never cropped
  galleryTitle: 'More of the look',
  // Its own fonts, like a fashion magazine: no other daily app uses them (daily.css lists every setting).
  fonts: {
    google: 'family=Bodoni+Moda:ital,opsz,wght@0,6..96,400..900;1,6..96,400..900&family=Montserrat:ital,wght@0,400..700;1,400',
    display: "'Bodoni Moda', Didot, 'Bodoni MT', serif",   // the style's name, a magazine's masthead letters
    voice: "'Bodoni Moda', Didot, 'Bodoni MT', serif",     // the lines in italics, the look in a sentence
    text: "Montserrat, 'Segoe UI', sans-serif",            // the story, the pieces
    label: "Montserrat, 'Segoe UI', sans-serif",           // labels, dates, captions
    displayWeight: 500, displaySpacing: '-0.015em', quoteStyle: 'italic', quoteWeight: 600, voiceWeight: 500,
    textSize: .95, labelWeight: 600, brandWeight: 500, brandSpacing: '.45em',
  },
};
