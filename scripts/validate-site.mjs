#!/usr/bin/env node
/**
 * Zero-dependency static site validator for Innovation Center, Northern Medical Center.
 *
 * Usage:
 *   node scripts/validate-site.mjs [--require-all-routes] [--check-build]
 */

import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');

const args = new Set(process.argv.slice(2));
const REQUIRE_ALL_ROUTES = args.has('--require-all-routes');
const CHECK_BUILD = args.has('--check-build');

const SITE_ORIGIN = 'https://datacenter-nmc.github.io';
const EXPECTED_GOOGLE_FILE = 'googlec29f557f4f7f060e.html';
const EXPECTED_GOOGLE_FILE_CONTENT = 'google-site-verification: googlec29f557f4f7f060e.html';
const EXPECTED_GOOGLE_META = 'czVfvtwP6A_3j6uPvu6HMptwQSUW8ibi6cMNmSZ-YTg';

const EXPECTED_ALL_ROUTES = [
  'index.html',
  'research/index.html',
  'research/diagnostic-odyssey/index.html',
  'research/comparative-immunogenomics/index.html',
  'research/pet-enigma-workflow/index.html',
  'publications/index.html',
  'news/index.html',
  'news/topx-phase-2-diagnostic-odyssey/index.html',
  'people/index.html',
  'collaborate/index.html',
  '404.html',
];

const LEGACY_HOME_ANCHORS = [
  'top',
  'research',
  'population',
  'imaging',
  'methods',
  'whole-person',
  'work',
  'publications',
  'people',
  'ian-liu',
  'jingduan-yang',
  'shawn-wu',
  'about',
];

const STRUCTURAL_EXCLUSION_PATTERNS = [
  { label: 'private Drive folder URL', regex: /drive\.google\.com\/drive\/folders/i },
  { label: 'private Drive file URL', regex: /drive\.google\.com\/file\/d\//i },
  { label: 'verified-404 lymedisease.org/topx-winners URL', regex: /lymedisease\.org\/topx-winners/i },
  { label: 'obsolete Phase 1 crowdicity URL (communitypage/23500)', regex: /communitypage\/23500/i },
  { label: 'PowerPoint deck reference (.pptx)', regex: /\.pptx\b/i },
  { label: 'external GitHub user-attachments/assets URL', regex: /user-attachments\/assets/i },
  { label: 'personal filesystem path', regex: /(?:\/Users\/[a-z0-9._-]+\/|\/home\/[a-z0-9._-]+\/|C:\\Users\\)/i },
  { label: 'local agent scratch path', regex: /antigravity\/brain/i },
];

const EXTERNAL_DENYLIST_PATH = process.env.SITE_DISCLOSURE_DENYLIST_FILE || '';

const SCANNABLE_EXTENSIONS = new Set([
  '.html',
  '.json',
  '.js',
  '.mjs',
  '.css',
  '.svg',
  '.xml',
  '.md',
  '.txt',
]);

const errors = [];
const warnings = [];

function addError(msg) {
  errors.push(msg);
}

function addWarning(msg) {
  warnings.push(msg);
}

function walkRepo(dir, results = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === '.git') continue;
    const fullPath = path.join(dir, entry.name);
    const relPath = path.relative(REPO_ROOT, fullPath);

    if (entry.name === 'node_modules') {
      addError(`Forbidden directory found in repository: ${relPath}`);
      continue;
    }
    if (entry.name === '.DS_Store') {
      addError(`Forbidden .DS_Store file found in repository: ${relPath}`);
      continue;
    }

    if (entry.isDirectory()) {
      walkRepo(fullPath, results);
    } else if (entry.isFile()) {
      results.push({ fullPath, relPath });
    }
  }
  return results;
}

function discoverHtmlRoutes(allFiles) {
  const htmlFiles = [];
  for (const f of allFiles) {
    if (f.relPath === EXPECTED_GOOGLE_FILE) continue;
    if (f.relPath === 'index.html' || f.relPath === '404.html' || /^[a-z0-9-]+\/(?:[a-z0-9-]+\/)*index\.html$/i.test(f.relPath)) {
      htmlFiles.push(f.relPath);
    }
  }
  return htmlFiles.sort();
}

