import fs from "node:fs";
import path from "node:path";

export function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function safeJsonLd(data) {
  return JSON.stringify(data, null, 2).replaceAll("</script", "<\\/script");
}

export function toRootPath(rawPath) {
  if (!rawPath) return "/";
  if (/^(?:https?:|mailto:|tel:|data:|#)/.test(rawPath)) return rawPath;
  return "/" + rawPath.replace(/^\/+/, "");
}

export function resolveNavHref(item, availableRoutes) {
  const href = toRootPath(item.href);
  if (!availableRoutes || /^(?:https?:|mailto:|tel:|data:|#)/.test(href)) {
    return href;
  }
  const routeKey = href.split("#")[0] || "/";
  if (availableRoutes.has(routeKey)) {
    return href;
  }
  return item.fallbackHref ? toRootPath(item.fallbackHref) : "/";
}

export function toAbsoluteUrl(canonicalHost, rawPath) {
  const host = canonicalHost.replace(/\/+$/, "");
  const clean = toRootPath(rawPath);
  if (/^https?:/.test(clean)) return clean;
  return `${host}${clean}`;
}

export function createAssetResolver(repoRoot) {
  function exists(relPath) {
    if (!relPath) return false;
    return fs.existsSync(path.join(repoRoot, relPath.replace(/^\/+/, "")));
  }

  function resolvePath(preferred, fallback) {
    if (exists(preferred)) return toRootPath(preferred);
    if (fallback && exists(fallback)) return toRootPath(fallback);
    return toRootPath(preferred);
  }

  function resolvePicture(spec) {
    const webpExists = spec.webp ? exists(spec.webp) : false;
    const fallbackPath = spec.fallback || spec.src;
    return {
      webp: webpExists ? toRootPath(spec.webp) : null,
      src: toRootPath(fallbackPath),
      width: spec.width,
      height: spec.height,
      alt: spec.alt ?? "",
    };
  }

  function resolveOg(spec, siteDefault) {
    const chosen = spec && spec.src ? spec : siteDefault;
    return {
      src: toRootPath(chosen.src),
      width: chosen.width || 1200,
      height: chosen.height || 630,
      alt: chosen.alt || siteDefault.alt,
      mime: chosen.src.endsWith(".jpg") || chosen.src.endsWith(".jpeg") ? "image/jpeg" : "image/png",
    };
  }

  return { exists, resolvePath, resolvePicture, resolveOg };
}

export function renderPicture(imgSpec, options = {}) {
  const {
    className = "",
    loading = "lazy",
    fetchpriority = "",
    decoding = "async",
    sizes = "",
  } = options;
  const clsAttr = className ? ` class="${escapeHtml(className)}"` : "";
  const fpAttr = fetchpriority ? ` fetchpriority="${escapeHtml(fetchpriority)}"` : "";
  const sizesAttr = sizes ? ` sizes="${escapeHtml(sizes)}"` : "";
  const imgTag = `<img${clsAttr} src="${escapeHtml(imgSpec.src)}" alt="${escapeHtml(imgSpec.alt)}" width="${escapeHtml(imgSpec.width)}" height="${escapeHtml(imgSpec.height)}" loading="${escapeHtml(loading)}" decoding="${escapeHtml(decoding)}"${fpAttr}>`;
  if (imgSpec.webp) {
    return `<picture><source srcset="${escapeHtml(imgSpec.webp)}"${sizesAttr} type="image/webp">${imgTag}</picture>`;
  }
  return imgTag;
}

export function renderBadge(badge, darkSurface = false) {
  if (!badge || !badge.label) return "";
  const variant = darkSurface ? "dark" : badge.variant || "context";
  return `<span class="badge badge-${escapeHtml(variant)}">${escapeHtml(badge.label)}</span>`;
}

export function renderLink(link, className = "") {
  const href = toRootPath(link.href);
  const isExternal = Boolean(link.external) || /^https?:\/\//.test(href);
  const cls = className ? ` class="${escapeHtml(className)}"` : "";
  const rel = isExternal ? ` rel="noopener noreferrer"` : "";
  const suffix = isExternal ? ` <span aria-hidden="true">&#8599;</span>` : "";
  return `<a${cls} href="${escapeHtml(href)}"${rel}>${escapeHtml(link.label)}${suffix}</a>`;
}
