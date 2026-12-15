import { renderHead } from "./head.mjs";
import { renderHeader } from "./header.mjs";
import { renderFooter } from "./footer.mjs";
import { escapeHtml, safeJsonLd } from "./helpers.mjs";

export function renderDocument({
  site,
  pageMeta,
  routePath,
  noIndex = false,
  jsonLd,
  resolver,
  availableRoutes,
  bodyHtml,
  instituteData,
}) {
  const head = renderHead({ site, pageMeta, routePath, noIndex, jsonLd, resolver });
  const header = renderHeader({ site, routePath, resolver, availableRoutes });
  const footer = renderFooter({ site, resolver, availableRoutes });

  return `<!DOCTYPE html>
<html lang="en" class="no-js">
${head}
<body class="detail" data-route="${escapeHtml(routePath)}">
  ${header}
  <main id="main-content" tabindex="-1"${routePath === "/" ? ' class="d"' : ""}>
    ${bodyHtml}
  </main>
  ${footer}
  ${instituteData ? `<script type="application/json" id="institute-data">${safeJsonLd(instituteData)}</script>
  <script type="module" src="/assets/institute/site.mjs?v=${site.dateModified.replaceAll("-", "")}"></script>` : ""}
</body>
</html>
`
    .split("\n")
    .map((line) => line.trimEnd())
    .join("\n");
}
