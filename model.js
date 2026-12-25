const canvas=document.querySelector('canvas'),button=document.querySelector('button')
const T=THREE,scene=new T.Scene(),camera=new T.OrthographicCamera()
if(!canvas.getContext("webgl2",{alpha:true,antialias:true})){canvas.classList.add("fallback");button.hidden=true}else{
const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true})
renderer.setPixelRatio(Math.min(devicePixelRatio,1.75))
const {sin,cos,PI}=Math
function group(parent,x=0,y=0,z=0){
 const g=new T.Group();parent.add(g);g.position.set(x,y,z);return g
}
function mesh(parent,geo,color,x,y,z,glow=false){
 const mat=glow?new T.MeshBasicMaterial({color}):new T.MeshStandardMaterial({color,flatShading:true,roughness:.56})
 const m=new T.Mesh(geo,mat);parent.add(m);m.position.set(x,y,z);return m
}
function oval(g,color,x,y,z,w,h,d,glow=false){
 const o=mesh(g,new T.SphereGeometry(1,24,16),color,x,y,z,glow)
 o.scale.set(w,h,d);return o
}
function tube(g,color,x,y,z,r,s,h,n=12){
 return mesh(g,new T.CylinderGeometry(r,s,h,n),color,x,y,z)
}
const mint=0x53ffea,night=0x181343,lilac=0xa287ff,white=0xe0dcff
const world=group(scene)
let seed=23
function rand(){seed=(seed*16807)%2147483647;return seed/2147483647}
function island(x,y,z,r){
 const g=group(world,x,y,z)
 const top=[],mid=[],bottom=[]
 for(let i=0;i<15;i++){
  const a=i*2*PI/15,u=cos(a)*r,v=sin(a)*r*.77,k=.83+rand()*.22
  top.push([u*k,0,v*k]);mid.push([u*.8,-r*(.28+rand()*.35),v*.8])
  bottom.push([u*.37+.13*r,-r*(.78+rand()*.21),v*.37])
 }
 const palette=[0x292056,0x523aa6,0x332374,0x181641,0x614899]
 function face(a,b,c,color){
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...c],3))
  geo.computeVertexNormals()
  mesh(g,geo,color,0,0,0).material.side=T.DoubleSide
 }
 for(let i=0;i<15;i++){
  const j=(i+1)%15
  face([0,0,0],top[j],top[i],i%3?0x28678a:0x39648c)
  for(const [a,b] of [[top,mid],[mid,bottom]]){
   const color=palette[Math.floor(rand()*5)]
   face(a[i],a[j],b[i],color);face(b[i],a[j],b[j],color)
  }
  face(bottom[i],bottom[j],[.2*r,-1.19*r,0],night)
 }
 for(let i=0;i<42;i++){
  const a=rand()*PI*1.65+.7
  const leaf=mesh(g,new T.OctahedronGeometry(1),i%3?0x11acac:0x48f2bb,cos(a)*r*.77,.055*r,sin(a)*r*.53)
  leaf.scale.set(.035*r,(.06+rand()*.12)*r,.034*r);leaf.rotation.z=rand()-.5
 }
 return g
}
const center=island(0,0,0,2.05)
const sides=[]
for(const s of [-1,1]){
 const g=island(s*5.6,.95,-1,1.35)
 sides.push(g)
 for(let j=0;j<3;j++){
  const crystal=mesh(g,new T.OctahedronGeometry(.35),j===1?mint:lilac,(j-1)*.35,.26,0)
  crystal.scale.set(.65,j===1?2:1.2,.7);crystal.rotation.z=(1-j)*.35
 }
 const cable=new T.CatmullRomCurve3([[1.6,0,0],[3,-.56,-.3],[4.6,.9,-1]].map(([x,y,z])=>new T.Vector3(s*x,y,z)))
 mesh(world,new T.TubeGeometry(cable,48,.017,6),mint,0,0,0,true)
}
island(-3.55,-1.7,-2,.6)
const player=group(center,-.19,0,0)
const skin=0xb96836,hair=0x1c0e16,kit=0xffae16,trim=0x008b70,shorts=0x2332a0
function limb(parent,start,end,r1,r2,color){
 const a=new T.Vector3(...start),b=new T.Vector3(...end)
 const mid=a.clone().lerp(b,.5)
 const part=tube(parent,color,...mid.toArray(),r2,r1,a.distanceTo(b))
 part.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.sub(a).normalize())
 return part
}
const hipPivot=group(player,.19,1.58,0),kneePivot=group(hipPivot,.44,-.23,.53)
const torso=group(player,0,1.55,0)
torso.rotation.z=.08
tube(torso,kit,0,.49,0,.5,.37,.91,20).scale.z=.61
oval(torso,kit,0,.91,0,.51,.155,.295)
tube(torso,trim,0,1.04,0,.223,.24,.055)
tube(torso,skin,0,1.17,0,.17,.155,.26)
tube(player,shorts,0,1.58,0,.38,.4,.17).scale.z=.64
// Printed jersey numbers on both sides
const print=document.createElement('canvas')
print.width=256;print.height=256
const ink=print.getContext('2d')
ink.fillStyle='#053f49';ink.font='bold 190px Arial';ink.textAlign='center';ink.fillText('10',128,199)
const decal=new T.CanvasTexture(print)
decal.colorSpace=T.SRGBColorSpace
for(const s of [-1,1]){
 const number=new T.Mesh(new T.PlaneGeometry(.39,.39),new T.MeshBasicMaterial({map:decal,transparent:true}))
 torso.add(number);number.position.set(0,.57,s*.289);number.rotation.y=s===1?0:PI;number.rotation.x=.087
 const shoulder=[s*.43,.89,0],elbow=[s*.72,.49,-.05],hand=[s*.53,.1,.24]
 oval(torso,kit,...shoulder,.167,.16,.16)
 limb(torso,shoulder,elbow,.15,.1,skin)
 limb(torso,shoulder,[s*.63,.61,-.035],.169,.149,kit)
 limb(torso,[s*.61,.64,-.03],[s*.64,.6,-.038],.153,.15,trim)
 oval(torso,skin,...elbow,.101,.105,.104)
 limb(torso,elbow,hand,.105,.069,skin)
 limb(torso,[s*.57,.18,.18],hand,.092,.084,white)
 oval(torso,skin,...hand,.086,.13,.084)
 const lift=s===1
 const hip=[s*.19,1.58,0],knee=lift?[.63,1.35,.53]:[-.24,.88,.02],ankle=lift?[.81,.78,.14]:[-.29,.16,0]
 const hem=hip.map((v,i)=>v+.63*(knee[i]-v))
 const upper=lift?group(hipPivot,-.19,-1.58,0):player
 const lower=lift?group(kneePivot,-.63,-1.35,-.53):player
 limb(upper,hip,knee,.177,.128,skin)
 limb(upper,hip,hem,.204,.19,shorts)
 oval(lower,skin,...knee,.13,.13,.13)
 const sock=f=>knee.map((v,i)=>v+f*(ankle[i]-v))
 limb(lower,knee,ankle,.118,.08,skin)
 limb(lower,sock(.19),ankle,.132,.09,white)
 limb(lower,sock(.21),sock(.28),.134,.13,trim)
 const boot=group(lower,...ankle)
 boot.rotation.y=s*.23
 oval(boot,0x03c6cd,0,-.025,.085,.137,.117,.26)
 oval(boot,night,0,-.109,.09,.139,.045,.262)
 for(let i=0;i<3;i++)oval(boot,white,0,.075-i*.008,.08+i*.04,.079,.01,.012)
}
const head=group(torso,0,1.58,0)
const eyes=[]
oval(head,skin,0,0,0,.439,.48,.417)
oval(head,skin,0,-.175,.052,.382,.327,.36)
for(const s of [-1,1]){
 oval(head,skin,s*.417,-.035,0,.085,.124,.074)
 oval(head,white,s*.437,-.113,.047,.029,.03,.029)
 const eye=group(head,s*.165,-.03,.388)
 eye.rotation.y=s*.35
 oval(eye,hair,0,0,0,.049,.074,.032)
 oval(eye,white,-.012,.025,.03,.013,.014,.009,true)
 eyes.push(eye)
 oval(head,hair,s*.171,.096,.386,.107,.024,.027).rotation.z=s*.16
}
oval(head,0xad5427,0,-.124,.413,.052,.047,.047)
mesh(head,new T.TubeGeometry(new T.QuadraticBezierCurve3(new T.Vector3(-.095,-.227,.398),new T.Vector3(0,-.275,.41),new T.Vector3(.105,-.21,.398)),14,.012,6),hair,0,0,0)
oval(head,hair,0,.22,-.065,.467,.415,.438)
for(let i=0;i<65;i++){
 const a=i*2.4,y=i/65,r=.432*Math.sqrt(1-y*y)
 const lock=mesh(head,new T.DodecahedronGeometry(.105+rand()*.05),i%4===0?0xe59d4e:i%3===0?0x804020:0x321920,r*cos(a),.27+.35*y+.045*sin(3*a),r*sin(a)-.025)
 lock.rotation.set(a,y,a*.4)
}
const kickoff=group(player,.84,.32,.25)
const ball=group(scene)
const startPoint=new T.Vector3(),flightPoint=new T.Vector3()
const trail=Array.from({length:14},(_,i)=>{
 const dot=oval(scene,mint,0,0,0,1,1,1,true)
 dot.material.transparent=true
 dot.material.opacity=.55*(1-i/14)
 dot.material.depthWrite=false
 return dot
})
mesh(ball,new T.IcosahedronGeometry(.32,2),white,0,0,0)
const vertices=new T.IcosahedronGeometry(1).attributes.position
const seen=new Set()
for(let i=0;i<vertices.count;i++){
 const v=new T.Vector3().fromBufferAttribute(vertices,i)
 if(seen.has(v.toArray().join()))continue
 seen.add(v.toArray().join())
 const patch=tube(ball,night,v.x*.309,v.y*.309,v.z*.309,.113,.113,.026,5)
 patch.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v)
}
const rocks=[]
for(const s of [-1,1]){
 for(let i=0;i<9;i++){
  const rock=mesh(scene,new T.DodecahedronGeometry(i?.07+rand()*.23:.92),i%2?0x443383:0x57449d,s*(4.7+rand()*5),rand()*8-2,-4)
  if(!i){rock.position.set(s*6.6,5,-4);rock.scale.set(.58,1.5,.63)}
  rocks.push(rock)
 }
}
const stars=[]
for(let i=0;i<1100;i++)stars.push(rand()*40-20,rand()*24-10,-6-rand()*6)
const dust=new T.BufferGeometry()
dust.setAttribute('position',new T.Float32BufferAttribute(stars,3))
scene.add(new T.Points(dust,new T.PointsMaterial({size:.018,color:0xbcdfff,transparent:true,opacity:.72})))
scene.add(new T.HemisphereLight(0xdfeaff,0x7553ff,1.5))
for(const [color,x,y,z,power] of [[0xffccff,5,7,3,2],[0x49faff,-4,3,-3,3],[0xac74ff,3,1,-3,3]]){
 const l=new T.DirectionalLight(color,power);l.position.set(x,y,z);scene.add(l)
}
const fill=new T.DirectionalLight(0xffeddf,1.1);fill.position.set(-2,2,6);scene.add(fill)
camera.position.set(0,6,25);camera.lookAt(0,0,0)
let t=0,paused=matchMedia('(prefers-reduced-motion: reduce)').matches,visible=true,last=0,frame,drag=null,spin=0,mx=0,my=0
function render(){
 world.rotation.y=spin+.1*sin(t*.56)+mx*.15
 head.rotation.y=mx*.55+.24*sin(t*.78)
 head.rotation.x=my*.22+.045*cos(t)
 torso.rotation.z=.08+.016*sin(t*1.5)
 eyes.forEach(e=>e.scale.y=t%4.3>4.16?.08:1)
 rocks.forEach((r,i)=>{r.rotation.set(i+t*.09,i+t*.13,.42*sin(i+t*.37))})
 sides.forEach((g,i)=>g.position.y=.95+.09*sin(t+i*3))
 world.position.y=.065*sin(t*1.2)
 travel();renderer.render(scene,camera)
}
const chapters=[...document.querySelectorAll('section:not(#projects),article')]
const models=chapters.map(()=>group(scene))
const [planet,computer,network,chart,shop,shield,cube,goal]=models
const box=(g,c,x,y,z,w,h,d)=>mesh(g,new T.BoxGeometry(w,h,d),c,x,y,z)
function halo(g,r,color,tilt){
 const ring=mesh(g,new T.TorusGeometry(r,.024,8,96),color,0,0,0,true)
 ring.rotation.x=tilt
 return ring
}
mesh(planet,new T.IcosahedronGeometry(1.42,2),0x6753df,0,0,0)
for(const r of [1.77,1.9,2.21])halo(planet,r,r===1.9?lilac:mint,1.53)
planet.rotation.z=.4
oval(planet,mint,1.95,.87,0,.23,.23,.23)
oval(planet,lilac,-1.62,-1.35,0,.32,.32,.32)
box(computer,lilac,0,-1,.45,3.65,.15,2.25)
box(computer,night,0,.12,-.6,3.65,2.35,.2)
box(computer,0x302779,0,.12,-.48,3.4,2.12,.06)
for(let i=0;i<7;i++){
 const w=.6+rand()*1.3
 box(computer,[mint,lilac,white][i%3],-1.41+w/2+(i%3)*.21,.9-i*.25,-.43,w,.085,.04)
}
for(let i=0;i<11;i++)for(let j=0;j<4;j++)box(computer,night,i*.29-1.45,-.89,j*.28-.28,.25,.075,.23)
box(computer,0x5445aa,0,-.91,1.16,1.07,.06,.56)
computer.rotation.x=.18
const net=new T.IcosahedronGeometry(1.76,0)
network.add(new T.LineSegments(new T.EdgesGeometry(net),new T.LineBasicMaterial({color:0x80bcff})))
mesh(network,new T.IcosahedronGeometry(.85,1),0x734cdd,0,0,0)
const unique=new Set()
for(let i=0;i<net.attributes.position.count;i++){
 const p=new T.Vector3().fromBufferAttribute(net.attributes.position,i)
 if(unique.has(p.toArray().join()))continue
 unique.add(p.toArray().join())
 oval(network,mint,p.x,p.y,p.z,.19,.19,.19)
}
for(let i=0;i<6;i++){
 const h=[.7,1.4,1.1,2.2,1.9,3][i]
 box(chart,i===5?mint:lilac,i*.6-1.5,h/2-1.5,0,.45,h,.7)
}
const curve=new T.CatmullRomCurve3([[-1.8,-.45],[-.7,.6],[.1,.33],[1.7,1.97]].map(([x,y])=>new T.Vector3(x,y,.6)))
mesh(chart,new T.TubeGeometry(curve,48,.045,8),mint,0,0,0,true)
box(shop,0x7054d7,0,-.36,0,2.75,2.75,1.22)
for(const s of [-1,1])mesh(shop,new T.TorusGeometry(.67,.077,8,48),mint,0,1,s*.31)
oval(shop,white,0,-.62,.62,.51,.38,.1)
for(let i=0;i<4;i++)oval(shop,white,(i-1.5)*.36,.02-Math.abs(i-1.5)*.18,.63,.14,.19,.08)
const outline=new T.Shape()
outline.moveTo(0,1.75);outline.lineTo(1.47,1.2);outline.quadraticCurveTo(1.6,-1,0,-1.85)
outline.quadraticCurveTo(-1.6,-1,-1.47,1.2);outline.closePath()
mesh(shield,new T.ExtrudeGeometry(outline,{depth:.34,bevelSize:.09,bevelThickness:.1}),0x6543cf,0,0,0)
mesh(shield,new T.TorusGeometry(.43,.096,8,36),mint,0,.33,.55)
box(shield,white,0,-.2,.58,1.24,.86,.25)
oval(shield,night,0,-.18,.72,.1,.18,.04)
for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)for(let k=-1;k<=1;k++){
 box(cube,[lilac,mint,0x5441cf][(i+j+2*k+6)%3],i,j,k,.85,.85,.85)
}
cube.rotation.z=.35
// Open-front goal with a continuous square mesh along the back, roof and sides.
const post=(a,b,r=.047,c=white)=>limb(goal,a,b,r,r,c).material.emissive.setHex(c).multiplyScalar(.35)
for(const x of [-2,2]){
 post([x,-1,.8],[x,1,.8])
 post([x,-1,.8],[x,-1,-.9],.032,lilac)
 post([x,-1,-.9],[x,1,-.9],.025,lilac)
 post([x,1,-.9],[x,1,.8],.025,lilac)
}
post([-2,1,.8],[2,1,.8])
post([-2,-1,-.9],[2,-1,-.9],.03,lilac)
box(goal,0x155365,0,-1.07,0,4.5,.09,2.35)
box(goal,mint,0,-1.015,.8,4.42,.018,.045)
const cords=[],indices=[]
function grid(cols,rows,point){
 const base=cords.length/3
 for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
  const k=base+j*(cols+1)+i
  cords.push(...point(i/cols,j/rows))
  if(i)indices.push(k-1,k)
  if(j)indices.push(k-cols-1,k)
 }
}
grid(24,12,(u,v)=>[4*u-2,2*v-1,-.9])
const backCount=cords.length/3
grid(24,10,(u,v)=>[4*u-2,1,1.7*v-.9])
for(const x of [-2,2])grid(10,12,(u,v)=>[x,2*v-1,1.7*u-.9])
const netGeo=new T.BufferGeometry()
const netPos=new T.Float32BufferAttribute(cords,3)
netGeo.setAttribute('position',netPos)
netGeo.setIndex(indices)
const netMat=new T.LineBasicMaterial({color:0x78bdef,transparent:true,opacity:.57})
goal.add(new T.LineSegments(netGeo,netMat))
const hitX=.65,hitY=.26
const bursts=Array.from({length:24},(_,i)=>{
 const shard=mesh(goal,new T.OctahedronGeometry(.065),i%2?mint:white,0,0,0,true)
 shard.visible=false
 return shard
})
const aim=new T.Vector3(),flash=new T.Color(mint)
let approach=0,hitTime=null
// A single impact drives the typography, confetti and optional stadium audio.
const soundSwitch=document.createElement('button')
soundSwitch.className='sound-switch'
const banner=document.createElement('div')
banner.className='goal-banner'
banner.textContent='GOAL!'
banner.setAttribute('aria-hidden','true')
const party=document.createElement('div')
party.className='confetti'
party.setAttribute('aria-hidden','true')
document.body.append(soundSwitch,party,banner)
let context,clip,playing,enabled=false,armed=true
function toggleSound(value){
 enabled=value
 soundSwitch.textContent=value?'Sound on':'Sound off'
 soundSwitch.setAttribute('aria-pressed',String(value))
 if(!value)playing?.stop()
}
toggleSound(false)
function cheer(){
 if(!enabled||!clip||context.state!=='running')return
 playing?.stop()
 playing=context.createBufferSource()
 playing.buffer=clip
 const gain=context.createGain()
 gain.gain.value=.48
 playing.connect(gain).connect(context.destination)
 playing.start()
}
soundSwitch.onclick=async()=>{
 if(enabled){toggleSound(false);return}
 toggleSound(true)
 try{
  context??=new AudioContext()
  await context.resume()
  if(!clip){
   const response=await fetch('cheer.wav')
   if(!response.ok)throw Error('Crowd clip unavailable')
   clip=await context.decodeAudioData(await response.arrayBuffer())
  }
  if(hitTime!==null&&t-hitTime<2.6)cheer()
 }catch{
  toggleSound(false)
  soundSwitch.textContent='Retry sound'
 }
}
const colors=['#75fff0','#ffc957','#ac85ff','#ff76ac','#fff']
function clearParty(){
 party.replaceChildren()
 banner.getAnimations().forEach(a=>a.cancel())
}
function celebrate(){
 clearParty()
 const stop=stops.at(-1)
 const cx=width/2+stop.x,cy=stop.y-scrollY
 const size=goal.scale.x*unit
 banner.style.left=cx+'px'
 banner.style.top=Math.max(98,cy-size*1.92)+'px'
 banner.animate([
  {transform:'translate(-50%,-50%) scale(.25) rotate(-14deg)',opacity:0},
  {transform:'translate(-50%,-50%) scale(1.16) rotate(-5deg)',opacity:1,offset:.11},
  {transform:'translate(-50%,-50%) scale(1) rotate(-4deg)',opacity:1,offset:.21},
  {transform:'translate(-50%,-50%) scale(1.04) rotate(-4deg)',opacity:1,offset:.76},
  {transform:'translate(-50%,-95%) scale(.94) rotate(-3deg)',opacity:0}
 ],{duration:2200,easing:'ease-out'})
 for(let i=0;i<(compact?64:110);i++){
  const bit=document.createElement('b')
  const side=i%2?1:-1
  const speed=(Math.random()-.54)*Math.min(width*.55,570)
  const rise=100+Math.random()*Math.min(240,cy*.87)
  bit.style.cssText='left:'+(cx+side*1.73*size)+'px;top:'+cy+'px;background:'+colors[i%5]
  party.append(bit)
  const frames=Array.from({length:17},(_,k)=>{
   const u=k/16
   const x=speed*u+side*14*sin(u*9)
   const y=-4*rise*u*(1-u)+u*u*height*.63
   return {transform:'translate('+x+'px,'+y+'px) rotate('+u*side*790+'deg) rotateY('+u*1360+'deg)',opacity:Math.min(1,4*(1-u))}
  })
  bit.animate(frames,{duration:1550+Math.random()*1100}).onfinish=()=>bit.remove()
 }
 cheer()
}

