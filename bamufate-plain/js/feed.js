// ════════════════════════════════════════════════════════════
//  BAMUFATE — Feed page JavaScript (feed.js)
// ════════════════════════════════════════════════════════════

let currentLang = 'rw';
let isLoading   = false;
let hasMore     = false;
let allPosts    = [];
let currentPage = 1;

const PAGE_SIZE = 12;

// ── Demo posts ────────────────────────────────────────────────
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
    loadMore:'Reba ibindi / Load more',
    viewDetails:'Reba byinshi', confirm:'Emeza', reports:'raporo',
    noComments:'Nta bitekerezo bihari. Banza kugirana inkuru yawe.',
    confirmDone:'Urakoze! Kwemeza kwanyu byakiriwe.',
    alreadyVoted:'Waramaze kwemeza raporo iyi.',
    commentPosted:'Igitekerezo cyoherejwe!',
    writeFirst:'Andika igitekerezo mbere.',
  },
  en: {
    navFeed:'Public Feed', navReport:'Report', navReportBtn:'Report Scammer',
    langBtnLabel:'🌐 Kinyarwanda', feedTitle:'Public Feed',
    feedSubtitle:'Verified reports from our community', feedReportBtn:'+ Report a Scammer',
    searchPlaceholder:'Search name, phone…',
    emptyTitle:'No reports found', emptySub:'No results match your filter.',
    loadMore:'Load more',
    viewDetails:'View Details', confirm:'Confirm', reports:'reports',
    noComments:'No comments yet. Be the first to share your experience.',
    confirmDone:'Thank you! Your confirmation was recorded.',
    alreadyVoted:'You already confirmed this report.',
    commentPosted:'Comment posted!',
    writeFirst:'Please write a comment first.',
  },
};

function t(key) { return translations[currentLang][key] || key; }

