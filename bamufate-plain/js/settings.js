// ════════════════════════════════════════════════════════════
//  BAMUFATE — settings.js
//  Loaded by every public page. Reads design + site settings
//  from localStorage and injects them so admin changes apply
//  site-wide without touching the CSS files.
// ════════════════════════════════════════════════════════════

(function () {
  // ── Design (CSS injection) ──────────────────────────────────
  try {
    const d = JSON.parse(localStorage.getItem('bamufate_design') || 'null');
    if (d) {
      let css = '';

      if (d.primaryColor) {
        css += `
          .nav-logo { color: ${d.primaryColor} !important; }
          .nav-active { color: ${d.primaryColor} !important; border-bottom-color: ${d.primaryColor} !important; }
          .nav-links a:hover { color: ${d.primaryColor} !important; }
          .lang-btn { color: ${d.primaryColor} !important; border-color: ${d.primaryColor}55 !important; background: ${d.primaryColor}12 !important; }
          .btn-secondary { color: ${d.primaryColor} !important; }
          .btn-secondary:hover { background: ${d.primaryColor}12 !important; }
        `;
      }

      if (d.navBg) {
        css += `nav { background: ${d.navBg} !important; }\n`;
      }

      if (d.accentColor) {
        css += `
          .btn-primary { background: ${d.accentColor} !important; }
          .btn-report-nav { background: ${d.accentColor} !important; }
          .btn-primary:hover, .btn-report-nav:hover { filter: brightness(0.88); }
        `;
      }

      if (d.bgColor) {
        css += `body { background: ${d.bgColor} !important; }\n`;
      }

      if (d.cardBg) {
        css += `.card, .step-card, .form-section, .report-form .form-section { background: ${d.cardBg} !important; }\n`;
      }

      if (d.footerBg) {
        css += `footer { background: ${d.footerBg} !important; }\n`;
      }

      if (d.heroGradientStart || d.heroGradientEnd) {
        const s = d.heroGradientStart || '#1A3C6E';
        const e = d.heroGradientEnd   || '#15305a';
        css += `
          .hero, .feed-header, .report-header, .contact-header {
            background: linear-gradient(135deg, ${s} 0%, ${e} 100%) !important;
          }
          .stats-bar { background: linear-gradient(135deg, ${s} 0%, ${e} 100%) !important; }
        `;
      }

      if (d.borderRadius !== undefined) {
        const r = parseInt(d.borderRadius);
        css += `
          .card, .step-card, .form-section { border-radius: ${r}px !important; }
          .btn-primary, .btn-secondary, .btn-report-nav { border-radius: ${Math.min(r, 12)}px !important; }
          input, select, textarea { border-radius: ${Math.min(r, 10)}px !important; }
        `;
      }

      if (d.fontFamily && d.fontFamily !== 'default') {
        const fontMap = {
          serif:   '"Georgia", "Times New Roman", serif',
          mono:    '"Courier New", monospace',
          rounded: '"Nunito", "Segoe UI Rounded", "Segoe UI", sans-serif',
          classic: '"Helvetica Neue", Helvetica, Arial, sans-serif',
        };
        const ff = fontMap[d.fontFamily] || d.fontFamily;
        css += `body, input, select, textarea, button { font-family: ${ff} !important; }\n`;
      }

      if (d.cardShadow) {
        const shadows = {
          none:   'none',
          subtle: '0 1px 3px rgba(0,0,0,0.06)',
          medium: '0 4px 12px rgba(0,0,0,0.1)',
          strong: '0 8px 24px rgba(0,0,0,0.15)',
        };
        css += `.card, .step-card { box-shadow: ${shadows[d.cardShadow] || 'none'} !important; }\n`;
      }

      if (css.trim()) {
        const el = document.createElement('style');
        el.id = 'bm-design-override';
        el.textContent = css;
        document.head.appendChild(el);
      }
    }
  } catch (e) {}

  // ── Site content + maintenance ─────────────────────────────
  document.addEventListener('DOMContentLoaded', function () {
    try {
      const s = JSON.parse(localStorage.getItem('bamufate_site') || 'null');
      if (!s) return;

      // Maintenance mode (skip on admin page)
      if (s.maintenanceMode && !location.pathname.includes('admin')) {
        document.body.innerHTML = `
          <div style="display:flex;align-items:center;justify-content:center;min-height:100vh;
            font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;
            text-align:center;background:#f8fafc;padding:2rem;">
            <div>
              <div style="font-size:4rem;margin-bottom:1rem">🔧</div>
              <h1 style="color:#1A3C6E;font-size:1.75rem;margin-bottom:0.75rem">Under Maintenance</h1>
              <p style="color:#64748b;font-size:1rem;max-width:420px;margin:0 auto;line-height:1.6">
                ${s.maintenanceMessage || "We'll be back soon. Thank you for your patience."}
              </p>
              <p style="margin-top:2rem;font-size:0.8rem;color:#94a3b8">
                <a href="admin.html" style="color:#1A3C6E;">Admin access</a>
              </p>
            </div>
          </div>`;
        return;
      }

      // Brand name
      if (s.siteName) {
        document.querySelectorAll('.nav-logo').forEach(el => { el.textContent = s.siteName; });
        document.querySelectorAll('.footer-logo').forEach(el => { el.textContent = s.siteName; });
      }

      // Footer
      if (s.footerText) {
        document.querySelectorAll('footer p:not(.copyright)').forEach(el => {
          el.textContent = s.footerText;
        });
      }
      if (s.copyright) {
        document.querySelectorAll('footer .copyright').forEach(el => {
          el.textContent = s.copyright;
        });
      }
    } catch (e) {}
  });
})();
