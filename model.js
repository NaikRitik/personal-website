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
 limb(player,hip,knee,.177,.128,skin)
 limb(player,hip,hem,.204,.19,shorts)
 oval(player,skin,...knee,.13,.13,.13)
 const sock=f=>knee.map((v,i)=>v+f*(ankle[i]-v))
 limb(player,knee,ankle,.118,.08,skin)
 limb(player,sock(.19),ankle,.132,.09,white)
 limb(player,sock(.21),sock(.28),.134,.13,trim)
 const boot=group(player,...ankle)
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
const ball=group(player,.84,.32,.25)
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
 renderer.render(scene,camera)
}
function resize(){
 const w=canvas.clientWidth,h=canvas.clientHeight
 const start=document.querySelector('.actions').getBoundingClientRect().bottom-canvas.getBoundingClientRect().top+12
 const unit=Math.min((h-start-55)/6.75,w/6)
 renderer.setSize(w,h,false)
 camera.left=-w/2/unit;camera.right=-camera.left
 camera.top=start/unit+4.05;camera.bottom=camera.top-h/unit
 camera.updateProjectionMatrix();render()
}
function tick(now){
 if(now-last>30){t+=Math.min(now-last,60)/1000;last=now;render()}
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
button.onclick=()=>{paused=!paused;sync()}
new ResizeObserver(resize).observe(canvas)
new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()}).observe(canvas)
resize();sync()
}