function toggleLang() {
  currentLang = (currentLang === 'rw') ? 'en' : 'rw';
  const tr = translations[currentLang];
  document.getElementById('navFeed').textContent       = tr.navFeed;
  document.getElementById('navReport').textContent     = tr.navReport;
  document.getElementById('navReportBtn').textContent  = tr.navReportBtn;
  document.getElementById('langBtn').textContent       = tr.langBtnLabel;
  document.getElementById('feedTitle').textContent     = tr.feedTitle;
  document.getElementById('feedSubtitle').textContent  = tr.feedSubtitle;
  document.getElementById('feedReportBtn').textContent = tr.feedReportBtn;
  document.getElementById('emptyTitle').textContent    = tr.emptyTitle;
  document.getElementById('emptySub').textContent      = tr.emptySub;
  document.getElementById('loadMoreBtn').textContent   = tr.loadMore;
  document.getElementById('searchInput').placeholder   = tr.searchPlaceholder;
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


// ── Data helpers ──────────────────────────────────────────────
function getStoredReports() {
  try { return JSON.parse(localStorage.getItem('bamufate_reports') || '[]'); }
  catch { return []; }
}
function saveStoredReports(r) { localStorage.setItem('bamufate_reports', JSON.stringify(r)); }

function getApprovedLocalReports() {
  return getStoredReports().filter(r => r.status === 'approved');
}

// Votes (which post IDs this browser has confirmed)
function getVotedIds() {
  try { return JSON.parse(localStorage.getItem('bamufate_votes') || '[]'); }
  catch { return []; }
}
function hasVoted(id) { return getVotedIds().includes(String(id)); }
function addVote(id) {
  const v = getVotedIds(); v.push(String(id));
  localStorage.setItem('bamufate_votes', JSON.stringify(v));
}

// Extra confirmations on top of base testimonies (handles demo posts too)
function getExtraConfirms() {
  try { return JSON.parse(localStorage.getItem('bamufate_confirmations') || '{}'); }
  catch { return {}; }
}
function addExtraConfirm(id) {
  const c = getExtraConfirms(); c[String(id)] = (c[String(id)] || 0) + 1;
  localStorage.setItem('bamufate_confirmations', JSON.stringify(c));
}
function postTestimonies(post) {
  return (post.testimonies || 0) + (getExtraConfirms()[String(post.id)] || 0);
}

// Comments
function getComments() {
  try { return JSON.parse(localStorage.getItem('bamufate_comments') || '[]'); }
  catch { return []; }
}
function saveComments(c) { localStorage.setItem('bamufate_comments', JSON.stringify(c)); }
function postCommentCount(id) {
  return getComments().filter(c => c.postId === String(id)).length;
}


// ── Build card ────────────────────────────────────────────────
function buildCard(post) {
  const cat        = CATEGORY[post.category] || CATEGORY.other;
  const date       = new Date(post.date).toLocaleDateString('en-RW', { day:'numeric', month:'short', year:'numeric' });
  const confirms   = postTestimonies(post);
  const comments   = postCommentCount(post.id);
  const voted      = hasVoted(post.id);

  const card = document.createElement('article');
  card.className = 'card';
  card.onclick   = () => openPost(String(post.id));

  card.innerHTML = `
    <div class="card-top">
      <div class="card-avatar">${(post.scammerName || '?')[0].toUpperCase()}</div>
      <div class="card-meta">
        <span class="card-name">${escHtml(post.scammerName || 'Unknown')}</span>
        <span class="card-phone">${escHtml(post.phone || '—')}</span>
      </div>
      <span class="card-badge ${cat.color}">${cat.label}</span>
    </div>
    <div class="card-footer">
      <span class="card-province">📍 ${escHtml(post.province || '—')}</span>
      <span class="card-date">${date}</span>
    </div>
    <div class="card-actions">
      <button class="card-act ${voted ? 'card-act-voted' : ''}"
        onclick="event.stopPropagation(); confirmReport('${post.id}')"
        title="${voted ? 'Already confirmed' : 'Confirm this scammer'}">
        👍 <span>${confirms}</span>
      </button>
      <button class="card-act"
        onclick="event.stopPropagation(); openPost('${post.id}', true)"
        title="View comments">
        💬 <span>${comments}</span>
      </button>
      <span class="card-view-link">${t('viewDetails')} →</span>
    </div>
  `;
  return card;
}

function escHtml(str) {
  return String(str)
    .replace(/&/g,'&amp;').replace(/</g,'&lt;')
    .replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}


// ── Filter & sort ─────────────────────────────────────────────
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
    posts.sort((a, b) => postTestimonies(b) - postTestimonies(a));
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


// ── Render posts ──────────────────────────────────────────────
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


// ── Load feed ─────────────────────────────────────────────────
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
    const params = new URLSearchParams({ page: ++currentPage, limit: PAGE_SIZE,
      ...(q && { search: q }), ...(cat && { category: cat }) });
    const res  = await fetch(`/api/posts?${params}`);
    if (!res.ok) throw new Error();
    const data = await res.json();
    allPosts   = [...allPosts, ...(data.posts ?? [])];
    hasMore    = allPosts.length < (data.total ?? 0);
    renderPosts(getFiltered());
    document.getElementById('loadMoreWrap').style.display = hasMore ? 'flex' : 'none';
  } catch {
    hasMore = false;
    document.getElementById('loadMoreWrap').style.display = 'none';
  }
  isLoading = false;
}

function updateStrip(total, scammers) {
  const tEl = document.getElementById('stripTotal');
  const sEl = document.getElementById('stripScammers');
  if (total    != null) tEl.textContent = `${total} raporo`;
  if (scammers != null) sEl.textContent = `${scammers} abanyerere`;
}


// ── Header video ──────────────────────────────────────────────
function applyHeaderVideo() {
  const url = localStorage.getItem('headerVideoUrl');
  const vid = document.getElementById('headerVideo');
  if (!vid) return;
  if (url) { vid.src = url; vid.classList.add('active'); }
  else     { vid.src = ''; vid.classList.remove('active'); }
}


