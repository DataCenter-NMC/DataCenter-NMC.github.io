import { renderWalkthrough } from "./institute.mjs";
import {
  escapeHtml,
  renderBadge,
  renderLink,
  renderPicture,
  resolveNavHref,
  toRootPath,
} from "./helpers.mjs";

function renderBreadcrumbs(trail) {
  if (!trail || !trail.length) return "";
  const items = trail
    .map((crumb, idx) => {
      const isLast = idx === trail.length - 1;
      return isLast
        ? `<li aria-current="page">${escapeHtml(crumb.name)}</li>`
        : `<li><a href="${escapeHtml(toRootPath(crumb.path))}">${escapeHtml(crumb.name)}</a></li>`;
    })
    .join("");
  return `<nav class="breadcrumbs" aria-label="Breadcrumb"><ol>${items}</ol></nav>`;
}

export function renderResearchIndex(site, data) {
  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "Research", path: "/research/" },
  ];
  const programsHtml = data.programs
    .map(
      (prog) => `<article class="portfolio-row">
        <figure class="study-illustration"><canvas aria-hidden="true"></canvas><figcaption>Conceptual illustration</figcaption></figure>
        <div class="portfolio-row-meta">
          ${renderBadge(prog.badge)}
          <span class="mono-meta">${escapeHtml(prog.category)}</span>
        </div>
        <div class="portfolio-row-body">
          <h3><a href="${escapeHtml(toRootPath(prog.href))}">${escapeHtml(prog.title)}</a></h3>
          <p>${escapeHtml(prog.summary)}</p>
          <ul class="cap-tags">${prog.specs.map((s) => `<li>${escapeHtml(s)}</li>`).join("")}</ul>
        </div>
        <div class="portfolio-row-action">
          <a class="text-link" href="${escapeHtml(toRootPath(prog.href))}">${escapeHtml(prog.linkLabel)} <span aria-hidden="true">&#8594;</span></a>
        </div>
      </article>`
    )
    .join("");

  const capsHtml = data.capabilities.items
    .map(
      (cap) => `<article class="cap-detail-card" id="${escapeHtml(cap.id)}">
        <span class="card-number">${escapeHtml(cap.number)}</span>
        <h3>${escapeHtml(cap.title)}</h3>
        <p>${escapeHtml(cap.summary)}</p>
        <ul class="cap-tags">${cap.methods.map((m) => `<li>${escapeHtml(m)}</li>`).join("")}</ul>
        ${cap.specialty ? `<div class="cap-specialty" id="${escapeHtml(cap.specialty.id)}">
          <h4>${escapeHtml(cap.specialty.title)}</h4>
          <p>${escapeHtml(cap.specialty.summary)}</p>
        </div>` : ""}
        ${
          cap.relatedLinks?.length
            ? `<div class="cap-related-links">${cap.relatedLinks
                .map((l) => `<a class="text-link" href="${escapeHtml(toRootPath(l.href))}">${escapeHtml(l.label)} <span aria-hidden="true">&#8594;</span></a>`)
                .join("")}</div>`
            : ""
        }
      </article>`
    )
    .join("");

  return `
    <section class="page-hero" id="top">
      <div class="shell">
        ${renderBreadcrumbs(breadcrumbs)}
        <p class="eyebrow">${escapeHtml(data.header.eyebrow)}</p>
        <h1>Three ways to study disease.</h1>
        <p class="hero-lead">${escapeHtml(data.header.lead)}</p>
      </div>
    </section>

    <section class="section section-paper-soft">
      <div class="shell">
        <div class="section-head">
          <p class="section-label">Active Programs &amp; Workflows</p>
          <div>
            <h2>From public-data prototypes to open computational studies.</h2>
            <p>Each initiative is labeled by its publication status, provenance, and validation stage.</p>
          </div>
        </div>
        <div class="portfolio-rows institute-collection">${programsHtml}</div>
      </div>
    </section>

    <section class="section">
      <div class="shell">
        <div class="section-head">
          <p class="section-label">${escapeHtml(data.capabilities.eyebrow)}</p>
          <div>
            <h2>${escapeHtml(data.capabilities.heading)}</h2>
            <p>${escapeHtml(data.capabilities.lead)}</p>
          </div>
        </div>
        <div class="cap-detail-grid">${capsHtml}</div>
      </div>
    </section>
  `;
}

function renderEvidenceLinks(items) {
  return items.map((item) => `<li class="evidence-link-item">
        <span class="mono-meta">${escapeHtml(item.role)}</span>
        ${renderLink({ label: item.label, href: item.href, external: true }, "text-link")}
      </li>`).join("");
}

