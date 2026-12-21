// Dylan's Florida Hidden Gem of the Day (Hidden Gem of the Day until 1.1): the settings.
window.DAILY_CONFIG = {
  title: 'Florida Hidden Gem of the Day',
  icon: 'gem.ico',        // the window's icon
  accent: '#16917c',      // mangrove teal
  theme: 'dark',          // 'dark' or 'light' to start with; the Light / Dark switch changes both screens
  fit: 'cover',           // the place's photo fills the left monitor
  galleryTitle: 'More to see',
  // Its own fonts, like an old Florida postcard: no other daily app uses them (daily.css lists every setting).
  fonts: {
    google: 'family=Shrikhand&family=Pacifico&family=Bitter:ital,wght@0,400..700;1,400..600',
    display: "Shrikhand, 'Cooper Black', Georgia, serif",   // the place's name, big postcard letters
    brand: "Pacifico, 'Brush Script MT', cursive",          // "Florida Hidden Gem of the Day", like "Greetings from..."
    text: "Bitter, Georgia, serif",                         // the story
    label: "Bitter, Georgia, serif",                        // labels, dates, captions
    displayWeight: 400, displaySpacing: '0', displaySize: .8, displayLine: 1.05,
    brandWeight: 400, brandSize: '34px', brandSpacing: '0', brandCase: 'none',
  },
};
