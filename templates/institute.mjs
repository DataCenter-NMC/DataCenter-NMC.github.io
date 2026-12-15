import { escapeHtml } from "./helpers.mjs";
import { panel } from "../assets/institute/evidence.mjs";

const link=(url,label,cls='')=>`<a class="${cls}" href="${url}">${label} <span aria-hidden="true">${url.startsWith('#')?'↓':url.startsWith('https:')?'↗':'→'}</span></a>`
const projects = ['/research/diagnostic-odyssey/', '/research/comparative-immunogenomics/', '/research/pet-enigma-workflow/'];
const names = ['Population health', 'Immunogenomics', 'Neuroimaging'];

export function renderWalkthrough(detail = true) {
  return `<div class="viewer" data-walkthrough="${detail}">
    <div class="guide" role="group" aria-label="Public application sections">
      <a id="burden" href="https://diagnostic-odyssey-psi.vercel.app/burden">Understand burden ↗</a>
      <a id="local-context" href="https://diagnostic-odyssey-psi.vercel.app/local-context">Examine local access ↗</a>
      <a id="pilot" href="https://diagnostic-odyssey-psi.vercel.app/pilot">Plan a pilot ↗</a>
    </div>
    <details><summary>Open original interface captures</summary>
      <ul>${['burden','local-context','pilot'].map((route,i)=>`<li>${['Burden','Local access','Pilot planning'][i]} · <a href="/assets/institute/${route}1440.jpg">Desktop</a> · <a href="/assets/institute/${route}390.jpg">Mobile</a></li>`).join('')}</ul>
    </details>
    <img src="/assets/institute/burden1440.jpg" alt="Diagnostic Odyssey national burden interface" width="1440" height="960" loading="lazy">
    <p>Public prototype · Clinical effectiveness and cost-effectiveness have not been established.</p>
  </div>`;
}

export function renderInstituteHome(home, pubs) {
  const award=home.hero.awardNote
  const papers=[pubs.featured,...pubs.priorWork]
  const topics=['Neuroimaging & AI','Functional MRI','Thoracic imaging']
  return `
    <section class="intro" id="top">
      <div><small>Biomedical data science</small>
        <h1>Understanding<br>disease across<br><em>scales.</em></h1>
        <p>We bring clinicians and data scientists together to investigate how disease affects cells, brains and populations, and to help health systems make better-informed decisions.</p>
        ${link('#work','Explore our research','action')} ${link('#team','Meet our team')}
      </div>
      <figure class="signature">
        <canvas aria-hidden="true"></canvas>
        ${['Populations','Cells','Brain'].map((label,i)=>`<button type="button" hidden aria-pressed="false" aria-controls="insight" aria-label="${label} · ${names[i]}">${label}</button>`).join('')}
        <div id="insight" class="insight" aria-live="polite" hidden></div>
        <figcaption>Explore a scale · Conceptual illustration</figcaption></figure>
    </section>
    <aside><div><small>✦ &nbsp; 2026 TOPx HHS Tech Sprint</small>
      <h2>Diagnostic Odyssey receives a $200,000 First Place prize.</h2>
      <details open><summary>Award and team credits</summary>${award.text}<p>${award.teamNote}</p></details></div>${link(award.href,'Read announcement')}</aside>
    <section class="block night" id="work"><small>Our research</small>
      <h2>Three perspectives on human disease.</h2>
      <div class="observatory">
        <div><div hidden class="choices" role="group" aria-label="Research discipline">${names.map((n,i)=>`<button type="button" aria-controls="question"><span>0${i+1}</span>${n}</button>`).join('')}</div>
        <div id="question" aria-live="polite">${panel(0,projects[0],link)}</div></div>
        <figure><canvas aria-hidden="true"></canvas><figcaption></figcaption></figure>
      </div>
      <noscript>${projects.slice(1).map((url,i)=>`<article>${panel(i+1,url,link)}</article>`).join('')}</noscript>
      <div class="index">${link('/research/','View all research')}</div>
    </section>
    <nav class="research-shortcuts" id="research" aria-label="Research areas">
      ${home.capabilities.items.map(item=>`<a id="${item.id}" href="/research/#${item.id}">${escapeHtml(item.title)} →</a>`).join('')}
    </nav>
    <section class="block feature"><small>Featured innovation · Diagnostic Odyssey</small>
      <h2>From survey evidence to pilot planning.</h2>
      <p>What would it take to run a Long COVID care-navigation pilot?</p>
      ${renderWalkthrough(false)}
    </section>
    <section class="block standards" id="about">
      <h2>How we communicate evidence.</h2>
      <p>Every project identifies its sources, what the methods support and where uncertainty remains.</p>
      <div class="principles">
        <div><h3>Observed evidence</h3><p>Measurements and estimates derived from documented sources.</p>${link('/research/diagnostic-odyssey/#prototype-facts','View data sources')}</div>
        <div><h3>Computational analysis</h3><p>Comparisons and models depend on the study design and analytical assumptions.</p>${link('/research/comparative-immunogenomics/','Explore methods')}</div>
        <div><h3>Planning scenarios</h3><p>Illustrative projections change with assumptions about reach, capacity and cost.</p>${link('/research/diagnostic-odyssey/#pilot','Review assumptions')}</div>
      </div>
      <details><summary>What do the project labels mean?</summary>
        <dl><dt>Public prototype</dt><dd>A working demonstration. Public access does not establish clinical validity.</dd>
        <dt>Open study · Not peer-reviewed</dt><dd>The published analysis has not undergone formal peer review.</dd>
        <dt>Contributor method</dt><dd>A workflow contributed to illustrate an analytical approach.</dd>
        <dt>Contributor scholarship</dt><dd>A contributor’s publication completed independently of the Center.</dd>
        <dt>Prior external work</dt><dd>Research conducted at an earlier affiliation.</dd></dl>
      </details>
    </section>
    <section class="block" id="team"><small>People</small><h2 id="people">Our people.</h2>
      <div class="portraits">${home.peoplePreview.members.map(m=>`<a id="${m.id}" href="/people/#${m.id}"><span class="portrait"><img src="/${m.image.webp}" alt="" width="${m.image.width}" height="${m.image.height}" loading="lazy"></span><div><h3>${m.name}</h3><strong>${m.discipline}</strong><p>${m.role}</p><p>${m.summary}</p><b>View profile →</b></div></a>`).join('')}</div>
      <a class="more" href="/people/">Meet the full team →</a>
    </section>
    <section class="block" id="publications"><small>Publications</small><h2>Selected scholarship.</h2>
      <p>Selected publications by our contributors, including research conducted at prior institutions and independently of the Innovation Center.</p>
      ${papers.map((p,i)=>`<article><div><b>${p.year}</b> · ${escapeHtml(topics[i])}<div>${p.badge.label}</div></div><div><h3><a href="${p.doiUrl}">${p.title}</a></h3><p>${p.authors} · <em>${p.venue}</em></p></div>${link(p.doiUrl,'View publication')}</article>`).join('')}
      ${link('/publications/','All publications','more')}
    </section>
    <section class="block closing"><h2>Work with us.</h2>
      <p>Develop a method with our team, study public data together or propose a clinical pilot.</p>
      ${link('/collaborate/#opportunities','Partnership options')} &nbsp; ${link('/collaborate/#inquiries','Research inquiries')}
    </section>`
}
