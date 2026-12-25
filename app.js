const $ = s => document.querySelector(s)
const paths = {
  history:'M3 11a9 9 0 1 1 2 7 M3 5v6h6 M12 7v5l3 2',
  shuffle:'M3 6h2c5 0 8 12 13 12h3m-3-3 3 3-3 3M3 18h2q2 0 4-3m6-6q1-3 4-3h2m-3-3 3 3-3 3',
  pause:'M7 6h2v12H7zM15 6h2v12h-2z',play:'M7 4l12 8-12 8z',
  restart:'M4 11a8 8 0 1 1 2 6M4 5v6h6',
  mute:'M3 9h4l5-4v14l-5-4H3zM16 10l5 5m0-5-5 5',
  sound:'M3 9h4l5-4v14l-5-4H3zM16 9q3 3 0 6m3-9q6 6 0 12',
  full:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',
  exit:'M9 4v5H4m11-5v5h5m0 6h-5v5m-6 0v-5H4',
  layers:'M2 8l10-5 10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5',
  sliders:'M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
  down:'M5 9l7 7 7-7', check:'M4 12l5 5L20 6',close:'M6 6l12 12M18 6 6 18'
}
const icon = k => `<svg width="20" height="20" viewBox="0 0 24 24" fill="${['play','pause'].includes(k)?'currentColor':'none'}" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[k]}"/></svg>`
document.querySelectorAll('[data-icon]').forEach(b=>b.insertAdjacentHTML('afterbegin',icon(b.dataset.icon)))
$('#more').insertAdjacentHTML('beforeend',icon('down'))
$('#brand').innerHTML=Array.from({length:10},(_,i)=>`<rect x="-3.6" y="-17.7" width="7.2" height="16" rx="3.6" transform="rotate(${36*i})"/>`).join('')
const stage=$('#stage'), canvas=$('canvas'), ctx=canvas.getContext('2d')
const colors={
  Playful:['#ff604e','#ac92ff','#ffda45','#4077ff','#c2f74c','#ff8dca','#50e4be','#ff903d'],
  Ocean:['#76efff','#2782ff','#aefff0','#3674cf','#62dbbd','#c8ebff','#6fa3fa','#4bb1dc'],
  Sunset:['#ff494e','#ff779a','#ffd06c','#ff9782','#fea642','#f99add','#fc586e','#ff8844'],
  Pastel:['#f9b3a7','#cbbeff','#fff1ad','#afcdff','#dcffab','#fbc7ef','#acecd8','#ffcca1'],
  Monochrome:['#aaaaaa','#858585','#cecece','#666666','#bcbcbc','#969696','#dedede','#737373']
}
const backgrounds={
  Graphite:'#16171b',Black:'#030305',Midnight:'#122044',Plum:'#362141',Forest:'#12392e',Merlot:'#561d36',
  Cream:'#fff5df',White:'#ffffff',Mint:'#d2f5e5',Sky:'#c9e7ff',Lilac:'#e4dbff',Peach:'#ffd9c6',
  Aurora:'linear-gradient(135deg,#144842,#192055 58%,#482058)',
  Sunset:'linear-gradient(145deg,#ec7756,#a02d64 48%,#301c56)',
  Lagoon:'linear-gradient(150deg,#096b80,#0c2557)',
  Candy:'linear-gradient(120deg,#ffcce0,#e0d6ff,#aff3fd)',
  Dots:'radial-gradient(#577083 1px,transparent 1.5px) center/18px 18px #101c28',
  Grid:'linear-gradient(#ffffff19 1px,transparent 1px) center/30px 30px,linear-gradient(90deg,#ffffff19 1px,transparent 1px) center/30px 30px #1b1b26'
}
const defaults={count:18,speed:1,variation:60,movement:'Mixed',interaction:'Pass through',style:'Assorted',palette:'Playful',size:100,spin:40,effects:"Mixed",volume:40,aspect:'Wide',background:'Graphite'}
let records=[], current, playing=true, elapsed=0, shapes=[], height, muted=true
try{
  records=JSON.parse(localStorage.formaScenes||'[]')
  for(const scene of records)scene.effects ??= defaults.effects
  current=records.find(r=>r.id==localStorage.formaCurrent)
}catch{}
function save(){
  try{
    localStorage.formaScenes=JSON.stringify(records)
    localStorage.formaCurrent=current.id
  }catch{$('#saved').textContent='Storage unavailable'}
}
const ratios={Wide:2.32,'16:9':16/9,Square:1,Portrait:9/16}
const W=1200, tau=Math.PI*2
// Each tuple holds position, radius, silhouette, color and initial angle.
const initial=[
 [108,108,63,0,1,.15],[304,65,25,1,4,0],[466,127,59,2,0,-.36],
 [674,80,42,3,2,0],[885,111,69,4,3,.38],[1103,78,31,5,5,-.32],
 [205,252,54,6,2,.27],[354,222,34,7,6,-.47],[589,267,74,8,5,-.14],
 [755,219,23,1,0,0],[1026,242,63,9,4,-.27],[70,345,25,3,5,0],
 [274,417,64,10,3,-.39],[444,369,41,5,7,.48],[672,451,26,7,6,.39],
 [834,386,64,0,1,.2],[973,451,30,2,2,.39],[1119,389,46,1,0,0]
]
function makeShapes(s,limit=80){
  let seed=s.seed
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const items=[]
  for(let i=0;i<limit;i++){
    let r=(24+rand()*42),x,y
    for(let attempt=0;attempt<80;attempt++){
      x=75+rand()*1050;y=70+rand()*377
      if(items.every(p=>Math.hypot(p.x-x,p.y-y)>p.base+r+25))break
    }
    let [px,py,base,type,color,a]=s.id===1&&initial[i]||[x,y,r,(i+seed%11)%11,(i+seed%7)%8,rand()*tau]
    const angle=rand()*tau
    items.push({x:px,y:py,base,type,color,a,angle,phase:rand()*tau,rate:rand()*2-1,turn:rand()>.5?1:-1,mode:i%3})
  }
  return items
}
function radius(p,s){return p.base*Math.min(s.size/100*Math.min(1,Math.sqrt(24/s.count)),s.interaction==="Bounce"?Math.sqrt(43/s.count):Infinity)}
function shapeType(p,s){
  const t=({Geometric:[1,2,3,6,7,10],Organic:[0,4,8,9],Circles:[1]})[s.style]
  return t?t[p.type%t.length]:p.type
}
function draw(c,p,s){
  const r=radius(p,s)
  c.save()
  c.translate(p.x,p.y);c.rotate(p.a);c.scale(r,r)
  c.fillStyle=c.strokeStyle=colors[s.palette][p.color]
  c.beginPath()
  switch(shapeType(p,s)){
    case 0:
      for(let j=0;j<5;j++){c.fillRect(-.155,-1,.31,2);c.rotate(Math.PI/5)}
      break
    case 1:c.arc(0,0,1,0,tau);break
    case 2:
      c.moveTo(0,-.86);c.lineTo(.84,.59);c.lineTo(-.84,.59);c.closePath()
      c.lineJoin='round';c.lineWidth=.28;c.stroke();break
    case 3:c.arc(0,0,.79,0,tau);c.lineWidth=.42;c.stroke();c.beginPath();break
    case 4:
      c.moveTo(-.95,0)
      for(let j=0;j<5;j++)c.quadraticCurveTo(-.76+j*.38,j%2?.54:-.54,-.57+j*.38,0)
      c.lineWidth=.27;c.lineCap='round';c.stroke();c.beginPath();break
    case 5:c.roundRect(-.95,-.36,1.9,.72,.36);break
    case 6:c.arc(0,-.33,1,0,Math.PI);break
    case 7:c.roundRect(-.78,-.78,1.56,1.56,.22);break
    case 8:
      for(let j=0;j<9;j++){
        c.moveTo(1,0);c.arc(.67,0,.33,0,tau);c.rotate(tau/9)
      }
      c.moveTo(.68,0);c.arc(0,0,.68,0,tau);break
    case 9:
      for(let j=0;j<4;j++){
        c.lineTo(0,-1);c.quadraticCurveTo(.09,-.09,1,0);c.rotate(Math.PI/2)
      }break
    case 10:c.arc(0,.32,.73,Math.PI,tau);c.lineWidth=.53;c.stroke();c.beginPath();break
  }
  c.fill();c.restore()
}
let ac, output, lastHit=-1, previewEnd=0, audioRequest=0, loading=false
const samples={}, levels={Pop:1,Wood:3.4,Glass:1.45,Arcade:1.6}
const activeSounds=new Set()
function silence(){
  audioRequest++
  for(const src of activeSounds)src.stop()
  activeSounds.clear()
  lastHit=-1
  previewEnd=0
  loading=false
}
function audioUI(message=''){
  changeButton('#sound',muted?'mute':'sound',muted?'Enable sound':'Mute sound')
  $('#preview').innerHTML=icon('sound')+(muted?'Enable &amp; preview':'Preview')
  $('#audioStatus').textContent=message||(!current.volume?'Raise volume to hear sound.':'')
  if(output)output.gain.value=muted?0:current.volume/140
}
async function loadSample(name){
  if(samples[name])return
  const response=await fetch(name.toLowerCase()+'.wav')
  if(!response.ok)throw Error(name)
  samples[name]=await ac.decodeAudioData(await response.arrayBuffer())
}
function playSample(name,rate,when){
  const src=ac.createBufferSource(), gain=ac.createGain()
  src.buffer=samples[name]
  src.playbackRate.value=rate
  gain.gain.value=levels[name]
  src.connect(gain).connect(output)
  activeSounds.add(src)
  src.onended=()=>activeSounds.delete(src)
  src.start(when)
}
async function enable(preview=true){
  silence()
  const request=audioRequest
  const names=current.effects==='Mixed'?Object.keys(levels):[current.effects]
  muted=false
  loading=true
  audioUI()
  try{
    if(!ac){
      ac=new AudioContext()
      output=ac.createGain()
      output.connect(ac.destination)
      audioUI()
    }
    await ac.resume()
    await Promise.all(names.map(loadSample))
    if(request!==audioRequest)return
    if(ac.state!=='running')throw Error('Suspended')
    loading=false
    if(!preview||!current.volume)return
    // Keep comparisons at natural pitch and leave space before motion sounds resume.
    const start=ac.currentTime
    names.forEach((name,i)=>playSample(name,1,start+i*.45))
    previewEnd=start+(names.length-1)*.45+.7
  }catch{
    if(request!==audioRequest)return
    silence()
    muted=true
    audioUI('Could not play '+current.effects+'. Tap Enable & preview to retry.')
  }
}
function hit(p,event){
  if(muted||loading||!ac||!current.volume||!playing||ac.currentTime<previewEnd)return
  if(ac.currentTime-lastHit<.09+.07/current.speed)return
  const name=current.effects==='Mixed'?event:current.effects
  lastHit=ac.currentTime
  playSample(name,(.6+.4*Math.sqrt(current.speed))*(1+(50-p.base)/130),lastHit)
}
// Sample the actual canvas paths once, including strokes, holes and concavities.
// Keep the masks in local coordinates so they work at any size or rotation.
const masks=[], scale=96, side=240, half=side/2
function silhouette(type){
  if(masks[type])return masks[type]
  const surface=document.createElement('canvas')
  surface.width=surface.height=side
  const c=surface.getContext('2d')
  c.translate(half,half)
  draw(c,{x:0,y:0,a:0,type,base:scale,color:0},defaults)
  const pixels=c.getImageData(0,0,side,side).data
  const solid=new Uint8Array(side*side), edge=[]
  for(let i=0;i<solid.length;i++)solid[i]=pixels[4*i+3]>=128
  for(let i=0;i<solid.length;i++){
    if(solid[i]&&!(solid[i-1]&&solid[i+1]&&solid[i-side]&&solid[i+side]))
      edge.push(i%side+.5-half,Math.floor(i/side)+.5-half)
  }
  return masks[type]={solid,edge:new Float32Array(edge)}
}
// Map the outline of one shape into the filled pixels of the other.
function touches(a,b,x,y,angle,ratio){
  const cos=Math.cos(angle)*ratio,sin=Math.sin(angle)*ratio
  const edge=a.edge
  for(let i=0;i<edge.length;i+=2){
    const u=Math.floor(half+x+edge[i]*cos-edge[i+1]*sin)
    const v=Math.floor(half+y+edge[i]*sin+edge[i+1]*cos)
    if(u>=0&&u<side&&v>=0&&v<side&&b.solid[v*side+u])return true
  }
  return false
}
function overlap(p,q,x,y){
  const a=silhouette(p.kind),b=silhouette(q.kind)
  const u=scale/q.r,v=scale/p.r
  return touches(a,b,(x*q.cos+y*q.sin)*u,(y*q.cos-x*q.sin)*u,p.a-q.a,p.r/q.r)||
    touches(b,a,-(x*p.cos+y*p.sin)*v,(x*p.sin-y*p.cos)*v,q.a-p.a,q.r/p.r)
}
function bounds(p,r,moving=false){
  p.r=r
  p.kind=shapeType(p,current)
  p.cos=Math.cos(p.a);p.sin=Math.sin(p.a)
  if(Math.min(p.x,W-p.x,p.y,height-p.y)>1.25*r)return
  let left=0,right=0,top=0,bottom=0
  const {edge}=silhouette(p.kind)
  for(let i=0;i<edge.length;i+=2){
    const x=edge[i]*p.cos-edge[i+1]*p.sin,y=edge[i]*p.sin+edge[i+1]*p.cos
    left=Math.min(left,x);right=Math.max(right,x)
    top=Math.min(top,y);bottom=Math.max(bottom,y)
  }
  const k=r/scale
  const x=Math.max((.5-left)*k,Math.min(W-(right+.5)*k,p.x))
  const y=Math.max((.5-top)*k,Math.min(height-(bottom+.5)*k,p.y))
  if(moving&&(p.x-x)*Math.cos(p.angle)>0){
    p.angle=Math.PI-p.angle
    hit(p,'Wood')
  }
  if(moving&&(p.y-y)*Math.sin(p.angle)>0){
    p.angle=-p.angle
    hit(p,p.y<y?'Glass':'Pop')
  }
  p.x=x;p.y=y
}
function collide(p,q){
  let x=p.x-q.x,y=p.y-q.y
  const reach=1.25*(p.r+q.r)
  if(x*x+y*y>=reach*reach||!overlap(p,q,x,y))return
  const d=Math.hypot(x,y)
  x=d?x/d:1;y=d?y/d:0
  // Separate just enough to clear contact, even on a grazing hit.
  let lo=d,hi=d+1
  while(hi<reach&&overlap(p,q,x*hi,y*hi)){
    lo=hi;hi=d+2*(hi-d)
  }
  while(hi-lo>.25){
    const mid=(hi+lo)/2
    if(overlap(p,q,x*mid,y*mid))lo=mid
    else hi=mid
  }
  const offset=(hi-d)/2,normal=Math.atan2(y,x)
  p.x+=x*offset;p.y+=y*offset;q.x-=x*offset;q.y-=y*offset
  bounds(p,p.r);bounds(q,q.r)
  if(Math.cos(p.angle-normal)<Math.cos(q.angle-normal)){
    p.angle=normal+p.rate*.42
    q.angle=normal+Math.PI+q.rate*.42
    hit(p,'Arcade')
  }
}
function step(dt){
  const s=current, v=s.variation/100
  for(let i=0;i<s.count;i++){
    const p=shapes[i],r=radius(p,s)
    const mode=s.movement==='Mixed'?p.mode:['Drift','Linear','Wave'].indexOf(s.movement)
    let speed=43*(1+p.rate*v*.85)
    p.phase+=dt*(.95+p.rate*v*.5)
    if(mode===0)p.angle+=dt*p.turn*(.95+p.rate*v*.5)
    if(mode===2)p.angle+=dt*Math.cos(p.phase)*(.55+v)
    p.a+=dt*s.spin*.006*p.turn*(1+p.rate*v)
    let dx=Math.cos(p.angle),dy=Math.sin(p.angle)
    p.x+=dx*speed*dt;p.y+=dy*speed*dt
    bounds(p,r,true)
    if(s.interaction==='Bounce')for(let j=0;j<i;j++)collide(p,shapes[j])
  }
}
function paint(){
  ctx.setTransform(canvas.width/W,0,0,canvas.height/height,0,0)
  ctx.clearRect(0,0,W,height)
  for(let i=0;i<current.count;i++)draw(ctx,shapes[i],current)
  $('time').textContent=[Math.floor(elapsed/60),Math.floor(elapsed%60)].map(n=>String(n).padStart(2,'0')).join(':')
}
function resize(){
  const a=ratios[current.aspect]
  stage.style.setProperty('--aspect',a)
  stage.style.maxWidth=a<=1?'min(100%, '+(a*75)+'vh)':''
  height=W/a
  canvas.width=Math.round(Math.min(3200,Math.max(1000,stage.clientWidth*devicePixelRatio)))
  canvas.height=Math.round(canvas.width/a)
  paint()
}
function background(){
  const name=current.background
  stage.style.background=backgrounds[name]
  stage.classList.toggle('light',['Cream','White','Sky','Mint','Lilac','Peach','Candy'].includes(name))
  document.querySelectorAll('#picker button').forEach(b=>b.setAttribute('aria-pressed',b.title===name))
}
function restart(){
  elapsed=0;shapes=makeShapes(current)
  height=W/ratios[current.aspect]
  for(const p of shapes){p.y*=height/517;bounds(p,radius(p,current))}
  resize()
}
function updateInput(el){
  if(el.type!=='range')return
  el.style.setProperty('--fill',(el.value-el.min)/(el.max-el.min)*100+'%')
  el.previousElementSibling.textContent=el.id==='speed'?Number(el.value).toFixed(1)+'×':el.value+(el.id==='count'?'':'%')
}
const fields=document.querySelectorAll('input,select')
for(const el of fields)el.oninput=()=>{
  if(el.id==="effects")return
  current[el.id]=el.type==='range'?+el.value:el.value
  updateInput(el)
  if(el.id==='volume')audioUI()
  const nextH=W/ratios[current.aspect]
  for(const p of shapes)p.y*=nextH/height
  height=nextH
  for(const p of shapes)bounds(p,radius(p,current))
  if(el.id==='aspect')resize()
  paint();save()
}
const nameOf=s=>'Generation '+String(s.id).padStart(3,'0')
function load(s){
  current=s
  if(!muted)enable(false)
  else audioUI()
  $('#gen').textContent=nameOf(s)
  for(const el of fields){el.value=s[el.id];updateInput(el)}
  restart();background();save()
}
function generate(){
  const record={...(current||defaults),id:records.length+1,seed:records.length?Math.floor(Math.random()*2**32):807,date:Date.now()}
  records.unshift(record);load(record)
}
current?load(current):generate()
new ResizeObserver(resize).observe(stage)
let last=performance.now()
function frame(now){
  if(playing){
    const delta=Math.min(.05,(now-last)/1000)
    elapsed+=delta
    let remaining=delta*current.speed
    while(remaining>0){
      const dt=Math.min(1/30,remaining)
      step(dt);remaining-=dt
    }
    paint()
  }
  last=now
  requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
function changeButton(id,k,title){
  $(id).innerHTML=icon(k);$(id).title=title
}
$('#play').onclick=()=>{
  playing=!playing
  changeButton('#play',playing?'pause':'play',playing?'Pause':'Play')
}
$('#generate').onclick=generate
$('#restart').onclick=restart
$('#sound').onclick=()=>{
  if(muted)return enable()
  muted=true
  silence()
  audioUI()
}
$('#preview').onclick=()=>enable()
$('#effects').onchange=()=>{
  // Some mobile pickers commit on change without an input event.
  current.effects=$('#effects').value
  save()
  if(!muted)enable()
  else audioUI()
}
function toggle(b,box,show=box.hidden){
  box.hidden=!show;b.setAttribute('aria-expanded',show)
}
$('#more').onclick=()=>{
  toggle($('#more'),$('#extra'))
  if(!$('#extra').hidden)$('#extra').scrollIntoView({block:'nearest',behavior:'smooth'})
}
for(const [key,value] of Object.entries(backgrounds)){
  const b=document.createElement('button')
  b.style.background=value.replaceAll('30px','9px').replaceAll('18px','7px')
  b.title=key;b.setAttribute('aria-label',key)
  b.onclick=()=>{current.background=key;background();save();toggle($('#bg'),$('#picker'),false)}
  $('#picker').append(b)
}
background()
$('#bg').onclick=()=>toggle($('#bg'),$('#picker'))
document.addEventListener('click',e=>{
  if(!e.target.closest('#bg,#picker'))toggle($('#bg'),$('#picker'),false)
})
function fullscreenButton(){
  const full=document.fullscreenElement||stage.classList.contains('expanded')
  changeButton('#full',full?'exit':'full',full?'Exit fullscreen':'Fullscreen')
}
$('#full').onclick=async()=>{
  if(document.fullscreenElement)await document.exitFullscreen()
  else if(stage.classList.contains('expanded'))stage.classList.remove('expanded')
  else try{await stage.requestFullscreen()}catch{stage.classList.add('expanded')}
  fullscreenButton()
}
document.onfullscreenchange=fullscreenButton
document.onkeydown=e=>{
  if(e.key==='Escape'){
    toggle($('#bg'),$('#picker'),false)
    stage.classList.remove('expanded');fullscreenButton()
  }
  if(e.code==='Space'&&e.target===document.body&&!$('dialog').open){e.preventDefault();$('#play').click()}
}
$('#historyBtn').onclick=()=>{
  const list=$('#list')
  list.replaceChildren()
  for(const s of records){
    const b=document.createElement('button')
    if(current===s)b.className='active'
    const thumb=document.createElement('canvas')
    thumb.width=240;thumb.height=138;thumb.style.background=backgrounds[s.background]
    const c=thumb.getContext('2d')
    c.scale(.2,.2);c.translate(0,82)
    makeShapes(s,s.count).forEach(p=>draw(c,p,s))
    b.append(thumb)
    const info=document.createElement('div')
    info.textContent=nameOf(s)+(s===current?' • Current':'')
    const sub=document.createElement('small')
    sub.textContent=s.count+' shapes · '+s.speed.toFixed(1)+'× · '+new Date(s.date).toLocaleDateString()
    info.append(sub);b.append(info)
    b.onclick=()=>{load(s);$('dialog').close()}
    list.append(b)
  }
  $('dialog').showModal()
}
$('#closeBtn').onclick=()=>$('dialog').close()
