'use strict'
// Il filtro appartiene al browser, non al backup sincronizzato.
function hidden23(){return localStorage.getItem(key+'.privacy')==='1'}
function eye23(){
 const off=hidden23(),label=off?'Mostra importi':'Nascondi importi'
 return visualButton(label,'<svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M2 12Q12 -3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="3"/>'+(off?'<path d="M3 3L21 21"/>':'')+'</svg>',()=>{
 localStorage.setItem(key+'.privacy',off?'0':'1')
 applyPrivacy23()
 },'eye23')
}
function applyPrivacy23(){
 $('box').close();$('box').replaceChildren();$('msg').replaceChildren()
 render();scrollTo(0,0)
}
addEventListener('storage',e=>{if(e.key===key+'.privacy')applyPrivacy23()})
function screened23(){
 const rows=period(m),i=income(rows),s=spend(rows),total=Math.max(1,Math.abs(s),i)
 const meters=[['Entrate',i,'gain'],['Uscite nette',s,'loss']].map(([label,v,col])=>'<p>'+label+'</p>'+meter17(Math.abs(v),total,col)).join('')
 return '<strong class="mobile">JURI FINANCE</strong><header><div class="pageTitle"><h1>'+pages[page]+'</h1></div>'+eye23()+'</header>'+
 '<section class="safe23">'+small('Modalità privacy · '+monthName(m))+'<h2>Importi nascosti</h2><strong>••••••</strong>'+
 small('Tocca l’occhio per tornare alla schermata completa. Il filtro è solo visivo e resta attivo su questo dispositivo.')+'</section>'+
 (page<=2?panel('Andamento del mese',rows.length?meters+line('Tasso di risparmio',pct(i-s,i))+line('Movimenti economici',rows.filter(x=>!x.virtual).length):small('Nessun movimento')):page===4?panel('Patrimonio',line('Conti',db.accounts.length)+line('Obiettivi raggiunti',db.goals.filter(x=>x.b>=x.target).length+' / '+db.goals.length)):page===6?'':panel('Pianificazione',line('Spese ricorrenti',db.plans.filter(recurringExpense).length)+line('Scadenze nei prossimi 30 giorni',scheduled19().filter(x=>x.d<=addDays(today,30)).length)))
}
// Un blocco di abbonamenti per ogni combinazione di durata, tariffa e minuti.
function tiers23(){
 const groups=new Map()
 for(const c of db.gym20?.clients||[]){
 const valid=c.contracts.filter(x=>!x.void&&x.start&&x.start<=today&&x.end>=today&&!x.trial&&x.nature==='lordo'&&x.cents>0&&['180','365'].includes(x.type))
 if(valid.length!==1)continue
 const x=valid[0],months=x.type==='365'?12:6,id=[months,x.cents,x.minutes].join('-')
 if(!groups.has(id))groups.set(id,{months,fee:Math.round(x.cents/months),count:0,mins:x.minutes||60,freq:1})
 groups.get(id).count++
 }
 return [...groups.values()].sort((a,b)=>a.fee-b.fee)
}
function business23(x){
 const users=sum(x.tiers,t=>t.count),weekly=sum(x.tiers,t=>t.count*t.freq*t.mins/60)+x.admin
 const annualHours=weekly*x.weeks,annualRevenue=12*sum(x.tiers,t=>t.count*t.fee)+x.other
 const netYear=annualRevenue-x.costs-x.tax
 const need=12*x.target+x.costs+x.tax-x.other
 return {users,weekly,annualHours,annualRevenue,netYear,hourly:annualHours?netYear/annualHours:NaN,perDay:weekly/x.days,required:users&&annualRevenue>x.other?Math.max(0,Math.ceil(need*users/(annualRevenue-x.other))):null}
}
function valid23(s){
 const ok=(v,max=1e12)=>Number.isFinite(v)&&v>=0&&v<=max
 return s&&typeof s.name==='string'&&s.name.length<=72&&Array.isArray(s.tiers)&&s.tiers.length>0&&s.tiers.length<=40&&s.tiers.every(t=>t&&ok(t.count,10000)&&Number.isInteger(t.count)&&ok(t.fee,1e9)&&ok(t.freq,30)&&ok(t.mins,480)&&t.mins>=1&&[6,12].includes(t.months))&&[s.target,s.other,s.costs,s.tax].every(v=>ok(v))&&ok(s.weeks,52)&&s.weeks>=1&&ok(s.admin,168)&&ok(s.days,7)&&s.days>=1
}
function editBusiness23(saved,copy=false){
 const life=life26(),original=tiers23(),rows=original.length?original:[{months:12,fee:0,count:0,mins:60,freq:1}]
 const completed=Array.from({length:24},(_,i)=>period(shift(today.slice(0,7),-1-i),life.h.past)),available=completed.filter(a=>a.length)
 const source={name:'Scenario studio',tiers:rows,weeks:48,days:5,admin:0,other:0,costs:available.length?Math.max(0,Math.round(sum(available,business)*12/available.length)):0,tax:Math.max(0,target18(next18())),target:0}
 const draft=structuredClone(saved||source),num=(id,label,v,max,min=0,step=1)=>input(id,label,v,'number','min="'+min+'" max="'+max+'" step="'+step+'" required')
 if(!saved)draft.name='Scenario '+((db.studioScenarios?.length||0)+1)
 if(copy)draft.name='Copia · '+draft.name.slice(0,64)
 const card=(t,i)=>'<div class="tier23 group27"><h3>'+(i+1)+' · '+(t.months===12?'Annuale':'Semestrale')+'</h3>'+grid(num('clients23_'+i,'Clienti',t.count,10000)+money('fee23_'+i,'€/mese per cliente',t.fee)+num('sessions23_'+i,'Sedute / settimana',t.freq,30,0,.5)+num('mins23_'+i,'Minuti a seduta',t.mins,480,1))+'</div>'
 function read(){
 const tiers=draft.tiers.map((t,i)=>({months:t.months,count:+val('clients23_'+i),fee:eur('fee23_'+i),freq:+val('sessions23_'+i),mins:+val('mins23_'+i)}))
 const s={name:val('name23')||'Scenario studio',tiers,days:+val('days23'),weeks:+val('weeks23'),admin:+val('admin23'),target:eur('target23'),costs:eur('costs23'),tax:eur('tax23'),other:eur('other23')}
 if(!valid23(s))throw Error('Controlla importi, clienti e tempi.')
 return s
 }
 function add(months){
 if(draft.tiers.length>=40)return
 const t={months,count:0,fee:0,mins:60,freq:1}
 $('groups23').insertAdjacentHTML('beforeend',card(t,draft.tiers.length));draft.tiers.push(t);update()
 }
 const h=v=>v.toLocaleString('it-IT',{maximumFractionDigits:2})+' h'
 function update(){
 try{
 const s=read(),r=business23(s),delta=r.annualRevenue-business23(source).annualRevenue
 const need=thresholds26(s,r,life.monthly,goal28().quota)
 const change=(r.netYear-business23(saved||source).netYear)/12
 $('live27').innerHTML='<b class="'+tone(r.netYear)+'">'+fmt(r.netYear/12)+'/mese</b> · '+h(r.weekly)+'/sett.'+small(fmt(r.hourly)+'/h · '+r.users+' clienti · '+signed(change)+'/mese dalla base')+small('Per il piano · '+(need.load==null?'verifica le tariffe':need.n+' clienti · '+h(need.load)+'/sett.'))
 $('results23').innerHTML=line('Clienti necessari',need.n??'—','Obiettivo complessivo '+fmt(need.goal)+'/mese')+line('Ore necessarie',need.load==null?'—':h(need.load),'A settimana, mantenendo lo stesso mix di abbonamenti')+
 line('Fatturato annuo simulato',fmt(r.annualRevenue),original.length?signed(delta)+' rispetto al portafoglio attuale annualizzato':'Tariffe mensili × 12 + extra')+
 line('Netto annuo',fmt(r.netYear),'Dopo costi e F24 indicati')+line('Netto per ora',fmt(r.hourly),h(r.perDay)+'/giorno · '+h(r.annualHours)+'/anno')+
 (s.target?line('Clienti per l’obiettivo',r.required??'—','A tariffa media e costi costanti · '+signed(r.netYear/12-s.target)+'/mese rispetto all’obiettivo'):'')+
 (r.perDay>24?small('Carico impossibile. Riduci le sedute o aumenta i giorni.'):r.perDay>8?small('Il carico supera 8 ore per giornata lavorativa.'):'')+workload26(s,r,life)
 }catch{$('live27').textContent='Verifica i dati';$('results23').textContent='Controlla gli importi e i tempi inseriti.'}
 }
 let compare=false
 function adjust(amount){
 try{
 const amounts=read().tiers.map(t=>t.fee+amount*100)
 if(amounts.some(v=>v<0))return alert('Una tariffa diventerebbe negativa.')
 amounts.forEach((v,i)=>$('fee23_'+i).value=(v/100).toFixed(2).replace('.',','))
 update()
 }catch(e){alert(e.message)}
 }
 modal('Quanto lavorare','<div id="live27" aria-live="polite"></div>'+
 input('name23','Nome scenario',draft.name,'text','maxlength="72"')+
 grid(money('target23','Netto desiderato / mese',draft.target)+num('days23','Giorni / settimana',draft.days,7,1)+num('weeks23','Settimane lavorate',draft.weeks,52,1)+num('admin23','Ore extra / settimana',draft.admin,168,0,.25))+
 '<h3>Tariffe e clienti</h3>'+small('Varia tutte le tariffe mensili oppure modifica i singoli gruppi. Usa zero clienti per escludere un gruppo.')+
 tools([-10,10,20].map(v=>button((v>0?'+':'')+v+' €',()=>adjust(v))).join(''))+
 small(saved?'Controlla le frequenze dei gruppi salvati.':original.length?'Abbonamenti lordi attivi, esclusi pacchetti e sovrapposizioni. Verifica le sedute, inizialmente una alla settimana. Durata mancante impostata a 60 minuti.':'Aggiungi i tuoi gruppi e verifica le frequenze.')+
 '<div id="groups23">'+draft.tiers.map(card).join('')+'</div>'+tools(button('+ Annuale',()=>add(12))+button('+ Semestrale',()=>add(6)))+
 '<details class="fold"><summary>Costi, F24 e altri ricavi</summary>'+
 grid(money('costs23','Costi studio annui',draft.costs)+money('tax23','F24 annui',draft.tax)+money('other23','Altri ricavi annui',draft.other))+
 small('Nuovi scenari basati su '+available.length+' mesi disponibili su 24 e F24 del piano '+next18()+'.')+'</details>'+
 small('Stima su 12 mesi con rinnovi completi. Canoni, costi e F24 restano fissi anche se cambi le ore. Il netto esclude le spese personali.')+
 '<details class="fold"><summary>Risultati e calcoli</summary><div id="results23"></div></details>'+
 tools((saved&&!copy?button('Elimina',()=>remove(db.studioScenarios,saved)):'')+button('Salva e confronta',()=>{compare=true;$('box').querySelector('form').requestSubmit();compare=false},'cta')),()=>{
 const x=read()
 if(saved&&!copy)Object.assign(saved,x);else(db.studioScenarios??=[]).push(x)
 if(save('Scenario salvato')&&compare)compare27(saved&&!copy?db.studioScenarios.indexOf(saved):db.studioScenarios.length-1,copy?db.studioScenarios.indexOf(saved):-1)
 },'Salva scenario')
 $('box').querySelector('form').oninput=update;update()
}
function businessPanel23(){
 return panel('Quanto lavorare',small('Crea una simulazione o duplica una base per cambiare solo una variabile.')+tools(button('Simula lo studio',()=>editBusiness23(),'cta')+
 (db.studioScenarios?.length?button('Duplica scenario',()=>duplicate27()):'')+
 (db.studioScenarios?.length?button('Confronta scenari',()=>compare27()) :''))+
 (db.studioScenarios?.length?cards17(db.studioScenarios.map(s=>{const r=business23(s);return visualButton(s.name,'<b>'+esc(s.name)+'</b><strong class="'+tone(r.netYear)+'">'+fmt(r.netYear/12)+'</strong>'+small('Netto / mese · '+r.users+' clienti · '+fmt(r.hourly)+'/h'),()=>editBusiness23(s),'tile17')} ).join('')):''))
}
function coach23(p){
 const now=today.slice(0,7),k=p>=now?shift(now,-1):p
 const all=flows().filter(x=>!x.virtual),months=[0,-1,-2,-3].map(n=>period(shift(k,n),all)),a=months[0],prior=months.slice(1)
 const title='Suggerimenti · '+monthName(k)
 if(months.some(r=>!r.length))return panel(title,small('Per confrontare il mese concluso servono movimenti anche nei tre mesi precedenti.'))
 const avg=f=>Math.round(sum(prior,f)/3),before=new Map(buckets(prior.flat().filter(routine)))
 const items=[]
 function tip(label,v,detail,rows){
 items.push(visualButton(label,'<b>'+esc(label)+'</b><strong class="'+tone(v)+'">'+signed(v)+'</strong>'+small(detail+' · Vedi movimenti →'),()=>drill(rows),'tip23'))
 }
 function routine(x){return x.kind!=='Straordinaria'&&x.c!==other&&group(x.c)!==tax&&!/\bf24\b/i.test(x.c)}
 const top=buckets(a.filter(routine)).map(([c,v])=>[c,v,Math.round((before.get(c)||0)/3)]).filter(([c,v,b])=>b>0&&v>b).sort((x,y)=>(y[1]-y[2])-(x[1]-x[2]))[0]
 if(top){
 const [c,v,b]=top
 tip(c,b-v,'Spese ordinarie. Per tornare alla media di '+fmt(b)+' riduci la spesa di '+fmt(v-b)+', se ripetibile',a.filter(x=>routine(x)&&cost(x)&&group(x.c)===c))
 }
 const diff=earned(a)-avg(earned)
 if(diff&&avg(earned)>0)tip('Incassi professionali',diff,'Rispetto alla media di '+fmt(avg(earned))+'. Controlla se anticipi o rate spiegano lo scarto',a.filter(x=>x.c===pro).length?a.filter(x=>x.c===pro):prior.flat().filter(x=>x.c===pro))
 const quota=goal28(k).quota
 if(quota>0){
 const gap=net(a)-quota
 tip(gap>=0?'Obiettivo raggiunto':'Risparmio sotto obiettivo',gap,'Saldo di '+fmt(net(a))+' rispetto al traguardo mensile di '+fmt(quota)+(gap<0?'. Per colmare la differenza servirebbero '+fmt(-gap*7/Number(end(k).slice(-2)))+' in più a settimana, in media':''),a)
 }
 const d=net(a)-avg(net)
 tip('Saldo mensile',d,'Variazione rispetto alla media di '+fmt(avg(net))+'. '+(d<0?'Verifica le uscite una tantum prima di cambiare budget':d>0?'Verifica quanto del miglioramento è stabile':'Saldo in linea con la media'),a)
 return panel(title,small('Ultimo mese concluso del periodo rispetto alla media dei tre precedenti. Gli effetti sul saldo non si sommano.')+'<div class="tips23">'+items.join('')+'</div>')
}

