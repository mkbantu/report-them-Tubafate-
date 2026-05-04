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


// ── Load stats: API first, then localStorage fallback ────────
async function loadStats() {
  let reports = 0;
  let scammers = 0;

  try {
    const res = await fetch('/api/posts?page=1');
    if (res.ok) {
      const data = await res.json();
      reports  = data.total ?? 0;
    } else throw new Error();
  } catch {
    // Fall back to localStorage approved reports
    try {
      const all = JSON.parse(localStorage.getItem('bamufate_reports') || '[]');
      const approved = all.filter(r => r.status === 'approved');
      reports  = approved.length || 6;   // 6 = demo posts shown in feed
      scammers = approved.length || 6;
    } catch {
      reports = 6; scammers = 6;
    }
  }

  try {
    const res = await fetch('/api/scammers');
    if (res.ok) {
      const data = await res.json();
      scammers = data.scammers?.length ?? scammers;
    }
  } catch { /* use value already set above */ }

  animateCount('statReports',  reports);
  animateCount('statScammers', scammers);
}

// Animate number counting up from 0
function animateCount(id, target) {
  const el = document.getElementById(id);
  if (!el) return;
  let current = 0;
  const step  = Math.ceil(target / 30);
  const timer = setInterval(() => {
    current = Math.min(current + step, target);
    el.textContent = current;
    if (current >= target) clearInterval(timer);
  }, 40);
}

loadStats();
