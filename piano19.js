// One event stream for the calendar, the curve and the daily low.
function taxExtras19(events){
 const r=fiscal18(next18())
 if(!r.ok)return []
 return taxEvents18(r).map(x=>{
 const planned=sum(events.filter(e=>e.tax&&(e.period||e.d.slice(0,7))===x.d.slice(0,7)),e=>Math.max(0,-e.v))
 return {...x,v:Math.min(0,x.v+planned)}
 }).filter(x=>x.v<0)
}
function model19({price=0,date='',drop=0,monthsDown=0,buffer=0,ordinary=0,receipts=0,withTax=false}={},stream){
 const events=stream??[...scheduled19(),...pending28()],now=today.slice(0,7),last=addDays(today,365),dec=today.slice(0,4)+'-12-31'
 if(withTax)for(const e of taxExtras19(events))events.push({...e,tax:true,expense:-e.v,title:'F24 simulato'})
 const buckets=new Map(),start=liquid(),goals=reserved()-(db.fund||0)
 for(let i=1;i<=365;i++){
 const d=addDays(today,i),k=d.slice(0,7)
 if(!buckets.has(k))buckets.set(k,{k,dates:[],entries:[],spent:0,incoming:0})
 buckets.get(k).dates.push(d)
 }
 for(const e of events)if(!e.pending)buckets.get(e.d.slice(0,7)).entries.push(e)
 const calendar=[...buckets.values()]
 for(const [i,row] of calendar.entries()){
 const {k,dates,entries}=row,days=+end(k).slice(-2),portion=dates.length/days
 const loss=i<monthsDown?drop:0
 for(const e of entries)if(e.income)e.v=Math.round(e.v*(100-loss)/100)
 const planned=sum(entries,e=>e.income?e.v:0)
 const outgoing=sum(entries,e=>!e.long&&!e.tax&&e.expense>0?e.expense:0)
 const supplement=Math.max(0,Math.round(receipts*portion*(100-loss)/100)-planned)
 const extra=Math.max(0,Math.round(ordinary*portion)-outgoing)
 if(extra)entries.push({d:dates[0],v:-extra,expense:extra,title:'Spesa ordinaria aggiuntiva'})
 if(supplement)entries.push({d:dates.at(-1),v:supplement,income:true,title:'Incassi aggiuntivi stimati'})
 if(price&&dates.includes(date))entries.push({d:date,v:-price,expense:price,title:'Acquisto simulato'})
 entries.sort((a,b)=>a.d.localeCompare(b.d)||a.v-b.v)
 row.spent=sum(entries,e=>e.expense||0)
 row.incoming=sum(entries,e=>e.income?e.v:0)
 row.full=dates.length===days
 }
 let cash=start+sum(events.filter(x=>x.pending),x=>x.v),fund=Math.max(0,(db.fund||0)+sum(events.filter(x=>x.pending&&x.tax),x=>x.v)),min=cash-goals-fund-buffer,low=today,yearEnd=start
 const points=[{d:today,b:start,days:0}]
 for(const row of calendar){
 let idx=0
 for(const d of row.dates){
 while(idx<row.entries.length&&row.entries[idx].d===d){
 const e=row.entries[idx++]
 cash+=e.v
 if(e.tax&&e.v<0)fund=Math.max(0,fund+e.v)
 const available=cash-goals-fund-buffer
 if(available<min){min=available;low=d}
 }
 if(d===dec)yearEnd=cash
 const days=dayNum(d)-dayNum(today)
 if([30,60,90,180,365].includes(days))points.push({d,b:cash,days})
 }
 row.close=cash
 }
 return {min,low,yearEnd,points,calendar}
}
function defaults19(){
 const now=today.slice(0,7),rows=[1,2,3].map(i=>period(shift(now,-i))),matched=recurring28(rows.flat())
 return {receipts:Math.round(sum(rows,earned)/3),ordinary:Math.max(0,Math.round(sum(rows,a=>spend(a.filter(x=>!matched.has(x)&&x.c!==tax&&x.kind!=='Straordinaria')))/3)),count:rows.filter(a=>a.length).length}
}
function options19(){
 const el=$('future15')
 return {...JSON.parse(decodeURIComponent(el.dataset.inputs||'{}')),price:Number(el.dataset.price||0),date:el.dataset.date||'',withTax:!!$('include18')?.checked}
}
function assumptions19(){
 const s=options19(),avg=defaults19()
 modal('Prova uno scenario',small('Importi mensili complessivi. Per ciascun mese aggiungo solo la parte che supera gli importi già programmati. Nei mesi parziali uso la quota dei giorni rimasti.')+
 money('expect19','Entrate mensili previste',s.receipts||0)+money('living19','Uscite ordinarie mensili senza F24',s.ordinary||0)+
 button('Usa medie dei 3 mesi conclusi',()=>{$('expect19').value=avg.receipts/100;$('living19').value=avg.ordinary/100})+
 small('Incassi studio e spese escluse tasse e straordinarie. Dati in '+avg.count+' mesi su 3, mesi mancanti a zero.')+
 grid(input('loss19','Calo entrate %',s.drop||0,'number','min="0" max="100" step="1"')+input('duration19','Mesi dal corrente',s.monthsDown||1,'number','min="1" max="12" required'))+
 money('floor19','Riserva extra da non toccare',s.buffer||0)+small('Il calo si applica anche alle entrate già pianificate. Gli F24 restano invariati. La prova termina quando cambi schermata.'),()=>{
 const inputs={receipts:eur('expect19'),ordinary:eur('living19'),buffer:eur('floor19'),drop:+val('loss19'),monthsDown:+val('duration19')}
 if(Object.values(inputs).some(x=>x<0))throw Error('Controlla gli importi')
 $('future15').dataset.inputs=JSON.stringify(inputs);$('box').close();refresh18()
 },'Applica scenario')
}
function compare19(){
 const list=[]
 for(const [yearKey,s] of Object.entries(db.years)){
 for(let i=1;i<=12;i++){
 const k=yearKey+'-'+pad(i),forecast=s['plan19_'+pad(i)]
 if(forecast==null||k>today.slice(0,7))continue
 const a=period(k),v=spend(a),closed=end(k)<today
 list.push([k,line(monthName(k),a.length?fmt(v):'—','Previsto '+fmt(forecast)+(a.length?(closed?' · scarto '+signed(v-forecast):' · mese in corso'):' · dati assenti'),()=>drill(a))])
 }}
 return list.length?'<h3>Previsto e speso</h3>'+small('Uscite nette registrate rispetto all’ultima previsione salvata per ogni mese. Un segno positivo indica una spesa superiore al piano.')+list.sort((a,b)=>b[0].localeCompare(a[0])).map(x=>x[1]).join(''):''
}
function save19(){
 const rows=model19(options19()).calendar.filter(x=>x.full)
 if(!confirm('Salvare le uscite previste per '+rows.length+' mesi interi futuri? Sostituirai solo le previsioni degli stessi mesi, senza creare movimenti. La prova temporanea si chiuderà.'))return
 for(const x of rows){
 const s=(db.years[x.k.slice(0,4)]??={})
 s['plan19_'+x.k.slice(-2)]=x.spent
 }
 save('Previsioni mensili salvate')
}
function ledger19(result){
 return '<details class="year19"><summary>Calendario dei prossimi 365 giorni</summary>'+small('Apri un mese per vedere le singole scadenze. I trasferimenti verso conti non liquidi modificano il saldo, ma restano esclusi dalle spese.')+
 result.calendar.map(x=>'<details><summary>'+monthName(x.k)+(x.full?'':' · parziale')+'<b class="neg">'+fmt(x.spent)+'</b></summary>'+line('Saldo finale stimato',fmt(x.close),'Entrate '+fmt(x.incoming))+(x.entries.map(e=>line(e.title,signed(e.v),it(e.d))).join('')||small('Nessuna scadenza'))+'</details>').join('')+
 tools(button('Salva previsione mensile',save19))+small('Salva le uscite dei soli mesi futuri completi, incluse le simulazioni attive. Il confronto con le spese reali apparirà dal primo mese salvato.')+'</details>'+compare19()
}
function render19(s){
 const r=model19(s),data=r.points,base=s.price?model19({...s,price:0}):null
 return '<div class="top19">'+small('Margine stimato per una spesa oggi')+'<strong class="'+tone(r.min)+'">'+fmt(Math.max(0,r.min))+'</strong>'+small((r.min<0?'Scopertura stimata '+fmt(-r.min)+' · ':'')+'Minimo di liquidità libera il '+it(r.low))+'</div>'+
 line('Saldo al 31 dicembre '+today.slice(0,4),fmt(r.yearEnd),'Liquidità totale stimata, prima dei fondi')+
 (base?line('Acquisto del '+it(s.date),fmt(-s.price),'Minimo libero senza acquisto '+fmt(base.min)+' · con acquisto '+fmt(r.min)+' · '+hours(s.price)):'')+
 (s.receipts||s.ordinary||s.buffer||s.drop?line('Scenario attivo',s.buffer?fmt(s.buffer)+' di riserva':'','Entrate '+fmt(s.receipts)+' · uscite '+fmt(s.ordinary)+' al mese'+(s.drop?' · calo '+s.drop+'% per '+s.monthsDown+' mesi':'')):'')+
 small('Stima sui prossimi 365 giorni, al netto di obiettivi, fondo F24 residuo e riserva extra. Esclude imprevisti e arretrati. Uscite prima degli incassi dello stesso giorno. La spesa mensile aggiunta è anticipata, le entrate aggiunte arrivano a fine periodo.')+
 curve15(data,true)+cards17(data.slice(1).map(x=>'<div class="tile17 projection17"><span class="head17"><b>Tra '+x.days+' giorni</b>'+small(it(x.d))+'</span><strong>'+fmt(x.b)+'</strong><b class="'+tone(x.b-data[0].b)+'">'+signed(x.b-data[0].b)+'</b></div>').join(''))+ledger19(r)
}
function refresh18(){ $('future15').innerHTML=render19(options19()) }
function horizon19(){
 if(!known())return small('Completa i saldi dei conti per simulare il patrimonio.')
 return small('Prova temporanea in euro nominali. Il rendimento ipotetico si applica solo ai conti investimento e ai versamenti a fine mese. Le altre attività e i debiti restano costanti.')+
 grid(money('addition19','Risparmio investito ogni mese',0)+input('yield19','Rendimento netto annuo %',0,'number','min="-100" max="100" step="0.1"'))+
 tools(button('Calcola patrimonio',()=>{
 try{
 const rate=Number(val('yield19')),payment=eur('addition19')
 if(!$('yield19').checkValidity()||!val('yield19')||payment<0)throw Error('Controlla i valori.')
 $('long19').innerHTML=long19(rate,payment)
 }catch(e){note(e.message)}
 },'cta'))+'<div id="long19">'+long19(0,0)+'</div>'
}
function long19(rate,payment){
 const principal=sum(db.accounts.filter(a=>a.k==='Investimento'),a=>balance(a)),fixed=worth()-principal,factor=(1+rate/100)**(1/12)
 let value=principal
 return cards17([5,10,20].map((n,i)=>{
 for(let j=0;j<(i===2?120:60);j++)value=value*factor+payment
 return '<div class="tile17 projection17">'+small('Tra '+n+' anni')+'<strong>'+fmt(fixed+value)+'</strong>'+small('Nuovi versamenti '+fmt(payment*12*n))+'</div>'
 }).join(''))
}