// Confronto in sola lettura. I valori monetari restano in centesimi.
function pick27(list,base){
 return '<label>Scenario di riferimento<select id="base27">'+list.map((s,i)=>'<option value="'+i+'" '+(i===base?'selected':'')+'>'+(i+1)+' · '+esc(s.name)+'</option>').join('')+'</select></label>'
}
function duplicate27(){
 const list=db.studioScenarios
 modal('Duplica scenario',pick27(list,0)+small('Modifica la copia e scegli Salva e confronta.'),()=>{
 const s=list[+$('base27').value];$('box').close();editBusiness23(s,true)
 },'Crea copia')
}
function compare27(focus=-1,fromIndex=-1){
 const list=db.studioScenarios,life=life26()
 const models=list.map((s,i)=>{
 const r=business23(s),t=thresholds26(s,r,life.monthly,goal28().quota)
 return {...r,s,i,t,monthly:r.netYear/12,gap:r.netYear/12-t.goal,expenses:s.costs+s.tax}
 })
 const hrs=v=>v.toLocaleString('it-IT',{maximumFractionDigits:2})+' h'
 const metrics=[['Netto mensile','monthly',fmt,1],['Ore settimanali','weekly',hrs,-1],['Netto orario','hourly',fmt,1],['Margine sul piano','gap',fmt,1],['Clienti','users',String,0],['Ore al giorno','perDay',hrs,-1],['Ore annue','annualHours',hrs,-1],['Fatturato annuo','annualRevenue',fmt,1],['Costi e F24 annui','expenses',fmt,-1]]
 const base=fromIndex>=0?fromIndex:focus===0&&list.length>1?1:0
 modal('Confronta scenari',pick27(list,base)+
 '<label>Ordina per<select id="sort27"><option value="monthly">Netto mensile più alto</option><option value="weekly">Meno ore settimanali</option><option value="hourly">Netto orario più alto</option><option value="gap">Margine più alto</option></select></label>'+
 small('Le differenze sono calcolate rispetto al riferimento. Il margine sottrae dal netto il maggiore tra obiettivo e spese personali più risparmio. Costi e F24 sono quelli di ciascuno scenario.')+
 '<div id="list27"></div>'+tools(button('Crea variante del riferimento',()=>open(+$('base27').value,true))))
 function open(i,copy=false){$('box').close();editBusiness23(list[i],copy)}
 function update(){
 const ref=models[+$('base27').value],key=val('sort27'),sign=key==='weekly'?-1:1
 const sorted=models.slice().sort((a,b)=>Number.isFinite(a[key])&&Number.isFinite(b[key])?sign*(b[key]-a[key]):Number.isFinite(b[key])-Number.isFinite(a[key]))
 const max=Math.max(1,...models.map(x=>Math.abs(x.monthly)))
 const feasible=models.filter(x=>x.gap>=0&&x.perDay<=24&&x.weekly>0&&x.users>0&&(life.monthly!=null||x.s.target>0)).sort((a,b)=>a.weekly-b.weekly||b.monthly-a.monthly)[0]
 function metric(x,[title,k,f,w]){
 const d=x[k]-ref[k],delta=x!==ref&&Number.isFinite(d)?'<small class="'+tone(w*d)+'">'+(d>0?'+':'')+f(d)+'</small>':''
 return '<div class="m27"><span>'+title+'</span><b>'+f(x[k])+'</b>'+delta+'</div>'
 }
 $('list27').innerHTML=(models.length===1?small('Crea una variante per confrontarla con la prima simulazione.'):feasible?'<div class="score23">'+small('Meno ore tra gli scenari che coprono il proprio piano')+'<b>'+esc(feasible.s.name)+' · '+hrs(feasible.weekly)+'/sett.</b></div>':small('Nessuno scenario con ore e obiettivo verificabili copre il proprio piano.'))+
 '<div class="quick27"><small>Scenario · Netto mensile · Ore/sett.</small>'+sorted.map(x=>'<button type="button" data-jump="'+x.i+'"><span>'+esc(x.s.name)+'</span><b>'+fmt(x.monthly)+'</b><span>'+hrs(x.weekly)+'</span></button>').join('')+'</div>'+
 '<div class="grid27">'+sorted.map(x=>'<article id="scenario27_'+x.i+'" class="tier23 '+(x===ref?'ref27':'')+'">'+small((x.i+1)+' · '+(x===ref?'Riferimento':x.i===focus?'Appena salvato':'Simulazione'))+'<h3>'+esc(x.s.name)+'</h3>'+
 metric(x,metrics[0])+meter17(Math.abs(x.monthly),max,x.monthly<0?'loss':'gain')+
 metrics.slice(1,4).map(m=>metric(x,m)).join('')+small(x.users+' clienti · '+x.s.days+' gg/sett. · '+x.s.weeks+' settimane')+
 (x.perDay>24?small('Ore giornaliere impossibili'):x.perDay>8?small('Oltre 8 ore al giorno'):'')+
 '<details><summary>Altri dati</summary>'+metrics.slice(4).map(m=>metric(x,m)).join('')+line('Clienti necessari',x.t.n??'—')+line('Tariffa minima',fmt(x.t.fee))+'</details>'+
 '<div class="tools"><button type="button" data-edit="'+x.i+'">Modifica</button><button type="button" data-copy="'+x.i+'">Duplica</button></div></article>').join('')+'</div>'
 }
 $('list27').onclick=e=>{
 const b=e.target.closest('button')
 if(b?.hasAttribute('data-jump'))return $('scenario27_'+b.dataset.jump).scrollIntoView({block:'start'})
 if(b)open(Number(b.dataset.copy??b.dataset.edit),b.hasAttribute('data-copy'))
 }
 $('base27').onchange=$('sort27').onchange=update;update()
}

