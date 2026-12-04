import { escapeHtml, renderPicture, resolveNavHref } from "./helpers.mjs";

function isActiveNavItem(item, routePath) {
  if (routePath === item.href) return true;
  if (item.matchPrefix && routePath.startsWith(item.matchPrefix) && item.href === item.matchPrefix) {
    return routePath === item.href || !["/research/diagnostic-odyssey/"].includes(routePath);
  }
  return false;
}

export function renderHeader({ site, routePath, resolver, availableRoutes }) {
  const logo = resolver.resolvePicture(site.assets.logo);
  const navItems = site.nav
    .map((item) => {
      const active = isActiveNavItem(item, routePath);
      const resolvedHref = resolveNavHref(item, availableRoutes);
      const cls = [item.isCta ? "nav-cta" : "", active ? "is-active" : ""].filter(Boolean).join(" ");
      const clsAttr = cls ? ` class="${escapeHtml(cls)}"` : "";
      const currentAttr = active ? ` aria-current="page"` : "";
      return `<li><a${clsAttr} href="${escapeHtml(resolvedHref)}"${currentAttr}>${escapeHtml(item.label)}</a></li>`;
    })
    .join("");

  return `<a class="skip-link" href="#main-content">Skip to main content</a>
  <header class="site-header" data-header>
    <div class="header-inner">
      <a class="brand" href="/" aria-label="${escapeHtml(site.siteName)} home">
        ${renderPicture(logo, { loading: "eager", decoding: "async" })}
        <span class="brand-name">
          <strong>${escapeHtml(site.shortName)}</strong>
          <span>${escapeHtml(site.parentName)}</span>
        </span>
      </a>
      <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="mobile-nav-dialog" aria-label="Open navigation">
        <span class="nav-toggle-bars" aria-hidden="true"><span></span><span></span><span></span></span>
      </button>
      <nav id="site-nav" class="site-nav" aria-label="Primary">
        <ul>${navItems}</ul>
      </nav>
    </div>
    <span class="scroll-progress" data-scroll-progress aria-hidden="true"></span>
  </header>
  <dialog id="mobile-nav-dialog" class="mobile-nav-dialog" aria-label="Site navigation" closedby="any">
    <div class="mobile-nav-surface">
      <div class="mobile-nav-head">
        <span class="mobile-nav-label">${escapeHtml(site.shortName)} · ${escapeHtml(site.parentName)}</span>
        <button type="button" class="dialog-close" aria-label="Close navigation" autofocus>&#10005;</button>
      </div>
      <ul class="mobile-nav-links">${navItems}</ul>
    </div>
  </dialog>`;
}
