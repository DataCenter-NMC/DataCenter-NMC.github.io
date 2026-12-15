import {draw} from './atlas.js'

const $=s=>document.querySelector(s)
const credential='Ian Liu, MS'
const bios=[
  'Ian works across medical imaging and explainable AI and is the principal contributor to Diagnostic Odyssey.',
  'Dr. Yang brings a psychiatric and integrative medicine perspective to whole-person care.',
  'Dr. Wu studies brain connectivity and neuroinflammation through medical imaging.'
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
function viewer(container,images){
  container.innerHTML=`<div class="devices"><button aria-pressed="true">Desktop</button><button aria-pressed="false">Mobile</button></div>
    <button class="enlarge"><img alt=""><span>Enlarge screenshot ⤢</span></button>
    <dialog aria-label="Diagnostic Odyssey screenshot"><form method="dialog"><button autofocus>Close ×</button></form><img alt=""></dialog>`
  const buttons=container.querySelectorAll('.devices button')
  buttons.forEach((button,i)=>button.onclick=()=>{
    buttons.forEach(b=>b.setAttribute('aria-pressed',b===button))
    const {webp,alt}=images[i]
    container.querySelectorAll('img').forEach(img=>{img.src='/'+webp;img.alt=alt})
  })
  buttons[0].onclick()
  container.querySelector('.enlarge').onclick=()=>container.querySelector('dialog').showModal()
}
export function institute({home,app,mark,logo,projects,names,prompts,activate,pubs}){
  document.title='Innovation Center | Northern Medical Center'
  const award=home.hero.awardNote,doPath=projects[0].href
  const papers=[pubs.featured,...pubs.priorWork]
  const topics=['Neuroimaging & AI','Functional MRI','Thoracic imaging']
  const methods=[
    'National survey estimates describe Long COVID burden. West Virginia indicators provide local context. A separate model tests assumptions about staffing and costs.',
    'The study compares immune pathways across three cohorts, accounting for differences between single-cell and sorted-bulk measurements.',
    'A contributor workflow maps quantitative PET measurements to brain regions for comparison with PTGS1 expression in the Allen Human Brain Atlas.'
  ]
  const status=['Public prototype · Clinical validation not established','Open study · Not peer-reviewed','Contributor method · Workflow example']
  const titles=['Diagnostic Odyssey','Comparative immunogenomics','PET & spatial transcriptomics']
  const steps=['National evidence','Local context','Pilot planning']
  document.body.innerHTML=navigation(mark)+`<main id="main">
    <section class="intro">
      <div><small>Biomedical data science</small>
        <h1>Understanding<br>disease across<br><em>scales.</em></h1>
        <p>We bring clinicians and data scientists together to study disease across cells, brains and populations.</p>
        ${link('#work','Explore our research','action')} ${link('#team','Meet the team')}
      </div>
      <figure><canvas aria-hidden="true"></canvas><figcaption>Cells, networks and populations · Conceptual illustration</figcaption></figure>
    </section>
    <aside><strong>✦ &nbsp; TOPx HHS 2026</strong><div>${award.text}<p>${award.teamNote}</p></div>${link(award.href,'Read announcement')}</aside>
    <section class="block night" id="work"><small>Our research</small>
      <h2>Three perspectives on human disease.</h2>
      <div class="observatory">
        <div><div class="choices" role="group" aria-label="Research discipline">${names.map((n,i)=>`<button aria-controls="question"><span>0${i+1}</span>${n}</button>`).join('')}</div>
        <div id="question" aria-live="polite"></div></div>
        <figure><canvas aria-hidden="true"></canvas><figcaption></figcaption></figure>
      </div>
      <div class="index">${projects.map((p,i)=>link(p.href,titles[i])).join('')}${link('/research/','All research')}</div>
    </section>
    <section class="block feature"><div><small>Featured innovation &nbsp; / &nbsp; Public prototype</small>
      <h2>Diagnostic Odyssey</h2><h3>What would it take to run a Long COVID care pilot?</h3>
      <div class="tour">${steps.map((s,i)=>`<details ${i===0?'open':''}><summary>${s}</summary><p>${app.evidenceLayers[i].scope}</p></details>`).join('')}</div>
      <p class="limit">${app.validationOutlook.paragraphs[0]}</p>
      ${link(doPath,'View project','action')} ${link(doPath+'#methods','Survey methods')}
      </div><div class="viewer"></div>
    </section>
    <section class="block" id="team"><small>People</small><h2>Our people.</h2>
      <div class="portraits">${home.peoplePreview.members.map((m,i)=>`<a href="/people/#${m.id}"><span class="portrait"><img src="/${m.image.webp}" alt=""></span><div><h3>${m.id==='ian-liu'?credential:m.name}</h3><strong>${m.discipline}</strong><p>${m.role}</p><p>${bios[i]}</p><b>View profile →</b></div></a>`).join('')}</div>
      <a class="more" href="/people/">Meet the full team →</a>
    </section>
    <section class="block" id="papers"><small>Publications</small><h2>Selected scholarship.</h2>
      <p>These papers were written by contributors outside the Innovation Center.</p>
      ${papers.map((p,i)=>`<article><div><small>${topics[i]}</small>${p.badge.label}</div><div><h3>${p.title}</h3><p>${p.authors} · <em>${p.venue}</em> · ${p.year}</p></div>${link(p.doiUrl,'DOI')}</article>`).join('')}
      ${link('/publications/','All publications','more')}
    </section>
  </main><footer><h2>${link('/collaborate/#inquiries','Work with us.')}</h2>
  <p>Explore opportunities for interdisciplinary biomedical research and collaboration.</p>
  ${logo}<p>Part of <a href="https://www.northernmedical.org/">Northern Medical Center</a>. Research in collaboration with <a href="https://nmresearchfoundation.org/">Northern Medical Research Foundation</a>.</p>
  <a href="#main">Back to top ↑</a></footer>`
  routeLinks()
  bindMenu()
  draw($('.intro canvas'),'signature')
  activate('.choices',i=>{
    $('#question').innerHTML=`<h3>${titles[i]}</h3><p class="prompt">${prompts[i]}</p><p>${methods[i]}</p><small>${status[i]}</small>${link(projects[i].href,'Explore project','action')}`
    routeLinks($('#question'))
    draw($('#work canvas'),i)
    $('#work figcaption').textContent=['Population connections','Immune cell clusters','Cortical networks'][i]+' · Conceptual illustration'
  })
  viewer($('.viewer'),[app.liveScreenshots.desktop,app.liveScreenshots.mobile])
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
    const images=Array.from(pair.querySelectorAll('img'),img=>({webp:img.closest('picture').querySelector('source').srcset.slice(1),alt:img.alt}))
    const container=document.createElement('div')
    container.className='viewer'
    pair.before(container)
    viewer(container,images)
    for(const caption of pair.querySelectorAll('figcaption')){
      const p=document.createElement('p')
      p.append(...caption.childNodes)
      container.after(p)
    }
    pair.remove()
    $('.prototype-methods > div h3').id='methods'
  }
  routeLinks()
  bindMenu()
  const behavior=document.createElement('script')
  behavior.src='/script.js'
  behavior.onload=anchor
  document.head.append(behavior)
}
