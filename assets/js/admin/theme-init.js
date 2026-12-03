// Apply the saved light/dark theme before the admin page paints (external file: the admin CSP blocks inline scripts).
try { var t = localStorage.getItem('theme'); if (t) document.documentElement.dataset.theme = t; } catch (e) {}
