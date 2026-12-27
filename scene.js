Object.assign(ICONS,{
 hoy:'<path d="M3 10 12 3 21 10V21H15V14H9V21H3Z"/>',
 calendario:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10H21m-13 5h1m5 0h1"/>',
 order:'<path d="M4 6h9M4 12h9M4 18h9M18 5v14m-3-3 3 3 3-3"/>',settings:'<path d="M4 7h8m5 0h3M4 17h3m5 0h8"/><circle cx="14.5" cy="7" r="2.5"/><circle cx="9.5" cy="17" r="2.5"/>',shield:'<path d="M12 3 4 6v6c0 5 3 7 8 9 5-2 8-4 8-9V6Z"/><path d="m9 12 2 2 4-4"/>',play:'<path d="M8 5v14l11-7Z"/>',
 menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
 down:'<path d="m6 9 6 6 6-6"/>',prev:'<path d="m15 6-6 6 6 6"/>',next:'<path d="m9 6 6 6-6 6"/>',
 check:'<path d="m5 12 4 4 10-10"/>', close:'<path d="m6 6 12 12M6 18 18 6"/>',
 star:'<path d="M12 1C13.5 10 14 10 23 12 14 14 14 14 12 23 10 14 10 14 1 12 10 10 10 10 12 1Z"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-9v.4"/>',
 flag:'<path d="M5 22V4c6-5 8 4 15 0v10c-7 4-9-5-15 0"/>',
 download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',
 focus:'<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/><circle cx="12" cy="12" r="3"/>',
 copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 5V3H3v13h2"/>'
})
function crystal(level,monthly=0){
 const grow=Math.min(1,monthly/100),ray=(a,len,w,o)=>'<g transform="rotate('+a+')" opacity="'+o+'"><path d="M0 '+-len+' '+w+' '+-w+' 0 0 '+-w+' '+-w+'Z" fill="url(#ice)"/><path d="M0 '+-len+' 0 0 '+-w+' '+-w+'Z" fill="#fff" opacity=".62"/><path d="M0 '+-len+' '+(w*.42).toFixed(1)+' '+-w*1.2+' 0 0Z" fill="#0c2c55" opacity=".35"/></g>'
 const long=[24,56,78,92,102][level]+grow*8,short=[0,0,40,56,68][level],fine=[0,0,0,34,52][level]
 const set=(n,off,len,w,o)=>len?Array.from({length:n},(_,i)=>ray(off+i*360/n,len,w,o)).join(''):''
 return `<button id="crystal" data-do="evolution" data-level="${level}" aria-label="Evolución del Destello"><svg viewBox="-116 -116 232 232" aria-hidden="true"><defs><linearGradient id="ice" x2="1" y2="1"><stop stop-color="#fff"/><stop offset=".5" stop-color="#cfe6fb"/><stop offset=".78" stop-color="#6ea6dc"/><stop offset="1" stop-color="#fff"/></linearGradient><radialGradient id="halo"><stop stop-color="#fff" stop-opacity=".95"/><stop offset=".2" stop-color="#cfe8ff" stop-opacity=".5"/><stop offset="1" stop-color="#8cc4ff" stop-opacity="0"/></radialGradient></defs>
 <circle r="${44+level*20}" fill="url(#halo)" opacity="${(.55+level*.1).toFixed(2)}"/>
 <g class="orbita" fill="none" stroke="#dcecfb" stroke-width=".8"><circle r="${[30,58,84,98,112][level]}" opacity=".35"/>${level>1?'<ellipse rx="112" ry="30" transform="rotate(-22)" opacity=".4"/>':''}${level>2?'<ellipse rx="118" ry="40" transform="rotate(34)" opacity=".3"/>':''}${level>3?'<circle r="122" stroke-dasharray="1 6" opacity=".7"/>':''}</g>
 ${set(8,22.5,fine,5,.6)}${set(4,45,short,10,.8)}${set(4,0,long,[5,11,15,17,19][level],1)}<circle r="${[7,7,8,9,10][level]}" fill="#fff"/></svg></button>`
}
const STARS=Array.from({length:31},(_,i)=>{
 const side=Math.min(3,[8,16,23].filter(n=>i>=n).length),v=(i-[0,8,16,23][side])/[8,8,7,8][side],a=side*Math.PI/2,h=n=>{const x=Math.sin(n*91.7)*43758.5;return x-Math.floor(x)-.5}
 const k=v?5:0,b=2*v*(1-v)*9,x=94*v*v+b+h(i+1)*k,y=-94*(1-v)*(1-v)-b+h(i+40)*k
 return [x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)]
})
function constellation(s,from=now){
 const n=STARS.map((_,i)=>i+1<=from?D.count(s,i+1):0),max=D.MODES[s.mode].habits.length,p=i=>STARS[i%31].map(v=>v.toFixed(1)).join(' ')
 const lines=n.map((v,i)=>v&&(i===30?n[0]:n[i+1])?'M'+p(i)+'L'+p(i+1):'').join('')
 return '<svg class="sky" viewBox="-108 -108 216 216" aria-hidden="true"><path d="'+STARS.map((_,i)=>(i?'L':'M')+p(i)).join('')+'Z" fill="none" stroke="currentColor" stroke-width=".5" stroke-dasharray=".5 4" opacity=".4"/>'+(lines?'<path class="trazo" pathLength="1" d="'+lines+'" fill="none" stroke="currentColor" stroke-width=".8" opacity=".75"/>':'')+STARS.map(([x,y],i)=>{
  const k=n[i]/max,r=k===1?7.5:0
  return '<g transform="translate('+x.toFixed(1)+' '+y.toFixed(1)+')">'+(r?'<path class="astro pleno" style="--i:'+i+'" d="M0 -'+r+'Q.9 -.9 '+r+' 0Q.9 .9 0 '+r+'Q-.9 .9 -'+r+' 0Q-.9 -.9 0 -'+r+'Z" fill="#fff"/>':'<circle class="astro" style="--i:'+i+'" r="'+(n[i]?1.5+k*1.7:1.1).toFixed(2)+'" fill="'+(n[i]?'#fff':'currentColor')+'" opacity="'+(n[i]?.55+k*.45:.45).toFixed(2)+'"/>')+(i+1===from?'<circle r="10" fill="none" stroke="currentColor" stroke-width=".8"/>':'')+'</g>'
 }).join('')+'</svg>'
}
let audio
function effect(event,prefs){
 if(prefs.haptic) navigator.vibrate?.(12)
 if(!['soft','full'].includes(prefs.sound))return
 try{
 audio??=new AudioContext()
 audio.resume().catch(()=>{})
 const t=audio.currentTime, o=audio.createOscillator(),g=audio.createGain()
 const [hz,length]=({check:[970,.22],mode:[380,.44],day:[640,.12],complete:[1240,1.1],stage:[860,1.8]})[event]||[710,.08]
 o.frequency.value=hz;o.frequency.exponentialRampToValueAtTime(hz*.75,t+length)
 g.gain.value=prefs.sound==='soft'?.022:.06;g.gain.exponentialRampToValueAtTime(.0001,t+length)
 o.connect(g).connect(audio.destination);o.start();o.stop(t+length)
 }catch{}
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)audio?.suspend().catch(()=>{});else if(pad)audio?.resume().catch(()=>{})})
let pad
function ambience(on){
 if(!on){if(pad){const {out,list}=pad,t=audio.currentTime;out.gain.cancelScheduledValues(t);out.gain.setTargetAtTime(0,t,.4);list.forEach(o=>o.stop(t+2));pad=null}return}
 try{
  audio??=new AudioContext();audio.resume().catch(()=>{})
  const t=audio.currentTime,out=audio.createGain(),low=audio.createBiquadFilter(),list=[]
  out.gain.value=0;out.gain.linearRampToValueAtTime(.09,t+4);low.type='lowpass';low.frequency.value=620;low.connect(out).connect(audio.destination)
  for(const [f,g,r] of [[110,.5,.07],[164.8,.3,.05],[261.6,.14,.09],[329.6,.08,.11]]){const o=audio.createOscillator(),v=audio.createGain(),m=audio.createOscillator(),d=audio.createGain();o.type='triangle';o.frequency.value=f;v.gain.value=g;m.frequency.value=r;d.gain.value=g*.5;m.connect(d).connect(v.gain);o.connect(v).connect(low);o.start();m.start();list.push(o,m)}
  pad={out,list}
 }catch{}
}

