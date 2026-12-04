import { escapeHtml, renderLink, renderPicture, resolveNavHref } from "./helpers.mjs";

export function renderFooter({ site, resolver, availableRoutes }) {
  const footerLogo = resolver.resolvePicture(site.assets.footerLogo);
  const columnsHtml = site.footer.columns
    .map(
      (col) => `<div class="footer-col">
        <h2>${escapeHtml(col.heading)}</h2>
        <ul>
          ${col.links
            .map((link) => `<li>${renderLink({ ...link, href: resolveNavHref(link, availableRoutes) })}</li>`)
            .join("")}
        </ul>
      </div>`
    )
    .join("");

  return `<footer class="site-footer dark-surface">
    <div class="shell footer-shell">
      <div class="footer-top">
        <div class="footer-identity">
          ${renderPicture(footerLogo, { loading: "lazy", decoding: "async" })}
          <p class="footer-tagline">${escapeHtml(site.footer.tagline)}</p>
          <p class="footer-entity">
            Part of <a href="${escapeHtml(site.institution.nmcUrl)}" rel="noopener noreferrer">${escapeHtml(site.institution.nmcName)}</a>;
            collaborating with <a href="${escapeHtml(site.institution.foundationUrl)}" rel="noopener noreferrer">${escapeHtml(site.institution.foundationName)}</a>.
          </p>
        </div>
        <nav class="footer-nav" aria-label="Footer">
          ${columnsHtml}
        </nav>
      </div>
      <div class="footer-bottom">
        <p class="footer-note">${escapeHtml(site.footer.disclaimer)}</p>
        <div class="footer-meta">
          <a href="#top">Back to top &#8593;</a>
          <span>&copy; ${escapeHtml(String(site.copyrightYear || 2026))} ${escapeHtml(site.parentName)}</span>
        </div>
      </div>
    </div>
  </footer>`;
}
