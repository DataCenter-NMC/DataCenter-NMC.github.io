import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createAssetResolver, toAbsoluteUrl, toRootPath } from "../templates/helpers.mjs";
import { buildRouteJsonLd } from "../templates/jsonld.mjs";
import { renderInstituteHome } from "../templates/institute.mjs";
import { renderDocument } from "../templates/layout.mjs";
import {
  renderCollaborate,
  renderDiagnosticOdyssey,
  renderImmunogenomics,
  renderNewsIndex,
  renderNewsTopx,
  renderNotFound,
  renderPeople,
  renderPetEnigma,
  renderPublications,
  renderResearchIndex,
} from "../templates/pages.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, "..");
const CONTENT_DIR = path.join(REPO_ROOT, "content");
const CHECK_MODE = process.argv.includes("--check");

function readJson(filename) {
  const full = path.join(CONTENT_DIR, filename);
  if (!fs.existsSync(full)) return null;
  return JSON.parse(fs.readFileSync(full, "utf8"));
}

function writeOrCheck(relPath, nextContent, diffs) {
  const fullPath = path.join(REPO_ROOT, relPath);
  if (CHECK_MODE) {
    const existing = fs.existsSync(fullPath) ? fs.readFileSync(fullPath, "utf8") : null;
    if (existing !== nextContent) {
      diffs.push(relPath);
    }
    return;
  }
  fs.mkdirSync(path.dirname(fullPath), { recursive: true });
  fs.writeFileSync(fullPath, nextContent, "utf8");
}

