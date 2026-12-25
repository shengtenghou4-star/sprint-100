const space=APP.id==='orbit-atlas'
let frame,ready=false,places=local.get('places')||[]
function labels(){
 if(!ready)return
 let doc=frame.contentDocument
 const dict=space?{bSearch:'search',bTour:'places',bHome:'home',bRandom:'jump',bMore:'settings'}:{career:'career',practice:'practice',records:'records',race:'race',home:'home'}
 for(const [id,k] of Object.entries(dict)){
  const el=doc.querySelector(space?'#'+id:'[data-act="'+id+'"]')
  if(!el)continue
  for(const t of el.childNodes)if(t.nodeType===3&&t.textContent.trim()&&t.nodeValue!==L(k))t.nodeValue=L(k)
 }
}
async function boot(){
 try{
  let bytes=Uint8Array.from(atob(DATA),c=>c.charCodeAt(0))
  const html=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).text()
  frame.onload=()=>{
   ready=true
   labels()
   let doc=frame.contentDocument
   doc.addEventListener('click',e=>{if(e.target.closest(space?'#bHome,#bRandom,#bTour,#bSearch':'[data-act=race]'))count()},true)
   if(!space)new MutationObserver(labels).observe(doc.body,{childList:true,subtree:true})
  }
  frame.srcdoc=html
 }catch(e){toast(L('error'))}
}
function render(){
 if(!frame){
  $main.innerHTML='<div id="bar" class="row bar"></div><iframe class="frame" allowfullscreen title="'+APP.brand+'"></iframe><section id="below" style="margin-top:14px"></section>'
  frame=$('iframe');boot()
 }
 $('#bar').innerHTML=`<p>${L('intro')}</p><div class="actions">${space?btn('save',L('save')+' ＋','primary'):''}${btn('export',L('export'))}${btn('full',L('full'))}</div>`
 $('#full').onclick=async()=>{try{await frame.requestFullscreen();frame.focus()}catch{toast(L('error'))}}
 labels()
 if(space){
  $('#save').onclick=()=>{
   try{
    let code=frame.contentWindow.locCode()
    places=[code,...places.filter(p=>p!==code)].slice(0,24)
    if(!local.set('places',places))toast(L('error'));count();list();$('#save').textContent='✓ '+places.length
   }catch{toast(L('error'))}
  }
  list()
  $('#export').onclick=()=>{try{download('UX1.txt',Array.from(new Set([frame.contentWindow.locCode(),...places])).join('\n'))}catch{toast(L('error'))}}
 }else{
  $('#export').onclick=()=>{const d=local.get('race')?.d||{};download('career.json',JSON.stringify({stage:(d.s||0)+1,best:d.pb,practice:d.pr,races:d.count||0,history:d.log||[]},null,2),'application/json')}
 }
}
function list(){
 $('#below').innerHTML=`<div class="row"><input id="code" dir="ltr" placeholder="UX1_…" maxlength="200" style="flex:1">${btn('go',L('go'))}</div>${places.map((code,i)=>`<div class="row metric" style="margin-top:8px"><small style="flex:1" dir="ltr">${E(code)}</small>${btn('g'+i,L('go'))+btn('d'+i,L('del'))}</div>`).join('')}`
 const jump=s=>{
  const parts=s.split('_').slice(1).map(v=>parseInt(v,36))
  if(!/^UX1(_-?[a-z0-9]{1,10}){10}$/.test(s)||parts.slice(0,3).some(v=>Math.abs(v)>1e13)||parts.slice(3,6).some(v=>Math.abs(v)>2176782336)||Math.abs(Math.hypot(...parts.slice(6))-1e5)>3||!ready||!frame.contentWindow.applyCode(s))return toast(L('error'))
  count();frame.scrollIntoView({block:'center'});frame.focus()
 }
 $('#go').onclick=()=>jump($('#code').value.trim())
 places.forEach((s,i)=>{$('#g'+i).onclick=()=>jump(s);$('#d'+i).onclick=()=>{places.splice(i,1);local.set('places',places);list()}})
}
