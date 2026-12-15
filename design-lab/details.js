import {draw} from './atlas.js'
import {lenses} from './evidence.js'

const $=s=>document.querySelector(s)
const all=s=>[...document.querySelectorAll(s)]

function filters(hero){
  const groups=[
    ['All outputs',all('main article')],
    ['Contributor scholarship',[$('.publication-feature')]],
    ['Prototype',[$('.work-row:has(a[href="/research/diagnostic-odyssey/"])')]],
    ['Open study',[$('.work-row:has(a[href="/research/comparative-immunogenomics/"])')]],
    ['Contributor method',[$('.work-row:has(a[href="/research/pet-enigma-workflow/"])')]],
    ['Prior external work',all('.work-row:has(.work-person)')]
  ]
  hero.insertAdjacentHTML('beforeend',`<div class="filters" role="group" aria-label="Filter by output type and provenance">
    ${groups.map(([label])=>`<button>${label}</button>`).join('')}
    <span role="status"></span></div>`)
  const buttons=all('.filters button')
  buttons.forEach((btn,i)=>btn.onclick=()=>{
    const visible=groups[i][1]
    buttons.forEach(b=>b.setAttribute('aria-pressed',b===btn))
    groups[0][1].forEach(row=>row.hidden=!visible.includes(row))
    for(const section of all('main > .section'))section.hidden=!section.querySelector('article:not([hidden])')
    $('.filters span').textContent=visible.length+(visible.length===1?' output':' outputs')
  })
  buttons[0].click()
}

function contents(hero,items){
  const links=items.map(([selector,id,label])=>{
    const target=$(selector)
    target.id=id
    return `<a href="#${id}">${label} ↓</a>`
  })
  hero.insertAdjacentHTML('beforeend',`<nav class="contents" aria-label="On this page">${links.join('')}</nav>`)
}

export function arrange(path,app){
  const hero=$('.page-hero .shell')
  const title=$('h1'),lead=$('.hero-lead')
  const intro=(heading,summary)=>{
    title.textContent=heading
    if(summary)lead.textContent=summary
  }
  switch(path){
    case 'research':
      intro('Three ways to study disease.','Explore a public prototype, an open computational study and a contributor-developed workflow.')
      $('.portfolio-rows').closest('.section').classList.add('collection')
      all('.portfolio-row').forEach((row,i)=>{
        const figure=document.createElement('figure')
        figure.innerHTML='<canvas aria-hidden="true"></canvas><figcaption>Conceptual illustration</figcaption>'
        draw(figure.firstChild,i,app)
        row.prepend(figure)
        row.querySelector('h3').insertAdjacentHTML('afterend',`<p class="ask">${lenses[i].question}</p>`)
      })
      break
    case 'research/diagnostic-odyssey':
      lead.textContent='How much care did adults with Long COVID use, and what resources could a care-navigation pilot require?'
      $('#demonstration').after($('.page-hero blockquote'))
      $('main > blockquote').classList.add('awardCredit')
      $('.page-hero .hero-actions').insertAdjacentHTML('afterbegin','<a class="button button-light" href="#demonstration">Try the walkthrough ↓</a>')
      break
    case 'research/comparative-immunogenomics':
      intro('Comparing immune responses in COVID-19 and MS.')
      lead.insertAdjacentHTML('afterend',`<p class="takeaway">${lenses[1].evidence}</p>`)
      $('.table-wrap').after($('.study-figure'))
      contents(hero,[['.table-wrap','cohorts','Study cohorts'],['.study-figure','design','Study diagram'],['.figures-stack','findings','Study figures'],['main > section:last-child','limits','Interpretation']])
      $('.status-callout').before($('.contents'))
      break
    case 'research/pet-enigma-workflow':
      intro(lenses[2].question,'This contributor workflow connects PET modeling, cortical mapping and gene expression from the Allen Human Brain Atlas.')
      contents(hero,[['.diagram-frame','workflow','See the workflow'],['main > section:last-child','stages','Methods and limitations']])
      $('.status-callout').before($('.contents'))
      break
    case 'people':
      intro('Our people.','Meet the researchers and mentors who bring clinical experience, biostatistics and imaging science to the Center.')
      contents(hero,all('.person').map(person=>['#'+person.id,person.id,person.querySelector('h2').textContent]))
      break
    case 'publications':
      intro('Publications and research tools.')
      filters(hero)
      break
    case 'news':
      intro('News from the Center.','Research milestones and public recognition.')
      $('.news-ledger-item').classList.add('leadNews')
      $('.leadNews h2 a').textContent='Diagnostic Odyssey takes First Place in the TOPx HHS Tech Sprint.'
      break
    case 'news/topx-phase-2-diagnostic-odyssey':
      intro('Diagnostic Odyssey wins First Place.')
      $('.page-hero').classList.add('announcement')
      break
    case 'collaborate':
      intro('Work with us.','Co-develop a method, design a public-data study or explore a clinical pilot with our researchers.')
      contents(hero,[['#inquiries','inquiries','Research inquiries'],['.collab-modes-grid','opportunities','Ways to collaborate']])
      break
  }
  for(const a of all('main a[href^="/"] span[aria-hidden]')){
    if(a.textContent.trim()==='↗')a.textContent='→'
  }
}
