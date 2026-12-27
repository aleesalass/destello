/* Datos y formato de publicación de la copia local DeSTELLO V2. */
(function(root){
'use strict';
const MODES = {
  normal: { title: "Modo Normal", mission: "Misión semanal DeSTELLO", habits: [
    { id: "meditar", icon: "meditar", emo: "🧘", name: "Meditar 5 min" },
    { id: "agradecer", icon: "agradecer", emo: "🙏", name: "10 agradecimientos" },
    { id: "entrenar", icon: "entrenar", emo: "🏋️", name: "Entrenar" },
    { id: "deep", icon: "deep", emo: "🛋️", name: "2 deep work (1h 30)" },
    { id: "skool", icon: "skool", emo: "💻", name: "Subir a Skool" },
    { id: "leer", icon: "leer", emo: "📚", name: "Leer 10 páginas" },
    { id: "dormir", icon: "dormir", emo: "😴", name: "Dormir 7 horas" },
    { id: "movil", icon: "movil", emo: "📵", name: "Sin móvil antes de dormir" }
  ]},
  psycho: { title: "Modo Psycho", mission: "Misión semanal PSYCHO", habits: [
    { id: "meditar", icon: "meditar", emo: "🧘", name: "Meditar 20 min" },
    { id: "agradecer", icon: "agradecer", emo: "🙏", name: "20 agradecimientos" },
    { id: "entrenar", icon: "entrenar", emo: "🏋️", name: "Entrenar" },
    { id: "deep", icon: "deep", emo: "🛋️", name: "2 deep work (2 h)" },
    { id: "skool", icon: "skool", emo: "💻", name: "Subir a Skool" },
    { id: "leer", icon: "leer", emo: "📚", name: "Leer 20 páginas" },
    { id: "dormir", icon: "dormir", emo: "😴", name: "Dormir 8 horas" },
    { id: "movil", icon: "movil", emo: "📵", name: "Sin móvil antes de dormir" },
    { id: "confort", icon: "confort", emo: "🔥", name: "Fuera de confort" }
  ]}
};

/* Misiones semanales: una por semana (semanas de domingo a sábado; la primera es el 1 y 2 de enero).
   Escribe aquí el texto cuando lo anuncies en Skool. */
const MISSIONS = {
  normal: ["", "", "", "", "", ""],
  psycho: ["", "", "", "", "", ""]
};

const PHRASES = [
  "Hoy no fue perfecto, pero volví. Eso ya es ganar.",
  "Cada check es una pequeña victoria. Seguimos.",
  "Lo que hagas hoy construye lo que viene.",
  "Detrás de la peor tormenta, la estrella más brillante.",
  "Aquí se da el 100%. Hoy lo di."
];

const HABIT_INFO = {
  normal: {
    meditar: "Medita 5 minutos.",
    agradecer: "Escribe 10 cosas por las que estés agradecido.",
    entrenar: "Haz tu entrenamiento del día.",
    deep: "Dos bloques de trabajo profundo, sin distracciones, que sumen 1 h 30 en total.",
    skool: "Sube tu prueba del día como comentario en el post de Skool del día.",
    leer: "Lee 10 páginas de un libro.",
    dormir: "Duerme 7 horas.",
    movil: "No uses el móvil antes de dormir."
  },
  psycho: {
    meditar: "Medita 20 minutos.",
    agradecer: "Escribe 20 cosas por las que estés agradecido.",
    entrenar: "Haz tu entrenamiento del día.",
    deep: "Dos bloques de trabajo profundo, sin distracciones, que sumen 2 horas en total.",
    skool: "Sube tu prueba del día como comentario en el post de Skool del día.",
    leer: "Lee 20 páginas de un libro.",
    dormir: "Duerme 8 horas.",
    movil: "No uses el móvil antes de dormir.",
    confort: "Haz algo fuera de tu zona de confort. Tú eliges qué."
  }
};


const KEY='destello-v3-2027', RESCUE=KEY+'-anterior', LIMIT=65536;
const modes=Object.keys(MODES);
const ids=mode=>MODES[mode].habits.map(h=>h.id);
const pct=(n,total)=>total ? Math.round(100*n/total) : 0;
const week=d=>Math.floor((d+4)/7);
const validDay=d=>Number.isInteger(d)&&d>=1&&d<=31;
const today=(date=new Date())=>1+(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())-Date.UTC(2027,0,1))/86400000;

function watch(callback, clock=()=>new Date(), host=root) {
  let timer, last=today(clock());
  function check(){
    const now=clock(), d=today(now);
    host.clearTimeout(timer);
    const midnight=new Date(now.getFullYear(),now.getMonth(),now.getDate()+1);
    timer=host.setTimeout(check,Math.min(60000,Math.max(1,midnight-now+25)));
    if(last!==d){last=d; callback(d);}
  }
  const events=[[host,'pageshow'],[host,'focus'],[host.document,'visibilitychange']];
  events.forEach(([target,name])=>target.addEventListener(name,check));
  check();
  return ()=>{
    host.clearTimeout(timer);
    events.forEach(([target,name])=>target.removeEventListener(name,check));
  };
}

function fresh(){
  return {
    edition:'2027-01',schemaVersion:4,mode:'normal',style:'normal',chosen:false,
    phrase:0,data:{},why:{mot:'',no:''},prefs:{},posts:{},
    order:{normal:ids('normal'),psycho:ids('psycho')}
  };
}
function set(s,d,id,value,now=today()){
  if(!validDay(d)||!(d<=now)||!ids(s.mode).includes(id)||typeof value!=='boolean') return false;
  (s.data[s.mode+'-'+d]??={})[id]=value;
  return true;
}
function count(s,d){
  if(!validDay(d)) return 0;
  const row=s.data[s.mode+'-'+d];
  return MODES[s.mode].habits.filter(h=>row?.[h.id]===true).length;
}
function stats(s,now=today()){
  const size=MODES[s.mode].habits.length,max=size*31,last=Math.min(31,Math.max(0,now));
  let points=0,complete=0,streak=0;
  for(let d=1;d<=last;d++){
    const n=count(s,d);
    points+=n;
    if(n===size){complete++;streak++;}
    else if(d!==last) streak=0; // Después de enero se conserva la foto del día 31 de V2.
  }
  return {points,complete,streak,max,monthly:pct(points,max),consistency:pct(points,last*size),elapsed:pct(last,31)};
}
function summary(s,now){
  const {points,complete}=stats(s,now);
  return `DeSTELLO ${s.mode==='psycho'?'Psycho':'Normal'} · ${points} puntos · ${complete} ${complete===1?'día completo':'días completos'}`;
}
function post(s,d){
  const m=s.mode,h=s.data[m+'-'+d]||{},list=MODES[m].habits,n=count(s,d);
  const lines=list.map(x=>`* ${x.emo} ${x.name.toUpperCase()} — ${h[x.id]===true?'✅':'❌'}`).join('\n');
  const phrase=PHRASES[s.phrase%PHRASES.length];
  const verdict=n===list.length?'🔥 Día completo. Todo marcado.':`Hoy: ${n}/${list.length} hábitos. ${phrase}`;
  return `🌟 DÍA ${d}/31 ${m.toUpperCase()} 🌟\n\n${lines}\n\n${verdict}\n\n🌟STAY FIERCE🌟 y etiquétame :)`;
}

function requireValid(value,msg='Copia inválida o incompatible.'){
  if(!value) throw new Error(msg);
}
function object(v,keys){
  requireValid(v&&Object.getPrototypeOf(v)===Object.prototype);
  if(keys) requireValid(Object.keys(v).every(k=>keys.includes(k)));
}
function parse(text){
  requireValid(typeof text==='string'&&text.length<=LIMIT,'Copia ausente o demasiado grande.');
  try {return JSON.parse(text);}
  catch{throw new Error('El texto no es una copia válida.');}
}
function checkKey(key,limit){
  const match=/^(normal|psycho)-([1-9]|[12]\d|3[01])$/.exec(key);
  requireValid(match,'Fecha o modalidad no válida.');
  requireValid(+match[2]<=limit,'La copia contiene días posteriores a la fecha de este dispositivo. Revisa el reloj.');
  return match[1];
}
function validate(s,now){
  object(s);
  requireValid(!['__proto__','constructor','prototype'].some(k=>Object.hasOwn(s,k)));
  requireValid(s.edition==='2027-01'&&s.schemaVersion===4,'Edición o versión incompatible.');
  requireValid(modes.includes(s.mode)&&['minimal','normal'].includes(s.style));
  requireValid(typeof s.chosen==='boolean'&&Number.isSafeInteger(s.phrase)&&s.phrase>=0);
  object(s.data);
  for(const [key,row] of Object.entries(s.data)){
    object(row,ids(checkKey(key,now)));
    requireValid(Object.values(row).every(v=>typeof v==='boolean'));
  }
  object(s.posts);
  for(const [key,v] of Object.entries(s.posts)){
    checkKey(key,now);
    requireValid(typeof v==='boolean');
  }
  object(s.why,['mot','no']);
  for(const v of [s.why.mot,s.why.no]) requireValid(typeof v==='string'&&v.length<=240);
  object(s.order,modes);
  for(const m of modes){
    const order=s.order[m],all=ids(m);
    requireValid(Array.isArray(order)&&order.length===all.length&&all.every(id=>order.includes(id)));
  }
  object(s.prefs);
  for(const [key,v] of Object.entries(s.prefs)){
    requireValid(/^[A-Za-z][A-Za-z0-9_-]{0,40}$/.test(key)&&!(key in Object.prototype));
    requireValid(typeof v==='boolean'||Number.isFinite(v)||(typeof v==='string'&&v.length<=500));
  }
  requireValid(JSON.stringify(s).length<=LIMIT,'Copia demasiado grande.');
  return s;
}
function migrate(old,why){
  object(old);
  const s=fresh();
  for(const key of ['mode','style','phrase','data','chosen']) if(Object.hasOwn(old,key)) s[key]=old[key];
  object(s.data);
  if(Object.keys(s.data).length) s.chosen=true;
  if(why!==undefined) s.why=why;
  return s;
}
function encodeLegacy({data,why}){
  const bytes=new TextEncoder().encode(JSON.stringify({v:3,data,why}));
  return btoa(Array.from(bytes,x=>String.fromCharCode(x)).join(''));
}
function decode(raw,now){
  requireValid(typeof raw==='string'&&raw.length<=LIMIT,'Copia ausente o demasiado grande.');
  const text=raw.trim();
  if(text.startsWith('{')) return {state:validate(parse(text),now),legacy:false};
  let json;
  try{
    json=new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(atob(text),c=>c.charCodeAt(0)));
  }catch{throw new Error('El código de respaldo no es válido.');}
  const v=parse(json);
  object(v,['v','data','why']);
  requireValid(v.v===3&&Object.hasOwn(v,'data'));
  return {state:validate(migrate({data:v.data},v.why),now),legacy:true};
}
function merge(current,incoming){
  const result=structuredClone(current);
  for(const [key,row] of Object.entries(incoming.data)){
    const dst=result.data[key]??={};
    for(const [id,value] of Object.entries(row)) dst[id]=dst[id]===true||value;
  }
  for(const [key,v] of Object.entries(incoming.posts)) result.posts[key]=result.posts[key]===true||v;
  for(const k of ['mot','no']) result.why[k] ||= incoming.why[k];
  result.chosen ||= incoming.chosen;
  for(const k of Object.keys(incoming)) if(!Object.hasOwn(result,k)) result[k]=structuredClone(incoming[k]);
  return result;
}

