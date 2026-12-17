const payments20=['Mensile','Bimestrale','Trimestrale','Semestrale','Annuale anticipato','Saldo unico anticipato','Personalizzato']
function gym20(raw){
 const clean=cleanASD(raw)
 clean.clients=clean.clients.filter(c=>c.active||c.contracts.some(x=>x.closed&&!x.void))
 for(const c of clean.clients){
 c.sessions=c.sessions.filter(s=>c.contracts.some(x=>x.type==='pack'&&s.contractId===x.id))
 c.issues=[]
 }
 return clean
}
function import20(){
 const file=document.createElement('input')
 file.type='file';file.accept='.json'
 file.onchange=async()=>{
 if(!file.files[0])return
 try{
 const snap=gym20(JSON.parse(await file.files[0].text()))
 if(snap.exportedOn>today)throw Error('La data del file è futura.')
 const r=project20(snap,0)
 if(!r.valid)throw Error('Nessuna condizione economica utilizzabile. Esporta dal dispositivo configurato o usa il file recuperato. Dati invariati.')
 if(db.gym20&&snap.exportedOn<db.gym20.exportedOn)throw Error('File precedente ai dati già caricati.')
 const missing=db.gym20?.clients.filter(c=>!snap.clients.some(n=>n.id===c.id))||[]
 if(db.gym20?.clients.some(c=>snap.clients.some(n=>n.id===c.id&&n.contracts.some(x=>!x.void&&(!x.end||x.end>=today)&&c.contracts.some(z=>z.id===x.id&&z.cents&&(!x.cents||!x.nature||z.payment&&!x.payment))))))throw Error('Importazione incompleta. Le condizioni già presenti sono state conservate.')
 modal('Verifica importazione ASD',line('Esportazione',it(snap.exportedOn))+line('Attivi',snap.clients.filter(c=>c.active).length)+line('Pacchetti',r.packs.length)+line('Da verificare',r.skipped)+
 small('Sostituisce la fotografia ASD locale, senza creare movimenti. I rinnovi sono ipotesi e le date delle rate sono stimate. '+(missing.length?missing.length+' profili precedenti non presenti. ':''))+
 small('Vengono esclusi dalle previsioni gli importi netti e i pacchetti senza saldo previsto.'),()=>{
 db.gym20=snap;db.use20=true;db.rate20=db.rate20??85;save('Previsione ASD aggiornata')
 },'Importa previsioni')
 }catch(e){alert(e.message)}
 }
 file.click()
}
function project20(snap=db.gym20,rate=db.rate20??85,last=end(shift(today.slice(0,7),12))){
 const events=[],packs=[],contractDates=[],stats={valid:0,skipped:0,prepaid:0}
 for(const c of snap?.clients||[]){
 for(const x of c.contracts.filter(x=>x.closed&&!x.void)){
 stats.valid++
 const v=x.cents-x.paid
 if(v>0&&x.due>today&&x.due<=last)events.push({d:x.due,v,renew:false,key:x.id+'_saldo',code:c.id.slice(0,6),title:'Saldo pacchetto concluso',income:true})
 }
 if(!c.active)continue
 const all=c.contracts.filter(x=>!x.closed&&!x.void&&x.start&&(!x.end||x.end>=today)).sort((a,b)=>a.start.localeCompare(b.start))
 if(!all.length){stats.skipped++;continue}
 if(all.some((x,i)=>i&&(!all[i-1].end||x.start<all[i-1].end))){stats.skipped++;continue}
 for(const [idx,x] of all.entries()){
 if(x.type==='pack'&&x.count&&x.cents){
 const used=c.sessions.filter(s=>s.contractId===x.id&&s.date<=today).length
 packs.push({x,used,left:Math.max(0,x.count-used)});stats.valid++;continue
 }
 const duration={'365':12,'180':6,'30':1}[x.type],step=intervals[x.payment]||(/anticipato$/.test(x.payment||'')?duration:0)
 if(!x.end||!x.cents||x.nature!=='lordo'||!duration||!step||step>duration){stats.skipped++;continue}
 stats.valid++
 if(duration===step&&x.start<=today)stats.prepaid++
 const n=duration/step
 let start=x.start,cycle=0
 while(start<=last&&cycle<=16){
 const weight=(rate/100)**cycle
 for(let j=0;j<n;j++){
 const m=shift(start.slice(0,7),step*j),d=m+'-'+pad(Math.min(+start.slice(-2),+end(m).slice(-2)))
 if(d<=today||d>last||(!cycle&&d>x.end))continue
 const v=Math.round(x.cents*weight*(j+1)/n)-Math.round(x.cents*weight*j/n)
 if(v>0)events.push({d,v,renew:!!cycle,key:x.id+'_'+d,code:c.id.slice(0,6),title:cycle?'Rinnovo stimato':'Rata stimata',income:true})
 }
 if(idx<all.length-1||x.trial||x.type==='30'||!rate)break
 start=cycle?addDays(start,+x.type+1):addDays(x.end,1)
 cycle++
 }
 contractDates.push(x.end)
 }
 }
 return {...stats,events:events.filter(e=>!db.excluded20?.includes(e.key)&&!db.rows.some(x=>x.t==='Entrata'&&x.c===pro&&x.asd37===e.key&&x.d<=today)),all:events,packs,contractDates}
}
function studioEvents20(events,rate=db.rate20??85){
 if(!db.gym20||!db.use20)return
 const manual=new Map()
 for(const e of events)if(e.income&&e.title===pro)manual.set(e.d.slice(0,7),(manual.get(e.d.slice(0,7))||0)+e.v)
 for(const x of project20(db.gym20,rate,addDays(today,365)).events.sort((a,b)=>a.d.localeCompare(b.d))){
 const k=x.d.slice(0,7),overlap=Math.min(x.v,manual.get(k)||0)
 manual.set(k,(manual.get(k)||0)-overlap)
 if(x.v>overlap)events.push({...x,v:x.v-overlap})
 }
}
function month20(k){
 const a=project20().all.filter(x=>x.d.startsWith(k)&&!db.rows.some(r=>r.asd37===x.key&&r.t==='Entrata'&&r.c===pro&&r.d<=today)).sort((a,b)=>a.d.localeCompare(b.d))
 modal('Incassi · '+monthName(k),small('Deseleziona una rata già incassata o da escludere. La modifica vale solo per questa previsione.')+a.map((x,i)=>'<label class="switch18"><input type="checkbox" id="r20_'+i+'" '+(db.excluded20?.includes(x.key)?'':'checked')+'>'+it(x.d)+' · '+x.code+' · '+x.title+' · '+fmt(x.v)+'</label>').join(''),()=>{
 const excluded=new Set(db.excluded20||[])
 a.forEach((x,i)=>$('r20_'+i).checked?excluded.delete(x.key):excluded.add(x.key))
 db.excluded20=[...excluded];save()
 })
}
function rate20(v){
 if(!Number.isInteger(v)||v<0||v>100)return note('Scegli una percentuale da 0 a 100')
 db.rate20=v;save('Scenario aggiornato')
}
function studio20(){
 const s=db.gym20,load=button(s?'Aggiorna JSON ASD':'Importa JSON ASD',import20,'cta')
 if(!s)return panel('Incassi e rinnovi dello studio',small('Importa il JSON finanziario per simulare le rate e i rinnovi senza registrare entrate.')+tools(load))
 const r=project20(),rate=db.rate20??85,now=today.slice(0,7)
 const rows=Array.from({length:12},(_,i)=>{
 const k=shift(now,i+1),a=r.events.filter(x=>x.d.startsWith(k))
 return {k,b:sum(a,x=>x.renew?0:x.v),v:sum(a,x=>x.renew?x.v:0)}
 })
 const max=Math.max(1,...rows.map(x=>x.b+x.v)),fixed=sum(rows,x=>x.b),renew=sum(rows,x=>x.v)
 return panel('Incassi e rinnovi dello studio',small(it(s.exportedOn)+' · '+s.clients.filter(c=>c.active).length+' attivi · '+r.packs.length+' pacchetti · '+r.skipped+' da verificare')+
 tools(load+button(db.use20?'Escludi dalla liquidità':'Usa nella liquidità',()=>{db.use20=!db.use20;save()}))+
 small(db.use20?'Attivo nella liquidità. Sostituisce la media degli incassi. Le entrate studio già programmate coprono prima le rate dello stesso mese.':'Solo anteprima. Le stime ASD sono escluse dalla liquidità.')+
 '<h3>Probabilità di rinnovo</h3>'+tools([0,70,85,100].map(v=>button(v?v+'%':'Solo contratti',()=>rate20(v),rate===v?'cta':'')).join('')+button('Personalizza',()=>modal('Rinnovi',input('prob20','Probabilità %',rate,'number','min=0 max=100 required'),()=>rate20(+val('prob20')))))+
 '<div class="top19">'+small(monthName(rows[0].k)+' – '+monthName(rows.at(-1).k)+' · scenario '+rate+'%')+'<strong>'+fmt(fixed+renew)+'</strong>'+small('Rate e saldi stimati '+fmt(fixed)+' · rinnovi ponderati '+fmt(renew))+'</div>'+
 '<div class="keys">'+dot('var(--gain)')+'Rate e saldi '+dot('var(--violet)')+'Rinnovi</div>'+
 rows.map(x=>visualButton(monthName(x.k),'<span>'+monthName(x.k)+'</span><span class="meter17" style="display:flex"><i style="width:'+100*x.b/max+'%;background:var(--gain)"></i><i style="width:'+100*x.v/max+'%;background:var(--violet)"></i></span><b>'+fmt(x.b+x.v)+'</b>',()=>month20(x.k),'bar20')).join('')+
 small('Apri un mese per verificare le singole rate. La curva di cassa parte da domani per 365 giorni, il grafico mostra i prossimi 12 mesi interi.')+
 tools(button('Rate residue del mese',()=>month20(now))+button('Simula F24 sui rinnovi',taxTrial20))+
 '<details class="year19"><summary>Ipotesi e pacchetti</summary>'+small('Rate uguali dalla data iniziale. I saldi anticipati si presumono già riscossi. Le proroghe spostano il rinnovo al giorno dopo la fine effettiva. Prezzo e frequenza invariati, probabilità moltiplicata a ogni rinnovo. Nessuna verifica automatica dei pagamenti anticipati nei movimenti.')+
 line('Contratti in unica soluzione iniziati',r.prepaid)+small('Inclusi solo i saldi futuri espliciti dei pacchetti conclusi. Residui sulle sedute collegate alla data di esportazione.')+
 r.packs.sort((a,b)=>a.left-b.left).map(({x,left})=>line('Pacchetto · '+it(x.start),left+' di '+x.count,fmt(x.cents)+' '+(x.nature||'')+' · '+(x.minutes||'—')+' min')).join('')+
 button('Rimuovi dati ASD',()=>{if(confirm('Rimuovere le previsioni ASD locali?')){delete db.gym20;delete db.excluded20;db.use20=false;save()}})+'</details>')
}
function taxTrial20(){
 const b=+today.slice(0,4)+1,y=b+1
 const v=sum(project20(db.gym20,db.rate20??85,b+'-12-31').events.filter(e=>e.d.startsWith(b+'-')),e=>e.v)
 const r=fiscal18(y,{base18:v,jun18:null,nov18:null})
 modal('Ipotesi F24 '+y,small('Simulazione separata sui soli incassi lordi ASD del '+b+'. Esclusi pacchetti e altri compensi. Ipotesi fiscali correnti, acconti e contributi da verificare. Non aggiorna il piano fiscale.')+line('Rate e rinnovi',fmt(v),'Scenario '+(db.rate20??85)+'%')+(v&&r.ok?line('Giugno '+y,fmt(r.june))+line('Novembre '+y,fmt(r.nov))+line('Stima totale',fmt(r.total))+calc18(r):small('Dati insufficienti o regime da verificare.')))
}
