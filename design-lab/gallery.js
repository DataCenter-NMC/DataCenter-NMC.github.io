export function gallery(){
  const designs=[
    ['d','The Computational Institute','New · Institutional + interactive','Explore the Center from cells to populations.'],
    ['a','The Institution','People and mission','An editorial introduction to the Center.'],
    ['b','Research Observatory','Interactive research','Switch between three scales of inquiry.'],
    ['c','The Flagship','Product demonstration','Explore Diagnostic Odyssey on two devices.'],
    ['now','Current site','Baseline','The existing homepage for comparison.']
  ]
  const url=id=>id==='now'?'/':'?view='+id
  const $=s=>document.querySelector(s)
  document.body.className='gallery'
  document.body.innerHTML=`<main><small>Innovation Center &nbsp; / &nbsp; Design review</small>
    <h1>Choose a homepage.</h1>
    <div class="toolbar"><button id="desktop" aria-pressed="true">Desktop</button><button id="mobile" aria-pressed="false">Mobile</button><a class="action" href="#compare">Compare two ↓</a></div>
    <section class="cards">${designs.map(([id,name,focus,desc])=>`<article><a href="${url(id)}"><img alt="${name} preview" data-id="${id}"><small>${id.toUpperCase()} &nbsp; / &nbsp; ${focus}</small><h2>${name} ↗</h2></a><p>${desc}</p><button data-fav="${id}" aria-label="Favorite ${name}"></button></article>`).join('')}</section>
    <section id="compare"><h2>Side by side</h2><div class="pair">${[0,1].map(i=>`<div><select aria-label="Design ${i+1}">${designs.map(([id,name],j)=>`<option value="${id}" ${i===j?'selected':''}>${name}</option>`).join('')}</select><a>Open ↗</a><div class="frame"><iframe title="Preview ${i+1}" loading="lazy"></iframe></div></div>`).join('')}</div></section></main>`
  let mobile=false
  const frames=[...document.querySelectorAll('iframe')]
  function resize(){
    frames.forEach(f=>{
      const width=mobile?390:1440, height=mobile?844:1000
      const scale=Math.min(1,f.parentElement.clientWidth/width)
      f.style.cssText=`width:${width}px;height:${height}px;transform:scale(${scale})`
      f.parentElement.style.height=height*scale+'px'
    })
  }
  frames.forEach(f=>{
    const box=f.parentElement.parentElement,select=box.querySelector('select')
    select.onchange=()=>{f.src=box.querySelector('a').href=url(select.value)}
    select.onchange()
  })
  new ResizeObserver(resize).observe($('.pair'))
  function device(isMobile){
    mobile=isMobile
    $('#desktop').setAttribute('aria-pressed',!mobile)
    $('#mobile').setAttribute('aria-pressed',mobile)
    document.querySelectorAll('img').forEach(img=>img.src=img.dataset.id+(mobile?'-mobile':'')+'.jpg')
    $('.gallery').classList.toggle('mobile',mobile)
    resize()
  }
  $('#desktop').onclick=()=>device(false)
  $('#mobile').onclick=()=>device(true)
  device(false)
  let favorite=''
  try{favorite=localStorage.getItem('nmc-design')||''}catch{}
  function update(){
    document.querySelectorAll('[data-fav]').forEach(btn=>{
      const on=favorite===btn.dataset.fav
      btn.textContent=on?'★ Favorite':'☆ Favorite'
      btn.setAttribute('aria-pressed',on)
      btn.onclick=()=>{
        favorite=on?'':btn.dataset.fav
        try{localStorage.setItem('nmc-design',favorite)}catch{}
        update()
      }
    })
  }
  update()
}
