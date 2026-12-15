'use strict'
function series31(lo,hi){
 const accounts=db.accounts.filter(a=>a.k==='Liquido')
 if(!accounts.length||!liquidKnown()||hi<lo||lo>today||accounts.some(a=>a.asof>today))return []
 const names=new Set(accounts.map(a=>a.n)),changes=new Map()
 let first=today
 for(const x of actual()){
 const effect=x.v*(Number(names.has(x.a))-Number(names.has(x.z)))
 if(!effect)continue
 if(x.d<first)first=x.d
 changes.set(x.d,(changes.get(x.d)||0)+effect)
 }
 for(const a of accounts)if(a.asof&&a.asof<first)first=a.asof
 if(lo<first)lo=first
 if(hi>today)hi=today
 if(hi<lo)return []
 let value=liquid()
 const days=new Set([lo,hi])
 for(const [d,amount] of changes){
 if(d>hi)value-=amount
 else if(d>lo){days.add(d);days.add(addDays(d,-1))}
 }
 return [...days].sort().reverse().map(d=>{
 const point={d,value}
 value-=changes.get(d)||0
 return point
 }).reverse()
}
function curve31(lo,hi){
 const points=series31(lo,hi)
 if(!points.length)return '<p class="empty31">Storico della liquidità non disponibile per questo periodo.</p>'
 const start=points[0].d,endDate=points.at(-1).d,span=dayNum(endDate)-dayNum(start)
 const min=Math.min(...points.map(p=>p.value)),max=Math.max(...points.map(p=>p.value))
 const x=d=>span?4+312*(dayNum(d)-dayNum(start))/span:316
 const y=v=>max===min?54:94-80*(v-min)/(max-min)
 const path=points.map(({d,value},i)=>{
 if(!i)return 'M'+x(d)+' '+y(value)
 const prev=points[i-1],bend=(x(d)-x(prev.d))*.25
 return 'C'+(x(prev.d)+bend)+' '+y(prev.value)+' '+(x(d)-bend)+' '+y(value)+' '+x(d)+' '+y(value)
 }).join('')
 const label=d=>Number(d.slice(-2))+' '+months[Number(d.slice(5,7))-1].toLowerCase()+(span>365?' '+d.slice(2,4):'')
 const dates=span>1?[start,addDays(start,Math.floor(span/2)),endDate]:span?[start,endDate]:[start]
 return '<div class="history31"><svg viewBox="0 0 320 108" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="wash31" x2="0" y2="1"><stop stop-color="#6cebc0" stop-opacity=".32"/><stop offset="1" stop-color="#6cebc0" stop-opacity="0"/></linearGradient></defs>'+
 [14,41,68,95].map(h=>'<path d="M4 '+h+'H316" stroke="#bfd3eb" opacity=".29" stroke-dasharray="4 4"/>').join('')+
 (span?'<path d="'+path+'V108H4Z" fill="url(#wash31)"/><path d="'+path+'" stroke="#78eac3" stroke-width="2.7" fill="none" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>':'')+
 '</svg><i class="pin31"></i><div class="axis31">'+dates.map(d=>'<span>'+label(d)+'</span>').join('')+'</div>'+
 '<input aria-label="Esplora la liquidità per giorno" type="range" min="0" max="'+span+'" value="'+span+'"></div>'
}
function bind31(lo,hi){
 const el=document.querySelector('.history31 input')
 if(!el)return
 const points=series31(lo,hi),min=Math.min(...points.map(p=>p.value)),max=Math.max(...points.map(p=>p.value))
 const pin=document.querySelector('.pin31'),title=document.querySelector('.total>small'),big=document.querySelector('.total>big')
 function show(reset){
 const i=reset?Number(el.max):Number(el.value),d=addDays(points[0].d,i)
 const v=points.findLast(p=>p.d<=d).value
 pin.style.left=(Number(el.max)?1.25+97.5*i/el.max:98.75)+'%'
 pin.style.top=(max===min?50:(94-80*(v-min)/(max-min))*100/108)+'%'
 el.setAttribute('aria-valuetext',it(d)+' '+fmt(v))
 title.textContent=reset?'Saldo totale · oggi':'Stima al '+it(d)
 big.textContent=fmt(reset?liquid():v)
 }
 el.oninput=()=>show(false);el.onfocus=()=>show(false)
 el.onblur=()=>{el.value=el.max;show(true)}
 show(true)
}
function arrange31(){
 const main=$('view'),hero=main.querySelector('.cash'),header=main.querySelector('header'),scope=main.querySelector('.scope')
 if(!hero||!scope)return
 const period=extraRange?extraDates():homeAnnual?[homeYear+'-01-01',homeYear===today.slice(0,4)?today:homeYear+'-12-31']:[m+'-01',m===today.slice(0,7)?today:end(m)]
 const top=document.createElement('div'),sheet=document.createElement('div')
 top.className='navy31';sheet.className='sheet31'
 main.prepend(top);top.after(sheet)
 header.querySelector('h1').textContent='Juri Finance'
 const selector=header.querySelector('input,select')
 if(selector)selector.remove()
 top.append(header,hero.querySelector('.total'))
 const freeLabel=top.querySelector('.total small:last-of-type'),available=top.querySelector('.total b')
 const wallet=hero.querySelector('.wallet')
 sheet.append(wallet)
 const row=document.createElement('div')
 row.className='available31'
 row.append(freeLabel,available);wallet.after(row)
 if(period[1]!==today)top.insertAdjacentHTML('beforeend','<small class="interval31">Andamento · '+period.map(it).join(' – ')+'</small>')
 top.insertAdjacentHTML('beforeend',curve31(...period))
 hero.remove()
 const picker=document.createElement('div');picker.className='picker31'
 const chevron=d=>'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+(d<0?'M15 5l-7 7 7 7':'M9 5l7 7-7 7')+'"/></svg>'
 if(selector&&!homeAnnual){
 const month=new Date(m+'-01T12:00:00').toLocaleDateString('it-IT',{month:'long',year:'numeric'})
 for(const d of [-1,1]){
 const b=document.createElement('button');b.innerHTML=chevron(d);b.setAttribute('aria-label',d<0?'Mese precedente':'Mese successivo')
 b.onclick=()=>{m=shift(m,d);from=to='';render()}
 picker.append(b)
 }
 const label=document.createElement('label')
 label.textContent=month;label.append(selector);picker.firstChild.after(label)
 selector.onclick=()=>{try{selector.showPicker?.()}catch{}}
 }else if(selector)picker.append(selector)
 else picker.textContent=period.map(it).join(' – ')
 sheet.append(picker)
 const figures=main.querySelector(':scope > .figures')
 const rows=range(flows(),...period),amounts=[income(rows),spend(rows)],scale=Math.max(...amounts.map(Math.abs),1)
 const compare=document.createElement('details');compare.className='compare31';compare.innerHTML='<summary>Confronto e dettagli del periodo</summary>'
 figures.querySelectorAll('.figure').forEach((b,i)=>{
 const info=b.querySelector('small:last-child')
 if(info){const item=document.createElement('p');item.textContent=b.querySelector('small').textContent+' · '+info.textContent;compare.append(item);info.remove()}
 if(i<2)b.insertAdjacentHTML('beforeend','<span class="bar31"><i style="width:'+Math.abs(amounts[i])*100/scale+'%"></i></span>')
 })
 sheet.append(figures,scope,compare)
 if(db.demo||residual().length||free()<0){
 for(const el of main.querySelectorAll(':scope > small'))sheet.before(el)
 }
 const note=document.createElement('small');note.textContent='Curva stimata dai movimenti dei conti liquidi. Tocca o trascina per leggere il saldo giornaliero.';compare.append(note)
 bind31(...period)
}