export function renderDiagnosticOdyssey(site, data, resolver) {
  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "Research", path: "/research/" },
    { name: "Diagnostic Odyssey", path: "/research/diagnostic-odyssey/" },
  ];
  const banner = data.branding?.banner ? resolver.resolvePicture(data.branding.banner) : null;
  const diagramSrc = toRootPath(data.architectureDiagram.src);
  const exhibit = data.spendingExhibit;
  const position = (value) => (100 * value / exhibit.axisMaximum).toFixed(2);
  const billions = (value) => `$${value.toFixed(1)}B`;
  const spendingRows = exhibit.rows.map((row) => `
    <li>
      <h4>${escapeHtml(row.label)}</h4>
      <p><strong>${billions(row.estimate)}</strong> <span>95% CI ${billions(row.low)}–${billions(row.high)}</span></p>
      <div class="spending-track" aria-hidden="true" style="--low: ${position(row.low)}%; --high: ${position(row.high)}%; --point: ${position(row.estimate)}%">
        <span class="spending-interval"></span>
        <span class="spending-point"></span>
      </div>
      ${renderLink({
        label: row.sourceLabel,
        href: `https://diagnostic-odyssey-psi.vercel.app/burden#burden-measure-${row.measureId}`,
        external: true,
      }, "text-link")}
    </li>
  `).join("");

  const layersHtml = data.evidenceLayers
    .map(
      (layer) => `<article class="evidence-layer-card">
        <div class="evidence-layer-head">
          ${renderBadge(layer.badge)}
          <span class="mono-meta">${escapeHtml(layer.source)}</span>
        </div>
        <h3>${escapeHtml(layer.title)}</h3>
        <p class="evidence-scope">${escapeHtml(layer.scope)}</p>
      </article>`
    )
    .join("");

  const officialLinksHtml = renderEvidenceLinks(data.evidenceLinks.slice(0, 4));
  const linksHtml = renderEvidenceLinks(data.evidenceLinks.slice(4));

  return `
    <section class="page-hero dark-surface" id="top">
      <div class="shell">
        ${renderBreadcrumbs(breadcrumbs)}
        <div class="case-hero-meta">
          <p class="eyebrow">${escapeHtml(data.header.eyebrow)}</p>
          ${renderBadge(data.header.badge, true)}
        </div>
        <h1>${escapeHtml(data.header.heading)}</h1>
        <p class="hero-lead">${escapeHtml(data.header.lead)}</p>
        <blockquote class="verbatim-attribution">
          <p>${escapeHtml(data.header.attributionVerbatim)}</p>
          <footer>Announcement date: ${escapeHtml(data.header.announcementDate)}</footer>
        </blockquote>
        <div class="hero-actions">
          <a class="button button-light" href="https://diagnostic-odyssey-psi.vercel.app/" rel="noopener noreferrer">Launch live application &#8599;</a>
          <a class="button button-ghost-dark" href="/news/topx-phase-2-diagnostic-odyssey/">Read TOPx Phase 2 announcement</a>
        </div>
      </div>
    </section>

    <section class="section" id="demonstration">
      <div class="shell">
        <h2>From survey evidence to pilot planning.</h2>
        ${renderWalkthrough()}
        <details><summary>Earlier interface captures</summary>
          ${Object.values(data.liveScreenshots).filter(shot => typeof shot === "object").map(shot => `<figure>${renderPicture(resolver.resolvePicture(shot), { loading: "lazy", decoding: "async" })}</figure>`).join("")}
        </details>
      </div>
    </section>

    <section class="section">
      <div class="shell split-editorial">
        <div>
          <p class="section-label">Public-Health Context</p>
          <h2>${escapeHtml(data.problem.heading)}</h2>
          ${data.problem.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join("")}
        </div>
        ${banner ? `<figure class="editorial-figure">${renderPicture(banner, { loading: "eager", decoding: "async" })}<figcaption>Diagnostic Odyssey visual identity staged for the 2026 HHS TOPx Tech Sprint.</figcaption></figure>` : ""}
      </div>
    </section>

    <section class="section section-paper-soft" id="prototype-facts" aria-labelledby="prototype-facts-heading">
      <div class="shell">
        <div class="section-head">
          <p class="section-label">Prototype facts</p>
          <div>
            <h2 id="prototype-facts-heading">National estimates, state context, and pilot scenarios</h2>
          </div>
        </div>
        <div class="evidence-layers-grid">${layersHtml}</div>
        <div class="split-editorial prototype-methods" id="methods">
          <figure class="evidence-layer-card spending-exhibit">
            <figcaption>
              <h3>${escapeHtml(exhibit.heading)}</h3>
              <p>${escapeHtml(exhibit.population)}</p>
            </figcaption>
            <p class="mono-meta" aria-hidden="true">Dot = estimate · Line = 95% confidence interval</p>
            <ul class="spending-estimates">${spendingRows}</ul>
            <div class="spending-scale mono-meta" aria-hidden="true">
              <span>$0B</span><span>$${exhibit.axisMaximum / 3}B</span><span>$${exhibit.axisMaximum * 2 / 3}B</span><span>$${exhibit.axisMaximum}B</span>
            </div>
            <p>${escapeHtml(exhibit.interpretation)}</p>
          </figure>
          <div>
            <h3>${escapeHtml(data.surveyMethods.heading)}</h3>
            ${data.surveyMethods.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join("")}
            <ul class="bullet-list">
              ${data.surveyMethods.links.map((link) => `<li>${renderLink({ ...link, external: true }, "text-link")}</li>`).join("")}
            </ul>
          </div>
        </div>
        <figure class="diagram-frame" id="workflow">
          <a class="figure-zoom-link" href="${escapeHtml(diagramSrc)}" target="_blank" rel="noopener noreferrer" aria-label="Enlarge Diagnostic Odyssey system architecture diagram (SVG)">
            <img src="${escapeHtml(diagramSrc)}" alt="${escapeHtml(data.architectureDiagram.alt)}" width="${escapeHtml(data.architectureDiagram.width)}" height="${escapeHtml(data.architectureDiagram.height)}" loading="lazy" decoding="async">
          </a>
          <figcaption>
            <p class="figure-caption-text">${escapeHtml(data.architectureDiagram.caption)}</p>
            <p class="figure-meta-links">
              <span class="mono-meta">Original schematic (SVG)</span>
              <span class="figure-action-links">
                <a class="figure-enlarge-link" href="${escapeHtml(diagramSrc)}" target="_blank" rel="noopener noreferrer" aria-label="Enlarge figure: Diagnostic Odyssey system architecture diagram (SVG)">Enlarge figure <span aria-hidden="true">&#8599;</span></a>
              </span>
            </p>
          </figcaption>
        </figure>
      </div>
    </section>



    <section class="section section-paper-deep">
      <div class="shell split-editorial">
        <div>
          <p class="section-label">Governance &amp; Scope</p>
          <h2>${escapeHtml(data.validationOutlook.heading)}</h2>
          ${data.validationOutlook.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join("")}
          <ul class="bullet-list">
            ${data.validationOutlook.boundaries.map((b) => `<li>${escapeHtml(b)}</li>`).join("")}
          </ul>
          <h3>AI use and review</h3>
          <p>${escapeHtml(data.validationOutlook.reviewTransparency)}</p>
        </div>
        <aside class="evidence-links-box">
          <h3>Official records &amp; public submission</h3>
          <ul class="evidence-links-list">${officialLinksHtml}</ul>
          <h3>Public prototype</h3>
          <ul class="evidence-links-list">${linksHtml}</ul>
        </aside>
      </div>
    </section>
  `;
}

export function renderImmunogenomics(site, data, resolver) {
  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "Research", path: "/research/" },
    { name: "Comparative Immunogenomics", path: "/research/comparative-immunogenomics/" },
  ];

  const cohortsHtml = data.cohorts
    .map(
      (c) => `<tr>
        <td><code>${escapeHtml(c.accession)}</code></td>
        <td>${escapeHtml(c.condition)}</td>
        <td>${escapeHtml(c.modality)}</td>
        <td>${escapeHtml(c.sampleSummary)}</td>
      </tr>`
    )
    .join("");

  const licensing = data.header.licensing;
  const figuresHtml = data.figures
    .filter((fig) => resolver.exists(fig.src))
    .map((fig) => {
      const figUrl = toRootPath(fig.src);
      const pinnedSourceUrl = fig.repoPath
        ? `${data.header.repoUrl}/blob/${data.header.commitSha}/${fig.repoPath}`
        : data.header.repoUrl;
      const licenseLinks = licensing
        ? `
              <a href="${escapeHtml(licensing.ccByUrl)}" target="_blank" rel="noopener noreferrer">CC BY 4.0 <span aria-hidden="true">&#8599;</span></a>
              <a href="${escapeHtml(licensing.figureLicenseUrl)}" target="_blank" rel="noopener noreferrer">Figure license terms (${escapeHtml(licensing.commitSha.slice(0, 7))}) <span aria-hidden="true">&#8599;</span></a>`
        : "";
      return `<figure class="study-figure">
        <a class="figure-zoom-link" href="${escapeHtml(figUrl)}" target="_blank" rel="noopener noreferrer" aria-label="Enlarge ${escapeHtml(fig.title)} (full-resolution PNG)">
          <img src="${escapeHtml(figUrl)}" alt="${escapeHtml(fig.alt)}" width="${escapeHtml(fig.width)}" height="${escapeHtml(fig.height)}" loading="lazy" decoding="async">
        </a>
        <figcaption>
          <p class="figure-caption-text"><strong>${escapeHtml(fig.title)}</strong> — ${escapeHtml(fig.caption)}</p>
          <p class="figure-meta-links">
            <span class="mono-meta">${escapeHtml(fig.attribution || fig.statusNote || "Open reproducible study (not peer-reviewed)")}</span>
            <span class="figure-action-links">
              <a class="figure-enlarge-link" href="${escapeHtml(figUrl)}" target="_blank" rel="noopener noreferrer" aria-label="Enlarge ${escapeHtml(fig.title)} (full-resolution PNG)">Enlarge figure <span aria-hidden="true">&#8599;</span></a>
              <a href="${escapeHtml(pinnedSourceUrl)}" target="_blank" rel="noopener noreferrer">Pinned source (${escapeHtml(data.header.commitSha.slice(0, 7))}) <span aria-hidden="true">&#8599;</span></a>${licenseLinks}
            </span>
          </p>
        </figcaption>
      </figure>`;
    })
    .join("");

  return `
    <section class="page-hero" id="top">
      <div class="shell">
        ${renderBreadcrumbs(breadcrumbs)}
        <div class="case-hero-meta">
          <p class="eyebrow">${escapeHtml(data.header.eyebrow)}</p>
          ${renderBadge(data.header.badge)}
        </div>
        <h1>Comparing immune responses in COVID-19 and MS.</h1>
        <p class="hero-lead">${escapeHtml(data.header.lead)}</p>
        ${
          data.header.contributorByline
            ? `<p class="contributor-byline">${escapeHtml(data.header.contributorByline.prefix)}<a href="${escapeHtml(toRootPath(data.header.contributorByline.href))}">${escapeHtml(data.header.contributorByline.name)}</a>${escapeHtml(data.header.contributorByline.suffix || "")}</p>`
            : ""
        }
        <nav class="contents" aria-label="On this page"><a href="#design">Study cohorts ↓</a><a href="#findings">Findings ↓</a><a href="#interpretation">Interpretation ↓</a></nav>
        <div class="status-callout">
          <p>${escapeHtml(data.header.statusNotice)}</p>
          <p class="mono-meta">Pinned scientific revision: <code>${escapeHtml(data.header.commitSha)}</code></p>
          ${
            licensing
              ? `<p class="mono-meta">${escapeHtml(licensing.scopeSummary)} <a href="${escapeHtml(licensing.softwareLicenseUrl)}" target="_blank" rel="noopener noreferrer">MIT software license &#8599;</a> · <a href="${escapeHtml(licensing.figureLicenseUrl)}" target="_blank" rel="noopener noreferrer">CC BY 4.0 figure terms &#8599;</a></p>`
              : ""
          }
        </div>
        <div class="hero-actions">
          <a class="button button-primary" href="${escapeHtml(data.header.repoUrl)}" rel="noopener noreferrer">View GitHub repository &#8599;</a>
          ${data.header.reportLinks.map((l) => renderLink({ ...l, external: true }, "text-link")).join("")}
        </div>
      </div>
    </section>

    <section class="section section-paper-soft">
      <div class="shell">
        <div class="section-head">
          <p class="section-label">Audited Cohorts</p>
          <div>
            <h2>${escapeHtml(data.cohortSummaryHeading)}</h2>
            <p>${escapeHtml(data.cohortSummaryLead)}</p>
          </div>
        </div>
        <p class="table-scroll-cue">Scroll horizontally to view all cohort columns <span aria-hidden="true">&#8594;</span></p>
        <section class="table-wrap" id="design" tabindex="0" aria-label="Audited study cohorts">
          <table class="data-table">
            <thead>
              <tr>
                <th scope="col">Accession</th>
                <th scope="col">Condition</th>
                <th scope="col">Modality</th>
                <th scope="col">Audited Design</th>
              </tr>
            </thead>
            <tbody>${cohortsHtml}</tbody>
          </table>
        </section>
        <div class="hero-actions">
          ${data.cohortSources.map((link) => renderLink({ ...link, external: true }, "text-link")).join("")}
        </div>
      </div>
    </section>

    <section class="section">
      <div class="shell">
        <div class="section-head">
          <p class="section-label">Study findings</p>
          <div>
            <h2>${escapeHtml(data.findings.heading)}</h2>
            <p>The complete analysis and remaining figures are in the pinned research reports above.</p>
          </div>
        </div>
        <ul class="figure-key-notes bullet-list">
          ${data.findings.items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}
        </ul>
        <div class="figures-stack" id="findings">${figuresHtml}</div>
      </div>
    </section>

    <section class="section section-paper-deep">
      <div class="shell split-editorial">
        <div>
          <p class="section-label">Methodological Discipline</p>
          <h2 id="interpretation">${escapeHtml(data.findingsAndCaveats.heading)}</h2>
          <ul class="bullet-list">
            ${data.findingsAndCaveats.methodsSummary.map((m) => `<li>${escapeHtml(m)}</li>`).join("")}
          </ul>
        </div>
        <div>
          <h3>Modality &amp; Concordance Caveats</h3>
          <ul class="bullet-list">
            ${data.findingsAndCaveats.modalityCaveats.map((c) => `<li>${escapeHtml(c)}</li>`).join("")}
          </ul>
        </div>
      </div>
    </section>
  `;
}

export function renderPetEnigma(site, data) {
  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "Research", path: "/research/" },
    { name: "PET & Spatial Workflow", path: "/research/pet-enigma-workflow/" },
  ];
  const stagesHtml = data.stages
    .map(
      (s) => `<li class="pipeline-step-row">
        <span class="mono-meta">${escapeHtml(s.number)} · ${escapeHtml(s.tool)}</span>
        <div>
          <h3>${escapeHtml(s.title)}</h3>
          <p>${escapeHtml(s.description)}</p>
        </div>
      </li>`
    )
    .join("");

  return `
    <section class="page-hero" id="top">
      <div class="shell">
        ${renderBreadcrumbs(breadcrumbs)}
        <div class="case-hero-meta">
          <p class="eyebrow">${escapeHtml(data.header.eyebrow)}</p>
          ${renderBadge(data.header.badge)}
        </div>
        <h1>How do PET measurements compare with gene expression across the brain?</h1>
        <p class="hero-lead">${escapeHtml(data.header.lead)}</p>
        ${
          data.header.contributorByline
            ? `<p class="contributor-byline">${escapeHtml(data.header.contributorByline.prefix)}<a href="${escapeHtml(toRootPath(data.header.contributorByline.href))}">${escapeHtml(data.header.contributorByline.name)}</a>${escapeHtml(data.header.contributorByline.suffix || "")}</p>`
            : ""
        }
        <nav class="contents" aria-label="On this page"><a href="#workflow">See the workflow ↓</a><a href="#stages">Methods and limitations ↓</a></nav>
        <div class="status-callout">
          <p>${escapeHtml(data.header.scopeNotice)}</p>
          <p class="mono-meta">Pinned commit: <code>${escapeHtml(data.header.commitSha)}</code></p>
        </div>
        <div class="hero-actions">
          <a class="button button-primary" href="${escapeHtml(data.header.repoUrl)}/tree/${escapeHtml(data.header.commitSha)}" rel="noopener noreferrer">Inspect pinned workflow &#8599;</a>
        </div>
      </div>
    </section>

    <section class="section section-paper-soft">
      <div class="shell">
        <figure class="diagram-frame" id="workflow">
          <a class="figure-zoom-link" href="${escapeHtml(toRootPath(data.diagram.src))}" target="_blank" rel="noopener noreferrer" aria-label="Enlarge PET and spatial transcriptomics workflow diagram (SVG)">
            <img src="${escapeHtml(toRootPath(data.diagram.src))}" alt="${escapeHtml(data.diagram.alt)}" width="${escapeHtml(data.diagram.width)}" height="${escapeHtml(data.diagram.height)}" loading="eager" decoding="async">
          </a>
          <figcaption>
            <p class="figure-caption-text">${escapeHtml(data.diagram.caption)}</p>
            <p class="figure-meta-links">
              <span class="mono-meta">Original schematic (SVG)</span>
              <span class="figure-action-links">
                <a class="figure-enlarge-link" href="${escapeHtml(toRootPath(data.diagram.src))}" target="_blank" rel="noopener noreferrer" aria-label="Enlarge figure: PET and spatial transcriptomics workflow diagram (SVG)">Enlarge figure <span aria-hidden="true">&#8599;</span></a>
              </span>
            </p>
          </figcaption>
        </figure>
      </div>
    </section>

    <section class="section">
      <div class="shell split-editorial">
        <div>
          <p class="section-label" id="stages">Methodological Stages</p>
          <h2>From regional time-activity curves to spatial gene correlation.</h2>
          <ol class="pipeline-steps-list">${stagesHtml}</ol>
        </div>
        <aside class="boundaries-box">
          <h3>${escapeHtml(data.boundaries.heading)}</h3>
          <ul class="bullet-list">
            ${data.boundaries.items.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}
          </ul>
          <h3>Method sources</h3>
          <ul class="bullet-list">
            ${data.sourceLinks.map((link) => `<li>${renderLink({ ...link, external: true }, "text-link")}</li>`).join("")}
          </ul>
        </aside>
      </div>
    </section>
  `;
}

export function renderPublications(site, data) {
  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "Publications", path: "/publications/" },
  ];
  const pub = data.featured;
  const openHtml = data.openStudies
    .map(
      (study, idx) => `<article class="work-row" data-output="${["prototype", "study", "method"][idx]}">
        <div>${renderBadge(study.badge)}</div>
        <div>
          <h3><a href="${escapeHtml(toRootPath(study.localHref))}">${escapeHtml(study.title)}</a></h3>
          <p>${escapeHtml(study.citation)}</p>
        </div>
        ${study.repoUrl ? `<a class="text-link" href="${escapeHtml(study.repoUrl)}" rel="noopener noreferrer">Repository &#8599;</a>` : study.demoUrl ? `<a class="text-link" href="${escapeHtml(study.demoUrl)}" rel="noopener noreferrer">Prototype &#8599;</a>` : ""}
      </article>`
    )
    .join("");

  const priorHtml = data.priorWork
    .map(
      (item) => `<article class="work-row" data-output="prior">
        <div>
          ${renderBadge(item.badge)}
          <span class="work-person">${escapeHtml(item.person)}</span>
        </div>
        <div>
          <h3><a href="${escapeHtml(item.doiUrl)}" rel="noopener noreferrer">${escapeHtml(item.title)}</a></h3>
          <p>${escapeHtml(item.authors)} · ${escapeHtml(item.venue)} · ${escapeHtml(item.year)} · DOI ${escapeHtml(item.doi)}</p>
        </div>
        <a class="text-link" href="${escapeHtml(item.doiUrl)}" rel="noopener noreferrer">DOI &#8599;</a>
      </article>`
    )
    .join("");

  return `
    <section class="page-hero" id="top">
      <div class="shell">
        ${renderBreadcrumbs(breadcrumbs)}
        <p class="eyebrow">${escapeHtml(data.header.eyebrow)}</p>
        <h1>Publications and research tools.</h1>
        <div class="filters" hidden role="group" aria-label="Filter by output type and provenance"><button type="button" value="all">All outputs</button><button type="button" value="scholarship">Contributor scholarship</button><button type="button" value="prototype">Prototype</button><button type="button" value="study">Open study</button><button type="button" value="method">Contributor method</button><button type="button" value="prior">Prior external work</button><span role="status"></span></div>
        <p class="hero-lead">${escapeHtml(data.header.lead)}</p>
      </div>
    </section>

    <section class="section section-paper-soft">
      <div class="shell">
        <article class="publication-feature" data-output="scholarship">
          <div class="publication-label">
            ${renderBadge(pub.badge)}
            <time datetime="${escapeHtml(pub.datePublished)}">${escapeHtml(pub.year)}</time>
          </div>
          <div class="publication-body">
            <p class="publication-venue">${escapeHtml(pub.venue)}</p>
            <h2><a href="${escapeHtml(pub.fullUrl)}" rel="noopener noreferrer">${escapeHtml(pub.title)}</a></h2>
            <p class="authors">${escapeHtml(pub.authors)} · ${escapeHtml(pub.citation)}</p>
            <p class="provenance-note">${escapeHtml(pub.provenanceNote)}</p>
            <a class="publication-link" href="${escapeHtml(pub.doiUrl)}" rel="noopener noreferrer">DOI ${escapeHtml(pub.doi)} <span aria-hidden="true">&#8599;</span></a>
          </div>
        </article>
      </div>
    </section>

    <section class="section">
      <div class="shell">
        <div class="prior-work-head">
          <div>
            <p class="section-label">Public Research Outputs</p>
            <h2>Prototypes, open studies &amp; contributor methods</h2>
          </div>
          <p>Public prototypes, non-peer-reviewed open studies and reproducible methodological workflows.</p>
        </div>
        <div class="work-list">${openHtml}</div>
      </div>
    </section>

    <section class="section section-paper-deep">
      <div class="shell">
        <div class="prior-work-head">
          <div>
            <p class="section-label">Prior External Scholarship</p>
            <h2>Peer-reviewed articles from prior affiliations</h2>
          </div>
          <p>${escapeHtml(data.priorWorkNote)}</p>
        </div>
        <div class="work-list">${priorHtml}</div>
      </div>
    </section>
  `;
}

export function renderNewsIndex(site, data) {
  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "News", path: "/news/" },
  ];
  const itemsHtml = data.index.items
    .map(
      (item) => `<article class="news-ledger-item">
        <div class="news-ledger-meta">
          <time datetime="${escapeHtml(item.dateIso)}">${escapeHtml(item.date)}</time>
          ${renderBadge(item.badge)}
        </div>
        <div class="news-ledger-body">
          <h2><a href="${escapeHtml(toRootPath(item.href))}">${escapeHtml(item.title)}</a></h2>
          <p>${escapeHtml(item.summary)}</p>
          <a class="text-link" href="${escapeHtml(toRootPath(item.href))}">${escapeHtml(item.linkLabel)} <span aria-hidden="true">&#8594;</span></a>
        </div>
      </article>`
    )
    .join("");

  return `
    <section class="page-hero" id="top">
      <div class="shell">
        ${renderBreadcrumbs(breadcrumbs)}
        <p class="eyebrow">${escapeHtml(data.index.header.eyebrow)}</p>
        <h1>${escapeHtml(data.index.header.heading)}</h1>
        <p class="hero-lead">${escapeHtml(data.index.header.lead)}</p>
      </div>
    </section>
    <section class="section section-paper-soft">
      <div class="shell">
        <div class="news-ledger">${itemsHtml}</div>
      </div>
    </section>
  `;
}

export function renderNewsTopx(site, data) {
  const article = data.topxArticle;
  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "News", path: "/news/" },
    { name: "TOPx Phase 2", path: "/news/topx-phase-2-diagnostic-odyssey/" },
  ];
  const sectionsHtml = article.bodySections
    .map(
      (sec) => `<section class="article-section">
        <h2>${escapeHtml(sec.heading)}</h2>
        ${sec.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join("")}
      </section>`
    )
    .join("");

  const officialLinksHtml = renderEvidenceLinks(article.evidenceLinks.slice(0, 4));
  const linksHtml = renderEvidenceLinks(article.evidenceLinks.slice(4));

  return `
    <article class="news-article">
      <section class="page-hero" id="top">
        <div class="shell">
          ${renderBreadcrumbs(breadcrumbs)}
          <div class="case-hero-meta">
            <p class="eyebrow">${escapeHtml(article.header.eyebrow)}</p>
            ${renderBadge(article.header.badge)}
          </div>
          <h1>Diagnostic Odyssey wins First Place.</h1>
          <p class="article-byline">
            ${article.header.awardDate ? `<span>Award announced <time datetime="${escapeHtml(article.header.awardDate)}">${escapeHtml(article.header.awardDateDisplay)}</time> · </span>` : ""}<span>Published <time datetime="${escapeHtml(article.header.datePublished)}">${escapeHtml(article.header.dateDisplay)}</time></span>
            <span> · ${escapeHtml(article.header.authorLine)}</span>
          </p>
          <blockquote class="verbatim-attribution verbatim-light">
            <p>${escapeHtml(article.attributionVerbatim)}</p>
          </blockquote>
        </div>
      </section>

      <section class="section section-paper-soft">
        <div class="shell article-layout">
          <div class="article-body">
            ${sectionsHtml}
          </div>
          <aside class="evidence-links-box">
            <h2>Official records &amp; public submission</h2>
            <ul class="evidence-links-list">${officialLinksHtml}</ul>
            <h3>Public prototype</h3>
            <ul class="evidence-links-list">${linksHtml}</ul>
            <div class="related-links-block">
              <h3>Related Pages</h3>
              <ul>
                ${article.relatedLinks.map((l) => `<li>${renderLink(l, "text-link")}</li>`).join("")}
              </ul>
            </div>
          </aside>
        </div>
      </section>
    </article>
  `;
}

export function renderPeople(site, data, resolver) {
  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "People", path: "/people/" },
  ];
  const membersHtml = data.members
    .map((member) => {
      const photo = resolver.resolvePicture(member.image);
      const booksHtml = member.books?.length
        ? `<p class="person-books">Books: ${member.books
            .map((b) => `<a href="${escapeHtml(b.href)}" rel="noopener noreferrer">${escapeHtml(b.title)}</a>`)
            .join(" and ")}.</p>`
        : "";
      const contribHtml = member.relatedContributions?.length
        ? `<div class="person-contributions">
            <span class="mono-meta">Related links:</span>
            ${member.relatedContributions.map((c) => renderLink(c)).join(" · ")}
          </div>`
        : "";
      return `<article class="person person-detailed" id="${escapeHtml(member.id)}">
        <div class="person-photo">
          ${renderPicture(photo, { loading: "lazy", decoding: "async" })}
        </div>
        <div class="person-role">
          <span>${escapeHtml(member.role)}</span>
          <span>${escapeHtml(member.discipline)}</span>
        </div>
        <div class="person-bio">
          <h2>${escapeHtml(member.name)}</h2>
          ${member.bioParagraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join("")}
          ${booksHtml}
          <div class="person-links">${member.links.map((l) => renderLink(l)).join("")}</div>
          ${contribHtml}
        </div>
      </article>`;
    })
    .join("");

  return `
    <section class="page-hero" id="top">
      <div class="shell">
        ${renderBreadcrumbs(breadcrumbs)}
        <p class="eyebrow">${escapeHtml(data.header.eyebrow)}</p>
        <h1>Our people.</h1>
        <p class="hero-lead">${escapeHtml(data.header.lead)}</p>
      </div>
    </section>

    <section class="section section-paper-soft">
      <div class="shell">
        <div class="people-list">${membersHtml}</div>
        <aside class="institutional-clarity">
          <h2>Institutional &amp; Team Attribution</h2>
          <p>${escapeHtml(data.institutionalNote)}</p>
        </aside>
      </div>
    </section>
  `;
}

export function renderCollaborate(site, data) {
  const breadcrumbs = [
    { name: "Home", path: "/" },
    { name: "Collaborate", path: "/collaborate/" },
  ];
  const modesHtml = data.modes
    .map(
      (m) => `<article class="collab-mode-card">
        <span class="card-number">${escapeHtml(m.number)}</span>
        <h3>${escapeHtml(m.title)}</h3>
        <p>${escapeHtml(m.summary)}</p>
      </article>`
    )
    .join("");

  const entitiesHtml = data.relationships
    .map(
      (r) => `<article class="entity-card">
        <span class="mono-meta">${escapeHtml(r.role)}</span>
        <h3>${escapeHtml(r.name)}</h3>
        <p>${escapeHtml(r.description)}</p>
        ${renderLink({ label: r.linkLabel, href: r.href, external: true }, "text-link")}
      </article>`
    )
    .join("");

  const inquiry = data.inquiry;
  const inquirySectionHtml = inquiry
    ? `
    <section class="section section-paper-soft" id="${escapeHtml(inquiry.id || "inquiries")}">
      <div class="shell">
        <div class="inquiry-card">
          <p class="section-label">${escapeHtml(inquiry.eyebrow)}</p>
          <h2>${escapeHtml(inquiry.heading)}</h2>
          ${inquiry.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join("")}
          <p>Contact Northern Medical Research Foundation at <a href="mailto:${escapeHtml(inquiry.email)}">${escapeHtml(inquiry.email)}</a> or through its <a href="${escapeHtml(inquiry.contactPageUrl)}" rel="noopener noreferrer">official contact page <span aria-hidden="true">&#8599;</span></a>.</p>
          <div class="inquiry-actions">
            <a class="button button-primary" href="mailto:${escapeHtml(inquiry.email)}">${escapeHtml(inquiry.emailLabel)}</a>
            <a class="text-link" href="${escapeHtml(inquiry.contactPageUrl)}" rel="noopener noreferrer">${escapeHtml(inquiry.contactPageLabel)} <span aria-hidden="true">&#8599;</span></a>
          </div>
          <p class="inquiry-channel-note">${escapeHtml(inquiry.channelNote)}</p>
          <p class="inquiry-privacy-note">${escapeHtml(inquiry.privacyNotice)}</p>
        </div>
      </div>
    </section>`
    : "";

  return `
    <section class="page-hero" id="top">
      <div class="shell">
        ${renderBreadcrumbs(breadcrumbs)}
        <p class="eyebrow">${escapeHtml(data.header.eyebrow)}</p>
        <h1>Work with us.</h1>
        <p class="hero-lead">${escapeHtml(data.header.lead)}</p>
      </div>
    </section>
