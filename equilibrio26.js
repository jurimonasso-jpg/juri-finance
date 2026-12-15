'use strict'
function life26(h=history25()){
 const rows=h.past.filter(x=>cost(x)&&group(x.c)!==work&&x.c!==tax)
 const total=spend(rows),days=sum(h.keys,k=>Number(end(k).slice(-2)))
 return {rows,total,days,h,monthly:h.n?Math.round(total/h.n):null}
}
function lifestyle26(){
 const {rows,total,days,h,monthly}=life26()
 if(!h.n)return panel('Costo della vita',small('Serve almeno un mese concluso con movimenti.'))
 const groups=buckets(rows,c=>root(c)),flex=rows.filter(x=>x.need==='Discrezionale')
 const metricRow=([c,v])=>line(c,fmt(v/h.n),'Su 12 mesi '+fmt(12*v/h.n)+' · '+(db.rate?hours(v/h.n)+'/mese':'Tariffa netta non impostata'),()=>drill(rows.filter(x=>root(x.c)===c)))+meter17(v,total,'gain')
 const recent=h.keys.filter(k=>k>=shift(h.now,-12)),prior=recent.map(k=>shift(k,-12)).filter(k=>h.keys.includes(k))
 const amount=offset=>spend(rows.filter(x=>prior.includes(shift(x.d.slice(0,7),offset))))
 const before=amount(0),diff=amount(-12)-before
 return panel('Costo della vita',small(monthName(h.first)+' – '+monthName(shift(h.now,-1))+' · '+h.n+'/24 mesi con movimenti')+
 '<div class="score23">'+small('Spese personali medie')+'<strong>'+fmt(monthly)+'/mese</strong>'+small(fmt(total/days)+'/giorno · '+fmt(12*total/h.n)+'/anno')+'</div>'+
 (before>0?line('Variazione della spesa',pct(diff,before),prior.length+' mesi confrontabili · '+signed(diff/prior.length)+'/mese · include cambiamenti nelle quantità acquistate'):'')+
 line('Spese discrezionali',fmt(spend(flex)/h.n),'Media mensile delle voci classificate',()=>drill(flex))+
 (spend(flex)>0?small('Riducendole del 10% libereresti circa '+fmt(spend(flex)*1.2/h.n)+' in un anno.'):'')+
 '<details><summary>Costi e ore per categoria</summary>'+small('Tocca una voce per vedere i movimenti. Compresi imprevisti e rimborsi. Esclusi studio, F24, trasferimenti e rettifiche. Le ore usano la tariffa netta impostata.')+groups.map(metricRow).join('')+'</details>'+
 tools(button('Calcola quanto lavorare',()=>editBusiness23(),'cta')))
}
function thresholds26(s,r,monthly,saving){
 const unit=r.users?(r.annualRevenue-s.other)/r.users:0
 const base=s.costs+s.tax,life=Math.max(monthly||0,0),goal=Math.max(s.target,life+saving)
 const clients=v=>v<=s.other?0:unit>0?Math.ceil((v-s.other)/unit):null
 const target=base+12*goal,n=clients(target),minimum=clients(base+life*12)
 const load=n!=null&&r.users?s.admin+(r.weekly-s.admin)*n/r.users:null
 return {base,goal,target,n,minimum,load,fee:r.users?Math.max(0,Math.ceil((target-s.other)/(12*r.users))):NaN}
}
function workload26(s,r,life){
 const t=thresholds26(s,r,life.monthly,db.target||0)
 const hours=v=>v.toLocaleString('it-IT',{maximumFractionDigits:1})+' h'
 const variable=sum(s.tiers,x=>x.count*x.freq*x.mins/60)
 return '<div class="tier23"><h3>Quanto lavorare</h3>'+
 line('Pareggio dello studio',fmt(t.base),'Ricavi annui per coprire i costi e gli F24 indicati')+
 (life.monthly!=null?line('Per coprire anche la vita privata',t.minimum??'—',fmt(life.monthly)+'/mese · clienti equivalenti alla tariffa media') :small('Storico personale assente. Imposta un obiettivo netto.'))+
 line('Netto da raggiungere',fmt(t.goal)+'/mese','Il maggiore tra obiettivo inserito e costo della vita più risparmio mensile impostato')+
 line('Ricavi annui necessari',fmt(t.target),signed(r.annualRevenue-t.target)+' di margine nello scenario')+
 line('Clienti per sostenere il piano',t.n??'—',t.load==null?'Inserisci clienti e tariffe':hours(t.load)+'/settimana · '+hours(t.load/s.days)+'/giorno, stesso mix di abbonamenti')+
 line('Tariffa media necessaria',fmt(t.fee),'Per cliente al mese con '+r.users+' clienti e altri ricavi invariati')+
 line('Netto per giornata',fmt(r.netYear/s.weeks/s.days),s.days*s.weeks+' giornate lavorative annue')+
 line('Una settimana di ferie in più',s.weeks>1?hours(r.weekly):'—','Ore libere. Nessuna riduzione dei canoni ipotizzata. Eventuali recuperi esclusi.')+
 '<details><summary>Ricavo lordo per ora di lezione</summary>'+s.tiers.map((x,i)=>line('Gruppo '+(i+1),fmt(x.freq?x.fee*12/(s.weeks*x.freq*x.mins/60):NaN),fmt(x.fee)+'/mese · '+x.freq+' × '+x.mins+' min')).join('')+small(hours(variable)+' di lezione a settimana. Esclusi tempi amministrativi, costi e tasse.')+'</details></div>'
}
function freedom26({principal,fixed,age,payment,rate,inflation,rent,costs,draw}){
 const factor=(1+rate/100)**(1/12),need=Math.max(0,costs-rent)
 const target=draw>0?need*1200/draw:null
 let pot=principal,half=null,full=null
 const rows=[]
 for(let i=0;i<=(Math.max(65-age,20))*12;i++){
 if(i)pot=pot*factor+payment
 const years=i/12,prices=(1+inflation/100)**years,real=pot/prices
 const coverage=real*draw/1200+rent
 if(draw&&costs&&half===null&&coverage>=costs/2)half=i
 if(draw&&costs&&full===null&&coverage>=costs)full=i
 if(i&&i%12===0&&([45,50,55,60,65].includes(age+years)||[5,10,20].includes(years)))
 rows.push({age:age+years,years,real,total:(pot+fixed)/prices,nominal:pot+fixed,coverage})
 }
 return {target,half,full,rows}
}
function freedomPanel26(){
 const life=life26()
 return panel('Libertà finanziaria',small('Confronta il costo della vita con le entrate che potresti avere riducendo il lavoro.')+
 (known()?line('Capitale investito',fmt(sum(db.accounts.filter(a=>a.k==='Investimento'),a=>balance(a))),'Immobili e liquidità esclusi')+
 tools(button('Simula il futuro',()=>editFreedom26(life),'cta')):small('Completa prima i saldi dei conti.')))
}
function editFreedom26(life){
 const principal=sum(db.accounts.filter(a=>a.k==='Investimento'),a=>balance(a)),fixed=worth()-principal
 const field=(id,label,v,min,max,step=.1)=>input(id,label,v,'number','min="'+min+'" max="'+max+'" step="'+step+'" required')
 const last=db.freedom26||{}
 modal('Libertà finanziaria',small('Proiezione ipotetica a età intere. Verifica le ipotesi personali. Gli importi mensili sono in euro.')+
 grid(field('age26','Età oggi (verifica a ogni compleanno)',last.age??'',18,100,1)+money('life26','Spese al mese',life.monthly??0)+money('pay26','Nuovo risparmio investito al mese',last.payment??0)+money('rent26','Affitto netto mensile aggiuntivo',last.rent??0)+field('rate26','Rendimento netto annuo %',last.rate??0,-100,50,.01)+field('inf26','Inflazione annua %',last.inflation??0,0,30,.01)+field('draw26','Prelievo annuo ipotizzato %',last.draw??0,0,100,.01))+
 small('Spesa iniziale dalla media personale disponibile. Per la quota coperta inserisci un prelievo superiore a zero. Non è un rendimento garantito.')+
 '<div id="future26" aria-live="polite"></div>'+
 small('Versamenti costanti a fine mese da nuovi risparmi. Patrimonio non investito e debiti fermi in euro nominali. Affitto netto costante in potere d’acquisto, senza reinvestimento. La copertura fotografa il capitale a ciascuna età senza simulare prelievi precedenti, pensione o durata del capitale.')+
 small('Il salvataggio conserva le ipotesi nel tuo profilo. Le spese vengono ricalcolate dallo storico a ogni apertura.'),()=>{
 const {costs,principal,fixed,...settings}=read()
 db.freedom26=settings
 save('Ipotesi salvate')
 },'Salva ipotesi')
 function read(){
 const x={age:+val('age26'),payment:eur('pay26'),costs:eur('life26'),rent:eur('rent26'),rate:+val('rate26'),inflation:+val('inf26'),draw:+val('draw26')}
 if(!$('box').querySelector('form').checkValidity()||!validFreedom26(x)||!Number.isFinite(x.costs)||x.costs<0)throw Error('Completa età e valori validi.')
 return {...x,principal,fixed}
 }
 function update(){
 const el=$('future26')
 try{
 const x=read(),r=freedom26(x),max=Math.max(1,...r.rows.map(y=>y.real))
 const when=i=>i===null?'Oltre il periodo':i===0?'Già oggi':(x.age+Math.floor(i/12))+' anni'+(i%12?' e '+i%12+' mesi':'')
 el.innerHTML=(x.draw&&x.costs?'<div class="score23">'+small('Capitale investito necessario in euro di oggi')+'<strong>'+fmt(r.target)+'</strong>'+small('Dopo l’affitto netto ipotizzato')+'</div>'+
 line('Copertura del 50%',when(r.half))+line('Copertura del 100%',when(r.full)):'')+
 '<h3>Patrimonio in euro di oggi</h3>'+r.rows.map(y=>'<div class="tier23">'+line(y.age+' anni',fmt(y.total),'Tra '+y.years+' anni · nominale '+fmt(y.nominal))+line('Di cui investiti',fmt(y.real))+meter17(y.real,max,'gain')+(x.draw&&x.costs?line('Spesa coperta',pct(y.coverage,x.costs),fmt(y.coverage)+'/mese con affitto'):'')+'</div>').join('')
 }catch(e){el.textContent=e.message}
 }
 $('box').querySelector('form').oninput=update;update()
}
function validFreedom26(x){
 const ok=(v,min,max)=>Number.isFinite(v)&&v>=min&&v<=max
 return x&&Number.isInteger(x.age)&&ok(x.age,18,100)&&ok(x.payment,0,1e12)&&ok(x.rent,0,1e12)&&ok(x.rate,-100,50)&&ok(x.inflation,0,30)&&ok(x.draw,0,100)
}