function history25(rows=flows(),now=today.slice(0,7)){
 const first=shift(now,-24),real=rows.filter(x=>!x.virtual),past=real.filter(x=>x.d>=first+'-01'&&x.d<now+'-01')
 const keys=[...new Set(past.map(x=>x.d.slice(0,7)))].sort(),n=keys.length
 const current=period(now,real),by=a=>new Map(buckets(a,c=>c)),totals=by(past),paid=by(current)
 const averages=new Map([...totals].map(([c,v])=>[c,Math.round(v/n)]))
 const receipts=keys.map(k=>earned(period(k,past))).sort((a,b)=>a-b)
 return {now,n,keys,first,current,paid,averages,receipts,past}
}
function plan25(rate=db.rate20??85){
 const events=[...scheduled19(rate),...pending28()]
 for(const x of taxExtras19(events))events.push({...x,tax:true,expense:-x.v,title:tax})
 return events
}
function allowance25(h,events){
 const month=events.filter(e=>e.d.startsWith(h.now)&&e.v<0),planned=new Map()
 for(const e of month)if(e.expense>0)planned.set(e.title,(planned.get(e.title)||0)+e.expense)
 const due=-sum(month,e=>e.v),cover=Math.min(db.fund||0,-sum(month.filter(e=>e.tax),e=>e.v))
 const saving=Math.max(goal28().quota,sum(db.goals,x=>Math.min(x.monthly||0,Math.max(0,x.target-x.b))))
 let margin=Math.min(free()+cover,net(h.current)-saving)-due
 const flexible=variable28(h),matched=recurring28(h.past)
 const fixed=new Map(buckets(h.past.filter(x=>x.kind==='Fissa'&&!matched.has(x)),c=>c))
 const rows=[...new Set([...h.averages.keys(),...h.paid.keys(),...planned.keys()])].map(c=>{
 const avg=h.averages.get(c)||0,paid=h.paid.get(c)||0,due=planned.get(c)||0
 const rest=Math.max(0,Math.min(avg-paid-due,(flexible.get(c)||0)-paid))
 const held=c===tax||!h.n?0:Math.min(rest,Math.max(0,Math.round((fixed.get(c)||0)/h.n)-Math.max(0,paid)-due))
 return {c,avg,paid,due,held,left:rest-held}
 }).sort((a,b)=>b.avg-a.avg||b.paid-a.paid)
 const held=sum(rows,x=>x.held)
 margin-=held
 const room=sum(rows,x=>x.c===tax?0:x.left),cap=Math.min(room,Math.max(0,margin))
 const days=+end(h.now).slice(-2)-Number(today.slice(-2))+1
 for(const x of rows)x.share=x.c===tax||!room?0:Math.floor(x.left*cap/room)
 return {rows,held,margin,cap,daily:Math.floor(cap/days),days,due,cover,saving,room}
}
function guide25(full){
 const h=history25(),a=allowance25(h,plan25()),ok=h.n&&liquidKnown()
 const title='Spese ordinarie · medie storiche'
 const pending=db.plans.filter(x=>x.t==='Uscita'&&x.d<=today)
 const intro=small(monthName(h.now)+' · '+h.n+'/24 mesi con movimenti · dati al '+it(today))
 if(!ok)return panel(title,intro+small(h.n?'Completa i saldi dei conti liquidi.':'Serve almeno un mese concluso con movimenti.'))
 function breakdown(){
 const rows=a.rows.map(x=>{
 const detail=()=>drill([...h.past,...h.current].filter(t=>t.c===x.c&&cost(t)))
 return '<div class="tier23">'+line(x.c,fmt(x.avg),'Media mensile netta dei rimborsi',detail)+
 meter17(x.paid+x.due,x.avg,x.paid+x.due>x.avg?'loss':'gain')+
 line('Già speso',fmt(x.paid))+(x.due?line('In programma',fmt(x.due)):'')+
 (x.held?line('Fisse stimate',fmt(x.held)):'')+(x.c===tax?small('F24 gestiti separatamente nel piano fiscale.'):line('Residuo sulla media',signed(x.avg-x.paid-x.due))+line('Quota suggerita',fmt(x.share),'Da oggi a fine mese'))+'</div>'
 }).join('')
 modal('Spesa per categoria',intro+small(monthName(h.first)+' – '+monthName(shift(h.now,-1))+'. I mesi con altri movimenti contano anche quando la voce è a zero. Esclusi mesi vuoti, trasferimenti e rettifiche. Tocca una voce per vedere le operazioni.')+
 line('Liquidità libera',fmt(free()),'Al netto di fondi e obiettivi già accantonati')+
 line('Saldo del mese',fmt(net(h.current)),'Solo movimenti effettivi')+line('Risparmio previsto',fmt(a.saving),'Il maggiore fra obiettivo mensile e versamenti previsti sugli obiettivi')+
 line('Uscite in programma',fmt(a.due),'Inclusi oggi e arretrati · '+fmt(a.cover)+' coperti dal fondo F24')+
 line('Spese fisse stimate',fmt(a.held),'Media delle spese classificate fisse ancora da coprire')+line('Residui flessibili',fmt(a.room),'Esclusi F24 e impegni fissi')+
 line('Margine ripartito',fmt(a.cap),'Le quote si riducono in proporzione al residuo di ogni voce, senza contare incassi futuri.')+
 input('search25','Cerca categoria','','search','placeholder="Es. alimentazione"')+'<div id="rows25">'+rows+'</div>'+small(''))
 $('search25').oninput=e=>{
 const query=e.target.value.toLocaleLowerCase('it').trim()
 Array.from($('rows25').children).forEach((el,i)=>el.hidden=!a.rows[i].c.toLocaleLowerCase('it').includes(query))
 }
 }
 return panel(title,intro+'<div class="score23">'+small('Ripartizione giornaliera teorica · non è il budget extra')+'<strong>'+fmt(a.daily)+'</strong>'+small(fmt(a.cap)+' per i prossimi '+a.days+' giorni oltre alle uscite programmate')+'</div>'+
 (pending.length?line('Da verificare',fmt(spend(pending)),'Oggi e arretrate già riservate sui conti liquidi. Verifica prima di registrare.',()=>modal('Scadenze da verificare',upcoming(pending))):'')+
 (a.margin<0?small('Mancano '+fmt(-a.margin)+' per coprire impegni e risparmio con i fondi e gli incassi attuali.'):'')+
 (full?line('Impegni del mese',fmt(a.due+a.held),fmt(a.due)+' programmati e '+fmt(a.held)+' fissi stimati')+a.rows.filter(x=>x.share).sort((a,b)=>b.share-a.share).slice(0,3).map(x=>line(x.c,fmt(x.share),'Quota residua · media '+fmt(x.avg))).join(''):'')+
 tools(button('Tutte le categorie',breakdown,'cta')))
}
function scenario25(h,rate,q){
 const averages=variable28(h),events=plan25(rate),last=addDays(today,365)
 const use=!!(db.use20&&db.gym20),incomes=h.receipts
 const mean=h.n?Math.round(sum(incomes)/h.n):0
 const incomeRef=!h.n?0:q===.5?mean:q<.5?Math.min(mean,incomes[Math.floor((h.n-1)*q)]):Math.max(mean,incomes[Math.ceil((h.n-1)*q)])
 for(let k=h.now;k<=last.slice(0,7);k=shift(k,1)){
 const start=k===h.now?addDays(today,1):k+'-01',stop=end(k)>last?last:end(k)
 if(start>stop)continue
 const fraction=Number(stop.slice(-2))/Number(end(k).slice(-2)),month=events.filter(e=>e.d.startsWith(k))
 const planned=new Map()
 for(const e of month)if(!e.long&&e.expense>0)planned.set(e.title,(planned.get(e.title)||0)+e.expense)
 let extra=0
 for(const [c,avg] of averages){
 if(c===tax||avg<=0)continue
 const done=k===h.now?h.paid.get(c)||0:0
 extra+=Math.max(0,Math.round(avg*fraction)-done-(planned.get(c)||0))
 }
 if(extra)events.push({d:start,v:-extra,expense:extra,title:'Residuo medie per categoria'})
 if(!use){
 const done=k===h.now?earned(h.current):0
 const more=Math.round(incomeRef*fraction)-done-sum(month,e=>e.income&&e.title===pro?e.v:0)
 if(more>0)events.push({d:stop,v:more,income:true,title:'Stima storica studio'})
 }
 }
 return {...model19({},events),incomeRef}
}
function outlook25(){
 const h=history25(),rate=db.rate20??85,use=!!(db.use20&&db.gym20)
 const last=addDays(today,365),events=db.gym20?project20(db.gym20,rate,last).events:[]
 const renewal=sum(events,e=>e.renew?e.v:0),fixed=sum(events,e=>e.renew?0:e.v)
 const byMonth=new Map()
 for(const e of events)if(e.renew){const k=e.d.slice(0,7);byMonth.set(k,(byMonth.get(k)||0)+e.v)}
 const peak=[...byMonth].sort((a,b)=>b[1]-a[1])[0]
 const exposure=db.gym20?'<h3>Dipendenza dai rinnovi</h3>'+small('Studio · prossimi 365 giorni · '+rate+'% di rinnovi ipotizzati. Solo rate e rinnovi lordi modellabili, esclusi i pacchetti e le rate deselezionate.')+
 line('Quota legata ai rinnovi',pct(renewal,renewal+fixed))+meter17(renewal,renewal+fixed,'loss')+
 line('Rate contrattuali stimate',fmt(fixed))+line('Rinnovi ponderati',fmt(renewal))+
 (peak?line('Mese più esposto',fmt(peak[1]),monthName(peak[0]),()=>month20(peak[0])):'')+
 (!use?small('Rinnovi in anteprima, esclusi dalle curve. Per includerli seleziona “Usa nella liquidità”.'):''):small('Per misurare la dipendenza dai rinnovi servono i contratti importati.')
 if(!liquidKnown()||!h.n)return panel('Scenari di liquidità',small('Completa i saldi e lo storico per il confronto.')+exposure)
 const data=[[0,.25,'Pessimista','#bd4056'],[rate,.5,'Centrale','#6652be'],[100,.75,'Ottimista','#08775e']].map(([r,q,name,color])=>({...scenario25(h,r,q),r,name,color}))
 const all=data.flatMap(x=>x.points.map(y=>y.b)),lo=Math.min(...all),span=Math.max(...all)-lo||1
 const plot=small('Minimo e massimo tra i punti · '+fmt(lo)+' / '+fmt(Math.max(...all)))+'<svg role="img" aria-label="Liquidità prevista da oggi a 365 giorni" viewBox="0 0 320 128" style="width:100%;max-height:200px">'+[10,55,100].map(y=>'<path stroke="#e1e5ef" d="M8 '+y+'h304"/>').join('')+data.map(s=>'<polyline fill="none" stroke="'+s.color+'" stroke-width="3" stroke-linejoin="round" points="'+s.points.map(p=>(8+p.days*304/365)+','+(100-90*(p.b-lo)/span)).join(' ')+'"/>').join('')+'<g font-size="10" fill="#536074"><text x="8" y="120">Oggi</text><text x="148" y="120">180 gg</text><text x="278" y="120">365 gg</text></g></svg>'
 function values(days){
 return data.map(s=>'<div class="row"><div><b style="color:'+s.color+'">'+s.name+'</b>'+small(use?s.r+'% rinnovi':fmt(s.incomeRef)+'/mese studio')+'</div><b>'+fmt(s.points.find(p=>p.days===days).b)+'</b></div>').join('')+
 (use?line('Effetto dei rinnovi',signed(data[1].points.find(p=>p.days===days).b-data[0].points.find(p=>p.days===days).b),'Centrale rispetto a zero rinnovi, al netto delle rate già programmate'):'')
 }
 return panel('Scenari di liquidità',small('Saldo liquido stimato · '+h.n+'/24 mesi di storico')+plot+
 '<div class="tools" style="display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px">'+[30,60,90,180,365].map(d=>button(d+' gg',()=>{$('horizon25').innerHTML=values(d);$('horizon25').previousElementSibling.querySelectorAll('button').forEach(b=>b.classList.toggle('cta',b.textContent===d+' gg'))},d===365?'cta':'').replace('<button ','<button style="padding:8px 1px;font-size:12px;min-width:0" ')).join('')+'</div>'+
 '<div id="horizon25" aria-live="polite">'+values(365)+'</div>'+
 '<details><summary>Come leggere le stime</summary>'+small('I tre scenari mantengono le stesse uscite. Per ogni voce aggiungiamo solo la parte della media non coperta da spese registrate o in programma. Le rate plurimensili riconosciute per voce, importo e cadenza sono separate dalle medie. F24 per mese di scadenza. Le spese stimate sono anticipate a inizio periodo. I fondi restano inclusi nella liquidità totale.')+
 small(use?'Cambiano solo i rinnovi degli abbonamenti. La percentuale centrale è quella impostata nello studio, non un tasso osservato.':'Gli incassi studio seguono la media dei mesi disponibili nello scenario centrale. Per gli estremi usiamo i quartili basso e alto, mantenendo la media fra i due. Incassi stimati a fine periodo. Le altre entrate contano solo se programmate.')+'</details>'+exposure)
}