// ── Check a scammer (right sidebar) ──────────────────────────
function checkScammer() {
  const input  = document.getElementById('scammerCheckInput');
  const result = document.getElementById('scammerCheckResult');
  const q = (input?.value || '').trim().toLowerCase();
  if (!q) {
    result.innerHTML = '<p style="color:#94a3b8;font-size:0.8rem;">Enter a name or phone number above.</p>';
    return;
  }
  const all = [...getApprovedLocalReports(), ...DEMO_POSTS];
  const matches = all.filter(r => [r.scammerName, r.phone].join(' ').toLowerCase().includes(q));
  if (!matches.length) {
    result.innerHTML = `<div style="text-align:center;padding:1rem 0"><div style="font-size:1.5rem">✅</div><p style="font-size:0.8rem;color:#16a34a;font-weight:600;margin-top:0.4rem">No reports found</p><p style="font-size:0.75rem;color:#94a3b8">Not reported in our database.</p></div>`;
    return;
  }
  result.innerHTML = matches.map(r => {
    const cat = CATEGORY[r.category] || CATEGORY.other;
    return `<div style="border:1px solid #fde68a;border-radius:8px;padding:0.75rem;margin-bottom:0.5rem;background:#fffbeb;cursor:pointer" onclick="openPost('${r.id}')">
      <div style="font-weight:700;font-size:0.85rem">${escHtml(r.scammerName)}</div>
      <div style="font-size:0.75rem;color:#64748b;margin:0.2rem 0">${escHtml(r.phone)}</div>
      <span style="display:inline-block;padding:0.15rem 0.5rem;border-radius:6px;font-size:0.7rem;font-weight:700;background:#fee2e2;color:#991b1b">⚠ ${cat.label}</span>
      <div style="font-size:0.72rem;color:#94a3b8;margin-top:0.35rem">${r.province}</div>
    </div>`;
  }).join('');
}


// ════════════════════════════════════════════════════════════
//  CONFIRM (UPVOTE)
// ════════════════════════════════════════════════════════════
function confirmReport(id) {
  if (hasVoted(id)) { feedToast(t('alreadyVoted')); return; }

  addVote(id);
  addExtraConfirm(id);

  // Also persist on the stored report if it exists
  const all = getStoredReports();
  const sr  = all.find(p => String(p.id) === String(id));
  if (sr) { sr.testimonies = (sr.testimonies || 0) + 1; saveStoredReports(all); }

  renderPosts(getFiltered());
  if (currentPostId === String(id)) updateModalConfirm(id);
  feedToast(t('confirmDone'));
}


// ════════════════════════════════════════════════════════════
//  POST DETAIL MODAL
// ════════════════════════════════════════════════════════════
let currentPostId = null;

function injectPostModal() {
  const el = document.createElement('div');
  el.id = 'postModal';
  el.className = 'pm-bg hidden';
  el.onclick = e => { if (e.target === el) closePost(); };
  el.innerHTML = `
    <div class="pm-box">

      <div class="pm-head">
        <div class="pm-head-left">
          <div class="pm-avatar" id="pm-avatar">?</div>
          <div>
            <div class="pm-name"  id="pm-name">—</div>
            <div class="pm-phone" id="pm-phone">—</div>
          </div>
        </div>
        <div class="pm-head-right">
          <span class="card-badge" id="pm-badge"></span>
          <button class="pm-close" onclick="closePost()">✕</button>
        </div>
      </div>

      <div class="pm-body">

        <div class="pm-warn" id="pm-warn">
          ⚠ <span id="pm-warn-text"></span>
        </div>

        <div class="pm-dets" id="pm-dets"></div>

        <div class="pm-sec" id="pm-desc-sec">
          <div class="pm-sec-title">📝 Ibibaye / What happened</div>
          <div class="pm-desc" id="pm-desc-rw"></div>
          <div class="pm-desc hidden" id="pm-desc-en"></div>
          <button class="pm-lang-btn hidden" id="pm-lang-btn" onclick="toggleModalLang()"></button>
        </div>

        <div class="pm-sec">
          <div class="pm-sec-title">👍 Emeza / Confirm this report</div>
          <p class="pm-confirm-sub" id="pm-confirm-sub"></p>
          <div id="pm-confirm-area"></div>
        </div>

        <div class="pm-sec" id="pm-comments-sec">
          <div class="pm-sec-title">
            💬 Ibitekerezo / Comments
            <span class="pm-count" id="pm-cmt-count">(0)</span>
          </div>
          <div id="pm-cmt-list"></div>

          <div class="pm-add-cmt">
            <div class="pm-add-title">Sindika igitekerezo / Add a comment</div>
            <input type="text" id="pm-cmt-name"
              placeholder="Izina ryawe (optional)" maxlength="60" />
            <textarea id="pm-cmt-text" rows="3" maxlength="500"
              placeholder="Sanda inkuru yawe… / Share your experience…"></textarea>
            <button class="pm-post-btn" onclick="submitComment()">
              Post Comment / Ohereza
            </button>
          </div>
        </div>

      </div>
    </div>
  `;
  document.body.appendChild(el);
}

