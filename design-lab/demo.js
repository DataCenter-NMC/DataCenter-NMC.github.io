const steps=[
  ['burden','Understand burden','The 2024 MEPS survey estimates national spending and care use for the defined Long COVID cohort. Spending includes care for all causes.'],
  ['local-context','Examine local access','West Virginia indicators describe access to services. They cannot estimate local Long COVID prevalence and do not enter pilot calculations.'],
  ['pilot','Plan a pilot','Compare assumed reach and capacity with available resources. The example costs reflect selected inputs. They do not predict savings.']
]
export function viewer(container,detailPage=false){
  const site='https://diagnostic-odyssey-psi.vercel.app/'
  container.innerHTML=`<div class="guide" role="group" aria-label="Planning example">${steps.map(([route,label],i)=>`<button id="${route}" aria-controls="demo-screen">0${i+1} &nbsp; ${label}</button>`).join('')}</div>
    <div id="demo-screen"><p aria-live="polite"></p>
      <div class="devices" role="group" aria-label="Screenshot format"><button>Desktop</button><button>Mobile</button></div>
      <button class="enlarge"><img alt=""><span>Enlarge screenshot ⤢</span></button>
    </div>
    <dialog aria-label="Diagnostic Odyssey screenshot"><form method="dialog"><button autofocus>Close ×</button></form><img alt=""></dialog>
    <div class="demo-end"><p>Public prototype · Clinical effectiveness and cost-effectiveness have not been established.</p>
    <a class="launch">Launch application ↗</a>
    ${detailPage?'<a href="#methods">Survey methods ↓</a>':'<a href="/research/diagnostic-odyssey/#methods">View research and methods →</a>'}</div>`
  let step=0,mobile=matchMedia('(max-width:600px)').matches
  function update(){
    const [route,title,text]=steps[step]
    container.querySelector('#demo-screen p').textContent=text
    for(const group of ['guide','devices']){
      container.querySelectorAll('.'+group+' button').forEach((button,i)=>{
        button.setAttribute('aria-pressed',i===(group==='guide'?step:Number(mobile)))
        button.onclick=()=>{
          if(group==='guide'){
            step=i
            history.replaceState(history.state,'','#'+steps[i][0])
          }
          else mobile=Boolean(i)
          update()
        }
      })
    }
    container.querySelectorAll('img').forEach(img=>{
      img.src=route+(mobile?390:1440)+'.jpg'
      img.alt=title+' · Diagnostic Odyssey '+(mobile?'mobile':'desktop')+' interface'
    })
    container.querySelector('.launch').href=site+route
  }
  function followHash(){
    const index=steps.findIndex(([route])=>location.hash==='#'+route)
    if(index>=0||location.hash==='#demonstration')step=Math.max(0,index)
    update()
  }
  followHash()
  window.addEventListener('hashchange',followHash)
  container.querySelector('.enlarge').onclick=()=>container.querySelector('dialog').showModal()
}