const motionQuery=matchMedia('(prefers-reduced-motion: reduce)')
const celebrations=new Set()
function pulse(full,stage){
 const hero=$('.hero')
 hero.style.setProperty('--power',D.count(s,day)/total())
 if(motionQuery.matches||s.prefs.reduce||s.prefs.quiet||s.style==='minimal')return
 const id=String(preview)+key()
 const special=(stage||full)&&!celebrations.has(id)
 if(special)celebrations.add(id)
 const target=$('#crystal svg')
 target.animate([{scale:1},{scale:special?1.14:1.04},{scale:1}],{duration:special?950:290,easing:'ease-out'})
 if(!special)return
 for(let i=0;i<18;i++){
  const spark=document.createElement('i'),theta=i*2.4,r=55+(i%5)*15
  spark.className='spark'
  $('#crystal').append(spark)
  const anim=spark.animate([{transform:'translate(0,0)',opacity:0},{opacity:1,offset:.21},{transform:'translate('+Math.sin(theta)*r+'px,'+Math.cos(theta)*r+'px)',opacity:0}],{duration:900+i*20,easing:'ease-out'})
  anim.onfinish=()=>spark.remove()
 }
}
function refreshScene(){
 drawSky()
}
motionQuery.addEventListener('change',refreshScene)
document.addEventListener('visibilitychange',()=>{
 document.body.classList.toggle('paused',document.hidden)
 if(!document.hidden)theme()
})
setInterval(()=>{if(!document.hidden)theme()},60000)


