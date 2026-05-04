// ════════════════════════════════════════════════════════════
//  BAMUFATE — Feed page JavaScript (feed.js)
// ════════════════════════════════════════════════════════════

let currentLang = 'rw';
let isLoading   = false;
let hasMore     = false;
let allPosts    = [];

const PAGE_SIZE = 12;

// ── Demo posts (fallback when no localStorage data) ──────────
const DEMO_POSTS = [
  { id:'d1', scammerName:'Jean Claude M.', phone:'+250 78x xxx xxx', category:'mobile_money', description:'Yanciye amafaranga ya Mobile Money aravuga ko azasubiza akuza, ariko yihise.', descriptionEn:'Took mobile money promising to double it, then disappeared.', date:'2026-04-28', testimonies:4, province:'Kigali' },
  { id:'d2', scammerName:'Amina K.',       phone:'+250 72x xxx xxx', category:'romance',      description:'Yahishe ko ari we ariko yari azifuza gusa amafaranga y\'ubuzima.',             descriptionEn:'Pretended to be in love, only wanted money for medical bills.',           date:'2026-04-25', testimonies:2, province:'Northern' },
  { id:'d3', scammerName:'Patrick N.',     phone:'+250 73x xxx xxx', category:'job',          description:'Yavuze ko afite akazi i Dubai, asaba amafaranga yo gutura, nta kazi kabaye.',  descriptionEn:'Advertised fake Dubai jobs, collected "processing fees" and vanished.',    date:'2026-04-20', testimonies:7, province:'Southern' },
  { id:'d4', scammerName:'Diane U.',       phone:'+250 78x xxx xxx', category:'land',         description:'Yasize ubutaka bw\'umuntu akuza amafaranga yo kugura, nta nyandiko zibonetse.',descriptionEn:'Sold land she did not own, disappeared with the payment.',                 date:'2026-04-15', testimonies:3, province:'Western' },
  { id:'d5', scammerName:'Eric B.',        phone:'+250 72x xxx xxx', category:'mobile_money', description:'Yasabye inomero ya PIN mu ijwi rya musaza we.',                               descriptionEn:'Called pretending to be a relative, asked for PIN.',                       date:'2026-04-10', testimonies:1, province:'Eastern' },
  { id:'d6', scammerName:'Sandra M.',      phone:'+250 73x xxx xxx', category:'other',        description:'Yasabye amafaranga yo kugura telefoni nziza "hafi ya bure", ntiyagaragaye.',  descriptionEn:'Sold "discounted phones", took payment and blocked the buyer.',            date:'2026-04-05', testimonies:2, province:'Kigali' },
];

// ── Language ──────────────────────────────────────────────────
const translations = {
  rw: {
    navFeed:'Amakuru rusange', navReport:'Tanga raporo', navReportBtn:'Tanga raporo',
    langBtnLabel:'🌐 English', feedTitle:'Amakuru rusange',
    feedSubtitle:'Raporo zemejwe n\'abakozi bacu', feedReportBtn:'+ Tanga raporo',
    searchPlaceholder:'Shakisha izina, telefoni…',
    emptyTitle:'Nta raporo zibonetse', emptySub:'Nta na imwe ihuye n\'ipimo wakoze.',
    loadMore:'Reba ibindi / Load more', testimonies:'ibyangombwa',
  },
  en: {
    navFeed:'Public Feed', navReport:'Report', navReportBtn:'Report Scammer',
    langBtnLabel:'🌐 Kinyarwanda', feedTitle:'Public Feed',
    feedSubtitle:'Verified reports from our community', feedReportBtn:'+ Report a Scammer',
    searchPlaceholder:'Search name, phone…',
    emptyTitle:'No reports found', emptySub:'No results match your filter.',
    loadMore:'Load more', testimonies:'testimonies',
  },
};

function toggleLang() {
  currentLang = (currentLang === 'rw') ? 'en' : 'rw';
  const t = translations[currentLang];
  document.getElementById('navFeed').textContent       = t.navFeed;
  document.getElementById('navReport').textContent     = t.navReport;
  document.getElementById('navReportBtn').textContent  = t.navReportBtn;
  document.getElementById('langBtn').textContent       = t.langBtnLabel;
  document.getElementById('feedTitle').textContent     = t.feedTitle;
  document.getElementById('feedSubtitle').textContent  = t.feedSubtitle;
  document.getElementById('feedReportBtn').textContent = t.feedReportBtn;
  document.getElementById('emptyTitle').textContent    = t.emptyTitle;
  document.getElementById('emptySub').textContent      = t.emptySub;
  document.getElementById('loadMoreBtn').textContent   = t.loadMore;
  document.getElementById('searchInput').placeholder   = t.searchPlaceholder;
  renderPosts(getFiltered());
}

