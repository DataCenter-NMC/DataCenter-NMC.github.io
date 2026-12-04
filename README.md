# Innovation Center, Northern Medical Center

This repository contains the public static website for **Innovation Center, Northern Medical Center**, served via GitHub Pages at:

<https://datacenter-nmc.github.io/>

The site is intentionally static, analytics-free, and does not collect personal information or personal health information (PHI).

## Institutional Context

- **Innovation Center, Northern Medical Center** is an interdisciplinary data and artificial intelligence research unit within [Northern Medical Center](https://www.northernmedical.org/), with projects conducted in collaboration with [Northern Medical Research Foundation](https://nmresearchfoundation.org/).
- External links, contributor publications, prior external scholarship, and open computational studies are labeled by provenance so scope and attribution remain explicit.

## Architecture & Build

Pages are built from structured JSON data (`content/*.json`) and zero-dependency Node.js 22 ESM templates (`templates/*.mjs`) via `scripts/build.mjs`:

```bash
# Build all HTML routes, sitemap.xml, and robots.txt
node scripts/build.mjs

# Verify generated files match content/*.json and templates/
node scripts/build.mjs --check

# Run link, anchor, JSON-LD, SEO, metadata sync, and disclosure checks
node scripts/validate-site.mjs --require-all-routes --check-build
```

### Local Preview

Serve the repository root over HTTP (`127.0.0.1`) rather than opening files via `file://`, because all internal links and assets use root-relative `/...` paths:

```bash
python3 -m http.server 8080 --bind 127.0.0.1
```

Then visit `http://127.0.0.1:8080/`.

## Search Indexing & Verification

- Canonical origin: `https://datacenter-nmc.github.io/`
- Verification files preserved: `googlec29f557f4f7f060e.html` and the `<meta name="google-site-verification" ...>` tag.
- Release metadata (`dateModified` across JSON-LD, `sitemap.xml` `<lastmod>`, and `?v=YYYYMMDD` cache-busting query strings) is synchronized from `content/site.json`.
- After publishing updates to GitHub Pages, submit or inspect `https://datacenter-nmc.github.io/sitemap.xml` in Google Search Console and Bing Webmaster Tools.