function motionAllowed(){
 return !motionQuery.matches&&!s.prefs.reduce&&s.style!=='minimal'&&!document.hidden
}
function fill(bar,from=0){
 const to=bar.value
 if(!motionAllowed()||from===to)return
 const start=performance.now(),ms=620,step=t=>{const k=Math.min(1,Math.max(0,(t-start)/ms));bar.value=from+(to-from)*(1-(1-k)**4);if(k<1&&bar.isConnected)requestAnimationFrame(step);else bar.value=to}
 bar.value=from;requestAnimationFrame(step)
}
function refill(box,html){
 const from=box.querySelector('progress').value;box.innerHTML=html;fill(box.querySelector('progress'),from)
}
function arrive(kind,dir=1){
 if(!motionAllowed()||contemplating)return
 const enter=(el,i,x,y,gap,ms=520)=>el.animate([{opacity:0,transform:'translate('+x+'px,'+y+'px)'},{opacity:1,transform:'none'}],{duration:ms,delay:i*gap,easing:'cubic-bezier(.2,.8,.2,1)',fill:'backwards'})
 const all=q=>[...main.querySelectorAll(q)]
 if(kind==='day'){
  all('.hero h1 b').forEach(el=>enter(el,0,dir*46,0,0));all('.hero h1 span').forEach(el=>enter(el,1,dir*24,0,50))
  all('.habit').forEach((el,i)=>enter(el,i,dir*14,0,24,380));all('#progress progress').forEach(bar=>fill(bar))
  return
 }
 all('.hero h1>*,.metrics>div').forEach((el,i)=>enter(el,i,0,22,60,640))
 all('section:not(.hero)').forEach((el,i)=>enter(el,i+1,0,26,80,640))
 all('.habit').forEach((el,i)=>enter(el,i,0,12,32,460))
 all('.calendar button').forEach((el,i)=>enter(el,i,0,10,13,380))
 all('progress').forEach(bar=>fill(bar))
}
function modeTransition(){
 if(!motionAllowed())return
 $('#actions .mode').animate([{transform:'translateX('+(s.mode==='psycho'?'-100%':'100%')+')'},{transform:'none'}],
  {duration:320,easing:'cubic-bezier(.22,.85,.25,1)',pseudoElement:'::before'})
 main.animate([{opacity:.35},{opacity:1}],{duration:320,easing:'ease-out'})
}
function updateMetrics(){
 const a=stats()
 document.querySelectorAll('.metrics b').forEach((el,i)=>{
  const next=String([a.streak,a.complete][i])
  if(el.textContent===next)return
  el.textContent=next
  if(motionAllowed())el.animate([{transform:'translateY(3px)',opacity:.55},{transform:'none',opacity:1}],{duration:185})
 })
}
function milestone(state){
 const registered=Array.from({length:Math.min(31,Math.max(0,now))},(_,i)=>D.count(state,i+1)>0).filter(Boolean).length
 const name={7:'Siete días con registros',16:'Ya has registrado más de medio mes',31:'Enero en tu constelación'}[registered]
 if(!name||state.prefs.quiet)return ''
 const id='milestone'+state.mode+registered
 if(state.prefs[id])return ''
 state.prefs[id]=true
 return name
}
document.addEventListener('pointermove',e=>{
 if(e.pointerType!=='mouse'||!motionAllowed())return
 const el=e.target.closest('#crystal')
 if(!el)return
 const rect=el.getBoundingClientRect()
 const x=(e.clientX-rect.x)/rect.width-.5
 const y=(e.clientY-rect.y)/rect.height-.5
 el.style.transform='perspective(680px) rotateX('+(-y*18)+'deg) rotateY('+(x*22)+'deg)'
})
document.addEventListener('pointerout',e=>{
 const el=e.target.closest('#crystal')
 if(el&&!el.contains(e.relatedTarget))el.style.transform=''
})
function stopDecorations(){
 for(const el of document.querySelectorAll('main,main *,#crystal,.spark')){
  el.getAnimations().forEach(a=>{if(!a.animationName)a.cancel()})
  el.style.transform=''
 }
 document.querySelectorAll('.spark').forEach(el=>el.remove())
}
motionQuery.addEventListener('change',()=>{if(motionQuery.matches)stopDecorations()})

