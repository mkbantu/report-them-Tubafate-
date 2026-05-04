// ════════════════════════════════════════════════════════════
//  BAMUFATE — Report page JavaScript (report.js)
// ════════════════════════════════════════════════════════════

let currentLang = 'rw';

const T = {
  rw: {
    navFeed: 'Amakuru rusange', navReport: 'Tanga raporo',
    navReportBtn: 'Tanga raporo', langBtnLabel: '🌐 English',
  },
  en: {
    navFeed: 'Public Feed', navReport: 'Report',
    navReportBtn: 'Report Scammer', langBtnLabel: '🌐 Kinyarwanda',
  },
};

function toggleLang() {
  currentLang = (currentLang === 'rw') ? 'en' : 'rw';
  const t = T[currentLang];
  document.getElementById('navFeed').textContent      = t.navFeed;
  document.getElementById('navReport').textContent    = t.navReport;
  document.getElementById('navReportBtn').textContent = t.navReportBtn;
  document.getElementById('langBtn').textContent      = t.langBtnLabel;
}

function toggleMenu() {
  const links = document.getElementById('navLinks');
  links.classList.toggle('open');
  document.querySelector('.menu-toggle').textContent =
    links.classList.contains('open') ? '✕' : '☰';
}

// ── Character counters ────────────────────────────────────────
document.getElementById('descriptionRw').addEventListener('input', function () {
  document.getElementById('charRw').textContent = `${this.value.length} / 500`;
});
document.getElementById('descriptionEn').addEventListener('input', function () {
  document.getElementById('charEn').textContent = `${this.value.length} / 500`;
});

// ── Data helpers ──────────────────────────────────────────────
function genId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

function getReports() {
  try { return JSON.parse(localStorage.getItem('bamufate_reports') || '[]'); }
  catch { return []; }
}

function saveReports(reports) {
  localStorage.setItem('bamufate_reports', JSON.stringify(reports));
}

// ── Form submission ───────────────────────────────────────────
function submitReport(e) {
  e.preventDefault();

  const btn     = document.getElementById('submitBtn');
  const spinner = document.getElementById('submitSpinner');
  const text    = document.getElementById('submitText');

  btn.disabled = true;
  spinner.classList.remove('hidden');
  text.style.opacity = '0.5';

  const report = {
    id:             genId(),
    scammerName:    document.getElementById('scammerName').value.trim(),
    phone:          document.getElementById('scammerPhone').value.trim(),
    category:       document.getElementById('category').value,
    province:       document.getElementById('province').value,
    description:    document.getElementById('descriptionRw').value.trim(),
    descriptionEn:  document.getElementById('descriptionEn').value.trim(),
    reporterName:   document.getElementById('reporterName').value.trim(),
    reporterContact:document.getElementById('reporterPhone').value.trim(),
    evidence:       document.getElementById('evidence').value.trim(),
    status:         'pending',
    date:           new Date().toISOString().slice(0, 10),
    submittedAt:    new Date().toISOString(),
    testimonies:    0,
  };

  setTimeout(() => {
    const reports = getReports();
    reports.push(report);
    saveReports(reports);

    btn.disabled = false;
    spinner.classList.add('hidden');
    text.style.opacity = '1';

    document.getElementById('reportForm').classList.add('hidden');
    document.getElementById('successState').classList.remove('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, 800);
}

// ── Reset to empty form ───────────────────────────────────────
function resetForm() {
  document.getElementById('reportForm').reset();
  document.getElementById('charRw').textContent = '0 / 500';
  document.getElementById('charEn').textContent = '0 / 500';
  document.getElementById('reportForm').classList.remove('hidden');
  document.getElementById('successState').classList.add('hidden');
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
