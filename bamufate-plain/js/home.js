// ════════════════════════════════════════════════════════════
//  BAMUFATE — Home page JavaScript (home.js)
// ════════════════════════════════════════════════════════════


// ── Language toggle ───────────────────────────────────────────
// We store which language is active: 'rw' (Kinyarwanda) or 'en' (English)
let currentLang = 'rw';

// All text that changes when the user switches language
const translations = {
  rw: {
    navFeed:      'Amakuru rusange',
    navReport:    'Tanga raporo',
    navReportBtn: 'Tanga raporo',
    langBtnLabel: '🌐 English',
  },
  en: {
    navFeed:      'Public Feed',
    navReport:    'Report',
    navReportBtn: 'Report Scammer',
    langBtnLabel: '🌐 Kinyarwanda',
  }
};

function toggleLang() {
  // Flip the language
  currentLang = (currentLang === 'rw') ? 'en' : 'rw';

  const t = translations[currentLang];

  // Update each element that has bilingual text
  document.getElementById('navFeed').textContent      = t.navFeed;
  document.getElementById('navReport').textContent    = t.navReport;
  document.getElementById('navReportBtn').textContent = t.navReportBtn;
  document.getElementById('langBtn').textContent      = t.langBtnLabel;
}


// ── Mobile menu open/close ────────────────────────────────────
function toggleMenu() {
  const links = document.getElementById('navLinks');
  links.classList.toggle('open');

  // Change the button icon to match the current state
  const btn = document.querySelector('.menu-toggle');
  btn.textContent = links.classList.contains('open') ? '✕' : '☰';
}


// ── Load live stats from the server ──────────────────────────
// Calls the API to get real numbers and display them on the page.
// If the server is not running yet, it quietly does nothing.
async function loadStats() {
  try {
    const res = await fetch('/api/posts?page=1');
    if (!res.ok) return;

    const data = await res.json();
    document.getElementById('statReports').textContent = data.total ?? 0;
  } catch (err) {
    // Server is not running — keep the default value of 0
  }

  try {
    const res = await fetch('/api/scammers');
    if (!res.ok) return;

    const data = await res.json();
    document.getElementById('statScammers').textContent = data.scammers?.length ?? 0;
  } catch (err) {
    // Server is not running — keep the default value of 0
  }
}

// Run loadStats as soon as the page finishes loading
loadStats();
