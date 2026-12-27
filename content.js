const edition = {
 version:1,
 stage:'preparación',
 approved:false,
 announcement:'',
 form:'',
 missions:{normal:[],psycho:[]},
 daily:{},
 holdDay:25,
 reveal:{approved:true,opensAt:'2027-01-31T00:00:00+01:00',src:'umbral/umbral.js',heroes:''},
}
function officialLink(href,label){
 if(!href)return ''
 try{
  const url=new URL(href)
  if(url.protocol!=='https:'||url.username||url.password)return ''
  return '<a class="primary" target="_blank" rel="noopener noreferrer" href="'+esc(url.href)+'">'+label+'</a>'
 }catch{return ''}
}
function announcement(){
 if(edition.version!==1||edition.stage!=='publicado'||edition.approved!==true)return ''
 const link=officialLink(edition.announcement,'Ver nueva etapa')
 return link?'<aside>'+link+'</aside>':''
}
function missionReady(index){
 const item=edition.missions[s.mode]?.[index]
 return !!(item?.published===true&&item.text||D.MISSIONS[s.mode][index])
}
function mission(index){
 const item=edition.missions[s.mode]?.[index]
 const fallback=D.MISSIONS[s.mode][index]||'Pendiente de publicación en Skool.'
 if(!item||item.published!==true||!item.text)return '<p>'+esc(fallback)+'</p>'
 return '<p>'+esc(item.text)+'</p>'+officialLink(item.url,'Misión en Skool')
}
function skyDay(){
 if(revealOpen)return 31
 if(edition.stage==='espera'&&now>=edition.holdDay)return edition.holdDay
 return now
}
