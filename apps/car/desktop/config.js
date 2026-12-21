// Dylan's Car of the Day: the settings.
window.DAILY_CONFIG = {
  title: 'Car of the Day',
  icon: 'car.ico',        // the window's icon
  accent: '#2f6fd6',      // racing blue
  theme: 'dark',          // 'dark' or 'light' to start with; the Light / Dark switch changes both screens
  galleryTitle: 'More views',
  // Its own fonts, like a race car's livery: no other daily app uses them (daily.css lists every setting).
  fonts: {
    google: 'family=Barlow+Condensed:ital,wght@0,500;0,600;0,700;1,600;1,700;1,800&family=Barlow:ital,wght@0,400;0,500;0,600;1,400',
    display: "'Barlow Condensed', 'Arial Narrow', sans-serif",   // the car's name, slanted like a racing number
    text: "Barlow, 'Segoe UI', sans-serif",                     // the story
    label: "'Barlow Condensed', 'Arial Narrow', sans-serif",    // labels, numbers, captions
    displayWeight: 700, displayStyle: 'italic', displayCase: 'uppercase', displaySpacing: '0.005em', displaySize: 1.1, displayLine: .92,
    labelWeight: 600, labelSpacing: '.18em', brandSpacing: '.3em',
  },
};
