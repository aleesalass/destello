'use strict'
const $=q=>document.querySelector(q), main=$('main'), dialog=$('dialog')
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const btn=(a,t,c='',label='')=>`<button data-do="${a}" class="${c}" ${label?'aria-label="'+label+'" title="'+label+'"':''}>${t}</button>`
const icon=(a,i,label)=>btn(a,svg(i),'icon',label)
const days=['domingo','lunes','martes','miércoles','jueves','viernes','sábado'], weekday=d=>days[(d+4)%7]
const weeks=[[1,2],[3,9],[10,16],[17,23],[24,30],[31,31]]
const stages=['Origen','Chispa','Resplandor','Ascensión','DeSTELLO']
const real=D.open(), clamp=d=>Math.min(31,Math.max(1,d))
let store=real,s=real.state,now=D.today(),day=clamp(now),preview=false,concentrate=false,returnDay,returnRoute,returnFocus,undo,timeout,importText,backFocus
const key=()=>s.mode+'-'+day, list=()=>D.MODES[s.mode].habits, total=()=>list().length
const done=(id,d=day)=>!!s.data[s.mode+'-'+d]?.[id]
const route=()=>location.hash==='#calendario'?'calendario':'hoy'
const stats=()=>D.stats(s,now),level=()=>[20,40,65,85].filter(n=>stats().monthly>=n).length
const mode=()=>s.mode==='normal'?'Normal':'Psycho'
function notice(t,action=''){
 clearTimeout(timeout);$('#toast').hidden=false;$('#toast').innerHTML=esc(t)+action
 timeout=setTimeout(()=>$('#toast').hidden=true,4800)
}
function status(){
 $('#status').innerHTML=(store.error?'<p role="alert">'+esc(store.error)+(store.isBlocked()&&store.original().length?' '+btn('raw','Descargar guardado original')+' '+btn('backup','Restaurar una copia'):'')+'</p>':'')+(!navigator.onLine?'<p>Sin conexión · Los registros siguen en este dispositivo.</p>':'')
}
function commit(change){
 const m=s.mode,ok=store.update(next=>{next.mode=m;return change(next)})
 s=store.state
 if(!ok)s.mode=m
 status()
 if(!ok&&store.error)notice('No se guardó. '+store.error)
 return ok
}
let fromMenu=false
function modal(title,body){
 if(!dialog.open){backFocus=document.activeElement;fromMenu=title==='Menú'}
 dialog.classList.toggle('lateral',fromMenu)
 dialog.innerHTML='<div class="line">'+(fromMenu&&title!=='Menú'?icon('back','prev','Volver al menú'):'')+'<h2 id="title">'+title+'</h2>'+icon('close','close','Cerrar')+'</div>'+body+'<p class="error" role="alert"></p>'
 if(!dialog.open)dialog.showModal()
 dialog.scrollTop=0
 dialog.querySelector('[data-do=close]').focus({preventScroll:true})
}
dialog.onclose=()=>{if(backFocus?.isConnected)backFocus.focus();else if(backFocus?.dataset?.do)document.querySelector('[data-do="'+backFocus.dataset.do+'"]')?.focus()}
function navigate(target){
 if(dialog.open)dialog.close()
 if(route()===target)render()
 else location.hash=target
}
let contemplating=false
function theme(){
 const h=new Date().getHours()
 document.body.dataset.mode=s.mode
 document.body.dataset.light=!s.prefs.staticSky?(h<6||h>=21?'night':h<10?'dawn':h<18?'day':'dusk'):'night'
 document.body.className=[s.style==='minimal'?'minimal':'',s.prefs.reduce?'reduced':'',concentrate?'focus':'',contemplating?'contempla':''].join(' ')
}
function render(){
 theme();status()
 document.body.dataset.route=route()
 $('nav').innerHTML=[['hoy','Hoy'],['calendario','Calendario']].map(([a,b])=>`<a href="#${a}" ${route()===a?'aria-current="page"':''}>${svg(a)}${b}</a>`).join('')
 $('#actions').innerHTML=modeSwitch()+icon('menu','menu','Menú')
 const banner=preview?`<aside>Modo prueba · No se guarda ${btn('exit','Salir de prueba')}</aside>`:now<1?`<aside>El reto comienza el 1 de enero de 2027 ${btn('preview','Probar ahora '+svg('next'))}</aside>`:now>31?'<aside>Enero ha terminado · Modo recuerdo '+btn('image:final','Ver mi enero')+'</aside>':''
 drawSky()
 if(contemplating){main.innerHTML=contemplate();return}
 main.innerHTML=announcement()+revealAccess()+banner+(!s.chosen&&!preview&&now>=1&&now<=31?'<aside>Todo comienza aquí '+btn('welcome','Personalizar')+btn('skip','Omitir')+'</aside>':'')+(route()==='hoy'?home():calendar())
}
function modeSwitch(){
 return '<button data-do="mode" class="mode" role="switch" aria-checked="'+(s.mode==='psycho')+'" aria-label="Modo Psycho" title="Cambiar entre Normal y Psycho"><span>Normal</span><span>Psycho</span></button>'
}
function drawSky(){
 cosmos(skyDay(),s.prefs.reduce||matchMedia('(prefers-reduced-motion: reduce)').matches||s.style==='minimal')
}
function contemplate(){
 return '<div class="contemplar">'+constellation(s)+crystal(level(),stats().monthly)+'<p><b>'+day+'</b><span>'+weekday(day)+'<br>'+stages[level()]+'</span></p><div class="buttons"><button data-do="ambience" aria-pressed="'+!!pad+'">Sonido ambiental</button>'+btn('uncontemplate','Volver')+'</div></div>'
}
function setContemplate(on){
 contemplating=on;if(dialog.open)dialog.close();if(!on)ambience(false)
 render();scrollTo(0,0);if(!on)arrive('route');(on?$('[data-do=uncontemplate]'):$('#actions .icon'))?.focus({preventScroll:true})
}
function hero(){
 const a=stats()
 return `<section class="hero" style="--power:${D.count(s,day)/total()}"><h1 aria-label="${weekday(day)} ${day} de enero"><b>${day}</b><span>${weekday(day)}<br>enero</span></h1>
 <div class="metrics">${[[a.streak,'de racha'],[a.complete,a.complete===1?'día completo':'días completos']].map(([n,t])=>`<div><b>${n}</b><span>${t}</span></div>`).join('')}</div></section>`
}
function week(){
 const start=Math.min(25,Math.max(1,weeks[D.week(day)][0]))
 return `<div class="week">${Array.from({length:7},(_,i)=>{
 const d=start+i
 return `<button data-do="day:${d}" aria-label="${weekday(d).slice(0,3)} ${d}, ${weekday(d)}, ${d>now?'bloqueado':D.count(s,d)+' de '+total()}" ${d===day?'aria-current="date"':''} ${d>now?'disabled':''}>${weekday(d).slice(0,3)} <b>${d}</b><i class="${D.count(s,d)?'lit':''}"></i></button>`
 }).join('')}</div>`
}
function habit(h){
 return `<div class="habit"><button data-do="toggle:${h.id}" aria-pressed="${done(h.id)}" ${day>now?'disabled':''}><span class="symbol">${svg(h.id)}</span>${h.name}<span class="tick">${svg('check')}</span></button></div>`
}
function progress(){
 const n=D.count(s,day)
 return `<div class="line" aria-live="polite"><h2>Hábitos de ${day===now?'hoy':'este día'}</h2><b>${n===total()?'Completo':n+' de '+total()}</b></div><progress max="${total()}" value="${n}" aria-label="Progreso diario"></progress>`
}
function home(){
 const a=stats(),idx=D.week(day),[from,to]=weeks[idx],why=s.why.mot||s.why.no
 return `<div class="grid home"><div>${hero()}<section>
 <div class="controls">${icon('prevweek','prev','Semana anterior')}${week()}${icon('nextweek','next','Semana siguiente')}${day===now?'':btn('today','Hoy')}${icon('focus','focus',concentrate?'Mostrar todo':'Concentración')}</div>
 <div id="progress">${progress()}</div>
 <div class="habits">${s.order[s.mode].map(id=>habit(list().find(h=>h.id===id))).join('')}</div>
 <div class="buttons">${btn('image:day',svg('download')+'Imagen del día','primary')}${day===31&&now>=31?btn('image:final',svg('star')+'Póster de enero'):''}</div></section></div>
 <div class="ventana"></div><section id="month" class="secondary franja">${month(a)}</section>
 ${missionReady(idx)||why?`<div class="extras">${missionReady(idx)?`<section><h2>Misión semanal</h2><small>Semana ${idx+1} · ${from===to?from:from+'–'+to} ene</small>${mission(idx)}</section>`:''}${why?`<section><h2>Mi motivación</h2>${s.why.mot?'<p class="cita">'+esc(s.why.mot)+'</p>':''}<p>${esc(s.why.no)}</p></section>`:''}</div>`:''}</div>`
}
const missing=a=>{const l=level(),n=l<4?Math.max(1,Math.ceil([20,40,65,85][l]/100*a.max-a.points)):0;return n?n+(n===1?' punto':' puntos')+' para '+stages[l+1]:'Forma completa'}
function month(a,stars=''){
 const l=level()
 return (stars?`<div class="line"><h2>Mi constelación</h2>${btn('evolution',stages[l],'tag')}</div>${stars}`:`<div class="vivo">${crystal(l,a.monthly)}<div><h2>Mi Destello</h2><p class="etapa">${stages[l]}</p></div></div>`)+`
 <div class="avance"><div class="line"><span class="puntos"><b>${a.points}</b> de ${a.max} puntos</span><span class="falta">${missing(a)}</span></div><progress value="${a.points}" max="${a.max}" aria-label="Progreso mensual"></progress></div>${stars?'':btn('calendar',svg('calendario')+'Ver mi enero')}`
}
function setDay(d){
 if(d<1||d>now||d>31)return notice('Día fuera del periodo disponible')
 const step=Math.sign(d-day);day=d;effect('day',s.prefs);render();arrive('day',step);$('.week [aria-current]')?.focus({preventScroll:true})
}
let pending
function toggle(id,value=!done(id),allowUndo=true){
 const before=level()
 let highlight=''
 const saved=commit(next=>{
  if(!D.set(next,day,id,value,now))return false
  if(value&&allowUndo&&D.count(next,day)===1)highlight=milestone(next)
 })
 if(!saved){
  if(!store.error)return
  pending={id,value,key:key(),allowUndo}
  render()
  notice('No se guardó. '+store.error,btn('retry','Reintentar'))
  return
 }
 const full=D.count(s,day)===total()
 effect(level()>before?'stage':full?'complete':'check',s.prefs)
 const mark=$('[data-do="toggle:'+id+'"]')
 mark.setAttribute('aria-pressed',String(value));mark.classList.toggle('recien',value)
 refill($('#progress'),progress())
 if(level()===before){const next=document.createElement('div');next.innerHTML=month(stats());refill($('#month .avance'),next.querySelector('.avance').innerHTML)}
 else $('#month').innerHTML=month(stats())
 updateMetrics()
 pulse(full,level()>before||!!highlight)
 $('.week [aria-current]').setAttribute('aria-label',weekday(day).slice(0,3)+' '+day+', '+weekday(day)+', '+D.count(s,day)+' de '+total())
 $('.week [aria-current] i').classList.toggle('lit',!!D.count(s,day))
 undo=allowUndo?{store,key:key(),id,value:!value}:null
 notice(!allowUndo?'Cambio deshecho':highlight|| (full?'Día completo':value?'Marcado':'Desmarcado'),allowUndo?btn('undo','Deshacer'):'')
}
function chart(){
 const current=D.week(clamp(now)),rows=weekRows(),past=rows.slice(0,current)
 return rows[current]+(past.length?'<details><summary>Semanas anteriores</summary>'+past.reverse().join('')+'</details>':'')
}
function weekRows(){
 return weeks.map(([a,b],i)=>{
 const dates=Array.from({length:Math.max(0,Math.min(now,b)-a+1)},(_,k)=>a+k)
 const n=dates.reduce((p,d)=>p+D.count(s,d),0),max=dates.length*total()
 const prev=weeks[i-1]
 const comparable=prev?Math.min(dates.length,prev[1]-prev[0]+1):0
 let diff=0
 for(let j=0;j<comparable;j++)diff+=D.count(s,a+j)-D.count(s,prev[0]+j)
 const compare=comparable?'<p>'+(comparable===1?'Primer día':'Primeros '+comparable+' días')+' frente a la semana anterior · '+(diff>0?'+':'')+diff+' pts</p>':''
 const top=list().map(h=>[h.name,dates.filter(d=>done(h.id,d)).length]).sort((a,b)=>b[1]-a[1])[0]
 return `<div class="line"><span>${a===b?a:a+'–'+b} ene</span><b>${max?n+' / '+max+' pts':'Pendiente'}</b></div><progress aria-label="Semana ${i+1}" max="${max||1}" value="${n}"></progress>${n?'<p>Mayor frecuencia · '+top[0]+' ('+top[1]+')</p>':''}${compare}`
 })
}
function calendar(){
 const a=stats()
 return `<div class="grid mes"><div class="pila"><section><div class="line"><h1><span>Enero</span> 2027</h1>${btn('today','Hoy')}</div>
 <div class="calendar">${'LMXJVSD'.split('').map(d=>'<span>'+d+'</span>').join('')}<span style="grid-column:span 4"></span>
 ${Array.from({length:31},(_,i)=>{
 const d=i+1,n=D.count(s,d)
 return `<button data-do="detail:${d}" style="--i:${i};--pct:${n/total()*36}%" ${d===day?'aria-current="date"':''} ${d>now?'disabled':''}>${d===now?'• ':''}${d}<em>${d>now?'—':n===total()?'✓':n+'/'+total()}</em></button>`
 }).join('')}</div></section>
 <section><h2>Esta semana</h2>${chart()}<div class="buttons">${btn('image:week',svg('download')+'Imagen semanal')}${btn('reflect','Reflexión privada')}</div></section></div>
 <section>${month(a,constellation(s))}<p>Cada estrella es un día y brilla según tus hábitos. Constancia hasta hoy, ${a.consistency}%.</p><div class="buttons">${btn('image:final',svg('download')+'Póster de enero','primary')}</div></section></div>`
}