function toggleMenu() {
  const links = document.getElementById('navLinks');
  links.classList.toggle('open');
  document.querySelector('.menu-toggle').textContent =
    links.classList.contains('open') ? '✕' : '☰';
}


// ── Category ──────────────────────────────────────────────────
const CATEGORY = {
  mobile_money: { label:'Mobile Money', color:'cat-orange' },
  romance:      { label:'Romance',      color:'cat-pink'   },
  job:          { label:'Fake Job',     color:'cat-purple' },
  land:         { label:'Land Fraud',   color:'cat-red'    },
  other:        { label:'Other',        color:'cat-gray'   },
};


// ── Build card ────────────────────────────────────────────────
function buildCard(post) {
  const cat  = CATEGORY[post.category] || CATEGORY.other;
  const desc = (currentLang === 'en' && post.descriptionEn) ? post.descriptionEn : post.description;
  const snippet = (desc || '').length > 120 ? desc.slice(0, 117) + '…' : (desc || '');
  const date = new Date(post.date).toLocaleDateString('en-RW', {
    day:'numeric', month:'short', year:'numeric'
  });

  const card = document.createElement('article');
  card.className = 'card';
  card.innerHTML = `
    <div class="card-top">
      <div class="card-avatar">${(post.scammerName || '?')[0].toUpperCase()}</div>
      <div class="card-meta">
        <span class="card-name">${escHtml(post.scammerName || 'Unknown')}</span>
        <span class="card-phone">${escHtml(post.phone || '—')}</span>
      </div>
      <span class="card-badge ${cat.color}">${cat.label}</span>
    </div>
    <p class="card-desc">${escHtml(snippet)}</p>
    <div class="card-footer">
      <span class="card-province">${escHtml(post.province || '')}</span>
      <span class="card-date">${date}</span>
      <span class="card-testimonies">💬 ${post.testimonies ?? 0}</span>
    </div>
  `;
  return card;
}

function escHtml(str) {
  return String(str)
    .replace(/&/g,'&amp;').replace(/</g,'&lt;')
    .replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}


// ── Filter & sort ──────────────────────────────────────────────
function getFiltered() {
  const q    = document.getElementById('searchInput').value.toLowerCase().trim();
  const cat  = document.getElementById('categoryFilter').value;
  const sort = document.getElementById('sortFilter').value;

  let posts = allPosts.filter(p => {
    const text = [p.scammerName, p.phone, p.description, p.descriptionEn]
      .join(' ').toLowerCase();
    return (!q || text.includes(q)) && (!cat || p.category === cat);
  });

  if (sort === 'oldest') {
    posts.sort((a, b) => new Date(a.date) - new Date(b.date));
  } else if (sort === 'testimonies') {
    posts.sort((a, b) => (b.testimonies ?? 0) - (a.testimonies ?? 0));
  } else {
    posts.sort((a, b) => new Date(b.date) - new Date(a.date));
  }

  return posts;
}

let searchTimer = null;
function onSearch() {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => renderPosts(getFiltered()), 200);
}

function filterByCategory(cat) {
  document.getElementById('categoryFilter').value = cat;
  onSearch();
}


// ── Render posts ───────────────────────────────────────────────
function renderPosts(posts) {
  const grid  = document.getElementById('feedGrid');
  const empty = document.getElementById('emptyState');

  grid.innerHTML = '';

  if (posts.length === 0) {
    empty.classList.remove('hidden');
    document.getElementById('loadMoreWrap').style.display = 'none';
    return;
  }

  empty.classList.add('hidden');
  posts.forEach(p => grid.appendChild(buildCard(p)));
}


// ── LocalStorage approved reports ─────────────────────────────
function getApprovedLocalReports() {
  try {
    return JSON.parse(localStorage.getItem('bamufate_reports') || '[]')
      .filter(r => r.status === 'approved');
  } catch { return []; }
}


