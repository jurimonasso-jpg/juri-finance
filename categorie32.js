'use strict'
const revenue32=c=>[pro,gift,'Altre entrate','Rendimenti'].includes(c.split(' / ')[0])
function pickers32(box){
 const controls=[]
 for(const select of box.querySelectorAll('select:is(#cat,#second,#c,#cc,#old)')){
 const label=select.parentElement,trigger=document.createElement('button')
 trigger.type='button';trigger.className='choose32';trigger.setAttribute('aria-haspopup','dialog')
 label.hidden=true;label.style.display='none'
 label.after(trigger)
 const paint=()=>{
 const hidden=select.id==='cat'&&['Giroconto','Rettifica'].includes($('type')?.value)
 trigger.hidden=hidden
 const value=select.value||({old:'Nuova categoria',cc:'Mantieni categorie',c:'Tutte le categorie'}[select.id]||'Seleziona')
 if(trigger.dataset.selected===value)return
 trigger.dataset.selected=value
 trigger.innerHTML=stamp(value)+'<span>'+small(label.firstChild.textContent)+'<b>'+esc(value)+'</b></span><i aria-hidden="true">›</i>'
 }
 trigger.onclick=()=>open32(select,paint)
 controls.push(paint)
 }
 if(!controls.length)return
 const sync=()=>controls.forEach(f=>f())
 const form=box.querySelector('form')
 form.addEventListener('change',sync);form.addEventListener('click',sync)
 sync()
}
function open32(select,paint){
 const dialog=document.createElement('dialog')
 dialog.className='picker32'
 dialog.innerHTML='<header><h2>Scegli categoria</h2><button type="button" aria-label="Chiudi">×</button></header><input type="search" aria-label="Cerca categoria" placeholder="Cerca, es. supermercato"><div class="results32"></div>'
 document.body.append(dialog)
 const search=dialog.querySelector('input'),out=dialog.lastElementChild
 const type=select.id==='second'?'Uscita':select.id==='cat'?$('type').value:''
 const all=[...new Set(Array.from(select.options,o=>o.value))].filter(Boolean)
 const used=new Set([...db.rows,...db.plans].filter(x=>x.t==='Entrata').map(x=>x.c))
 const incoming=c=>revenue32(c)||used.has(c)
 const allowed=c=>type==='Entrata'?c!==tax&&catalog34.get(c)?.g!==7:type?!revenue32(c):true
 const choices=all.filter(allowed).sort((a,b)=>a.localeCompare(b,'it'))
 const norm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
 const close=()=>dialog.close()
 dialog.onclose=()=>dialog.remove()
 dialog.querySelector('button').onclick=close
 function choose(c){select.value=c;select.dispatchEvent(new Event('change',{bubbles:true}));paint();close()}
 function option(holder,c,text,fn){
 const b=document.createElement('button')
 b.type='button';b.innerHTML=stamp(c)+'<span>'+esc(text)+'</span>'+(c&&c===select.value?'<b>✓</b>':'')
 b.onclick=fn||(()=>choose(c));holder.append(b)
 }
 function show(){
 out.replaceChildren()
 const q=norm(search.value.trim());out.scrollTop=0
 if(q){
 for(const c of choices)if(norm(c+' '+title34(c)).includes(q))option(out,c,c)
 if(!out.children.length)out.textContent='Nessuna categoria trovata'
 return
 }
 if(Array.from(select.options).some(o=>!o.value))option(out,'',select.id==='old'?'Crea nuova':select.id==='cc'?'Mantieni categorie':'Tutte le categorie')
 const frequent=db.fav.filter(c=>choices.includes(c)&&(!type||type!=='Entrata'||incoming(c))).slice(0,4)
 if(frequent.length&&type!=='Entrata'){
 const list=document.createElement('div');list.className='fav32'
 frequent.forEach(c=>option(list,c,c.split(' / ').at(-1)));out.append(list)
 }
 const groups=new Map()
 const compact=['cat','cc','second'].includes(select.id)
 const seen=new Set()
 for(const c of choices){
 const k=incoming(c)&&!type?'Entrate':catalog34.has(c)?groups34[catalog34.get(c).g]:root(c)
 if(compact&&catalog34.has(c)){
 const token=k+' / '+title34(c)
 if(seen.has(token)||/^(Lignano|Seconda casa|Immobile incerto) \//.test(c))continue
 if([...catalog34.keys()].find(key=>title34(key)===title34(c))!==c)continue
 seen.add(token)
 }
 if(!groups.has(k))groups.set(k,[])
 groups.get(k).push(c)
 }
 function groupItem(k,arr,holder){
 if(arr.length===1&&!arr[0].includes(' / ')){option(holder,arr[0],arr[0]);return}
 const d=document.createElement('details'),head=document.createElement('summary')
 head.innerHTML=stamp(k)+'<span>'+esc(k)+'</span><small>'+arr.length+'</small>'
 if(groups34.includes(k))head.querySelector('.stamp')?.style.setProperty('--paint',colors34[groups34.indexOf(k)])
 d.append(head)
 arr.forEach(c=>option(d,c,compact?title34(c):catalog34.has(c)?title34(c)+(title34(c)!==c.split(' / ').at(-1)||/^(Casa|Lignano|Seconda casa|Immobile incerto)/.test(c)?' · '+c:''):c))
 holder.append(d)
 }
 if(type==='Entrata'){
 choices.filter(incoming).forEach(c=>option(out,c,c))
 const more=document.createElement('details');more.innerHTML='<summary>Altre categorie</summary>'
 for(const [k,arr] of groups){const rest=arr.filter(c=>!incoming(c));if(rest.length)groupItem(k,rest,more)}
 out.append(more)
 }else for(const [k,arr] of [...groups].sort(([a],[b])=>(groups34.indexOf(a)+10)%10-(groups34.indexOf(b)+10)%10))groupItem(k,arr,out)
 }
 search.oninput=show
 search.onkeydown=e=>{if(e.key==='Enter'&&out.children.length===1)out.querySelector('button')?.click()}
 show();dialog.showModal();dialog.querySelector('button').focus()
}
let length33=1
function window33(k,size){
 const offset=(Number(k.slice(5,7))-1)%size
 const start=shift(k,-offset),last=shift(start,size-1)
 const lo=start+'-01',hi=end(last)
 const label=size===1?monthName(start):size===12?start.slice(0,4):monthName(start)+' – '+monthName(last)
 return {start,lo,hi,label,dates:it(lo)+' – '+it(hi),size}
}
function budget32(k,incoming,size=length33){
 const span=window33(k,size),rows=flows().filter(x=>!x.virtual)
 const ref=span.start>today.slice(0,7)?today.slice(0,7):span.start
 const h=history25(rows,ref),value=incoming?inc:cost
 const current=range(rows,span.lo,span.hi)
 const keys=new Map()
 for(const [rows,field] of [[h.past,'past'],[current,'real']]){
 for(const x of rows){
 if(!value(x))continue
 const key=incoming?root(x.c):groups34[classify34(x).g]
 if(!keys.has(key))keys.set(key,{name:key,real:0,past:0,rows:[],children:new Map()})
 const item=keys.get(key)
 if(!item.children.has(x.c))item.children.set(x.c,{name:x.c,real:0,past:0,rows:[]})
 for(const a of [item,item.children.get(x.c)]){a[field]+=value(x);if(field==='real')a.rows.push(x)}
 }
 }
 const list=Array.from(keys.values())
 for(const item of list)for(const obj of [item,...item.children.values()])obj.est=h.n?Math.max(0,Math.round(obj.past*size/h.n)):null
 return {span,history:h.keys,n:h.n,list:list.sort((a,b)=>Math.max(b.est,b.real)-Math.max(a.est,a.real))}
}
function bar32(item,incoming){
 const {real,est,name}=item,ratio=est?Math.max(0,real/est):0
 
 const msg=!est?'Senza stima':real<0?'Rimborso netto':percent29(real,est)
 const gap=est?real>est?'Oltre la stima di '+euro29(real-est):real===est?'Stima raggiunta':(incoming?'Alla stima mancano ':'Sotto la stima di ')+euro29(est-real):''
 return '<div class="meter32 '+(incoming?'in32':'out32')+'"><div class="head32">'+stamp(name)+'<b>'+esc(name)+'</b><strong>'+msg+'</strong></div>'+
 '<div class="track32"><i style="width:'+Math.min(100,ratio*100)+'%"></i></div>'+
 '<div class="amount32"><span>Reale <b>'+euro29(real)+'</b></span><span>Stima <b>'+(est?euro29(est):'—')+'</b></span></div>'+
 (gap?small(gap):'')+'</div>'
}
function compare32(k,incoming){
 const {span,history,n,list}=budget32(k,incoming)
 const status=span.lo>today?'Periodo futuro':span.hi>today?'Reale al '+it(today):'Periodo concluso'
 const note=status+' · stima per '+(span.size===1?'il mese intero':span.size+' mesi')
 const arrows=[-1,1].map(d=>visualButton(d<0?'Periodo precedente':'Periodo successivo',d<0?'‹':'›',()=>{
 m=shift(k,d*span.size);from=to='';render()
 },'step33'))
 const periodNav='<div class="range33">'+arrows[0]+'<div><b>'+span.label+'</b>'+small(span.dates)+'</div>'+arrows[1]+'</div>'

 const parts=list.map(item=>{
 const detail=()=>modal(item.name,small(span.dates+' · '+(incoming?'Incassi':'Spese nette'))+small(note)+bar32(item,incoming)+
 (item.rows.length?button('Vedi movimenti',()=>drill(item.rows),'cta'):'')+
 (item.children.size>1?[...item.children.values()].sort((a,b)=>b.real-a.real).map(x=>x.rows.length?visualButton(x.name,bar32(x,incoming),()=>drill(x.rows),'detail32'):bar32(x,incoming)).join(''):''))
 return visualButton(item.name,bar32(item,incoming),detail,'detail32')
 })
 return periodNav+small(note)+(n?'':small('Storico precedente insufficiente per stimare il periodo.'))+
 (parts.length?parts.slice(0,4).join('')+(parts.length>4?'<details><summary>Altre categorie ('+(parts.length-4)+')</summary>'+parts.slice(4).join('')+'</details>':''):small('Nessun movimento disponibile'))+
 '<details><summary>Come viene calcolata la stima?</summary>'+(n?small('Base della stima · '+n+'/24 mesi con movimenti, da '+monthName(history[0])+' a '+monthName(history.at(-1))+'.'):'')+small('Media mensile prima del periodo selezionato, moltiplicata per '+span.size+'. Una voce assente in un mese con altri movimenti vale zero. Per i mesi futuri lo storico termina con l’ultimo mese concluso. Esclusi trasferimenti, rettifiche e riepiloghi senza dettaglio. I rimborsi riducono le spese. Una media nulla o negativa non genera una percentuale.')+'</details>'
}
let incomeView32=false
function panel32(k){
 return panel('Reale e stimato','<div class="tabs32">'+[false,true].map(v=>button(v?'Incassi':'Spese',()=>{incomeView32=v;render()},incomeView32===v?'cta':'')).join('')+'</div>'+
 '<div class="period33" role="group" aria-label="Durata del confronto">'+[[1,'Mese'],[3,'Trimestre'],[6,'Semestre'],[12,'Anno']].map(([size,label])=>button(label,()=>{length33=size;render()},length33===size?'chosen33':'').replace('<button ','<button aria-pressed="'+(length33===size)+'" ')).join('')+'</div>'+compare32(k,incomeView32))
}