function openPost(id, scrollToComments) {
  // Find in allPosts or search localStorage + demo
  let post = allPosts.find(p => String(p.id) === String(id));
  if (!post) {
    const all = [...getApprovedLocalReports(), ...DEMO_POSTS];
    post = all.find(p => String(p.id) === String(id));
  }
  if (!post) return;

  currentPostId = String(id);
  const cat  = CATEGORY[post.category] || CATEGORY.other;
  const date = new Date(post.date).toLocaleDateString('en-RW', { day:'numeric', month:'short', year:'numeric' });

  // Header
  document.getElementById('pm-avatar').textContent = (post.scammerName || '?')[0].toUpperCase();
  document.getElementById('pm-name').textContent   = post.scammerName  || 'Unknown';
  document.getElementById('pm-phone').textContent  = post.phone        || '—';
  const badge = document.getElementById('pm-badge');
  badge.textContent = cat.label;
  badge.className   = `card-badge ${cat.color}`;

  // Warning
  document.getElementById('pm-warn-text').textContent = currentLang === 'en'
    ? `This person has been reported as a scammer in ${post.province || 'Rwanda'}.`
    : `Uyu muntu yavuzwe nk'umunyerere mu ${post.province || 'Rwanda'}.`;

  // Detail tiles
  const confirms = postTestimonies(post);
  document.getElementById('pm-dets').innerHTML = `
    <div class="pm-det"><span class="pm-det-lbl">${currentLang==='en'?'Province':'Intara'}</span><span>${escHtml(post.province||'—')}</span></div>
    <div class="pm-det"><span class="pm-det-lbl">${currentLang==='en'?'Scam type':'Ubwoko'}</span><span>${cat.label}</span></div>
    <div class="pm-det"><span class="pm-det-lbl">${currentLang==='en'?'Reported':'Itariki'}</span><span>${date}</span></div>
    <div class="pm-det"><span class="pm-det-lbl">${currentLang==='en'?'Confirmed by':'Bemeje'}</span><span>${confirms} 👤</span></div>
  `;

  // Description
  const hasRw = !!(post.description);
  const hasEn = !!(post.descriptionEn);
  const descSec = document.getElementById('pm-desc-sec');

  if (!hasRw && !hasEn) {
    descSec.style.display = 'none';
  } else {
    descSec.style.display = '';
    document.getElementById('pm-desc-rw').textContent = post.description    || '';
    document.getElementById('pm-desc-en').textContent = post.descriptionEn || '';
    const langBtn = document.getElementById('pm-lang-btn');
    if (hasRw && hasEn) {
      langBtn.classList.remove('hidden');
      // Show current language version
      if (currentLang === 'en') {
        document.getElementById('pm-desc-rw').classList.add('hidden');
        document.getElementById('pm-desc-en').classList.remove('hidden');
        langBtn.textContent = 'Kinyarwanda';
      } else {
        document.getElementById('pm-desc-rw').classList.remove('hidden');
        document.getElementById('pm-desc-en').classList.add('hidden');
        langBtn.textContent = 'English';
      }
    } else {
      langBtn.classList.add('hidden');
      document.getElementById('pm-desc-rw').classList.toggle('hidden', !hasRw);
      document.getElementById('pm-desc-en').classList.toggle('hidden', !hasEn);
    }
  }

  // Confirm sub-text
  document.getElementById('pm-confirm-sub').textContent = currentLang === 'en'
    ? 'Has this person scammed you or someone you know? Click to confirm.'
    : 'Uyu muntu yakubeshye cyangwa ni we wabeshye umuntu uzi? Kanda kwemeza.';

  updateModalConfirm(id);
  renderComments(id);

  document.getElementById('postModal').classList.remove('hidden');
  document.body.style.overflow = 'hidden';

  if (scrollToComments) {
    setTimeout(() => {
      document.getElementById('pm-comments-sec')?.scrollIntoView({ behavior:'smooth', block:'start' });
    }, 120);
  }
}

function closePost() {
  document.getElementById('postModal').classList.add('hidden');
  document.body.style.overflow = '';
  currentPostId = null;
}