// ── Load feed ──────────────────────────────────────────────────
async function loadFeed() {
  try {
    const res = await fetch(`/api/posts?page=1&limit=${PAGE_SIZE}`);
    if (!res.ok) throw new Error('not ok');
    const data = await res.json();
    allPosts = data.posts ?? data ?? [];
    hasMore  = allPosts.length < (data.total ?? 0);
    updateStrip(data.total, null);
  } catch {
    const local = getApprovedLocalReports();
    allPosts = local.length > 0 ? local : DEMO_POSTS;
    hasMore  = false;
    updateStrip(allPosts.length, allPosts.length);
  }

  renderPosts(getFiltered());
  document.getElementById('loadMoreWrap').style.display = hasMore ? 'flex' : 'none';
}

async function loadMore() {
  if (isLoading || !hasMore) return;
  isLoading = true;

  const q   = document.getElementById('searchInput').value;
  const cat = document.getElementById('categoryFilter').value;

  try {
    const params = new URLSearchParams({
      page: ++currentPage, limit: PAGE_SIZE,
      ...(q   && { search: q }),
      ...(cat && { category: cat }),
    });
    const res = await fetch(`/api/posts?${params}`);
    if (!res.ok) throw new Error();
    const data = await res.json();
    allPosts = [...allPosts, ...(data.posts ?? [])];
    hasMore  = allPosts.length < (data.total ?? 0);
    renderPosts(getFiltered());
    document.getElementById('loadMoreWrap').style.display = hasMore ? 'flex' : 'none';
  } catch {
    hasMore = false;
    document.getElementById('loadMoreWrap').style.display = 'none';
  }

  isLoading = false;
}

let currentPage = 1;

function updateStrip(total, scammers) {
  const t = document.getElementById('stripTotal');
  const s = document.getElementById('stripScammers');
  if (total    != null) t.textContent = `${total} raporo`;
  if (scammers != null) s.textContent = `${scammers} abanyerere`;
}


// ── Header video ───────────────────────────────────────────────
function applyHeaderVideo() {
  const url = localStorage.getItem('headerVideoUrl');
  const vid = document.getElementById('headerVideo');
  if (!vid) return;
  if (url) { vid.src = url; vid.classList.add('active'); }
  else     { vid.src = ''; vid.classList.remove('active'); }
}


// ── Check a scammer (right sidebar) ───────────────────────────
function checkScammer() {
  const input  = document.getElementById('scammerCheckInput');
  const result = document.getElementById('scammerCheckResult');
  const q = (input?.value || '').trim().toLowerCase();

  if (!q) {
    result.innerHTML = '<p style="color:#94a3b8;font-size:0.8rem;">Enter a name or phone number above.</p>';
    return;
  }

  const all = [...getApprovedLocalReports(), ...DEMO_POSTS];
  const matches = all.filter(r =>
    [r.scammerName, r.phone].join(' ').toLowerCase().includes(q)
  );

  if (matches.length === 0) {
    result.innerHTML = `
      <div style="text-align:center;padding:1rem 0;">
        <div style="font-size:1.5rem">✅</div>
        <p style="font-size:0.8rem;color:#16a34a;font-weight:600;margin-top:0.4rem;">No reports found</p>
        <p style="font-size:0.75rem;color:#94a3b8;">This person has not been reported.</p>
      </div>`;
    return;
  }

  result.innerHTML = matches.map(r => {
    const cat = (CATEGORY[r.category] || CATEGORY.other);
    return `
      <div style="border:1px solid #fde68a;border-radius:8px;padding:0.75rem;margin-bottom:0.5rem;background:#fffbeb;">
        <div style="font-weight:700;font-size:0.85rem;color:#1e293b;">${escHtml(r.scammerName)}</div>
        <div style="font-size:0.75rem;color:#64748b;margin:0.2rem 0;">${escHtml(r.phone)}</div>
        <span style="display:inline-block;padding:0.15rem 0.5rem;border-radius:6px;font-size:0.7rem;font-weight:700;background:#fee2e2;color:#991b1b;">⚠ ${cat.label}</span>
        <div style="font-size:0.72rem;color:#94a3b8;margin-top:0.35rem;">${r.province} · ${new Date(r.date).toLocaleDateString('en-RW',{month:'short',year:'numeric'})}</div>
      </div>`;
  }).join('');
}


// ── Boot ───────────────────────────────────────────────────────
applyHeaderVideo();
loadFeed();