function finishShot(dt){
 const remaining=Math.max(0,document.documentElement.scrollHeight-height-scrollY-1)
 if(remaining>height*.18&&!armed){armed=true;clearParty();playing?.stop()}
 if(remaining>height*.48){approach=0;hitTime=null;return}
 const target=remaining===0?1:.76*clamp(1-remaining/(height*.42))
 // Rate-limit fast flicks so even an End key jump shows the final strike.
 approach=paused?target:Math.max(approach-dt/300,Math.min(target,approach+dt/540))
 if(remaining>3||approach<1)hitTime=null
 else if(hitTime===null){
  hitTime=t
  if(armed&&!paused){armed=false;celebrate()}
 }
 const age=hitTime===null?0:t-hitTime
 const impact=age<1.8?Math.exp(-3.6*age)*sin(15*age):0
 const phase=smooth(approach/.76)
 const drop=clamp((age-.15)/.58)
 const bounce=Math.max(0,sin((age-.73)*12))*Math.exp(-5*Math.max(0,age-.73))
 const lift=age>.73?.29*bounce:0
 const depth=1.45-2.03*clamp((approach-.76)/.24)-1.04*impact+.49*smooth(age/.7)
 aim.set(hitX-.24*drop,hitY-.94*drop*drop+lift,depth)
 goal.localToWorld(aim)
 ball.position.lerp(aim,phase)
 ball.position.y+=sin(PI*phase)*goal.scale.x*.58
 ball.scale.lerp(goal.scale,phase)
 ball.rotation.x-=approach*5+Math.min(age,1)*2
 if(paused&&approach===1){
  ball.visible=true
  ball.position.copy(goal.localToWorld(aim.set(.41,-.68,-.09)))
 }
 for(const dot of trail)dot.scale.multiplyScalar(1-smooth(phase*3))
 // Pin the border. Delay the oscillation by distance from the impact.
 for(let i=0;i<backCount;i++){
  const x=cords[3*i],y=cords[3*i+1]
  const r=Math.hypot(x-hitX,y-hitY)
  const delay=Math.max(0,age-r*.084)
  const pin=Math.min(1,(2-Math.abs(x))*2,(1-Math.abs(y))*2)
  const wave=1.24*sin(15*delay)*Math.exp(-3.6*delay-r*.77)
  netPos.setZ(i,-.9-pin*wave)
 }
 netPos.needsUpdate=true
 netMat.opacity=.57+Math.abs(impact)*.6
 netMat.color.setHex(0x78bdef).lerp(flash,Math.min(1,Math.abs(impact)*2))
 bursts.forEach((shard,i)=>{
  shard.visible=age>0&&age<.68
  if(!shard.visible)return
  const a=i*2.4,r=age*(2.4+i%5)
  shard.position.set(hitX+r*cos(a),hitY+r*sin(a)-age*age,-.58+age*(i%4))
  shard.scale.setScalar(1-age/.68)
 })
}
// Measure each scroll stop once per layout change. Screen coordinates are
// projected into a shared orthographic scene so native scrolling stays intact.
document.body.prepend(canvas)
document.body.classList.add('journey')
const hero=document.querySelector('.hero'),intro=document.querySelector('.intro')
rocks.forEach(r=>r.userData.y=r.position.y)
const dustField=scene.children.find(o=>o.isPoints)
let stops=[],width,height,unit,origin,compact
function resize(){
 width=canvas.clientWidth;height=canvas.clientHeight
 compact=matchMedia('(max-width:850px)').matches
 origin=document.querySelector('.actions').getBoundingClientRect().bottom+scrollY+12
 unit=Math.min((hero.offsetHeight-origin-55)/6.75,width/6)
 renderer.setSize(width,height,false)
 camera.left=-width/2/unit;camera.right=-camera.left
 camera.top=height/2/unit;camera.bottom=-camera.top
 camera.updateProjectionMatrix()
 stops=chapters.map(el=>{
  el.style.removeProperty('--enter')
  const rect=el.getBoundingClientRect()
  // Derive the free column from the text column, including non-alternating sections.
  const dir=rect.left+rect.width/2<width/2?1:-1
  const gap=dir>0?width-rect.right:rect.left
  return {dir,x:compact?0:dir*(width-gap)/2,y:rect.top+scrollY+(compact?138:rect.height/2)}
 })
 render()
}
const clamp=x=>Math.min(1,Math.max(0,x))
function smooth(v){
 const u=clamp(v)
 return u*u*(3-2*u)
}
// Project the flight onto a plane in front of the models. Between panels
// the ball passes through the gutter so it never has to cross a paragraph.
function flight(y,out){
 const h=height
 const launch=clamp((y/h-.111)/.76)
 const arc=4*launch*(1-launch)
 let x=compact?width*.46:0
 let py=h*(.51+.09*sin(y/h*PI*2))
 for(const stop of stops){
  const dy=stop.y-y
  if(compact){
   const near=smooth((dy-95)/105)*smooth((h-dy)/175)
   x-=near*width*.17
   py+=(dy-py-30)*near
  }else{
   const u=(dy/h-.5)*2
   const near=smooth(1-Math.abs(u))
   x+=near*(stop.x+stop.dir*width*.139*cos(u*PI))
   py-=near*h*(.165+.13*sin(u*PI))
  }
 }
 const depth=3+arc*3
 out.set((x+width*(compact?0:.21)*arc)/unit,(h/2-py)/unit,depth)
 out.applyQuaternion(camera.quaternion)
 out.lerpVectors(startPoint,out,1-(1-launch)**2)
 out.addScaledVector(camera.up,arc*h*.29/unit)
 return out
}
function animateKick(y){
 const p=paused?0:y/height
 const wind=smooth(p/.075),strike=smooth((p-.075)/.095)
 const recover=smooth((p-.17)/.32)
 const swing=strike-recover
 hipPivot.rotation.z=-.08*(wind-strike)+.38*swing
 kneePivot.rotation.x=1.04*(wind-strike)-.93*swing
 kneePivot.rotation.z=-.39*(wind-strike)+.52*swing
 torso.rotation.z+=.14*(wind-strike)-.24*swing
 kickoff.getWorldPosition(startPoint)
 if(p<=.111){
  ball.position.copy(startPoint)
  ball.quaternion.copy(world.quaternion)
  ball.scale.copy(world.scale)
 }else{
  flight(y,ball.position)
  const distance=p-.111
  const radius=compact?Math.min(width*.027,16):Math.min(width*.028,33)
  const target=radius*(1+.14*sin(distance*6))/.32/unit
  const scale=T.MathUtils.lerp(world.scale.x,target,smooth(distance/.45))
  ball.scale.setScalar(scale+(compact?.25:.6)*sin(PI*clamp(distance/.76)))
  ball.rotation.set(-distance*8,world.rotation.y+distance*4,-distance*6)
 }
 ball.visible=!paused||world.visible
 trail.forEach((dot,i)=>{
  const delay=(i+1)*.009
  dot.visible=p>.111+delay
  if(!dot.visible)return
  flight(y-delay*height,dot.position)
  dot.scale.setScalar(ball.scale.x*.055*(1-i/14))
 })
}
// Ease wheel steps during the kick. Keep the document scroll native.
let kickScroll=scrollY,previousFrame=performance.now()
function travel(){
 const now=performance.now()
 const dt=Math.min(50,now-previousFrame)
 previousFrame=now
 const gap=scrollY-kickScroll
 if(paused||Math.abs(gap)<.3||Math.abs(gap)>height*.7||scrollY>height*.75){
  kickScroll=scrollY
 }else{
  kickScroll+=gap*(1-Math.exp(-dt/85))
 }
 const y=kickScroll,exit=paused?0:clamp(y/height)
 const up=1/Math.cos(Math.atan2(6,25))
 world.position.y+=(height/2-origin-4.05*unit+y)/unit*up
 world.visible=y<hero.offsetHeight
 world.rotation.y+=exit*1.65
 world.scale.setScalar(1-exit*.47)
 animateKick(y)
 intro.style.opacity=1-clamp(exit*2.8)
 dustField.position.y=1.5+sin(y*.001)*1.6
 rocks.forEach(r=>{r.visible=y<height*.65;r.position.y=r.userData.y+world.position.y})
 models.forEach((model,i)=>{
  const {dir,x,y:stopY}=stops[i]
  const offset=stopY-scrollY-height/2
  const slide=paused?0:clamp((offset/height-(compact?-.03:.21))*3.3)
  model.visible=Math.abs(offset)<height*.5+350
  if(!model.visible)return
  const size=compact?Math.min(width*.41,190):Math.min(width*.29,height*.47,490)
  model.position.set(x/unit,-offset/unit*up+.07*sin(t+i),0)
  model.scale.setScalar(size/4.5/unit*(1-.65*slide))
  model.rotation.y=spin+dir*.37+sin(t*.68+i)*.23+mx*.25+(paused?0:offset/height*1.7)
  if(i===2||i===6)model.rotation.y+=t*.25
  if(model===goal){
   model.rotation.y=-.39+.12*sin(t*.6)+mx*.07
   model.rotation.x=.085
   model.scale.multiplyScalar(1.14)
  }
  chapters[i].style.setProperty('--enter',slide)
 })
 finishShot(dt)
}
function tick(now){
 if(now-last>14){t+=Math.min(now-last,60)/1000;last=now;render()}
 frame=requestAnimationFrame(tick)
}
function sync(){
 cancelAnimationFrame(frame)
 button.textContent=paused?'▶':'Ⅱ'
 button.setAttribute('aria-label',paused?'Play animation':'Pause animation')
 if(visible&&!paused)frame=requestAnimationFrame(tick)
}
canvas.onpointerdown=e=>{drag=e.clientX;canvas.setPointerCapture(e.pointerId)}
canvas.onlostpointercapture=()=>drag=null
canvas.onpointermove=e=>{
 if(drag!==null){spin+=(e.clientX-drag)*.009;drag=e.clientX}
 if(!paused){mx=e.offsetX/canvas.clientWidth*2-1;my=e.offsetY/canvas.clientHeight*2-1}
 if(drag!==null)render()
}
button.onclick=()=>{paused=!paused;if(paused){clearParty();playing?.stop()}sync();render()}
new ResizeObserver(resize).observe(canvas)
new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()}).observe(canvas)
window.addEventListener('scroll',()=>{if(paused)render()},{passive:true})
new ResizeObserver(resize).observe(document.body)
resize();sync()
}