${inquirySectionHtml}
    <section class="section">
      <div class="shell">
        <div class="section-head">
          <p class="section-label">Collaboration Modes</p>
          <div>
            <h2>How external investigators and health systems partner with us.</h2>
            <p>All translational or data-sharing engagements operate under formal institutional approvals.</p>
          </div>
        </div>
        <div class="collab-modes-grid" id="opportunities">${modesHtml}</div>
      </div>
    </section>

    <section class="section section-paper-soft">
      <div class="shell">
        <div class="section-head">
          <p class="section-label">Division of Expertise</p>
          <div>
            <h2>What each side brings to a study.</h2>
            <p>Clear methodological boundaries from problem framing through external validation.</p>
          </div>
        </div>
        <div class="collab-matrix">
          <div class="matrix-col">
            <h3>Innovation Center Contributes</h3>
            <ul class="bullet-list">${data.matrix.centerContributes.map((i) => `<li>${escapeHtml(i)}</li>`).join("")}</ul>
          </div>
          <div class="matrix-col">
            <h3>Collaborating Partners Contribute</h3>
            <ul class="bullet-list">${data.matrix.partnerContributes.map((i) => `<li>${escapeHtml(i)}</li>`).join("")}</ul>
          </div>
        </div>
      </div>
    </section>

    <section class="section section-paper-deep">
      <div class="shell">
        <div class="section-head">
          <p class="section-label">Institutional Entities</p>
          <div>
            <h2>Verified organizational channels.</h2>
            <p>Legal entities are identified explicitly and never conflated.</p>
          </div>
        </div>
        <div class="entities-grid">${entitiesHtml}</div>
        <aside class="guardrail-box">
          <h3>Research &amp; Privacy Boundary</h3>
          <p>${escapeHtml(data.guardrails)}</p>
        </aside>
      </div>
    </section>
  `;
}

export function renderNotFound(site, availableRoutes) {
  const nf = site.notFound;
  return `
    <section class="page-hero not-found-hero" id="top">
      <div class="shell">
        <p class="eyebrow">${escapeHtml(nf.eyebrow)}</p>
        <h1>${escapeHtml(nf.heading)}</h1>
        <p class="hero-lead">${escapeHtml(nf.lead)}</p>
        <div class="not-found-links">
          ${nf.links
            .map((link, idx) =>
              renderLink(
                { ...link, href: resolveNavHref(link, availableRoutes) },
                idx === 0 ? "button button-primary" : "text-link"
              )
            )
            .join("")}
        </div>
      </div>
    </section>
  `;
}
