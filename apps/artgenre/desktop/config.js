// Dylan's Art Genre of the Day: the settings.
window.DAILY_CONFIG = {
  title: 'Art Genre of the Day',
  icon: 'artgenre.ico',   // the window's icon
  accent: '#c0563b',      // terracotta
  theme: 'dark',          // 'dark' or 'light' to start with; the Light / Dark switch changes both screens
  fit: 'contain',         // paintings are shown whole, framed, never cropped
  galleryTitle: 'More from the movement',
  // Its own fonts, like a museum's: no other daily app uses them (daily.css lists every setting).
  fonts: {
    google: 'family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500&family=EB+Garamond:ital,wght@0,400;0,500;1,400&family=Jost:wght@400;500;600;700',
    display: "'Cormorant Garamond', Garamond, Georgia, serif",   // the movement's name
    text: "'EB Garamond', Garamond, Georgia, serif",             // the story, and the lines in italics
    label: "Jost, 'Segoe UI', sans-serif",                        // labels, dates, captions: a museum's wall labels
    displaySize: 1.1, displaySpacing: '-0.01em',
    voiceSize: 1.08, textSize: 1.12,
    labelWeight: 500, brandWeight: 600,
  },
};