function buildSitemapXml(site, indexedRoutes, resolver) {
  const host = site.canonicalHost.replace(/\/+$/, "");
  const entries = indexedRoutes
    .map((route) => {
      const loc = toAbsoluteUrl(host, route.routePath);
      const images = (route.images || [])
        .map((img) => {
          const resolved = resolver.resolvePath(img.src, img.legacyFallback);
          return `    <image:image>
      <image:loc>${toAbsoluteUrl(host, resolved)}</image:loc>
      <image:title>${img.title.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")}</image:title>
    </image:image>`;
        })
        .join("\n");
      return `  <url>
    <loc>${loc}</loc>
    <lastmod>${site.dateModified}</lastmod>${images ? `\n${images}` : ""}
  </url>`;
    })
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset
  xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
  xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"
>
${entries}
</urlset>
`;
}

function buildRobotsTxt(site) {
  const host = site.canonicalHost.replace(/\/+$/, "");
  return `User-agent: *
Allow: /

Sitemap: ${host}/sitemap.xml
`;
}

function main() {
  const site = readJson("site.json");
  if (!site) {
    console.error("Missing required content/site.json");
    process.exit(1);
  }

  const resolver = createAssetResolver(REPO_ROOT);
  const diffs = [];
  const builtRoutes = [];
  const indexedRoutes = [];

  const routeDefinitions = [
    {
      contentFile: "home.json",
      outputFile: "index.html",
      routePath: "/",
      routeKind: "home",
      indexed: true,
      getMeta: (d) => d.meta,
      getExtra: () => ({}),
      getImages: (d) => [
        {
          src: site.assets.logo.fallback,
          legacyFallback: site.assets.logo.legacyFallback,
          title: `${site.siteName} emblem`,
        },
        ...(d.peoplePreview?.members || []).map((m) => ({
          src: m.image.fallback,
          legacyFallback: m.image.legacyFallback,
          title: m.name,
        })),
      ],
      renderBody: (d) => renderInstituteHome(d, readJson("publications.json")),
    },
    {
      contentFile: "research.json",
      outputFile: "research/index.html",
      routePath: "/research/",
      routeKind: "research",
      indexed: true,
      getMeta: (d) => d.meta,
      getExtra: (d) => ({
        breadcrumbs: [
          { name: "Home", path: "/" },
          { name: "Research", path: "/research/" },
        ],
        programs: d.programs,
      }),
      renderBody: (d) => renderResearchIndex(site, d, resolver),
    },
    {
      contentFile: "diagnostic-odyssey.json",
      outputFile: "research/diagnostic-odyssey/index.html",
      routePath: "/research/diagnostic-odyssey/",
      routeKind: "diagnostic-odyssey",
      indexed: true,
      getMeta: (d) => d.meta,
      getExtra: () => ({
        breadcrumbs: [
          { name: "Home", path: "/" },
          { name: "Research", path: "/research/" },
          { name: "Diagnostic Odyssey", path: "/research/diagnostic-odyssey/" },
        ],
      }),
      getImages: (d) => [
        { src: d.liveScreenshots.desktop.fallback, title: "Diagnostic Odyssey desktop application view" },
        { src: d.architectureDiagram.src, title: "Diagnostic Odyssey evidence architecture schematic" },
      ],
      renderBody: (d) => renderDiagnosticOdyssey(site, d, resolver),
    },
    {
      contentFile: "immunogenomics.json",
      outputFile: "research/comparative-immunogenomics/index.html",
      routePath: "/research/comparative-immunogenomics/",
      routeKind: "immunogenomics",
      indexed: true,
      getMeta: (d) => d.meta,
      getExtra: () => ({
        breadcrumbs: [
          { name: "Home", path: "/" },
          { name: "Research", path: "/research/" },
          { name: "Comparative Immunogenomics", path: "/research/comparative-immunogenomics/" },
        ],
      }),
      getImages: (d) =>
        (d.figures || [])
          .filter((f) => resolver.exists(f.src))
          .map((f) => ({ src: f.src, title: f.title })),
      renderBody: (d) => renderImmunogenomics(site, d, resolver),
    },
    {
      contentFile: "pet-enigma.json",
      outputFile: "research/pet-enigma-workflow/index.html",
      routePath: "/research/pet-enigma-workflow/",
      routeKind: "pet-enigma",
      indexed: true,
      getMeta: (d) => d.meta,
      getExtra: () => ({
        breadcrumbs: [
          { name: "Home", path: "/" },
          { name: "Research", path: "/research/" },
          { name: "PET & Spatial Workflow", path: "/research/pet-enigma-workflow/" },
        ],
      }),
      getImages: (d) => [{ src: d.diagram.src, title: "Quantitative PET and spatial transcriptomics pipeline" }],
      renderBody: (d) => renderPetEnigma(site, d, resolver),
    },
    {
      contentFile: "publications.json",
      outputFile: "publications/index.html",
      routePath: "/publications/",
      routeKind: "publications",
      indexed: true,
      getMeta: (d) => d.meta,
      getExtra: () => ({
        breadcrumbs: [
          { name: "Home", path: "/" },
          { name: "Publications", path: "/publications/" },
        ],
      }),
      renderBody: (d) => renderPublications(site, d, resolver),
    },
    {
      contentFile: "news.json",
      outputFile: "news/index.html",
      routePath: "/news/",
      routeKind: "news",
      indexed: true,
      getMeta: (d) => d.index.meta,
      getExtra: () => ({
        breadcrumbs: [
          { name: "Home", path: "/" },
          { name: "News", path: "/news/" },
        ],
      }),
      renderBody: (d) => renderNewsIndex(site, d, resolver),
    },
    {
      contentFile: "news.json",
      outputFile: "news/topx-phase-2-diagnostic-odyssey/index.html",
      routePath: "/news/topx-phase-2-diagnostic-odyssey/",
      routeKind: "news-topx",
      indexed: true,
      getMeta: (d) => ({ ...d.topxArticle.meta, ogType: "article" }),
      getExtra: (d) => ({
        breadcrumbs: [
          { name: "Home", path: "/" },
          { name: "News", path: "/news/" },
          { name: "TOPx Phase 2", path: "/news/topx-phase-2-diagnostic-odyssey/" },
        ],
        headline: d.topxArticle.header.title,
        datePublished: d.topxArticle.header.datePublished,
      }),
      renderBody: (d) => renderNewsTopx(site, d, resolver),
    },
    {
      contentFile: "people.json",
      outputFile: "people/index.html",
      routePath: "/people/",
      routeKind: "people",
      indexed: true,
      getMeta: (d) => d.meta,
      getExtra: () => ({
        breadcrumbs: [
          { name: "Home", path: "/" },
          { name: "People", path: "/people/" },
        ],
      }),
      getImages: (d) =>
        (d.members || []).map((m) => ({
          src: m.image.fallback,
          legacyFallback: m.image.legacyFallback,
          title: m.name,
        })),
      renderBody: (d) => renderPeople(site, d, resolver),
    },
    {
      contentFile: "collaborate.json",
      outputFile: "collaborate/index.html",
      routePath: "/collaborate/",
      routeKind: "collaborate",
      indexed: true,
      getMeta: (d) => d.meta,
      getExtra: () => ({
        breadcrumbs: [
          { name: "Home", path: "/" },
          { name: "Collaborate", path: "/collaborate/" },
        ],
      }),
      renderBody: (d) => renderCollaborate(site, d, resolver),
    },
  ];

  const availableRoutes = new Set(["/"]);
  const loadedEntries = [];
  for (const def of routeDefinitions) {
    const data = readJson(def.contentFile);
    if (!data) continue;
    availableRoutes.add(def.routePath);
    loadedEntries.push({ def, data });
  }

  for (const { def, data } of loadedEntries) {
    const pageMeta = def.getMeta(data);
    const extra = def.getExtra(data);
    const jsonLd = buildRouteJsonLd({
      site,
      routePath: def.routePath,
      pageMeta,
      routeKind: def.routeKind,
      resolver,
      extra,
    });
    const html = renderDocument({
      site,
      pageMeta,
      routePath: def.routePath,
      noIndex: false,
      jsonLd,
      resolver,
      availableRoutes,
      bodyHtml: def.renderBody(data),
      instituteData: { evidenceLayers: readJson("diagnostic-odyssey.json").evidenceLayers.map(({title}) => ({title})) },
    });
    writeOrCheck(def.outputFile, html, diffs);
    builtRoutes.push(def.outputFile);
    if (def.indexed) {
      indexedRoutes.push({
        routePath: def.routePath,
        images: def.getImages ? def.getImages(data) : [],
      });
    }
  }

  // Always build 404.html & robots.txt from site.json
  const nfMeta = {
    title: site.notFound.title,
    description: site.notFound.description,
    ogTitle: site.notFound.title,
    ogDescription: site.notFound.description,
  };
  const nfJsonLd = buildRouteJsonLd({
    site,
    routePath: "/404.html",
    pageMeta: nfMeta,
    routeKind: "404",
    resolver,
  });
  const nfHtml = renderDocument({
    site,
    pageMeta: nfMeta,
    routePath: "/404.html",
    noIndex: true,
    jsonLd: nfJsonLd,
    resolver,
    availableRoutes,
    bodyHtml: renderNotFound(site, availableRoutes),
  });
  writeOrCheck("404.html", nfHtml, diffs);
  builtRoutes.push("404.html");

  writeOrCheck("robots.txt", buildRobotsTxt(site), diffs);

  // Only regenerate sitemap.xml when home.json is present (so M1 staged state does not break baseline index.html sync)
  if (indexedRoutes.length > 0 && builtRoutes.includes("index.html")) {
    writeOrCheck("sitemap.xml", buildSitemapXml(site, indexedRoutes, resolver), diffs);
  }

  if (CHECK_MODE) {
    if (diffs.length) {
      console.error(`Build check failed; out-of-sync files:\n${diffs.join("\n")}`);
      process.exit(1);
    }
    console.log(`Build check passed (${builtRoutes.length} active HTML routes in sync).`);
    return;
  }

  console.log(`Built ${builtRoutes.length} route(s): ${builtRoutes.join(", ")}`);
}

main();
