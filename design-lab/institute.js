import {arrange} from './details.js'
import {lenses,panel,signature} from './evidence.js'
import {viewer} from './demo.js'
import {draw} from './atlas.js'

const $=s=>document.querySelector(s)
const credential='Ian Liu, MS'
const bios=[
  'Ian works across medical imaging and explainable AI and is recognized by the Center as principal contributor to Diagnostic Odyssey.',
  'Dr. Yang brings a psychiatric and integrative medicine perspective to whole-person care.',
  'Dr. Wu’s imaging research spans brain connectivity, neuroinflammation and oncology.'
]
const routes=['research','research/diagnostic-odyssey','research/comparative-immunogenomics','research/pet-enigma-workflow','people','publications','news','news/topx-phase-2-diagnostic-odyssey','collaborate']
const link=(url,label,cls='')=>`<a class="${cls}" href="${url}">${label} <span aria-hidden="true">${url.startsWith('#')?'↓':url.startsWith('https:')?'↗':'→'}</span></a>`
function navigation(mark,path=''){
  const target=path?'main-content':'main'
  const items=['Research','People','Publications','News','Collaborate']
  const links=items.map(label=>{
    const key=label.toLowerCase()
    return `<a href="/${key}/" ${path.split('/')[0]===key?'aria-current="'+(path===key?'page':'location')+'"':''}>${label}</a>`
  })
  links[0]=`<div class="researchMenu">${links[0]}<button aria-label="Research projects" aria-expanded="false" aria-controls="projects">⌄</button>
    <div id="projects" hidden>${['All research','Diagnostic Odyssey','Comparative immunogenomics','PET & spatial transcriptomics'].map((title,i)=>link('/'+routes[i]+'/',title)).join('')}</div></div>`
  return `<header class="mast"><a class="jump" href="#${target}">Skip to content</a>
    <a href="?view=d" class="identity">${mark}<span>Innovation Center<small>Northern Medical Center</small></span></a>
    <button id="menu" aria-expanded="false" aria-controls="nav">Menu ☰</button>
    <nav aria-label="Primary" id="nav">${links.join('')}</nav></header>`
}
function bindMenu(){
  const toggle=$('#menu'),projects=$('#projects'),trigger=$('.researchMenu button')
  function expand(open){
    projects.hidden=!open
    trigger.setAttribute('aria-expanded',open)
  }
  function menu(open){
    toggle.setAttribute('aria-expanded',open)
    toggle.textContent=open?'Close ×':'Menu ☰'
    $('#nav').classList.toggle('open',open)
    if(!open)expand(false)
  }
  trigger.onclick=()=>expand(projects.hidden)
  toggle.onclick=()=>menu(toggle.getAttribute('aria-expanded')!=='true')
  document.addEventListener('keydown',e=>{
    if(e.key!=='Escape')return
    if(!projects.hidden){expand(false);trigger.focus()}
    else if($('#nav').classList.contains('open')){menu(false);toggle.focus()}
  })
  for(const event of ['click','focusin']) document.addEventListener(event,e=>{
    if(!e.target.closest('.researchMenu'))expand(false)
    if(!e.target.closest('.mast'))menu(false)
  })
}
function routeLinks(root=document){
  for(const a of root.querySelectorAll('a[href^="/"]')){
    const path=a.pathname.slice(1,-1)
    if(a.origin===location.origin && (!path||routes.includes(path)))
      a.href='?view=d'+(path?'&page='+path:'')+a.hash
  }
}
function anchor(){
  if(location.hash)document.getElementById(location.hash.slice(1))?.scrollIntoView({behavior:'instant'})
}
export function institute({home,app,mark,logo,projects,names,activate,pubs}){
  document.title='Innovation Center | Northern Medical Center'
  const award=home.hero.awardNote
  const papers=[pubs.featured,...pubs.priorWork]
  const topics=['Neuroimaging & AI','Functional MRI','Thoracic imaging']
  document.body.innerHTML=navigation(mark)+`<main id="main">
    <section class="intro">
      <div><small>Biomedical data science</small>
        <h1>Understanding<br>disease across<br><em>scales.</em></h1>
        <p>We bring clinicians and data scientists together to investigate how disease affects cells, brains and populations, and to help health systems make better-informed decisions.</p>
        ${link('#work','Explore our research','action')} ${link('#team','Meet our team')}
      </div>
      <figure class="signature">
        <canvas aria-hidden="true"></canvas>
        ${['Populations','Cells','Brain'].map((label,i)=>`<button aria-pressed="false" aria-controls="insight" aria-label="${label} · ${names[i]}">${label}</button>`).join('')}
        <figcaption>Explore a scale · Conceptual illustration</figcaption>
        <div id="insight" class="insight" aria-live="polite" hidden></div></figure>
    </section>
    <aside><div><small>✦ &nbsp; 2026 TOPx HHS Tech Sprint</small>
      <h2>Diagnostic Odyssey receives a $200,000 First Place prize.</h2>
      <details open><summary>Award and team credits</summary>${award.text}<p>${award.teamNote}</p></details></div>${link(award.href,'Read announcement')}</aside>
    <section class="block night" id="work"><small>Our research</small>
      <h2>Three perspectives on human disease.</h2>
      <div class="observatory">
        <div><div class="choices" role="group" aria-label="Research discipline">${names.map((n,i)=>`<button aria-controls="question"><span>0${i+1}</span>${n}</button>`).join('')}</div>
        <div id="question" aria-live="polite"></div></div>
        <figure><canvas aria-hidden="true"></canvas><figcaption></figcaption></figure>
      </div>
      <div class="index">${link('/research/','View all research')}</div>
    </section>
    <section class="block feature"><small>Featured innovation · Diagnostic Odyssey</small>
      <h2>From survey evidence to pilot planning.</h2>
      <p>What would it take to run a Long COVID care-navigation pilot?</p>
      <div class="viewer"></div>
    </section>
    <section class="block standards" id="standards">
      <h2>How we communicate evidence.</h2>
      <p>Every project identifies its sources, what the methods support and where uncertainty remains.</p>
      <div class="principles">
        <div><h3>Observed evidence</h3><p>Measurements and estimates derived from documented sources.</p>${link('/research/diagnostic-odyssey/#prototype-facts','View data sources')}</div>
        <div><h3>Computational analysis</h3><p>Comparisons and models depend on the study design and analytical assumptions.</p>${link('/research/comparative-immunogenomics/','Explore methods')}</div>
        <div><h3>Planning scenarios</h3><p>Illustrative projections change with assumptions about reach, capacity and cost.</p>${link('/research/diagnostic-odyssey/#demonstration','Review assumptions')}</div>
      </div>
      <details><summary>What do the project labels mean?</summary>
        <dl><dt>Public prototype</dt><dd>A working demonstration. Public access does not establish clinical validity.</dd>
        <dt>Open study · Not peer-reviewed</dt><dd>The published analysis has not undergone formal peer review.</dd>
        <dt>Contributor method</dt><dd>A workflow contributed to illustrate an analytical approach.</dd>
        <dt>Contributor scholarship</dt><dd>A contributor’s publication completed independently of the Center.</dd>
        <dt>Prior external work</dt><dd>Research conducted at an earlier affiliation.</dd></dl>
      </details>
    </section>
    <section class="block" id="team"><small>People</small><h2>Our people.</h2>
      <div class="portraits">${home.peoplePreview.members.map((m,i)=>`<a href="/people/#${m.id}"><span class="portrait"><img src="/${m.image.webp}" alt=""></span><div><h3>${m.id==='ian-liu'?credential:m.name}</h3><strong>${m.discipline}</strong><p>${m.role}</p><p>${bios[i]}</p><b>View profile →</b></div></a>`).join('')}</div>
      <a class="more" href="/people/">Meet the full team →</a>
    </section>
    <section class="block" id="papers"><small>Publications</small><h2>Selected scholarship.</h2>
      <p>Selected publications by our contributors, including research conducted at prior institutions and independently of the Innovation Center.</p>
      ${papers.map((p,i)=>`<article><div><b>${p.year}</b> · ${topics[i]}<div>${p.badge.label}</div></div><div><h3><a href="${p.doiUrl}">${p.title}</a></h3><p>${p.authors} · <em>${p.venue}</em></p></div>${link(p.doiUrl,'View publication')}</article>`).join('')}
      ${link('/publications/','All publications','more')}
    </section>
  </main><footer><h2>${link('/collaborate/#inquiries','Work with us.')}</h2>
  <p>Develop a method with our team, study public data together or propose a clinical pilot.</p>
  <p>${link('/collaborate/#opportunities','Partnership options')} &nbsp; ${link('/collaborate/#inquiries','Research inquiries')}</p>
  ${logo}<p>Part of <a href="https://www.northernmedical.org/">Northern Medical Center</a>. Research in collaboration with <a href="https://nmresearchfoundation.org/">Northern Medical Research Foundation</a>.</p>
  <a href="#main">Back to top ↑</a></footer>`
  routeLinks()
  bindMenu()
  if(matchMedia('(max-width:800px)').matches)$('aside details').open=false
  draw($('.intro canvas'),'signature')
  signature($('.signature'),names)
  const illustrations=new Map()
  activate('.choices',i=>{
    $('#question').innerHTML=panel(i,projects[i].href,link)
    routeLinks($('#question'))
    if(!illustrations.has(i)){
      const canvas=document.createElement('canvas')
      canvas.setAttribute('aria-hidden','true')
      illustrations.set(i,canvas)
      $('#work canvas').replaceWith(canvas)
      draw(canvas,i,app)
    }else if($('#work canvas')!==illustrations.get(i)){
      $('#work canvas').replaceWith(illustrations.get(i))
    }
    $('#work figcaption').textContent='Conceptual illustration · '+lenses[i].caption
  })
  viewer($('.viewer'))
  routeLinks($('.viewer'))
  anchor()
}

