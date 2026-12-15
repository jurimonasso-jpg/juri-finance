// Importi in centesimi. L'anno della scheda e' quello del pagamento.
let pay18=null
function next18(){return +today.slice(0,4)+(today.slice(5)>'11-30'?1:0)}
function fiscal18(y,override={}){
 const b=y-1,rows=period(String(b)),prior=period(String(b-1)),s={...db.years[y],...override},cash=earned(rows),old=earned(prior)
 const rate=s.gs18??26.07,split=s.split18??50,coeff=s.coeff18??67,flat=s.flat18??15
 const round=Math.round,percent=(v,r)=>round(v*r/100),base=percent(s.base18??cash,coeff),gross=s.base18??cash
 const prev=percent(old,coeff),prevIN=percent(prev,rate),advance=v=>v<5166?0:v
 const paid=s.ded18??prevIN,ai=s.ai18??percent(prevIN,80),at=s.at18??advance(percent(Math.max(0,prev-prevIN),flat))
 const dueIN=percent(base,rate),dueTax=percent(Math.max(0,base-paid),flat),preTax=advance(dueTax)
 const balIN=dueIN-ai,balTax=dueTax-at,balance=Math.max(0,balIN)+Math.max(0,balTax)
 const first=preTax<25752?0:percent(preTax,split),half=percent(dueIN,40)
 const model=gross<=8500000&&old<=8500000&&(s.base18!=null||cash>0)
 const manual=s.jun18!=null&&s.nov18!=null
 const june=manual?s.jun18:balance+half+first,nov=manual?s.nov18:half+preTax-first
 const total=june+nov,ok=manual||model
 const paidOut=Math.max(0,fees(period(String(y)))),leftJ=Math.max(0,june-paidOut),leftN=Math.max(0,nov-Math.max(0,paidOut-june))
 const missing=[s.ded18==null,s.ai18==null,s.at18==null].filter(Boolean).length
 return {y,b,s,ok,model,manual,missing,cash,old,gross,rate,split,coeff,flat,base,paid,ai,at,dueIN,dueTax,balIN,balTax,balance,half,first,preTax,june,nov,total,paidOut,leftJ,leftN}
}
function target18(y){
 const r=fiscal18(+y)
 return r.manual?r.total:r.s.tax??(r.ok?r.total:Math.round((r.s.sales??earned(period(String(y))))*db.percent/100))
}
function edit18(y){
 const r=fiscal18(y),s=r.s
 const opt=(id,t,guess)=>money(id,t,s[id])+(guess!=null?small('Se vuoto · '+fmt(guess)):'')
 modal('Ipotesi F24 · '+y,small('Lascia vuoto per il calcolo automatico. Gli importi inseriti qui sostituiscono le stime. Zero è un valore esplicito.')+
 '<h3>Anno di reddito '+r.b+'</h3>'+opt('base18','Incassi fiscali totali in euro, inclusi quelli previsti',r.cash)+
 small('Usa il totale annuale, senza sommarlo agli incassi registrati.')+
 opt('ded18','Contributi deducibili effettivamente versati nel '+r.b,percentPrior18(r))+
 opt('ai18','Acconti contributivi per il '+r.b)+opt('at18','Acconti imposta sostitutiva per il '+r.b)+
 small('Gli acconti riguardano il solo anno di reddito. Escludi i saldi di anni precedenti e gli altri tributi.')+
 '<h3>Profilo · forfettario</h3>'+grid([['coeff18','Redditività %',r.coeff],['flat18','Imposta %',r.flat],['gs18','Gestione Separata %',r.rate]].map(([k,t,v])=>input(k,t,v,'number','min="0" max="100" step="0.01" required')).join('')+sel('split18','Primo acconto imposta %',['50','40'],String(r.split)))+
 '<h3>Importi del commercialista</h3>'+small('Facoltativi. Se li inserisci entrambi, hanno priorità sul modello e sul budget annuale. Inserisci il totale di ogni scadenza, anche se già pagata.')+
 grid(opt('jun18','Giugno '+y)+opt('nov18','Novembre '+y))+money('reserve18','Fondo F24 attuale · condiviso fra gli anni',db.fund||0),()=>{
 const u={...s}
 for(const k of ['base18','ded18','ai18','at18','jun18','nov18'])u[k]=val(k)===''?null:eur(k)
 for(const k of ['coeff18','flat18','gs18','split18'])u[k]=Number(val(k))
 const fund=eur('reserve18')
 if((u.jun18==null)!==(u.nov18==null))throw Error('Indica entrambe le scadenze oppure lasciale entrambe vuote.')
 if(fund<0||Object.keys(u).some(k=>k.endsWith('18')&&u[k]<0))throw Error('Inserisci importi positivi o zero.')
 db.years[y]=u;db.fund=fund;save('Ipotesi F24 aggiornate')
 })
}
function percentPrior18(r){return Math.round(Math.round(r.old*r.coeff/100)*r.rate/100)}
function calc18(r){
 const {y,b,s}=r
 return '<details class="ex18"><summary>Da dove arrivano gli importi?</summary>'+
 small('Simulazione con metodo storico per professionista ordinario in Gestione Separata. Aliquote 2026 mantenute per ipotesi, scadenze indicative. Non copre regimi sportivi agevolati, concordato, altre gestioni, crediti, compensazioni, proroghe o rateazioni.')+
 line('Incassi professionali '+b,fmt(r.cash),'Solo movimenti attribuiti allo studio. Importi personali, trasferimenti e fatture non incassate esclusi.')+
 line('Base usata',fmt(r.gross),s.base18!=null?'Totale inserito manualmente':'Incassi registrati, senza proiezione dei mesi mancanti')+
 (r.model?line('Reddito forfettario',fmt(r.base),r.coeff+'% degli incassi')+
 line('Contributi dedotti',fmt(r.paid),s.ded18==null?'Ipotesi basata sui contributi teorici '+(b-1):'Dato inserito')+
 line('Contributi dovuti',fmt(r.dueIN),r.rate+'% sul reddito forfettario')+line('Imposta sostitutiva',fmt(r.dueTax),r.flat+'% dopo la deduzione')+
 line('Acconti contributivi '+b,fmt(r.ai),s.ai18==null?'Stimati sugli incassi '+(b-1):'Dato inserito')+
 line('Acconti imposta '+b,fmt(r.at),s.at18==null?'Stimati sugli incassi '+(b-1)+' con contributi teorici dello stesso anno':'Dato inserito')+
 line('Saldo da coprire',fmt(r.balance),'Eventuali eccedenze non compensate')+
 line('Primo acconto '+y,fmt(r.half+r.first),'Contributi 40% · imposta '+r.split+'% se in due rate')+
 line('Secondo acconto '+y,fmt(r.half+r.preTax-r.first),'Contributi 40% · imposta residua. Acconto imposta da 51,66 €, tutto a novembre sotto 257,52 €.'):
 small('Calcolo automatico sospeso. Controlla gli incassi e il regime applicabile.'))+
 small('I pagamenti in Tasse e F24 riducono il residuo in ordine di scadenza. Verifica che siano pertinenti. Aggiorna il fondo dopo ogni utilizzo. Le stime non creano movimenti o scadenze e entrano nella curva solo attivando la simulazione F24.')+'</details>'
}
function taxPanel18(){
 const y=pay18??next18(),r=fiscal18(y),fund=db.fund||0,unpaid=r.leftJ+r.leftN,gap=Math.max(0,unpaid-fund)
 const monthsTo=n=>Math.max(1,(y-Number(today.slice(0,4)))*12+n-Number(today.slice(5,7))+1)
 const monthly=Math.ceil(Math.max(0,(r.leftJ-fund)/monthsTo(6),gap/monthsTo(11)))
 const tabs=tools([...new Set([+today.slice(0,4),next18(),next18()+1])].map(k=>button('F24 '+k,()=>{pay18=k;render()},y===k?'cta':'')).join('')+button('Dati e aliquote',()=>edit18(y)))
 const label=r.manual?'Importi inseriti':r.missing?'Stima provvisoria':'Stima storica'
 const warn=!r.model?'Verifica gli incassi fiscali. Il modello richiede una base disponibile e non simula cambi di regime oltre 85.000 €.':r.missing?'Dati da confermare · contributi deducibili o acconti ricostruiti dagli incassi '+(r.b-1)+(r.old?' ('+fmt(r.old)+').':' assenti, quindi stimati a zero.'):'Verifica gli importi con il commercialista prima del pagamento.'
 const card=(title,v,left,desc)=>'<div class="tile17 tax18"><span class="head17"><b>'+title+' '+y+'</b>'+stamp(tax)+'</span><strong>'+fmt(v)+'</strong>'+small(r.manual?'Totale inserito':desc)+meter17(v-left,v,'sun')+small('Residuo previsto · '+fmt(left))+'</div>'
 return panel('Calendario F24',tabs+(!r.ok?'<p>'+warn+'</p>':
 '<div class="hero18">'+small(label+' · pagamenti '+y)+'<strong>'+fmt(r.total)+'</strong>'+small('Redditi '+r.b+' · '+fmt(r.gross)+(r.s.base18!=null?' indicati':' registrati'))+'</div>'+
 (r.manual?'':small(warn))+
 (r.s.tax!=null&&!r.manual?small('Budget manuale '+fmt(r.s.tax)+' mantenuto per gli scenari. Qui vedi il calcolo fiscale separato.'):'')+
 cards17(card('Giugno',r.june,r.leftJ,'Saldo e primo acconto')+card('Novembre',r.nov,r.leftN,'Secondo acconto'))+
 '<div class="pot18">'+gauge15(unpaid,fund)+'<div>'+line('F24 registrati',fmt(r.paidOut))+line('Fondo attuale',fmt(fund))+line('Da accantonare',fmt(gap))+
 (y===next18()?line('Quota mensile stimata',fmt(monthly),'Da questo mese, scadenze comprese. Il fondo copre prima giugno.'):'')+'</div></div>'+
 (y!==next18()?small('Confronto indipendente con il fondo di oggi. Non sommare la copertura di anni diversi.'):'')+
 tools(button('Aggiorna fondo',()=>modal('Fondo F24',money('pot18','Totale già accantonato',fund)+small('Riduce la disponibilità libera. Non è una spesa.'),()=>{let v=eur('pot18');if(v<0)throw Error('Importo non valido');db.fund=v;save()}),'cta')+button('Prova altri incassi',()=>scenario18(r))) )+calc18(r))
}
function scenario18(r){
 modal('Simula gli incassi '+r.b,money('what18','Incassi fiscali totali dell’anno',r.gross)+small('Prova temporanea. Usa il modello fiscale anche se hai inserito F24 manuali.')+'<div id="result18" aria-live="polite"></div>')
 const update=()=>{try{
 const gross=eur('what18'),x=fiscal18(r.y,{base18:gross,jun18:null,nov18:null})
 $('result18').innerHTML=gross<0||!x.ok?small('Verifica importo e regime.'):line('Giugno '+r.y,fmt(x.june))+line('Novembre '+r.y,fmt(x.nov))+line('Totale stimato',fmt(x.total))+line('Differenza sul piano',signed(x.total-r.total))
 }catch{$('result18').textContent='Verifica l’importo'}}
 $('what18').oninput=update;update()
}
function cashOption18(){
 const r=fiscal18(next18())
 if(!r.ok||!r.leftJ&&!r.leftN)return ''
 if(db.plans.some(x=>x.c===tax&&x.t==='Uscita'&&(repeats(x)||x.d.startsWith(String(r.y)))))return small('F24 già in programma. La curva usa le scadenze inserite ed esclude il modello fiscale per evitare duplicati.')
 const dates=taxEvents18(r)
 if(!dates.length)return ''
 return '<label class="switch18"><input type="checkbox" id="include18" onchange="refresh18()"> Includi F24 '+r.y+' nella simulazione</label>'+small('Aggiunge solo le scadenze future entro 365 giorni · '+dates.map(x=>it(x.d)+' '+fmt(-x.v)).join(' · ')+'. Verifica i pagamenti con altre categorie.')
}
function taxEvents18(r){
 return [{d:r.y+'-06-30',v:-r.leftJ},{d:r.y+'-11-30',v:-r.leftN}].filter(x=>x.v&&x.d>today&&x.d<=addDays(today,365))
}
function refresh18(){
 const el=$('future15'),price=Number(el.dataset.price||0),date=el.dataset.date||''
 el.innerHTML=(price?line('Simulazione · '+it(date),fmt(-price),hours(price)+' di lavoro'):'')+futurePanel(-price,date)
}