function routeToUrlPath(relHtmlPath) {
  if (relHtmlPath === 'index.html') return '/';
  if (relHtmlPath === '404.html') return '/404.html';
  return '/' + relHtmlPath.replace(/index\.html$/, '');
}

function parseAttributes(tagText) {
  const attrs = {};
  const attrRegex = /([a-zA-Z_:][-a-zA-Z0-9_:.]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  let match;
  while ((match = attrRegex.exec(tagText)) !== null) {
    const name = match[1].toLowerCase();
    const rawVal = match[2] ?? match[3] ?? match[4] ?? '';
    attrs[name] = rawVal.replaceAll('&amp;', '&');
  }
  return attrs;
}

function collectTags(html, tagName) {
  const regex = new RegExp(`<${tagName}\\b([^>]*)>`, 'gi');
  const out = [];
  let m;
  while ((m = regex.exec(html)) !== null) {
    out.push({ raw: m[0], attrs: parseAttributes(m[1]) });
  }
  return out;
}

function collectIds(html) {
  const ids = new Set();
  for (const m of html.matchAll(/\bid\s*=\s*"([^"]+)"/gi)) {
    ids.add(m[1]);
  }
  for (const m of html.matchAll(/\bid\s*=\s*'([^']+)'/gi)) {
    ids.add(m[1]);
  }
  return ids;
}

