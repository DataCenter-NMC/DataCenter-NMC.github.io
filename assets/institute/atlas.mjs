// Original seeded illustrations. No subject, cohort, or study data are plotted.
export function draw(canvas, kind, app){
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
  }else if(kind===0){
    const counts=app.evidenceLayers.slice(0,2).map(({title})=>Number.parseInt(title,10))
    const [national,state]=counts
    // Parallel evidence streams. The state context never enters the calculation.
    function label(text,y,col=ink){
      ctx.globalAlpha=1;ctx.font='500 26px Arial';ctx.textAlign='center';ctx.fillStyle=col
      ctx.fillText(text,0,y)
    }
    for(let row=0;row<3;row++){
      const y=row*218-272
      if(row<2){
        const columns=Math.ceil(counts[row]/(row+1))
        for(let i=0;i<counts[row];i++){
          const x=(i%columns-(columns-1)/2)*540/columns
          const v=y+(Math.floor(i/columns)-row/2)*37
          circle(x,v,9,row?gold:teal)
        }
      }else{
        for(let i=0;i<3;i++){
          const x=i*185-260
          line(x,y,x+150,y,ink,.7,4);circle(x+[40,110,78][i],y,12,teal)
        }
      }
      label([`U.S. survey  ·  ${national} measures`,`West Virginia  ·  ${state} indicators`,'Pilot  ·  Editable assumptions'][row],y+74)
      label(['Observed national burden','Local context only','Illustrative resource needs'][row],y+110,teal)
      if(row<2)line(-280,y+148,280,y+148,teal,.3,1)
    }
  }else if(kind===1){
    // Each cluster denotes a cohort. Marks are decorative, not donor counts.
    const centers=[[0,-186],[-176,135],[176,135]]
    centers.forEach(([x,y],i)=>{
      line(x,y,0,0,teal,.7,1.5)
      for(let j=0;j<55;j++){
        const t=random()*tau,d=random()*100
        cell(x+d*cos(t),y+d*sin(t),5+random()*14,j%6?teal:gold)
      }
      cell(x,y,38,ink)
      ctx.globalAlpha=1;ctx.font='25px monospace';ctx.textAlign='center';ctx.fillStyle=ink
      ctx.fillText(['E-MTAB-10026','GSE144744','GSE137143'][i],x,y+142)
    })
  }else{
    // Lateral cortical silhouette and illustrative sulci, without inferred regional values.
    const cortex=new Path2D('M-282 52 C-342 -12 -277 -147 -207 -162 Q-185 -214 -115 -207 Q-65 -249 2 -220 Q84 -243 129 -198 Q202 -193 230 -132 Q292 -102 283 -45 Q343 67 260 102 Q229 154 163 119 Q102 165 48 149 Q-34 223 -97 158 Q-145 127 -125 73 Q-165 42 -187 75 Q-246 118 -282 52Z')
    ctx.save();ctx.clip(cortex)
    const points=[]
    for(let i=0;i<14500;i++){
      const x=random()*640-320,y=random()*450-245
      const fold=sin(x*.058+sin(y*.04)*1.8+sin(x*.035+y*.02)*2)+cos(.055*y+sin(x*.04)*2)
      circle(x,y,2.65,fold>.5?ink:teal,.37+fold*.17)
      if(random()<.003)points.push([x,y])
    }
    ctx.lineCap='round'
    for(const curve of ['M-160 64 Q-100 5 -50 14 T100 -46','M-24 -216 C-78 -168 35 -154 0 -66','M170 -189 Q120 -148 156 -108 T226 -65','M-245 -113 Q-204 -51 -114 -76 T-92 -9','M-89 112 Q-55 70 25 84 T140 24']){
      const path=new Path2D(curve)
      ctx.strokeStyle='#071729';ctx.globalAlpha=.85;ctx.lineWidth=8;ctx.stroke(path)
    }
    net(points,145)
    points.forEach(([x,y],i)=>{if(i%5===0)circle(x,y,5,gold)})
    ctx.restore();ctx.strokeStyle=ink;ctx.lineWidth=1.5;ctx.globalAlpha=.9;ctx.stroke(cortex)
  }
  if(!light&&!matchMedia('(prefers-reduced-motion: reduce)').matches)
    canvas.animate([{opacity:.15,scale:'.94'},{opacity:1,scale:1}],{duration:390})
}