function updateModalConfirm(id) {
  const post     = allPosts.find(p => String(p.id) === String(id)) || { id, testimonies: 0 };
  const confirms = postTestimonies(post);
  const voted    = hasVoted(id);
  const area     = document.getElementById('pm-confirm-area');
  if (!area) return;

  if (voted) {
    area.innerHTML = `
      <div class="pm-voted">
        ✅ ${currentLang==='en'?'You confirmed this report':'Wemeje raporo iyi'}
        <span style="color:#64748b;font-weight:400"> — ${confirms} ${currentLang==='en'?'total confirmations':'kwemeza'}</span>
      </div>`;
  } else {
    area.innerHTML = `
      <button class="pm-confirm-btn" onclick="confirmReport('${id}')">
        👍 ${currentLang==='en'?`Confirm this scammer (${confirms} confirmed)`:`Emeza umunyerere uyu (${confirms} bemeje)`}
      </button>`;
  }
}

function toggleModalLang() {
  const rw  = document.getElementById('pm-desc-rw');
  const en  = document.getElementById('pm-desc-en');
  const btn = document.getElementById('pm-lang-btn');
  const showRw = !rw.classList.contains('hidden');
  rw.classList.toggle('hidden', showRw);
  en.classList.toggle('hidden', !showRw);
  btn.textContent = showRw ? 'Kinyarwanda' : 'English';
}


// ════════════════════════════════════════════════════════════
//  COMMENTS
// ════════════════════════════════════════════════════════════
function renderComments(postId) {
  const list  = getComments().filter(c => c.postId === String(postId));
  const listEl= document.getElementById('pm-cmt-list');
  const cntEl = document.getElementById('pm-cmt-count');
  if (!listEl) return;

  cntEl.textContent = `(${list.length})`;

  if (!list.length) {
    listEl.innerHTML = `<p class="pm-no-cmt">${t('noComments')}</p>`;
    return;
  }

  listEl.innerHTML = list.map(c => {
    const d = new Date(c.date).toLocaleDateString('en-RW', { day:'numeric', month:'short', year:'numeric' });
    return `
      <div class="pm-cmt-item">
        <div class="pm-cmt-head">
          <span class="pm-cmt-author">${escHtml(c.name || 'Anonymous')}</span>
          <span class="pm-cmt-date">${d}</span>
        </div>
        <p class="pm-cmt-text">${escHtml(c.text)}</p>
      </div>`;
  }).join('');
}

function submitComment() {
  if (!currentPostId) return;
  const name = document.getElementById('pm-cmt-name').value.trim();
  const text = document.getElementById('pm-cmt-text').value.trim();

  if (!text) { feedToast(t('writeFirst')); return; }

  const comment = {
    id:     Date.now().toString(36) + Math.random().toString(36).slice(2, 5),
    postId: currentPostId,
    name,
    text,
    date:   new Date().toISOString(),
  };

  const comments = getComments();
  comments.push(comment);
  saveComments(comments);

  document.getElementById('pm-cmt-name').value = '';
  document.getElementById('pm-cmt-text').value = '';

  renderComments(currentPostId);
  renderPosts(getFiltered());   // refresh comment counts on cards
  feedToast(t('commentPosted'));
}


// ── Simple toast for feed actions ────────────────────────────
function feedToast(msg) {
  let wrap = document.getElementById('feedToast');
  if (!wrap) {
    wrap = document.createElement('div');
    wrap.id = 'feedToast';
    wrap.style.cssText = 'position:fixed;bottom:1.75rem;left:50%;transform:translateX(-50%);z-index:500;display:flex;flex-direction:column;align-items:center;gap:0.5rem;pointer-events:none';
    document.body.appendChild(wrap);
  }
  const el = document.createElement('div');
  el.style.cssText = 'background:#0f172a;color:white;padding:0.65rem 1.35rem;border-radius:999px;font-size:0.85rem;font-weight:600;box-shadow:0 4px 20px rgba(0,0,0,0.25);white-space:nowrap;animation:feedToastIn 0.2s ease;';
  el.textContent = msg;
  wrap.appendChild(el);
  setTimeout(() => el.remove(), 2800);
}


// ── Boot ──────────────────────────────────────────────────────
injectPostModal();
applyHeaderVideo();
loadFeed();
