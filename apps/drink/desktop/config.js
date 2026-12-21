// Dylan's Mixology (Drink of the Day until 1.1): the settings.
window.DAILY_CONFIG = {
  title: 'Mixology',
  icon: 'drink.ico',      // the window's icon
  accent: '#d98a1f',      // amber, like a good whiskey
  theme: 'dark',          // 'dark' or 'light' to start with; the Light / Dark switch changes both screens
  fit: 'contain',         // the drink's photo is shown whole, framed
  factsLeft: true,        // glass, family and base under the recipe
  // Its own fonts, a speakeasy's art deco: no other daily app uses them (daily.css lists every setting).
  fonts: {
    google: 'family=Limelight&family=Josefin+Sans:ital,wght@0,300..700;1,300..700',
    display: "Limelight, Broadway, Georgia, serif",            // the drink's name, a 1920s bar sign
    text: "'Josefin Sans', 'Century Gothic', sans-serif",     // the story, the recipe
    label: "'Josefin Sans', 'Century Gothic', sans-serif",    // labels, dates, captions
    displayWeight: 400, displaySpacing: '0.01em', displaySize: .9,
    textSize: 1.1, voiceSize: 1.05, brandWeight: 400, brandSpacing: '.22em',
  },
};