const check=(id,t,v)=>`<label><input type="checkbox" id="${id}" ${v?'checked':''}>${t}</label>`
function menu(){
 const row=([a,i,t,d])=>btn(a,svg(i)+'<span>'+t+'<small>'+d+'</small></span>')
 modal('Menú','<div class="menu"><div class="destacados">'+btn('contemplate','<i class="cielo-mini"></i>'+svg('star')+'<span>Contemplar</span>')+'<button data-do="image:final" '+(now<1?'disabled':'')+'>'+constellation(s)+'<span>Póster de enero</span></button></div>'
 +'<h3>Tu reto</h3>'+[['why','agradecer','Mi motivación','Por qué empezaste'],['order','order','Orden de hábitos','Colócalos a tu manera'],['help','info','Cómo funciona','Reglas y detalle de cada hábito']].map(row).join('')
 +'<h3>Tu espacio</h3>'+[['settings','settings','Ajustes','Modalidad, sonido y movimiento'],['backup','shield','Copia de seguridad','Guardar o recuperar tus datos'],preview?['exit','close','Salir de prueba','Vuelve a tu progreso real']:['preview','play','Modo prueba','Explora sin guardar nada']].map(row).join('')+'</div>')
}
function settings(welcome=false){
 modal(welcome?'Todo comienza aquí':'Ajustes',`
 ${welcome?'<p>Elige tu camino. Marca tus hábitos y descarga la imagen de cada día. Puedes cambiar de modo sin mezclar los puntos.</p>':''}
 <label>Modalidad<select id="pick"><option value="normal">Normal · 8 hábitos</option><option value="psycho">Psycho · 9 hábitos</option></select></label>
 ${check('minimal','Vista minimalista',s.style==='minimal')}
 ${check('reduce','Reducir movimiento',s.prefs.reduce)}
 ${welcome||preview?'':check('intro','Intro al abrir, una vez al día',introEnabled())}
 ${check('staticSky','Fijar cielo nocturno',s.prefs.staticSky)}
 ${check('quiet','Desactivar efectos de celebración',s.prefs.quiet)}
 ${check('haptic','Respuesta táctil si está disponible',s.prefs.haptic)}
 <label>Sonido<select id="sound"><option value="off">Apagado</option><option value="soft">Sutil</option><option value="full">Completo</option></select></label>
 ${welcome?whyFields():check('remind','Recordar al abrir si hay hábitos pendientes',s.prefs.remind)}
 <div class="buttons">${welcome?btn('skip','Omitir'):btn('order','Ordenar hábitos')}${btn('saveSettings','Guardar','primary')}</div>`)
 $('#pick').value=s.mode;$('#sound').value=s.prefs.sound||'off'
}
function whyFields(){
 return `<label>Mi motivación (opcional)<textarea maxlength="240" id="mot">${esc(s.why.mot)}</textarea></label>
 <label>¿Qué me ayuda a retomar el reto?<textarea maxlength="240" id="no">${esc(s.why.no)}</textarea></label>`
}
function order(){
 modal('Orden de hábitos','<p>Usa las flechas para subir cada hábito.</p>'+s.order[s.mode].map((id,i)=>`<div class="line">${list().find(h=>h.id===id).name}${i?btn('up:'+id,'↑','','Subir '+id):''}</div>`).join('')+btn('close','Listo','primary'))
}
function backup(){
 modal('Copia de seguridad',`<p>Contiene datos privados sin cifrar. Guárdala en un lugar seguro. La copia V2 incluye hábitos y motivación.</p>
 <div class="buttons">${store.isBlocked()?btn('raw','Descargar guardado original'):btn('export','Descargar JSON')+btn('legacy','Código V2')}</div>
 <label>Importar archivo<input type="file" id="file" accept=".json,.txt"></label>
 <label>JSON o código de respaldo<textarea id="code" maxlength="200000"></textarea></label>
 <div class="buttons">${store.previous()&&!store.isBlocked()?btn('previous','Copia anterior'):''}${btn('inspect','Revisar','primary')}</div>`)
}
function inspect(text){
 const a=store.inspect(text)
 importText=text
 modal('Confirmar importación',`<p>${a.legacy?'Formato V2':'Enero 2027'} · ${a.days} días con registros por modalidad · ${a.points} marcas entre ambos modos · ${a.why?'Con':'Sin'} motivación.</p>
 <p>${store.isBlocked()?'El guardado actual no se puede leer. Reemplazar lo sustituye y guarda antes una copia exacta del original.':'Actualmente hay '+['normal','psycho'].reduce((n,mode)=>n+D.stats({...s,mode},now).points,0)+' marcas. Fusionar conserva las marcas de ambas copias y prioriza tu motivación actual. Reemplazar sustituye los datos. Se guarda una copia anterior.'}</p>
 <div class="buttons">${store.isBlocked()?'':btn('restore:merge','Fusionar')}${btn('restore:replace','Reemplazar')}</div>`)
}
function download(url,name){
 const link=document.createElement('a');link.download='destello-'+(preview?'prueba-':'')+name;link.href=url;link.click()
}
async function canvas(){
 await document.fonts?.ready
 const c=document.createElement('canvas'),x=c.getContext('2d'),glow=s.mode==='normal'?'#9fd0ff':'#ff9c70'
 c.width=1080;c.height=1350;x.fillStyle='#07090d';x.fillRect(0,0,1080,1350)
 for(let i=0;i<200;i++){x.fillStyle='rgba(225,238,255,'+(.08+(i*37%50)/190)+')';x.beginPath();x.arc((i*313.7)%1080,(i*i*197.3)%1350,.7+i%4*.35,0,7);x.fill()}
 const text=(t,px,y,size,weight=600,color='#f4f7fa',align='left')=>{x.font=weight+' '+size+'px '+(weight===600?'"Segoe UI", system-ui, sans-serif':'Inter, "Segoe UI", sans-serif');x.fillStyle=color;x.textAlign=align;x.fillText(t,px,y,1080-2*72);return x.measureText(t).width}
 const star=(px,py,r)=>{const g=x.createRadialGradient(px,py,0,px,py,r*2.3);g.addColorStop(0,glow+'66');g.addColorStop(.35,glow+'24');g.addColorStop(.7,glow+'08');g.addColorStop(1,glow+'00');x.fillStyle=g;x.fillRect(px-r*2.3,py-r*2.3,r*4.6,r*4.6);x.fillStyle='#fff';x.beginPath();logoPath(x,px,py,r/150);x.fill()}
 const bar=(px,y,w,k,h=10)=>{for(const [n,color] of [[w,'#ffffff2e'],[w*k,'#fff']])if(n>0){x.fillStyle=color;x.beginPath();x.roundRect(px,y,Math.max(h,n),h,h/2);x.fill()}}
 return {c,x,glow,text,star,bar}
}
async function card(type){
 if(day>now)return notice('Elige un día disponible')
 if(type==='final')return poster()
 const {c,x,text,star,bar}=await canvas(),d=day,[from,to]=weeks[D.week(d)]
 text('STELLO',70+text('De',72,104,36,200),104,36,800);text(mode()+(preview?' · PRUEBA':''),1008,104,30,600,'#b9c4d2','right')
 let sum=0,count=0
 if(type==='day'){
  const w=text(String(d),62,370,270,800),ids=s.order[s.mode],step=ids.length>8?77:86
  text(weekday(d),62+w+34,262,84,200);text('enero',62+w+34,358,84,200)
  sum=D.count(s,d);count=total();star(930,300,40+70*sum/count)
  ids.forEach((id,i)=>{
   const y=482+i*step,on=done(id,d)
   x.beginPath();x.arc(100,y,27,0,7);x.lineWidth=3
   if(on){x.fillStyle='#f4f7fa';x.fill();x.strokeStyle='#07090d';x.lineWidth=5;x.lineCap=x.lineJoin='round';x.beginPath();x.moveTo(88,y+1);x.lineTo(97,y+10);x.lineTo(113,y-9);x.stroke()}
   else{x.strokeStyle='#ffffff55';x.stroke()}
   text(list().find(h=>h.id===id).name,156,y+14,41,600,on?'#f4f7fa':'#8b95a3')
  })
 }else{
  text('Semana '+(D.week(d)+1),64,300,150,800);text((from===to?from:from+' a '+to)+' de enero',72,392,64,200)
  Array.from({length:to-from+1},(_,i)=>from+i).forEach((k,i)=>{
   const y=510+i*88,n=k<=now?D.count(s,k):0;if(k<=now){sum+=n;count+=total()}
   text(weekday(k).slice(0,3)+' '+k,72,y+13,40,600,k>now?'#8b95a3':'#f4f7fa');bar(250,y-5,600,n/total())
   if(n===total())star(985,y,26);else text(k>now?'—':n+'/'+total(),1008,y+13,38,600,'#b9c4d2','right')
  })
 }
 bar(72,1196,936,count?sum/count:0);text(sum===count&&count?'Completo':sum+' de '+count,72,1276,44,800);text('Enero 2027',1008,1276,44,200,'#f4f7fa','right')
 modal(type==='day'?'Tu día':'Tu semana','<img id="card" alt="'+(type==='day'?'Hábitos del '+d+' de enero, ':'Semana '+(D.week(d)+1)+', ')+mode()+', '+sum+' de '+count+'">'+'<div class="buttons">'+btn('download',svg('download')+'Descargar imagen','primary')+(type==='day'?officialLink(edition.daily[d],'Post del día'):'')+'</div>')
 $('#card').src=c.toDataURL();$('#card').dataset.name=s.mode+'-'+type+'-'+d+'.png'
}
async function poster(){
 const {c,x,glow,text}=await canvas(),a=stats(),max=total()
 const g=x.createRadialGradient(540,560,20,540,560,620);g.addColorStop(0,glow+'38');g.addColorStop(1,glow+'00');x.fillStyle=g;x.fillRect(0,0,1080,1350)
 const at=i=>[540+STARS[i%31][0]*4.3,560+STARS[i%31][1]*4.3],n=STARS.map((_,i)=>i<now?D.count(s,i+1):0)
 x.strokeStyle=glow;x.lineWidth=2
 n.forEach((v,i)=>{const both=v&&n[(i+1)%31];x.globalAlpha=both?.8:.16;x.setLineDash(both?[]:[2,12]);x.beginPath();x.moveTo(...at(i));x.lineTo(...at(i+1));x.stroke()})
 x.setLineDash([]);x.globalAlpha=1;x.shadowColor=glow
 n.forEach((v,i)=>{const [px,py]=at(i),k=v/max,r=k===1?30:4+k*8;x.shadowBlur=k*34;x.fillStyle=v?'#fff':'#5b6675';x.beginPath();if(k===1){x.moveTo(px,py-r);for(const [ex,ey] of [[r,0],[0,r],[-r,0],[0,-r]])x.quadraticCurveTo(px+3*Math.sign(ex||-ey||1)*(ex||ey?1:1)*0,py,px+ex,py+ey)}else x.arc(px,py,r,0,7);x.fill()})
 x.shadowBlur=0
 const w=text('Enero',72,1190,132,800);text('2027',72+w+30,1190,132,200)
 text(mode()+'  ·  '+a.points+' de '+a.max+' puntos  ·  '+a.complete+(a.complete===1?' día completo':' días completos')+(preview?'  ·  PRUEBA':''),76,1256,30,600,'#b9c4d2')
 text('STELLO',70+text('De',72,104,36,200),104,36,800)
 modal('Tu constelación','<img id="card" alt="Póster con la constelación de enero de '+mode()+', '+a.points+' puntos"><div class="buttons">'+btn('download',svg('download')+'Descargar póster','primary')+(now>=31?officialLink(edition.form,'Abrir formulario'):'')+'</div><div class="resumen"><input readonly id="summary" aria-label="Resumen para el formulario final" value="'+esc(D.summary(s,now))+'">'+icon('copy:summary','copy','Copiar resumen')+'</div>')
 $('#card').src=c.toDataURL();$('#card').dataset.name=s.mode+'-constelacion-enero-2027.png'
}
async function copy(id){
 const el=$('#'+id)
 try{await navigator.clipboard.writeText(el.value);if(dialog.open)$('.error').textContent='Copiado';else notice('Copiado')}
 catch{el.focus();el.select();const t='Selecciona Copiar en tu dispositivo o pulsa Ctrl+C.';if(dialog.open)$('.error').textContent=t;else notice(t)}
}
function openDay(d){
 modal(weekday(d)+' '+d,`<p>${D.count(s,d)} de ${total()} · ${Math.round(D.count(s,d)/total()*100)}%</p>`+list().map(h=>'<p>'+(done(h.id,d)?'✓ ':'○ ')+h.name+'</p>').join('')+'<div class="buttons">'+btn('go:'+d,'Ver hábitos')+btn('share:'+d,svg('download')+'Imagen','primary')+'</div>')
}
function previewMode(on){
 dialog.close();undo=null;$('#toast').hidden=true
 if(on){returnDay=day;returnRoute=location.hash;returnFocus=concentrate;store=D.open({preview:true,today:15});day=15;now=15}
 else{store=real;now=D.today();day=returnDay;history.replaceState(null,'',location.href.split('#')[0]+returnRoute)}
 preview=on;s=store.state;concentrate=on?false:returnFocus;render()
}
function finish(change){
 if(!commit(change)){const box=dialog.querySelector('.error');if(box)box.textContent=store.error;return false}
 dialog.close();render();return true
}
document.addEventListener('change',async e=>{
 const el=e.target
 if(el.id==='file'&&el.files[0]){
 try{if(el.files[0].size>200000)throw Error('Archivo demasiado grande')
 $('#code').value=await el.files[0].text()}catch(err){$('.error').textContent=err.message}
 }
})
document.addEventListener('click',e=>{
 const button=e.target.closest('[data-do]')
 if(!button)return
 const [action,arg]=button.dataset.do.split(':'),n=Number(arg)
 try{
 switch(action){
 case 'close':dialog.close();break
 case 'contemplate':setContemplate(true);break
 case 'uncontemplate':setContemplate(false);break
 case 'ambience':ambience(!pad);button.setAttribute('aria-pressed',!!pad);break
 case 'preview':previewMode(true);break
 case 'exit':previewMode(false);break
 case 'menu':case 'back':menu();break
 case 'mode':if(commit(next=>{next.mode=next.mode==='normal'?'psycho':'normal';next.chosen=true})){
 undo=null;render();$('#actions .mode').focus({preventScroll:true});effect('mode',s.prefs);modeTransition()
 notice(mode()+' · '+total()+' hábitos. El progreso de cada modo se guarda por separado.')}break
 case 'focus':concentrate=!concentrate;theme();button.title=concentrate?'Mostrar todo':'Concentración';button.setAttribute('aria-label',button.title);break
 case 'today':day=clamp(now);navigate('hoy');break
 case 'prevweek':setDay(weeks[Math.max(0,D.week(day)-1)][0]);break
 case 'nextweek':setDay(weeks[Math.min(5,D.week(day)+1)][0]);break
 case 'day':setDay(n);break
 case 'toggle':toggle(arg);break
 case 'retry':if(pending&&pending.key===key()&&route()==='hoy')toggle(pending.id,pending.value,pending.allowUndo);break
 case 'raw':for(const f of store.original()){const url=URL.createObjectURL(new Blob([f.text],{type:'application/octet-stream'}));download(url,f.name);setTimeout(()=>URL.revokeObjectURL(url),5000)}break
 case 'undo':if(undo&&undo.store===store&&undo.key===key()&&route()==='hoy')toggle(undo.id,undo.value,false);else notice('Vuelve al día original para editarlo.');break
 case 'calendar':dialog.close();navigate('calendario');break
 case 'detail':openDay(n);break
 case 'go':day=n;navigate('hoy');break
 case 'share':day=n;render();card('day');break
 case 'help':modal('Sobre el reto','<p>Del 1 al 31 de enero de 2027. Cada hábito marcado suma un punto. Las misiones se anuncian en Skool y no suman puntos extra. Sin ducha fría en enero. Adapta la actividad a tus necesidades y descansa cuando lo necesites.</p>'+list().map(h=>'<details><summary>'+h.name+'</summary><p>'+esc(D.HABIT_INFO[s.mode][h.id])+'</p></details>').join('')+'<p>Tus registros se guardan sólo en este navegador. No hay cuentas ni analítica. Descarga una copia antes de cambiar de dispositivo o borrar los datos del navegador.</p>');break
 case 'evolution':modal('Mi Destello','<p>La forma del Destello depende del porcentaje mensual de esta modalidad.</p>'+stages.map((t,i)=>'<p>'+[0,20,40,65,85][i]+'% · '+t+(i===level()?' ✓':'')+'</p>').join('')+'<details><summary>Datos de cada día</summary><table><thead><tr><th>Día</th><th>Hábitos</th><th>Progreso</th></tr></thead><tbody>'+Array.from({length:31},(_,i)=>'<tr><th>'+(i+1)+'</th><td>'+(i+1>now?'Futuro':D.count(s,i+1)+' / '+total())+'</td><td>'+(i+1>now?'—':Math.round(D.count(s,i+1)/total()*100)+'%')+'</td></tr>').join('')+'</tbody></table></details>');break
 case 'why':modal('Mi motivación',whyFields()+btn('saveWhy','Guardar','primary'));break
 case 'saveWhy':{const why={mot:$('#mot').value,no:$('#no').value};finish(next=>{next.why=why});break}
 case 'settings':case 'welcome':settings(action==='welcome');break
 case 'skip':finish(next=>{next.chosen=true});break
 case 'saveSettings':{
 const changed=s.mode!==$('#pick').value
 const picked=$('#pick').value,style=$('#minimal').checked?'minimal':'normal',sound=$('#sound').value
 const flags=['reduce','staticSky','quiet','haptic','remind'].filter(k=>$('#'+k)).map(k=>[k,$('#'+k).checked])
 const opening=$('#intro')?.checked
 const why=$('#mot')&&{mot:$('#mot').value,no:$('#no').value}
 const ok=finish(next=>{
  next.chosen=true;next.mode=picked;next.style=style
  for(const [k,v] of flags)next.prefs[k]=v
  next.prefs.sound=sound
  if(why)next.why=why
 })
 if(ok&&opening!==undefined&&opening!==introEnabled())introStore(opening?'':'no')
 if(ok){if(changed)modeTransition();effect('mode',s.prefs)}
 break}
 case 'order':order();break
 case 'up':{if(commit(next=>{const ids=next.order[next.mode],i=ids.indexOf(arg);if(i<1)return false;ids.splice(i,1);ids.splice(i-1,0,arg)})){render();order()}break}
 case 'reflect':modal('Reflexión semanal','<p>Privada · sólo en este navegador y en tu copia JSON.</p><textarea maxlength="500" id="reflection">'+esc(s.prefs['note'+s.mode+D.week(day)])+'</textarea>'+btn('saveNote','Guardar'));break
 case 'saveNote':{const k='note'+s.mode+D.week(day),text=$('#reflection').value;finish(next=>{next.prefs[k]=text});break}
 case 'image':card(arg);break
 case 'download':download($('#card').src,$('#card').dataset.name);break
 case 'copy':copy(arg);break
 case 'backup':backup();break
 case 'legacy':modal('Código V2','<textarea readonly id="code">'+store.export(true)+'</textarea>'+btn('copy:code','Copiar'));break
 case 'export':{const url=URL.createObjectURL(new Blob([store.export()],{type:'application/json'}));download(url,'enero-2027.json');setTimeout(()=>URL.revokeObjectURL(url),5000);break}
 case 'inspect':inspect($('#code').value);break
 case 'previous':inspect(store.previous());break
 case 'restore':store.restore(importText,arg);s=store.state;undo=null;dialog.close();render();notice('Copia restaurada');break
 }
 }catch(err){if(dialog.open)$('.error').textContent=err.message;else notice(err.message)}
})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&contemplating&&!dialog.open)setContemplate(false)})
window.addEventListener('hashchange',()=>{dialog.close();if(contemplating){contemplating=false;ambience(false)}render();scrollTo(0,0);arrive('route')})
window.addEventListener('storage',e=>{
 if(preview||(e.key!==null&&e.key!=='destello-v3-2027'))return
 const m=s.mode
 if(!store.sync())return status()
 s=store.state;s.mode=m;undo=null;render()
})
window.addEventListener('online',status);window.addEventListener('offline',status)
D.watch(d=>{if(!preview){if(day===clamp(now)&&!dialog.open)day=clamp(d);now=d;render()}})
render()
if(!intro())arrive('route')
if(s.prefs.remind&&now>=1&&now<=31&&D.count(s,now)<total())notice('Puedes revisar los hábitos de hoy.')

