export const lenses=[
  {
    title:'Diagnostic Odyssey',
    question:'How can health systems plan for the burden of Long COVID?',
    approach:'Estimate national burden, review local access separately and test resource assumptions.',
    evidence:'Survey estimates describe spending and care use. West Virginia indicators describe local access.',
    limit:'The planner cannot predict effectiveness or savings.',
    status:'Public prototype · Clinical validation not established',
    source:'2024 AHRQ MEPS HC-256 · HRSA · 2024 Census ACS',
    population:'U.S. civilian noninstitutionalized adults aged 18–64 with a Long COVID history and current COVID-19 or Long COVID symptoms at the Round 3/1 interview.',
    measure:'Survey-weighted estimates with design-based 95% confidence intervals. All-cause spending includes care unrelated to Long COVID. State indicators remain separate from national estimates and the planner.',
    target:'#methods',
    caption:'Each dot represents one survey measure or state indicator.'
  },
  {
    title:'Comparative immunogenomics',
    question:'Which immune signals recur across cohorts?',
    approach:'Compare donor-level blood expression and pathway scores in COVID-19 and multiple sclerosis.',
    evidence:'The sorted-cell MS cohort showed its strongest differences in CD14+ monocytes. Gene-level agreement with the primary MS single-cell comparison was weak.',
    limit:'Differences in assays and cohort design limit generalization.',
    status:'Open study · Not peer-reviewed',
    source:'E-MTAB-10026 · GSE144744 · GSE137143',
    population:'Three blood cohorts covering acute COVID-19 and relapsing-remitting multiple sclerosis, with 336 donors audited and 215 in primary analyses.',
    measure:'The analysis aggregates single-cell measurements by donor and compares findings with sorted-cell bulk data. Inferred pathway activity cannot establish causality or disease specificity.',
    target:'#design',
    caption:'Three cohorts. Cluster size does not encode donor counts.'
  },
  {
    title:'PET &amp; spatial transcriptomics',
    question:'How do PET measurements compare with gene expression across the brain?',
    approach:'Match cortical regions and compare PET distribution volume with atlas PTGS1 expression.',
    evidence:'Spearman correlation describes agreement in regional ranks.',
    limit:'Spatial agreement cannot establish target binding or cell specificity.',
    status:'Contributor method · Workflow example',
    source:'Dynamic PET · Allen Human Brain Atlas',
    population:'The public workflow does not document the imaging cohort or identify the radioligand.',
    measure:'The workflow estimates regional distribution volume using MA1, then compares matched cortical parcels with post-mortem expression profiles. The two measurements describe different quantities.',
    target:'#workflow',
    caption:'Regional connections. No measured associations are shown.'
  }
]
export function panel(i,url,link){
  const item=lenses[i]
  return `<h3>${item.title}</h3><p class="prompt">${item.question}</p>
    <dl>${['approach','evidence','limit'].map(key=>`<div><dt>${key==='limit'?'Limit':key==='approach'?'Method':'Evidence'}</dt><dd>${item[key]}</dd></div>`).join('')}</dl>
    <p class="status">${item.status}</p>
    ${link(url,'Explore project','action')}
    <details><summary>Examine the evidence</summary>
      <p><b>Sources</b> · ${item.source}</p><p>${item.population}</p><p>${item.measure}</p>
      ${link(url+item.target,'Read the methods')}
    </details>`
}
export function signature(figure,names){
  const controls=figure.querySelectorAll('button')
  const output=figure.querySelector('.insight')
  function reveal(i){
    controls.forEach((btn,j)=>btn.setAttribute('aria-pressed',i===j))
    figure.dataset.lens=i
    output.innerHTML=`<strong>${names[i]}</strong> · ${lenses[i].question} <a href="#work">Explore ↓</a>`
    output.hidden=false
    output.querySelector('a').onclick=()=>{
      const btn=document.querySelectorAll('.choices button')[i]
      btn.click();btn.focus({preventScroll:true})
    }
  }
  controls.forEach((btn,i)=>{
    btn.onfocus=()=>reveal(i)
    btn.onclick=e=>{
      reveal(i)
      if(e.detail===0)output.querySelector('a').focus()
    }
    btn.onpointerenter=e=>{
      if(e.pointerType==='mouse'&&!figure.contains(document.activeElement))reveal(i)
    }
  })
  figure.onkeydown=e=>{
    if(e.key==='Escape'){
      if(output.contains(document.activeElement))controls[Number(figure.dataset.lens)].focus()
      output.hidden=true
      delete figure.dataset.lens
      controls.forEach(btn=>btn.setAttribute('aria-pressed','false'))
    }
  }
}
