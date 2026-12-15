// Original seeded illustrations. No subject, cohort, or study data are plotted.
export function draw(canvas, kind){
  const ctx=canvas.getContext('2d')
  canvas.width=canvas.height=1440
  ctx.scale(2,2)
  ctx.translate(360,360)
  let seed=7819
  const random=()=> (seed=seed*16807%2147483647)/2147483647
  const {cos,sin,sqrt,PI}=Math, tau=PI*2
  const light=kind==='signature'
  const ink=light?'#10283f':'#a5f7ff', teal=light?'#087f83':'#4ad4df', gold=light?'#a47d41':'#f9ce8b'
  function circle(x,y,r,color,alpha=1,stroke=0){
    ctx.globalAlpha=alpha
    ctx.beginPath();ctx.arc(x,y,r,0,tau)
    if(stroke){ctx.strokeStyle=color;ctx.lineWidth=stroke;ctx.stroke()}
    else{ctx.fillStyle=color;ctx.fill()}
  }
  function line(x,y,u,v,col,alpha,width){
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v)
    ctx.globalAlpha=alpha;ctx.lineWidth=width;ctx.strokeStyle=col;ctx.stroke()
  }
  function net(points,range){
    points.forEach(([x,y],i)=>{
      for(let j=0;j<i;j++){
        const [u,v]=points[j], d=Math.hypot(u-x,v-y)
        if(d<range)line(x,y,u,v,teal,.5*(1-d/range),.85)
      }
      circle(x,y,random()*1.9+.6,i%7?teal:gold,.85)
    })
  }
  function cell(x,y,r,color){
    const fill=ctx.createRadialGradient(x-r*.3,y-r*.4,0,x,y,r)
    fill.addColorStop(0,color+'08');fill.addColorStop(.8,color+'28');fill.addColorStop(1,color+'7a')
    circle(x,y,r,fill);circle(x,y,r,color,.75,.7)
    circle(x+r*.12,y-r*.12,r*.42,color,.45)
    for(let i=0;i<r*6;i++){
      const a=random()*tau,d=r*sqrt(random())
      circle(x+cos(a)*d,y+sin(a)*d,random()*1.1,color,.6)
    }
  }
  function branch(x,y,a,length,width,depth,col){
    ctx.lineCap='round'
    const initial=a
    for(let i=0;i<9;i++){
      a+=(random()-.5)*.46+(initial-a)*.13
      const u=x+cos(a)*length/9,v=y+sin(a)*length/9
      line(x,y,u,v,col,.86,width*(1-i/28))
      if(random()<.26)circle(u,v,width*.65+.45,col,.75)
      x=u;y=v
    }
    if(depth<1){
      if(random()<.28)circle(x,y,random()*1.7+.5,random()<.15?gold:col,.78)
      return
    }
    for(const sign of [-1,1])branch(x,y,a+sign*(.2+random()*.55),length*(.59+random()*.23),Math.max(.46,width*.68),depth-1,depth<4&&random()<.17?teal:col)
  }
  if(light){
    for(const r of [118,209,294,321])circle(0,0,r,ink,.21,.65)
    for(let i=0;i<360;i++){
      const a=i*PI/180,d=i%10?324:331
      line(321*cos(a),321*sin(a),d*cos(a),d*sin(a),ink,.38,.8)
    }
    const points=[]
    for(let i=0;i<280;i++){
      const a=random()*tau,r=145+random()*167
      points.push([r*cos(a),r*sin(a)])
    }
    net(points,72)
    for(let i=0;i<1800;i++){
      const a=random()*tau,r=320*sqrt(random())
      circle(r*cos(a),r*sin(a),random()*1.5,i%8?teal:gold,random()*.7)
    }
    for(let i=0;i<12;i++){
      const a=tau*i/12+.18
      branch(-19,12,a,62+random()*31,5+random()*4,7,i%3?ink:teal)
    }
    for(let i=0;i<14;i++){
      const a=tau*i/14+.2,r=195+random()*107,x=cos(a)*r,y=sin(a)*r
      for(let j=0;j<14;j++){
        const t=random()*tau,d=random()*47
        cell(x+d*cos(t),y+d*sin(t),random()*7+2,j%6?teal:gold)
      }
      cell(x,y,8+random()*13,i%4?teal:ink)
    }
    cell(-19,12,32,ink)
    circle(-19,12,13,ink)
    circle(-22,9,5,gold)
    canvas.onpointermove=e=>{
      if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
      const x=e.offsetX/canvas.clientWidth-.5,y=e.offsetY/canvas.clientHeight-.5
      canvas.style.transform=`perspective(850px) rotateX(${-8*y}deg) rotateY(${8*x}deg) rotate(${x*6}deg)`
    }
    canvas.onpointerleave=()=>canvas.style.transform=''
  }else if(kind===0){
    // A globe with latitude bands, distributed points and curved connections.
    for(let j=-32;j<33;j++){
      const lat=j/67*PI
      for(let i=0;i<180;i++){
        const lon=i*PI/180,x=278*cos(lat)*cos(lon),y=278*(sin(lat)*.95+.31*cos(lat)*sin(lon))
        const weight=sin(lon*6+lat*5)+cos(lat*9-lon*3)+sin(lat*12+lon*7)
        circle(x,y,weight>.45?1.8:.9,weight>1.8?gold:teal,weight>.45?.92:.33)
      }
    }
    circle(0,0,279,teal,.45,1)
    for(let i=0;i<28;i++){
      const a=random()*tau,b=random()*tau
      const x=246*cos(a)*random(),y=235*sin(a),u=235*cos(b),v=218*sin(b)
      ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo((x+u)/2,Math.min(y,v)-150,u,v)
      ctx.lineWidth=1;ctx.globalAlpha=.65;ctx.strokeStyle=ink;ctx.stroke()
      circle(x,y,10,teal,.28);circle(x,y,4,ink)
    }
  }else if(kind===1){
    for(let i=0;i<8;i++){
      const a=i*tau/8,r=175+random()*55,x=cos(a)*r,y=sin(a)*r
      branch(0,0,a,65,3,5,teal)
      line(0,0,x,y,ink,.5,1)
      for(let j=0;j<23;j++){
        const t=random()*tau,d=random()*97
        cell(x+d*cos(t),y+d*sin(t),6+random()*15,j%6?teal:gold)
      }
      cell(x,y,46,ink)
    }
    cell(0,0,68,teal)
  }else{
    // Paired hemispheres, viewed from above. Stylized folds and regional connections.
    const points=[]
    for(const side of [-1,1]){
      for(let j=-145;j<=145;j++){
        const t=j/146,y=292*t,span=234*sqrt(1-t*t)*(1+.08*sin(8*t))
        for(let k=0;k<95;k++){
          const x=10+span*k/95
          const fold=sin(x*.085+sin(y*.06)*2+sin(x*.046+y*.03)*2)+cos(.081*y+sin(x*.054)*2)
          const z=fold*.5+.5
          circle(side*x,y+fold*3,1.1+z*.47,z>.85?ink:teal,.12+z*.54)
          if(random()<.0025)points.push([side*x,y])
        }
      }
    }
    net(points,155)
    points.forEach(([x,y],i)=>circle(x,y,i%3?2:4,gold))
  }
  if(!light&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
    canvas.animate([{opacity:.15,scale:'.94'},{opacity:1,scale:1}],{duration:390})
}
