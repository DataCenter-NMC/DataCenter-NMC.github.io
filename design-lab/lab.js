import {illustrate} from './art.js'
import {gallery} from './gallery.js'

const mark = `<svg viewBox="0 0 48 48" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6"><path d="M17 3H31V17H45V31H31V45H17V31H3V17H17Z"/><ellipse cx="24" cy="24" rx="6" ry="12" transform="rotate(45 24 24)"/><ellipse cx="24" cy="24" rx="6" ry="12" transform="rotate(-45 24 24)"/></svg>`
const view = new URLSearchParams(location.search).get('view')
const $ = selector => document.querySelector(selector)
const link = (url,label,cls='') => `<a class="${cls}" href="${url}">${label} <span aria-hidden="true">↗</span></a>`
const data = async name => (await fetch('/content/'+name+'.json')).json()
if(view==='d' && new URLSearchParams(location.search).has('page')){
  const {detail}=await import('./institute.js')
  await detail(new URLSearchParams(location.search).get('page'),mark)
}
else if (!['a','b','c','d'].includes(view)) gallery()
else {
  const [home,doApp] = await Promise.all([data('home'),data('diagnostic-odyssey')])
  await render(home,doApp)
}

async function render(home,app){
  const a=view==='a', b=view==='b', c=view==='c'
  document.body.className=view
  document.title='Innovation Center | '+({a:'The Institution',b:'Research Observatory',c:'Diagnostic Odyssey'})[view]
  const award=home.hero.awardNote, paper=home.publicationsPreview.featured
  const projects=[
    {href:home.hero.primaryCta.href,badge:{label:'Public-data prototype'},title:'Diagnostic Odyssey',summary:app.header.lead},
    ...home.portfolioHighlights.items
  ]
  const names=['Population health','Immunogenomics','Neuroimaging']
  const short=['Diagnostic Odyssey','Comparative immunogenomics','PET & spatial transcriptomics']
  const prompts=['How can planners estimate the resources needed for a Long COVID pilot?','Which immune signals recur across COVID-19 and multiple sclerosis cohorts?','How can researchers compare PET measurements with gene expression across brain regions?']
  const logo=`<a class="logo" href="?view=${view}">${mark}<span>Innovation Center<small>Northern Medical Center</small></span></a>`
  const header=`<a class="skip" href="#main">Skip to content</a><header>${logo}
    <button id="menu" aria-expanded="false" aria-controls="nav">Menu ☰</button>
    <nav id="nav"><a href="#work">${b?'Research index':c?'Projects':'Research'}</a><a href="#team">People</a><a href="#papers">Publications</a><a href="/news/">News</a>${link('/collaborate/','Collaborate','action')}</nav></header>`
  if(view==='d'){
    const {institute}=await import('./institute.js')
    institute({home,app,header,logo,link,projects,names,prompts,activate,pubs:await data('publications')})
    bindNavigation()
    return
  }
  const recognition=`<aside><strong>✳ &nbsp; TOPx HHS 2026</strong><div>${award.text}</div>${link(award.href,'Read announcement')}</aside>`
  const screens=app.liveScreenshots
  const picture=device=>`<img src="/${screens[device].webp}" alt="${screens[device].alt}">`
  const art=`<figure><canvas width="1400" height="1260" aria-hidden="true"></canvas><figcaption>${a?'Plate I &nbsp; / &nbsp; Branching forms':'Conceptual illustration'} </figcaption></figure>`
  const hero=a?`<section class="intro"><div><small>Research at Northern Medical Center</small><h1>Medicine,<br>seen through<br><em>data.</em></h1>
    <p>We bring clinicians and data scientists together to study disease, from immune cells to entire populations.</p>
    ${link('#work','Explore our work','action')} ${link('#team','Meet the team')}</div>${art}</section>${recognition}`
  :b?`<section class="intro"><div><small><i></i> Research observatory</small><h1>One question.<br><em>Many scales.</em></h1>
    <p>How does disease affect people? Explore the evidence through three lenses.</p>
    <div class="lenses">${[2,1,0].map(i=>`<button data-id="${i}">${names[i]}</button>`).join('')}</div></div>
    ${art}</section><section class="readout" aria-live="polite"></section>`
  :`<section class="intro"><div><a class="prize" href="${award.href}">✦ &nbsp; First Place &nbsp;·&nbsp; TOPx HHS 2026 &nbsp; ↗</a>
    <h1>Diagnostic<br><em>Odyssey</em></h1><p>What would it take to run a Long COVID care pilot? Explore public data and test planning assumptions with our prototype.</p>
    ${link(projects[0].href,'Explore the project','action')} ${link('#tour','How it works')}</div>
    <div class="product"><button class="screen" aria-label="Enlarge product screenshot">${picture('desktop')}</button>
    <div class="switch"><button aria-pressed="true">Desktop</button><button aria-pressed="false">Mobile</button></div></div></section>
    <dialog><form method="dialog"><button>Close ×</button></form><div></div></dialog>
    <section class="block" id="tour"><small>Inside Diagnostic Odyssey</small><h2>From survey to scenario.</h2>
    <div class="steps">${['National evidence','Local context','Pilot planning'].map((n,i)=>`<button aria-pressed="${!i}">0${i+1} &nbsp; ${n}</button>`).join('')}</div><p aria-live="polite"></p></section>${recognition}`
  const people=`<section class="block" id="team"><small>People</small><h2>${a?'Behind the research.':b?'Investigators & mentors':'Meet the team.'}</h2><div class="portraits">${home.peoplePreview.members.map(m=>`<a href="/people/#${m.id}"><img src="/${m.image.webp}" alt=""><h3>${m.name} ↗</h3><p>${m.discipline}</p></a>`).join('')}</div></section>`
  const diagrams=['diagrams/diagnostic-odyssey-architecture.svg','immunogenomics/fig1_v2_study_design_three_cohorts.png','diagrams/pet-enigma-pipeline.svg']
  const work=`<section class="block" id="work"><small>${c?'Beyond Diagnostic Odyssey':'Research portfolio'}</small><h2>${b?'Research index':c?'More from the Center.':'Selected work.'}</h2>
    <div class="studies">${projects.map((p,i)=>c&&!i?'':`<details ${c||i===0&&a?'open':''}><summary>${b?`<canvas aria-hidden="true" width="1400" height="1260" data-study="${i}"></canvas>`:''}<small>0${i+1} / ${names[i]}</small><span>${short[i]}</span></summary><article>${!a?`<a class="diagram" href="/assets/${diagrams[i]}"><img loading="lazy" alt="Enlarge ${short[i]} study diagram" src="/assets/${diagrams[i]}"></a>`:''}<small>${p.badge.label}</small><p>${p.summary}</p>${link(p.href,'View project')}</article></details>`).join('')}</div>${link('/research/','All research','more')}</section>`
  const papers=`<section class="block" id="papers"><small>Contributor scholarship &nbsp; / &nbsp; ${paper.year}</small><h2>${link(paper.doiUrl,paper.title)}</h2><p>${paper.authors} · ${paper.venue}</p>${link('/publications/','Browse publications')}</section>`
  const footer=`<footer><h2>${link('/collaborate/#inquiries','Work with us')}</h2>${logo}<p>Part of <a href="https://www.northernmedical.org/">Northern Medical Center</a>. Research in collaboration with <a href="https://nmresearchfoundation.org/">Northern Medical Research Foundation</a>.</p><a href="#main">Back to top ↑</a></footer>`
  document.body.innerHTML=header+`<main id="main">${hero}${a?people+work+papers:b?work+papers+people:work+people+papers}</main>`+footer
  bindNavigation()
  if(a) illustrate($('canvas'),'tree')
  if(b) document.querySelectorAll('[data-study]').forEach(el=>illustrate(el,Number(el.dataset.study)))
  if(b) activate('.lenses',(_,btn)=>{
    const i=Number(btn.dataset.id),p=projects[i]
    $('.readout').innerHTML=`<div><small>0${i+1} / ${p.badge.label}</small><h3>${short[i]}</h3></div><p>${prompts[i]}</p>${link(p.href,'Explore project','action')}`
    illustrate($('canvas'),i)
  })
  if(c){
    activate('.switch',i=>{
      $('.screen').innerHTML=$('dialog div').innerHTML=picture(i?'mobile':'desktop')
    })
    $('.screen').onclick=()=>$('dialog').showModal()
    activate('.steps',i=>$('#tour p').textContent=[
      'Explore 21 national MEPS measures of health care use, spending and reported burden among adults in the Long COVID survey cohort.',
      'Review 34 West Virginia indicators of access to care. They provide context and stay separate from national estimates and pilot calculations.',
      'Change assumptions about reach, staffing and costs to estimate resources for a care-navigation pilot. These illustrative scenarios require local evaluation.'
    ][i])
  }
  if(location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView()
}

function bindNavigation(){
  const menu=$('#menu')
  function toggle(open){
    menu.setAttribute('aria-expanded',open)
    menu.textContent=open?'Close ×':'Menu ☰'
    $('#nav').classList.toggle('open',open)
  }
  menu.onclick=()=>toggle(!$('#nav').classList.contains('open'))
  $('#nav').onclick=()=>toggle(false)
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && $('#nav').classList.contains('open')){toggle(false);menu.focus()}
  })
}

function activate(group,fn,initial=0){
  const buttons=[...document.querySelectorAll(group+' button')]
  buttons.forEach((btn,i)=>btn.onclick=()=>{
    buttons.forEach(x=>x.setAttribute('aria-pressed',btn===x))
    fn(i,btn)
  })
  buttons[initial].onclick()
}