function resolveLocalFile(refPath, fromHtmlRel) {
  const clean = refPath.split(/[?#]/)[0];
  if (!clean) return fromHtmlRel;
  if (clean.startsWith('/')) {
    const trimmed = clean.slice(1);
    if (!trimmed) return 'index.html';
    if (trimmed.endsWith('/')) return path.posix.join(trimmed, 'index.html');
    const full = path.join(REPO_ROOT, trimmed);
    if (existsSync(full) && statSync(full).isDirectory()) {
      return path.posix.join(trimmed, 'index.html');
    }
    return trimmed;
  }
  const baseDir = path.posix.dirname(fromHtmlRel);
  const joined = baseDir === '.' ? clean : path.posix.join(baseDir, clean);
  if (joined.endsWith('/')) return path.posix.join(joined, 'index.html');
  const full = path.join(REPO_ROOT, joined);
  if (existsSync(full) && statSync(full).isDirectory()) {
    return path.posix.join(joined, 'index.html');
  }
  return joined;
}

function extractMetaMap(html) {
  const metas = collectTags(html, 'meta');
  const byName = new Map();
  const byProp = new Map();
  for (const m of metas) {
    if (m.attrs.name) byName.set(m.attrs.name.toLowerCase(), m.attrs.content ?? '');
    if (m.attrs.property) byProp.set(m.attrs.property.toLowerCase(), m.attrs.content ?? '');
  }
  return { byName, byProp };
}

function collectJsonLdNodes(parsed) {
  const nodes = [];
  const visit = (item) => {
    if (!item || typeof item !== 'object') return;
    if (Array.isArray(item)) {
      item.forEach(visit);
      return;
    }
    if (item['@type']) nodes.push(item);
    if (Array.isArray(item['@graph'])) item['@graph'].forEach(visit);
  };
  visit(parsed);
  return nodes;
}

function getTypes(node) {
  if (!node['@type']) return [];
  return Array.isArray(node['@type']) ? node['@type'] : [node['@type']];
}

function checkBuildDeterminism() {
  const buildScript = path.join(REPO_ROOT, 'scripts/build.mjs');
  if (!existsSync(buildScript)) {
    addWarning('scripts/build.mjs not present yet; skipping --check-build execution.');
    return;
  }
  try {
    execFileSync(process.execPath, [buildScript, '--check'], { cwd: REPO_ROOT, stdio: 'pipe' });
  } catch (err) {
    const detail = (err.stderr || err.stdout || err.message || '').toString().trim();
    addError(`Build check failed (\`node scripts/build.mjs --check\`): ${detail}`);
  }
}

function main() {
  if (CHECK_BUILD) {
    checkBuildDeterminism();
  }

  const allFiles = walkRepo(REPO_ROOT);
  const htmlRoutes = discoverHtmlRoutes(allFiles);
  const multiPageActive = REQUIRE_ALL_ROUTES || htmlRoutes.some((r) => r.includes('/'));

  if (htmlRoutes.length === 0) {
    addError('No HTML routes discovered in repository root.');
  }

  // 1. Route Completeness
  if (REQUIRE_ALL_ROUTES) {
    for (const expectedRoute of EXPECTED_ALL_ROUTES) {
      if (!existsSync(path.join(REPO_ROOT, expectedRoute))) {
        addError(`Missing required route file (--require-all-routes): ${expectedRoute}`);
      }
    }
  } else if (!existsSync(path.join(REPO_ROOT, 'index.html'))) {
    addError('Missing root index.html');
  }

  // 2. Google verification file & GitHub Pages .nojekyll
  if (!existsSync(path.join(REPO_ROOT, '.nojekyll'))) {
    addError('Missing .nojekyll file at repository root for clean GitHub Pages static serving');
  }
  const googleFilePath = path.join(REPO_ROOT, EXPECTED_GOOGLE_FILE);
  if (!existsSync(googleFilePath)) {
    addError(`Missing Google verification file: ${EXPECTED_GOOGLE_FILE}`);
  } else {
    const content = readFileSync(googleFilePath, 'utf8').trim();
    if (content !== EXPECTED_GOOGLE_FILE_CONTENT) {
      addError(`Google verification file content mismatch in ${EXPECTED_GOOGLE_FILE}`);
    }
  }

  // 3. Determine expected dateModified
  let expectedDateModified = null;
  const siteJsonPath = path.join(REPO_ROOT, 'content/site.json');
  if (existsSync(siteJsonPath)) {
    try {
      const siteJson = JSON.parse(readFileSync(siteJsonPath, 'utf8'));
      expectedDateModified = siteJson.dateModified || siteJson.siteVersion || null;
      if (!expectedDateModified || !/^\d{4}-\d{2}-\d{2}$/.test(expectedDateModified)) {
        addError(`content/site.json must define a valid YYYY-MM-DD dateModified (got: ${expectedDateModified})`);
      }
    } catch (err) {
      addError(`Invalid JSON in content/site.json: ${err.message}`);
    }
  } else if (existsSync(path.join(REPO_ROOT, 'index.html'))) {
    const rootHtml = readFileSync(path.join(REPO_ROOT, 'index.html'), 'utf8');
    expectedDateModified = rootHtml.match(/"dateModified"\s*:\s*"(\d{4}-\d{2}-\d{2})"/)?.[1] ?? null;
    if (!expectedDateModified) {
      addError('Could not determine dateModified from index.html JSON-LD.');
    }
  }
  const expectedAssetVersion = expectedDateModified ? expectedDateModified.replaceAll('-', '') : null;

  // 4. Parse all HTML pages first so cross-page #fragment lookups work
  const pageData = new Map();
  for (const relHtml of htmlRoutes) {
    const fullHtmlPath = path.join(REPO_ROOT, relHtml);
    const html = readFileSync(fullHtmlPath, 'utf8');
    pageData.set(relHtml, {
      html,
      ids: collectIds(html),
      meta: extractMetaMap(html),
      links: collectTags(html, 'link'),
      anchors: collectTags(html, 'a'),
      imgs: collectTags(html, 'img'),
      sources: collectTags(html, 'source'),
      scripts: collectTags(html, 'script'),
    });
  }

  // 5. Validate robots.txt & sitemap.xml
  const robotsPath = path.join(REPO_ROOT, 'robots.txt');
  if (!existsSync(robotsPath)) {
    addError('Missing robots.txt');
  } else {
    const robotsTxt = readFileSync(robotsPath, 'utf8');
    if (!robotsTxt.includes(`${SITE_ORIGIN}/sitemap.xml`)) {
      addError(`robots.txt must reference ${SITE_ORIGIN}/sitemap.xml`);
    }
  }

  const sitemapPath = path.join(REPO_ROOT, 'sitemap.xml');
  const sitemapLocs = new Set();
  if (!existsSync(sitemapPath)) {
    addError('Missing sitemap.xml');
  } else {
    const sitemap = readFileSync(sitemapPath, 'utf8');
    const lastmods = [...sitemap.matchAll(/<lastmod>([^<]+)<\/lastmod>/g)].map((m) => m[1].trim());
    if (lastmods.length === 0) {
      addError('sitemap.xml contains no <lastmod> elements.');
    }
    if (expectedDateModified) {
      for (const lm of lastmods) {
        if (lm !== expectedDateModified) {
          addError(`sitemap.xml <lastmod> (${lm}) does not match expected dateModified (${expectedDateModified})`);
        }
      }
    }

    for (const m of sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)) {
      const loc = m[1].trim();
      if (loc.includes('404.html')) {
        addError(`sitemap.xml must NOT include 404.html (${loc})`);
      }
      if (!loc.startsWith(SITE_ORIGIN)) {
        addError(`sitemap.xml <loc> must use canonical origin ${SITE_ORIGIN}: ${loc}`);
        continue;
      }
      if (loc.endsWith('index.html')) {
        addError(`sitemap.xml <loc> must not end with index.html: ${loc}`);
      }
      sitemapLocs.add(loc);
      const localRel = resolveLocalFile(loc.slice(SITE_ORIGIN.length) || '/', 'index.html');
      if (!existsSync(path.join(REPO_ROOT, localRel))) {
        addError(`sitemap.xml <loc> target missing on disk: ${loc} -> ${localRel}`);
      }
    }

    for (const m of sitemap.matchAll(/<image:loc>([^<]+)<\/image:loc>/g)) {
      const imgLoc = m[1].trim();
      if (!imgLoc.startsWith(SITE_ORIGIN)) {
        addError(`sitemap.xml <image:loc> must use canonical origin ${SITE_ORIGIN}: ${imgLoc}`);
        continue;
      }
      const localImg = imgLoc.slice(SITE_ORIGIN.length).replace(/^\/+/, '');
      if (!existsSync(path.join(REPO_ROOT, localImg))) {
        addError(`sitemap.xml <image:loc> file missing on disk: ${imgLoc} -> ${localImg}`);
      }
    }
  }

  // 6. Validate each HTML page
  const referencedAssets = new Set();
  const recordAssetPath = (rawRef, fromHtmlRel) => {
    if (!rawRef) return;
    let candidate = rawRef.trim();
    if (candidate.startsWith(SITE_ORIGIN)) {
      candidate = candidate.slice(SITE_ORIGIN.length);
    }
    if (/^(?:https?:|mailto:|tel:|data:|javascript:|#)/i.test(candidate)) return;
    const resolved = resolveLocalFile(candidate, fromHtmlRel);
    if (resolved.startsWith('assets/')) {
      referencedAssets.add(resolved);
    }
  };

  for (const [relHtml, data] of pageData.entries()) {
    const is404 = relHtml === '404.html';
    const expectedCanonical = `${SITE_ORIGIN}${routeToUrlPath(relHtml)}`;

    // Google verification meta
    if (relHtml === 'index.html' || multiPageActive) {
      const gMeta = data.meta.byName.get('google-site-verification');
      if (!is404 && gMeta !== EXPECTED_GOOGLE_META) {
        addError(`${relHtml}: missing or mismatched google-site-verification meta tag`);
      }
    }

    // Canonical & robots & sitemap inclusion
    const canonicalLink = data.links.find((l) => (l.attrs.rel || '').toLowerCase().split(/\s+/).includes('canonical'));
    if (is404) {
      const robots = (data.meta.byName.get('robots') || '').toLowerCase();
      if (!robots.includes('noindex') || !robots.includes('follow')) {
        addError('404.html must include <meta name="robots" content="noindex, follow">');
      }
      if (canonicalLink) {
        addWarning('404.html should not declare a canonical URL.');
      }
    } else {
      if (!canonicalLink) {
        addError(`${relHtml}: missing <link rel="canonical">`);
      } else {
        if (canonicalLink.attrs.href !== expectedCanonical) {
          addError(`${relHtml}: canonical (${canonicalLink.attrs.href}) !== expected (${expectedCanonical})`);
        }
        if (canonicalLink.attrs.href?.endsWith('index.html')) {
          addError(`${relHtml}: canonical must not end with index.html (${canonicalLink.attrs.href})`);
        }
      }
      if (!sitemapLocs.has(expectedCanonical)) {
        addError(`${relHtml}: route ${expectedCanonical} is missing from sitemap.xml`);
      }
    }

    // OG / Twitter metadata
    if (!is404) {
      for (const reqProp of ['og:title', 'og:description', 'og:image']) {
        if (!data.meta.byProp.get(reqProp)) {
          addError(`${relHtml}: missing <meta property="${reqProp}">`);
        }
      }
      recordAssetPath(data.meta.byProp.get('og:image'), relHtml);
      recordAssetPath(data.meta.byProp.get('og:image:secure_url'), relHtml);
      recordAssetPath(data.meta.byName.get('twitter:image'), relHtml);
      const twCard = data.meta.byName.get('twitter:card');
      if (!twCard) {
        addError(`${relHtml}: missing <meta name="twitter:card">`);
      }
      if (multiPageActive) {
        if (data.meta.byProp.get('og:image:width') !== '1200' || data.meta.byProp.get('og:image:height') !== '630') {
          addError(`${relHtml}: og:image:width/height must be 1200x630 in multi-page mode`);
        }
        if (!data.meta.byProp.get('og:image:alt')) {
          addError(`${relHtml}: missing og:image:alt`);
        }
        if (twCard !== 'summary_large_image') {
          addError(`${relHtml}: twitter:card must be "summary_large_image" (got "${twCard || ''}")`);
        }
      }
    }

    // Synchronous no-js -> js swap in <head> before styles.css (prevents mobile CLS)
    const headMatch = data.html.match(/<head\b[^>]*>([\s\S]*?)<\/head>/i);
    if (!headMatch) {
      addError(`${relHtml}: missing <head> element`);
    } else {
      const headHtml = headMatch[1];
      const cssPos = headHtml.search(/<link\b[^>]*styles\.css/i);
      let syncSwapIndex = -1;
      for (const sm of headHtml.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
        const sAttrs = parseAttributes(sm[1]);
        if (sAttrs.src || (sAttrs.type || '').toLowerCase() === 'application/ld+json') continue;
        if (/\bno-js\b/.test(sm[2]) && /\bjs\b/.test(sm[2])) {
          syncSwapIndex = sm.index;
          break;
        }
      }
      if (syncSwapIndex === -1) {
        addError(`${relHtml}: <head> missing synchronous inline script replacing no-js with js before styles.css`);
      } else if (cssPos !== -1 && syncSwapIndex > cssPos) {
        addError(`${relHtml}: synchronous no-js -> js script in <head> must appear before styles.css`);
      }
    }

    // Static 4-digit copyright year in <footer> (zero-JS safe)
    const footerMatch = data.html.match(/<footer\b[^>]*>([\s\S]*?)<\/footer>/i);
    if (!footerMatch) {
      addError(`${relHtml}: missing <footer> landmark`);
    } else {
      const footerHtml = footerMatch[1];
      if (/<span\b[^>]*\bdata-year\b[^>]*>\s*<\/span>/i.test(footerHtml)) {
        addError(`${relHtml}: <footer> contains empty <span data-year></span>; static 4-digit year required`);
      }
      const footerText = footerHtml.replace(/<[^>]+>/g, ' ');
      if (!/\b20\d{2}\b/.test(footerText)) {
        addError(`${relHtml}: <footer> missing static 4-digit copyright year`);
      }
    }

    // Scrollable .table-wrap must carry tabindex="0" (WCAG keyboard scrollability)
    for (const wrapTag of [...collectTags(data.html, 'div'), ...collectTags(data.html, 'section')]) {
      const cls = (wrapTag.attrs.class || '').split(/\s+/);
      if (cls.includes('table-wrap') && wrapTag.attrs.tabindex !== '0') {
        addError(`${relHtml}: .table-wrap element must carry tabindex="0" for keyboard scrollability`);
      }
    }

    // CSS/JS cache-busting & root-relative checks
    const cssLinks = data.links.filter((l) => (l.attrs.rel || '').toLowerCase().split(/\s+/).includes('stylesheet') && (l.attrs.href || '').includes('styles.css'));
    if (cssLinks.length === 0) {
      addError(`${relHtml}: missing styles.css stylesheet link`);
    } else if (expectedAssetVersion) {
      for (const css of cssLinks) {
        if (!css.attrs.href.includes(`styles.css?v=${expectedAssetVersion}`)) {
          addError(`${relHtml}: styles.css cache-buster (${css.attrs.href}) does not match v=${expectedAssetVersion}`);
        }
        if ((multiPageActive || is404) && !css.attrs.href.startsWith('/')) {
          addError(`${relHtml}: stylesheet href must be root-relative (/styles.css?v=...), got ${css.attrs.href}`);
        }
      }
    }

    const appScripts = data.scripts.filter((s) => (s.attrs.src || '').includes('script.js'));
    if (appScripts.length === 0) {
      addError(`${relHtml}: missing script.js script tag`);
    } else if (expectedAssetVersion) {
      for (const sc of appScripts) {
        if (!sc.attrs.src.includes(`script.js?v=${expectedAssetVersion}`)) {
          addError(`${relHtml}: script.js cache-buster (${sc.attrs.src}) does not match v=${expectedAssetVersion}`);
        }
        if ((multiPageActive || is404) && !sc.attrs.src.startsWith('/')) {
          addError(`${relHtml}: script.js src must be root-relative (/script.js?v=...), got ${sc.attrs.src}`);
        }
      }
    }

    // Legacy anchors on /
    if (relHtml === 'index.html') {
      for (const anchor of LEGACY_HOME_ANCHORS) {
        if (!data.ids.has(anchor)) {
          addError(`index.html: missing legacy anchor id="${anchor}"`);
        }
      }
    }

    for (const script of data.scripts) recordAssetPath(script.attrs.src, relHtml);
    for (const link of data.links) {
      if (link.attrs.rel === 'stylesheet') recordAssetPath(link.attrs.href, relHtml);
    }

    // Internal links & fragments (<a href>, <link href>)
    const hrefHolders = [
      ...data.anchors.map((a) => ({ kind: 'a', val: a.attrs.href })),
      ...data.links
        .filter((l) => {
          const rel = (l.attrs.rel || '').toLowerCase();
          return !rel.includes('preconnect') && !rel.includes('canonical') && !rel.includes('stylesheet');
        })
        .map((l) => ({ kind: 'link', val: l.attrs.href })),
    ];

    for (const { kind, val } of hrefHolders) {
      if (!val) continue;
      if (/^(?:https?:|mailto:|tel:|data:|javascript:)/i.test(val)) continue;

      if (val.startsWith('#')) {
        const frag = val.slice(1);
        if (frag && !data.ids.has(frag)) {
          addError(`${relHtml}: broken same-page fragment <${kind} href="${val}">`);
        }
        continue;
      }

      recordAssetPath(val, relHtml);

      if ((multiPageActive || is404) && kind === 'a' && !val.startsWith('/')) {
        addError(`${relHtml}: internal <a href="${val}"> must be root-relative when multi-page or 404`);
      }

      const [pathPart, fragPart] = val.split('#');
      const targetFile = resolveLocalFile(pathPart, relHtml);
      if (!existsSync(path.join(REPO_ROOT, targetFile))) {
        addError(`${relHtml}: broken local link <${kind} href="${val}"> -> missing ${targetFile}`);
      } else if (fragPart && pageData.has(targetFile)) {
        if (!pageData.get(targetFile).ids.has(fragPart)) {
          addError(`${relHtml}: broken cross-page fragment <${kind} href="${val}"> (id="${fragPart}" missing in ${targetFile})`);
        }
      }
    }

    // Images: width, height, alt, src, srcset
    for (const img of data.imgs) {
      if (!('alt' in img.attrs)) {
        addError(`${relHtml}: <img> missing alt attribute (${img.attrs.src || 'unknown'})`);
      }
      if (!img.attrs.width || !img.attrs.height) {
        addError(`${relHtml}: <img> missing explicit width/height (${img.attrs.src || 'unknown'})`);
      }
      if (img.attrs.src && !/^(?:https?:|data:)/i.test(img.attrs.src)) {
        if ((multiPageActive || is404) && !img.attrs.src.startsWith('/')) {
          addError(`${relHtml}: <img src="${img.attrs.src}"> must be root-relative`);
        }
        const resolved = resolveLocalFile(img.attrs.src, relHtml);
        recordAssetPath(img.attrs.src, relHtml);
        if (!existsSync(path.join(REPO_ROOT, resolved))) {
          addError(`${relHtml}: missing image file ${img.attrs.src} -> ${resolved}`);
        }
      }
      if (img.attrs.srcset) {
        for (const candidate of img.attrs.srcset.split(',')) {
          const urlPart = candidate.trim().split(/\s+/)[0];
          if (!urlPart || /^(?:https?:|data:)/i.test(urlPart)) continue;
          const resolved = resolveLocalFile(urlPart, relHtml);
          recordAssetPath(urlPart, relHtml);
          if (!existsSync(path.join(REPO_ROOT, resolved))) {
            addError(`${relHtml}: missing img srcset file ${urlPart} -> ${resolved}`);
          }
        }
      }
    }

    // <picture><source srcset>
    for (const srcTag of data.sources) {
      if (!srcTag.attrs.srcset) continue;
      for (const candidate of srcTag.attrs.srcset.split(',')) {
        const urlPart = candidate.trim().split(/\s+/)[0];
        if (!urlPart || /^(?:https?:|data:)/i.test(urlPart)) continue;
        if ((multiPageActive || is404) && !urlPart.startsWith('/')) {
          addError(`${relHtml}: <source srcset="${urlPart}"> must be root-relative`);
        }
        const resolved = resolveLocalFile(urlPart, relHtml);
        recordAssetPath(urlPart, relHtml);
        if (!existsSync(path.join(REPO_ROOT, resolved))) {
          addError(`${relHtml}: missing <source> srcset file ${urlPart} -> ${resolved}`);
        }
      }
    }

    // JSON-LD parsing & schema validation
    const ldBlocks = [...data.html.matchAll(/<script\b[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)];
    if (!is404 && ldBlocks.length === 0) {
      addError(`${relHtml}: missing <script type="application/ld+json">`);
    }
    for (let i = 0; i < ldBlocks.length; i++) {
      let parsed;
      try {
        parsed = JSON.parse(ldBlocks[i][1]);
      } catch (err) {
        addError(`${relHtml}: JSON-LD block #${i + 1} failed JSON.parse: ${err.message}`);
        continue;
      }

      for (const m of ldBlocks[i][1].matchAll(/(?:https:\/\/datacenter-nmc\.github\.io)?\/assets\/[^"'\s)]+/g)) {
        recordAssetPath(m[0], relHtml);
      }

      const nodes = collectJsonLdNodes(parsed);
      for (const node of nodes) {
        const types = getTypes(node);

        if (types.includes('Organization') || types.includes('ResearchOrganization')) {
          if (!node.name || !node.url) {
            addError(`${relHtml}: JSON-LD Organization/ResearchOrganization missing name or url`);
          }
        }
        if (types.includes('WebSite')) {
          if (!node.name || !node.url) {
            addError(`${relHtml}: JSON-LD WebSite missing name or url`);
          }
        }
        if (types.includes('WebPage')) {
          if (!node.name || !node.url) {
            addError(`${relHtml}: JSON-LD WebPage missing name or url`);
          }
          if (!is404 && expectedDateModified && node.dateModified !== expectedDateModified) {
            addError(`${relHtml}: JSON-LD WebPage.dateModified (${node.dateModified ?? 'missing'}) !== ${expectedDateModified}`);
          }
        }
        if (types.includes('BreadcrumbList')) {
          if (!Array.isArray(node.itemListElement) || node.itemListElement.length === 0) {
            addError(`${relHtml}: JSON-LD BreadcrumbList missing non-empty itemListElement`);
          } else {
            for (const item of node.itemListElement) {
              if (item.position == null || !item.name || !item.item) {
                addError(`${relHtml}: JSON-LD BreadcrumbList item missing position, name, or item`);
              }
            }
          }
        }
        if (types.includes('NewsArticle')) {
          if (!node.headline || !node.datePublished || !node.dateModified || (!node.author && !node.publisher)) {
            addError(`${relHtml}: JSON-LD NewsArticle missing headline, datePublished, dateModified, or author/publisher`);
          }
          if (expectedDateModified && node.dateModified !== expectedDateModified) {
            addError(`${relHtml}: JSON-LD NewsArticle.dateModified (${node.dateModified}) !== ${expectedDateModified}`);
          }
        }
        if (types.includes('ScholarlyArticle')) {
          if (!node.headline || !node.author || (!node.url && !node.identifier && !node.sameAs)) {
            addError(`${relHtml}: JSON-LD ScholarlyArticle missing headline, author, or url/identifier`);
          }
        }
      }
    }
  }

  // 6b. CSS zero-JS architecture panel rule & orphaned assets check
  const cssPath = path.join(REPO_ROOT, 'styles.css');
  if (!existsSync(cssPath)) {
    addError('Missing styles.css');
  } else {
    const cssText = readFileSync(cssPath, 'utf8');
    if (!/\.(?:no-js|js)\s+\.arch-panel\[hidden\]/.test(cssText)) {
      addError('styles.css must scope .arch-panel[hidden] hiding to .js (or explicitly override in .no-js) so stages 02-04 remain visible without JS');
    }
    for (const m of cssText.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/gi)) {
      recordAssetPath(m[1], 'index.html');
    }
  }

  // Follow relative static module imports from modules loaded by a page.
  for (const asset of referencedAssets) {
    if (!asset.endsWith('.mjs')) continue;
    const fullPath = path.join(REPO_ROOT, asset);
    if (!existsSync(fullPath)) continue;
    for (const match of readFileSync(fullPath, 'utf8').matchAll(/^import\s+.+?\s+from\s+['"](\.\.?\/[^'"]+)['"]/gm)) {
      recordAssetPath(match[1], asset);
    }
  }
  for (const file of allFiles) {
    if (file.relPath.startsWith('assets/') && !referencedAssets.has(file.relPath)) {
      addError(`Orphaned unreferenced asset under assets/: ${file.relPath}`);
    }
  }

  // 7. Disclosure & Exclusion Scan across all scannable repo files
  let extraDenylist = [];
  if (EXTERNAL_DENYLIST_PATH && existsSync(EXTERNAL_DENYLIST_PATH)) {
    extraDenylist = readFileSync(EXTERNAL_DENYLIST_PATH, 'utf8')
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l && !l.startsWith('#'));
  }

  for (const file of allFiles) {
    const ext = path.extname(file.relPath).toLowerCase();
    if (!SCANNABLE_EXTENSIONS.has(ext)) continue;

    const text = readFileSync(file.fullPath, 'utf8');

    if (file.relPath !== 'scripts/validate-site.mjs') {
      for (const pat of STRUCTURAL_EXCLUSION_PATTERNS) {
        if (pat.regex.test(text)) {
          addError(`Disclosure/exclusion match (${pat.label}) in ${file.relPath}`);
        }
      }
    }

    for (const deny of extraDenylist) {
      if (text.toLowerCase().includes(deny.toLowerCase())) {
        addError(`External denylist match in ${file.relPath}`);
      }
    }
  }

  // Report
  if (warnings.length > 0) {
    for (const w of warnings) {
      console.warn(`WARN: ${w}`);
    }
  }

  if (errors.length > 0) {
    console.error(`\nSite validation failed with ${errors.length} error(s):`);
    for (const e of errors) {
      console.error(`  - ${e}`);
    }
    process.exit(1);
  }

  console.log(
    `Site validation passed (${htmlRoutes.length} route(s), mode=${REQUIRE_ALL_ROUTES ? 'all-routes' : 'active-routes'}).`
  );
}

main();