// Keep full evidence and disclosures on every linked route. Apply a local theme
// to the built document and retain its own navigation and disclosure behavior.
export async function detail(path,mark){
  if(!routes.includes(path)){location.replace('?view=d');return}
  const response=await fetch('/'+path+'/')
  if(!response.ok){location.replace('/'+path+'/');return}
  const doc=new DOMParser().parseFromString(await response.text(),'text/html')
  document.title=doc.title
  const css=$('link[rel=stylesheet]')
  const ready=new Promise(resolve=>{css.onload=resolve;css.onerror=resolve})
  css.href='/styles.css'
  await ready
  document.documentElement.className='js'
  document.body.replaceWith(doc.body)
  document.body.classList.add('detail')
  $('.site-header').outerHTML=navigation(mark,path)
  $('#mobile-nav-dialog').remove()
  $('.skip-link')?.remove()
  if(path==='people'){
    $('#ian-liu h2').textContent=credential
    $('#ian-liu img').alt='Portrait of '+credential
    const description=doc.querySelector('meta[property="og:description"]').content.replace('Ian Liu',credential)
    for(const name of ['description','og:description','twitter:description']){
      const meta=document.createElement('meta')
      meta.setAttribute(name==='og:description'?'property':'name',name)
      meta.content=description
      document.head.append(meta)
    }
    const person=document.createElement('script')
    person.type='application/ld+json'
    person.textContent=JSON.stringify({'@context':'https://schema.org','@type':'Person',name:'Ian Liu',honorificSuffix:'MS',jobTitle:'Lead contributor'})
    document.head.append(person)
  }
  const byline=$('main a[href="/people/#ian-liu"]')
  if(path==='research/pet-enigma-workflow'&&byline)byline.textContent=credential
  if(path==='research/diagnostic-odyssey'){
    const pair=$('.screenshots-pair')
    const tour=pair.closest('section')
    tour.id='demonstration'
    tour.querySelector('h2').textContent='From survey evidence to pilot planning.'
    pair.className='viewer'
    viewer(pair,true)
    $('.page-hero').after(tour)
    $('.prototype-methods > div h3').id='methods'
  }
  const app=path==='research'?await fetch('/content/diagnostic-odyssey.json').then(r=>r.json()):null
  arrange(path,app)
  routeLinks()
  bindMenu()
  const behavior=document.createElement('script')
  behavior.src='/script.js'
  behavior.onload=anchor
  document.head.append(behavior)
}
