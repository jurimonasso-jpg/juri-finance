'use strict'
const tones29=['#9d90eb','#55cdb3','#ffb35e','#75b9ed','#9ca7b9']
function icon29(key,i){
 const paths={
 lock:'M5 10h14v11H5z M8 10V7a4 4 0 0 1 8 0v3 M12 14v3',
 cart:'M2 3h3l3 12h10l3-9H6 M11 20a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0 M20 20a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0',
 cup:'M4 9h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z M17 10h2a3 3 0 0 1 0 6h-2 M7 3v3m4-3v3m4-3v3',
 safe:'M12 2l9 4v6q0 6-9 10Q3 18 3 12V6z M8 12l3 3 5-6',
 plane:'M3 5l2-1 9 3 5-5q4-1 3 3l-5 5 3 9-1 2-6-8-5 4v4l-2 1-1-4-4-1 1-2h4l4-5z',
 car:'M3 17v-6l3-6h10l3 6 3 1v5H3 M4 11h15 M7 17v2 M18 17v2 M7 14h1m9 0h1',
 study:'M2 9l10-5 10 5-10 5z M6 12v5q6 5 12 0v-5 M22 9v8',
 target:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M18 12a6 6 0 1 1-12 0 6 6 0 1 1 12 0M14 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l-4 3',
 hour:'M5 2h14M5 22h14M7 2v3q0 4 5 7-5 3-5 7v3M17 2v3q0 4-5 7 5 3 5 7v3',
 bank:'M2 9l10-6 10 6z M5 11v7m5-7v7m4-7v7m5-7v7M3 21h18',
 misc:'M5 12h1m5 0h1m5 0h1'}
 return '<span class="ic29" style="--ink:'+tones29[i]+'"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"><path d="'+paths[key]+'"/></svg></span>'
}
const euro29=v=>Number.isFinite(v)?(v/100).toLocaleString('it-IT',{style:'currency',currency:'EUR',minimumFractionDigits:v%100?2:0,maximumFractionDigits:2}):'—'
const percent29=(x,y)=>y?(100*x/y).toLocaleString('it-IT',{maximumFractionDigits:1})+'%':'—'
let estimate29=true
function split15(a,n=1){
 const labels=['Fisse e obbligatorie','Variabili essenziali','Discrezionali','Da classificare'],parts=labels.map(()=>[])
 let inferred=0
 for(const x of a)if(cost(x)){
 let k=x.kind==='Fissa'||x.c===tax?0:x.need==='Essenziale'?1:x.need==='Discrezionale'?2:3
 if(k===3&&!x.virtual){
 const guess=/assicurazione|condominio|internet|utenze|affitto|bollo|tari|\bimu\b/i.test(x.c)?0:/supermercato|carburante|^salute|farmacia|manutenzione/i.test(x.c)?1:/ristorant|^svago|^viaggi|^intrattenimento|^tabacchi|^regali|shopping/i.test(x.c)?2:3
 if(guess<3){inferred++;if(estimate29)k=guess}
 }
 parts[k].push(x)
 }
 const values=parts.map(spend),positive=values.map(v=>Math.max(0,v)),total=sum(positive)
 if(!a.some(cost))return small('Nessuna spesa nel periodo selezionato.')
 return '<div class="simple29">'+small((n===1?'Spese del periodo':'Media mensile · '+n+' mesi')+(inferred&&estimate29?' · ripartizione stimata':''))+'<strong class="big29">'+euro29(spend(a)/n)+'</strong>'+
 '<div class="strip29">'+positive.map((v,i)=>v?'<i style="flex:'+v+';background:'+tones29[i===3?4:i]+'"></i>':'').join('')+'</div>'+
 parts.map((rows,i)=>{
 if(i===3&&!rows.length)return ''
 const examples=[...new Set(buckets(rows,c=>c.split(' / ').at(-1)).map(([k])=>k))].slice(0,3).join(', ')
 return visualButton(labels[i],icon29(['lock','cart','cup','misc'][i],i===3?4:i)+'<span><b>'+labels[i]+'</b>'+small(examples||'Nessuna voce')+'</span><span class="right29"><b>'+euro29(values[i]/n)+'</b>'+small(percent29(positive[i],total))+'</span>',()=>drill(rows),'entry29')
 }).join('')+(values.some(v=>v<0)?small('Percentuali sulle sole spese nette positive. Il totale include i rimborsi.'):'')+
 '<div class="cut29">'+small('Margine teorico sulle spese discrezionali')+'<strong>'+euro29(positive[2]/n)+'/mese</strong></div>'+
 (inferred?'<label class="switch18"><input type="checkbox" '+(estimate29?'checked':'')+' onchange="estimate29=this.checked;render()"> Stima le voci senza classificazione ('+inferred+')</label>':'')+'</div>'
}
function goals29(){
 return '<div class="simple29">'+(db.goals.length?'':small('Crea un obiettivo per seguire i tuoi progressi.'))+db.goals.map((x,j)=>{
 const left=Math.max(0,x.target-x.b),n=Math.max(1,Math.ceil((Date.parse(x.due)-Date.now())/2629800000))
 const [key,i]=/emerg|sicurez/i.test(x.n)?['safe',1]:/vacanz|viagg/i.test(x.n)?['plane',3]:/auto|moto/i.test(x.n)?['car',0]:/formaz|cors|studi/i.test(x.n)?['study',2]:['target',[1,3,0,2][j%4]]
 const details=[x.priority,x.due?'Scadenza '+it(x.due)+' · '+fmt(left/n)+'/mese':'',x.monthly&&left?'Arrivo stimato '+it(shift(today.slice(0,7),Math.ceil(left/x.monthly))):'',left&&db.rate?hours(left)+' di lavoro':'',...(x.log||[]).map(([d,b])=>it(d)+' '+fmt(b))].filter(Boolean)
 return '<div class="goal29" style="--ink:'+tones29[i]+'">'+visualButton('Modifica '+x.n,'<span class="entry29">'+icon29(key,i)+'<span><b>'+esc(x.n)+'</b>'+small(euro29(x.b)+' / '+euro29(x.target))+'</span><b>'+percent29(x.b,x.target)+'</b></span><span class="track29"><i style="width:'+Math.min(100,Math.max(0,x.b/(x.target||1)*100))+'%"></i></span>'+small(left?'Mancano '+euro29(left):'Obiettivo raggiunto'),()=>item(true,x),'goalbutton29')+
 (details.length?'<details><summary>Dettagli</summary>'+details.map(v=>small(v)).join('')+'</details>':'')+'</div>'
 }).join('')+button('+ Fondo',()=>item(true))+'</div>'
}
function time29(){
 const rate=db.rate||0
 return '<div class="simple29" oninput="refreshTime29()">'+input('price','Valore dell’acquisto (€)','','text','inputmode="decimal" placeholder="0"')+
 '<label class="read29" for="rate29">Guadagno netto orario<b id="pay29">'+(rate?euro29(rate)+'/h':'Scegli')+'</b></label><input id="rate29" type="range" min="0" max="'+Math.max(10000,rate)+'" step="1" value="'+rate+'">'+
 '<div class="hours29" aria-live="polite">'+icon29('hour',0)+'<strong id="time29">—</strong>'+small('di lavoro necessarie')+'<b id="days29">—</b>'+small('giornate lavorative')+'</div>'+
 input('day29','Ore di lavoro al giorno',5,'number','min="0.1" max="24" step="0.1"')+small('Equivalenza sul netto, prima delle spese personali. Le modifiche qui sono temporanee.')+'</div>'
}
function refreshTime29(){
 const rate=+$('rate29').value,day=+$('day29').value
 let v
 try{v=cents(val('price'))}catch{}
 const h=rate&&v>=0?v/rate:NaN
 const f=x=>x.toLocaleString('it-IT',{minimumFractionDigits:1,maximumFractionDigits:2})
 $('pay29').textContent=rate?euro29(rate)+'/h':'Scegli'
 $('time29').textContent=Number.isFinite(h)?f(h)+' ore':'—'
 $('days29').textContent=Number.isFinite(h)&&day>0&&day<=24?f(h/day):'—'
}
function fund29(r,fund){
 const total=r.leftJ+r.leftN
 return '<div class="simple29 fund29" data-june="'+r.leftJ+'" data-total="'+total+'" data-year="'+r.y+'" data-fund="'+fund+'">'+small(r.paidOut?'Obiettivo residuo dopo gli F24 registrati':r.manual?'Obiettivo di accantonamento':'Obiettivo di accantonamento stimato')+
 '<strong class="big29">'+euro29(total)+'</strong><div id="amount29" aria-live="polite">'+gauge29(r.y,r.leftJ,total,fund,false)+'</div>'+
 (total?'<label for="slider29">Simula il tuo accantonamento</label><input type="range" id="slider29" min="0" max="'+Math.max(fund,total)+'" step="1" value="'+fund+'" oninput="refreshFund29(this)">':'')+
 small('Fondo reale condiviso · '+euro29(fund)+'. La simulazione non modifica il saldo.')+'</div>'
}
function refreshFund29(el){
 const {year,june,total,fund}=el.parentElement.dataset
 $('amount29').innerHTML=gauge29(+year,+june,+total,+el.value,+fund!==+el.value)
}
function gauge29(y,june,total,fund,sim){
 const gap=Math.max(0,total-fund),p=total?Math.min(100,fund/total*100):100
 const months=n=>Math.max(1,(y-Number(today.slice(0,4)))*12+n-Number(today.slice(5,7))+1)
 const monthly=Math.ceil(Math.max(0,(june-fund)/months(6),gap/months(11)))
 return '<div class="gauge29"><svg viewBox="0 0 240 130" aria-hidden="true"><path d="M16 114a104 104 0 0 1 208 0" stroke="#f5e9d8"/>'+(p?'<path d="M16 114a104 104 0 0 1 208 0" pathLength="100" stroke-dasharray="'+p+' 100" stroke="#ffb35e"/>':'')+'</svg><div><b>'+percent29(p,100)+'</b>'+small(!total?'Saldo coperto':sim?'Simulazione':'Accantonato')+'</div></div>'+
 '<div class="boxes29"><div>'+small(sim?'Simulato':'Accantonato')+'<b>'+euro29(fund)+'</b></div><div>'+small('Da accantonare')+'<b>'+euro29(gap)+'</b></div></div>'+
 (y===next18()?line('Quota mensile stimata',euro29(monthly),'Da questo mese, prima giugno e poi novembre'):'')
}