function open(options={}){
  const preview=options.preview===true;
  const now=()=>typeof options.today==='function'?options.today():(options.today??today());
  let storage,last,blocked='',rescue='';
  const api={
    state:fresh(),error:'',
    save(){
      try{
        persist(this.state);
        this.error='';
        return true;
      }catch(e){this.error=e.message; return false;}
    },
    update(mutate){
      try{
        this.error='';
        refresh();
        const next=structuredClone(this.state);
        if(mutate(next)===false) return false;
        persist(next);
        this.state=next;
        return true;
      }catch(e){this.error=e.message; return false;}
    },
    sync(){
      try{refresh(); return true;}
      catch(e){this.error=e.message; return false;}
    },
    isBlocked(){return !!blocked;},
    original(){
      if(preview) return [];
      try{
        const main=storage.getItem(KEY);
        if(main!==null) return [{name:'original.json',text:main}];
        return [['v2.json','destello-v2'],['v2-motivacion.json','destello-why']]
          .map(([name,key])=>({name,text:storage.getItem(key)})).filter(f=>f.text!==null);
      }catch{return [];}
    },
    export(legacy=false){
      requireValid(!blocked,'El guardado no se ha podido leer. Descarga el guardado original.');
      const s=validate(this.state,31);
      return legacy?encodeLegacy(s):JSON.stringify(s);
    },
    inspect(text){
      const {state:s,legacy}=decode(text,now());
      const rows=Object.keys(s.data);
      const points=modes.reduce((n,mode)=>n+stats({...s,mode},now()).points,0);
      const days=rows.filter(key=>Object.values(s.data[key]).some(Boolean)).length;
      return {points,days,why:!!(s.why.mot||s.why.no),legacy};
    },
    previous(){
      if(preview) return rescue;
      try{return storage.getItem(RESCUE)||'';}catch{return '';}
    },
    restore(text,action){
      requireValid(action==='merge'||action==='replace','Confirma la fusión o sustitución.');
      const {state:incoming,legacy}=decode(text,now());
      if(blocked&&!preview){
        requireValid(action==='replace','Con el guardado dañado sólo se puede reemplazar.');
        const raw=storage.getItem(KEY),text=JSON.stringify(incoming);
        if(raw!==null) write(KEY+'-original-'+Date.now(),raw); // rescate antes de escribir
        write(KEY,text);
        this.state=incoming; last=text; blocked=''; this.error='';
        return true;
      }
      const next=action==='merge'?merge(this.state,incoming):
        legacy?{...this.state,data:incoming.data,why:incoming.why,posts:{}}:incoming;
      if(legacy&&incoming.chosen) next.chosen=true;
      persist(next,true);
      this.state=next;
      this.error='';
      return true;
    }
  };
  function write(key,text){
    try{
      storage.setItem(key,text);
      requireValid(storage.getItem(key)===text);
    }catch{throw new Error('No se pudo guardar en el navegador. Exporta una copia.');}
  }
  function refresh(){
    if(preview||blocked) return;
    const raw=storage.getItem(KEY);
    if(raw===last) return;
    api.state=raw===null?fresh():validate(parse(raw),31);
    last=raw;
  }
  function persist(next,backup=false){
    const text=JSON.stringify(validate(next,31));
    if(preview){
      if(backup) rescue=api.export();
      return;
    }
    if(blocked) throw new Error(blocked);
    let current;
    try{current=storage.getItem(KEY);}
    catch{throw new Error('Almacenamiento inaccesible. Exporta una copia.');}
    requireValid(current===last,'Los datos cambiaron en otra pestaña. Exporta antes de recargar.');
    if(backup) write(RESCUE,api.export());
    write(KEY,text);
    last=text;
  }
  if(preview) return api;
  try{
    storage=options.storage??root.localStorage;
    last=storage.getItem(KEY);
    if(last!==null) api.state=validate(parse(last),31);
    else{
      const data=storage.getItem('destello-v2'),why=storage.getItem('destello-why');
      if(data!==null||why!==null){
        api.state=validate(migrate(data===null?{}:parse(data),why===null?undefined:parse(why)),31);
        api.save();
      }
    }
  }catch(e){
    blocked=api.error='No se pudo abrir el guardado. Se conserva el original. '+(e instanceof Error?e.message:'');
  }
  return api;
}

const D={MODES,PHRASES,MISSIONS,HABIT_INFO,today,watch,week,set,count,stats,summary,post,open,fresh};
if(typeof module!=='undefined'&&module.exports) module.exports=D;
else root.D=D;
})(globalThis);
