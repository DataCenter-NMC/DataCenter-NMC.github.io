// Deterministic decorative studies. No underlying measurements.
export function illustrate(canvas,mode){
  const g=canvas.getContext('2d'), {sin,cos,PI}=Math, tau=2*PI
  let seed=73
  const rand=()=> (seed=seed*16807%2147483647)/2147483647
  g.clearRect(0,0,1400,1260)
  function circle(x,y,r,color){
    g.beginPath();g.arc(x,y,r,0,tau);g.fillStyle=color;g.fill()
  }
  if(mode==='tree'){
    circle(700,626,585,'#eadbcc')
    g.save()
    g.clip()
    for(let i=0;i<65000;i++){
      g.fillStyle=i%2?'#6b1d2314':'#ffffff62'
      g.fillRect(rand()*1400,rand()*1260,rand()*3,2)
    }
    // A branching vascular engraving, grown from a common stem.
    function branch(x,y,angle,len,width,depth){
      g.beginPath();g.moveTo(x,y)
      for(let i=0;i<7;i++){
        angle+=(rand()-.5)*.21
        x+=cos(angle)*len/7;y+=sin(angle)*len/7
        g.lineTo(x,y)
      }
      g.strokeStyle=depth<4?'#85283dbc':'#68152a'
      g.lineWidth=width;g.lineCap='round';g.stroke()
      if(depth===0){
        if(rand()<.24)circle(x,y,rand()*3+1,'#8f2033af')
        return
      }
      const bend=.22+rand()*.58
      branch(x,y,angle-bend,len*(.64+rand()*.2),width*.76,depth-1)
      branch(x,y,angle+bend*.78,len*(.68+rand()*.19),width*.74,depth-1)
    }
    for(let i=0;i<13;i++){
      const angle=-PI/2+(i-6)*.232
      const x=690+cos(angle)*120,y=729+sin(angle)*100
      g.beginPath();g.moveTo(790+i*4,1300)
      g.bezierCurveTo(580,900,685,810,x,y)
      g.lineWidth=8;g.strokeStyle='#68152a';g.stroke()
      branch(x,y,angle,105+rand()*57,8,10)
    }
    g.restore()
  }else{
    g.globalCompositeOperation='lighter'
    for(let i=0;i<1200;i++)circle(rand()*1400,rand()*1260,rand()*1.6,'#719aff66')
    for(let j=0;j<180;j++){
      const v=j/180*tau
      g.beginPath()
      for(let k=0;k<=420;k++){
        const u=k/420*tau
        let r=350+142*cos(v+3*u)+65*sin(4*u+v),z=175*sin(v+3*u)+168*sin(u*3)
        let x=r*cos(u),y=r*sin(u)
        if(mode===1){
          x=210*cos(v+2*u)*(1+.27*sin(5*u))+230*sin(2*u)
          y=500*cos(u);z=240*sin(v+2*u)
        }else if(mode===0){
          r=490+44*sin(6*u+v*3)
          x=r*cos(u)*cos(v);y=r*sin(u)*cos(v);z=r*sin(v)*.6
        }
        const px=704+.91*x-.4*y,py=634+.36*x+.78*y+.53*z
        g.lineTo(px,py)
        if(rand()<.26){
          const size=rand()**6*4+.7
          g.fillStyle=z>30?'#74efffb0':'#777affaa'
          g.fillRect(px,py,size,size)
        }
      }
      g.lineWidth=1.15
      g.strokeStyle=sin(v)>.2?'#42dfff50':'#796aff44';g.stroke()
    }
    g.globalCompositeOperation='source-over'
  }
  const motion=matchMedia('(prefers-reduced-motion: reduce)')
  canvas.onpointermove=e=>{
    if(motion.matches)return
    const x=e.offsetX/canvas.clientWidth-.5,y=e.offsetY/canvas.clientHeight-.5
    canvas.style.transform=`perspective(900px) rotateY(${x*14}deg) rotateX(${-y*14}deg) rotate(${x*9}deg)`
  }
  canvas.onpointerleave=()=>canvas.style.transform=''
  if(!motion.matches)canvas.animate([{opacity:.35,scale:'.94'},{opacity:1,scale:1}],{duration:500})
}
