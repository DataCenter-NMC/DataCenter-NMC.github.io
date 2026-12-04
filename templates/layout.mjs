import { renderHead } from "./head.mjs";
import { renderHeader } from "./header.mjs";
import { renderFooter } from "./footer.mjs";
import { escapeHtml } from "./helpers.mjs";

export function renderDocument({
  site,
  pageMeta,
  routePath,
  noIndex = false,
  jsonLd,
  resolver,
  availableRoutes,
  bodyHtml,
}) {
  const head = renderHead({ site, pageMeta, routePath, noIndex, jsonLd, resolver });
  const header = renderHeader({ site, routePath, resolver, availableRoutes });
  const footer = renderFooter({ site, resolver, availableRoutes });

  return `<!DOCTYPE html>
<html lang="en" class="no-js">
${head}
<body data-route="${escapeHtml(routePath)}">
  ${header}
  <main id="main-content" tabindex="-1">
    ${bodyHtml}
  </main>
  ${footer}
</body>
</html>
`
    .split("\n")
    .map((line) => line.trimEnd())
    .join("\n");
}
