import { escapeHtml, safeJsonLd, toAbsoluteUrl, toRootPath } from "./helpers.mjs";

export function renderHead({ site, pageMeta, routePath, noIndex = false, jsonLd, resolver }) {
  const versionToken = site.dateModified.replaceAll("-", "");
  const canonicalUrl = toAbsoluteUrl(site.canonicalHost, routePath);
  const og = resolver.resolveOg(pageMeta.ogImage, site.assets.defaultOg);
  const ogAbs = toAbsoluteUrl(site.canonicalHost, og.src);
  const faviconPath = resolver.resolvePath(site.assets.favicon.src, site.assets.favicon.legacyFallback);
  const ogTitle = pageMeta.ogTitle || pageMeta.title;
  const ogDesc = pageMeta.ogDescription || pageMeta.description;
  const robots = noIndex
    ? "noindex, follow"
    : "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1";

  return `<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="color-scheme" content="light">
  <meta name="theme-color" content="#F4F1EA">
  <meta name="description" content="${escapeHtml(pageMeta.description)}">
  <meta name="google-site-verification" content="${escapeHtml(site.googleSiteVerification)}">
  <meta name="robots" content="${escapeHtml(robots)}">
  ${noIndex ? "" : `<link rel="canonical" href="${escapeHtml(canonicalUrl)}">`}
  <meta property="og:type" content="${escapeHtml(pageMeta.ogType || "website")}">
  <meta property="og:locale" content="en_US">
  <meta property="og:site_name" content="${escapeHtml(site.siteName)}">
  <meta property="og:url" content="${escapeHtml(canonicalUrl)}">
  <meta property="og:title" content="${escapeHtml(ogTitle)}">
  <meta property="og:description" content="${escapeHtml(ogDesc)}">
  <meta property="og:image" content="${escapeHtml(ogAbs)}">
  <meta property="og:image:secure_url" content="${escapeHtml(ogAbs)}">
  <meta property="og:image:type" content="${escapeHtml(og.mime)}">
  <meta property="og:image:width" content="${escapeHtml(og.width)}">
  <meta property="og:image:height" content="${escapeHtml(og.height)}">
  <meta property="og:image:alt" content="${escapeHtml(og.alt)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeHtml(ogTitle)}">
  <meta name="twitter:description" content="${escapeHtml(ogDesc)}">
  <meta name="twitter:image" content="${escapeHtml(ogAbs)}">
  <meta name="twitter:image:alt" content="${escapeHtml(og.alt)}">
  <title>${escapeHtml(pageMeta.title)}</title>
  <link rel="icon" href="${escapeHtml(faviconPath)}" type="image/png">
  <link rel="apple-touch-icon" href="${escapeHtml(faviconPath)}">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500;600&amp;family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;0,6..72,600;1,6..72,400&amp;family=Plus+Jakarta+Sans:wght@400;500;600;700&amp;display=swap" rel="stylesheet">
  <script>document.documentElement.classList.replace("no-js","js");</script>
  <link rel="stylesheet" href="${escapeHtml(toRootPath(`styles.css?v=${versionToken}`))}">
  <link rel="stylesheet" href="/assets/institute/institute.css?v=${versionToken}">
  <script src="${escapeHtml(toRootPath(`script.js?v=${versionToken}`))}" defer></script>
  <script type="application/ld+json">
${safeJsonLd(jsonLd)}
  </script>
</head>`;
}
