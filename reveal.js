let revealOpen=false,revealBusy=false,revealAuto=false
function revealSource(){
 const r=edition.reveal
 if(r?.approved!==true||!r.src||!Number.isFinite(Date.parse(r.opensAt))||location.protocol==='file:')return ''
 try{const url=new URL(r.src,location.href);return url.origin===location.origin&&url.pathname.endsWith('.js')?url.href:''}catch{return ''}
}
async function checkReveal(){
 if(revealOpen||!revealSource())return
 let wait=60000
 try{
  const res=await fetch('./index.html?hora='+Date.now(),{method:'HEAD',cache:'no-store'}),served=Date.parse(res.headers.get('date'))
  if(!res.ok||!Number.isFinite(served))return
  const left=Date.parse(edition.reveal.opensAt)-served
  if(left<=0){revealOpen=true;revealAuto=left>-86400000;if(!dialog.open)render();autoReveal();return}
  wait=Math.min(left+500,3600000)
 }catch{}
 setTimeout(checkReveal,wait)
}
const SEEN='destello-revelacion'
function revealSeen(){try{return localStorage.getItem(SEEN)==='1'}catch{return false}}
function autoReveal(){
 if(!revealAuto||!revealOpen||revealBusy||preview||document.hidden||introBusy||dialog.open||revealSeen())return
 revealAuto=false;presentReveal()
}
function revealAccess(){
 return revealOpen?'<aside class="revelacion">'+btn('reveal','Presenciar la revelación','primary')+'</aside>':''
}
function crossInterface(player){
 const layer=document.createElement('div'),f=skyFrame(),cx=innerWidth/2+(f.x+.08*f.z)*innerHeight,cy=innerHeight/2-f.y*innerHeight
 layer.className='vuelo';layer.inert=true;layer.setAttribute('aria-hidden','true')
 const nav=document.querySelector('header nav'),apart=getComputedStyle(nav).position==='fixed'
 for(const el of document.querySelectorAll('body>header,body>main'+(apart?',header nav':''))){
  const b=el.getBoundingClientRect(),c=el.cloneNode(true)
  if(apart)c.querySelector('nav')?.remove()
  Object.assign(c.style,{position:'absolute',left:b.left+'px',top:b.top+'px',width:b.width+'px',right:'auto',bottom:'auto',margin:0});layer.append(c)
 }
 player.dialog.append(layer)
 const parts=[...layer.querySelectorAll('header,.vuelo>nav,section,.hero,.revelacion,.pendiente')].map(el=>[el,el.getBoundingClientRect()]).filter(([,b])=>b.bottom>-80&&b.top<innerHeight+80)
 for(const [el,b] of parts){
  const dx=b.left+b.width/2-cx,dy=b.top+b.height/2-cy,d=Math.hypot(dx,dy)||1,far=Math.min(1,d/innerWidth)
  el.animate([{transform:'none',opacity:1,filter:'blur(0)'},{opacity:1,offset:.35},
   {transform:'perspective(900px) translate3d('+dx*.9+'px,'+dy*.9+'px,520px) rotateY('+(-dx/d*24)+'deg) rotateX('+(dy/d*16)+'deg)',opacity:0,filter:'blur(16px)'}],
   {duration:1500,delay:far*320,easing:'cubic-bezier(.6,0,.85,.45)',fill:'both'})
 }
 setTimeout(()=>layer.remove(),2000)
}
async function presentReveal(){
 if(revealBusy||!revealOpen)return
 revealBusy=true
 const root=document.documentElement,y=scrollY
 const back=()=>{root.classList.remove('umbral','umbral-espera');revealBusy=false;scrollTo(0,y);document.querySelector('[data-do=reveal]')?.focus({preventScroll:true})}
 root.classList.add('umbral-espera')
 try{
  const {open}=await import(revealSource())
  const player=open({heroes:edition.reveal.heroes,reduced:s.prefs.reduce||undefined,from:skyFrame,
   onEnter:cross=>{if(cross)crossInterface(player);root.classList.add('umbral');root.classList.toggle('umbral-ya',cross)},
   onReady:()=>{root.classList.add('umbral');try{localStorage.setItem(SEEN,'1')}catch{}},onClose:()=>{root.classList.remove('umbral-ya');back()}})
 }catch{back();notice('No se pudo abrir. Comprueba la conexión y vuelve a intentarlo.')}
}
document.addEventListener('click',e=>{if(e.target.closest?.('[data-do=reveal]'))presentReveal()})
document.addEventListener('visibilitychange',()=>{if(!document.hidden){checkReveal();autoReveal()}})
document.addEventListener('close',()=>setTimeout(autoReveal,400),true)
addEventListener('load',checkReveal)
