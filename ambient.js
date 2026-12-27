const SKY=[1,8,15,22,31];
const skyPhase=day=>Math.max(0,SKY.findLastIndex(d=>d<=day));
function cosmos(day,staticMode=false){
  let sky=document.querySelector('.cosmos');
  if(!sky){sky=document.createElement('div');sky.className='cosmos';sky.setAttribute('aria-hidden','true');sky.innerHTML='<div class="cielo"></div><div class="grieta"></div>';document.body.prepend(sky)}
  const last=edition.reveal?.approved===true&&location.protocol!=='file:',shown=Math.min(last?31:30,Math.max(1,day));
  sky.classList.toggle('quieto',staticMode);
  if(sky.dataset.day===String(shown))return;
  const rift=sky.lastElementChild;sky.querySelectorAll('.antes').forEach(el=>el.remove());
  if(sky.dataset.day&&!staticMode&&motionAllowed()){
    const old=rift.cloneNode();old.classList.add('antes');old.style.backgroundImage=getComputedStyle(rift).backgroundImage;rift.before(old);
    old.animate([{opacity:1},{opacity:0}],{duration:900,easing:'ease-in-out',fill:'forwards'}).onfinish=()=>old.remove();
    rift.animate([{opacity:0},{opacity:1}],{duration:900,easing:'ease-in-out'});
  }
  sky.dataset.day=shown;sky.dataset.phase=skyPhase(shown);
  sky.lastElementChild.style.backgroundImage=shown===31?'url(cielo-'+5+'.webp)':'';
}
function skyFrame(){
  const r=document.querySelector('.cosmos').getBoundingClientRect(),h=innerHeight;
  return {x:(r.left+r.width/2-innerWidth/2)/h,y:-(r.top+r.height/2-h/2)/h,z:r.height/h,hue:s.mode==='psycho'?154:0};
}
addEventListener('pointermove',e=>{
  const sky=document.querySelector('.cosmos');
  if(e.pointerType!=='mouse'||!sky||sky.classList.contains('quieto')||document.documentElement.classList.contains('umbral-espera'))return;
  sky.style.setProperty('--px',((.5-e.clientX/innerWidth)*18).toFixed(1)+'px');sky.style.setProperty('--py',((.5-e.clientY/innerHeight)*12).toFixed(1)+'px');
},{passive:true});
