'use strict'
// Stable storage keys keep imports, budgets, recurring payments and old backups readable.
const groups34=['Tasse e fiscalità','Attività professionale','Casa e immobili','Vita quotidiana','Trasporti','Salute e prevenzione','Extra e tempo libero','Risparmio e investimenti','Da verificare']
const colors34=['#df5366','#438ad1','#21b98c','#ec9638','#85909f','#ec87a0','#9181df','#34bda6','#a69176']
const types34=['Obbligatorie','Professionali','Essenziali fisse','Essenziali variabili','Discrezionali','Patrimoniali']
const properties34=['Automatica','Casa principale','Casa di Lignano','Entrambe le proprietà','Da verificare']
const catalog34=new Map()
function register34(g,f,text){
 for(const entry of text.split('|')){
 const [label,...keys]=entry.split(':')
 for(const key of keys)catalog34.set(key,{g,f,label})
 }
}
register34(0,0,'F24:Tasse e F24|IMU:Casa / IMU:Lignano / IMU:Seconda casa / IMU|Altre imposte e tributi:Altre imposte e tributi|Bolli fiscali:Studio / Bolli')
register34(0,0,'IMU:Immobile incerto / IMU')
register34(1,1,'Attrezzatura studio:Studio / Attrezzatura|Commercialista:Studio / Commercialista|Assicurazione professionale:Studio / Assicurazione professionale|Software e abbonamenti professionali:Studio / Software:Studio / Claude:Studio / ChatGPT:Studio / Fatturazione|Formazione professionale:Studio / Formazione|Pubblicità e sponsorizzazioni:Studio / Marketing|Materiale di consumo:Studio / Materiali|Altre spese professionali:Studio / Altro:Studio / Clienti')
for(const k of ['Casa','Lignano','Seconda casa','Immobile incerto']){
 register34(2,2,'Condominio (gas incluso):@Condominio|Energia elettrica:@Luce|Acqua:@Acqua|TARI:@TARI|Assicurazioni immobili:@Assicurazione|Riscaldamento:@Riscaldamento'.replaceAll('@',k+' / '))
 register34(2,3,'Manutenzione e riparazioni:@Manutenzione|Arredamento necessario:@Arredamento|Altre spese domestiche:@Altro'.replaceAll('@',k+' / '))
 register34(3,2,'Telefonia e internet:'+k+' / Internet')
}
register34(3,3,'Supermercato:Alimentazione / Supermercato|Igiene personale:Cura personale / Igiene:Cura personale / Parrucchiere|Abbigliamento necessario:Cura personale / Abbigliamento|Animali domestici:Animali / Accessori:Animali / Lettiera:Animali / Alimentazione:Animali / Veterinario|Prodotti domestici:Prodotti domestici')
register34(4,3,'Carburante:Automobile / Carburante|Manutenzione e revisione:Automobile / Manutenzione:Automobile / Revisione|Parcheggi e pedaggi:Automobile / Parcheggi')
register34(4,2,'Assicurazione auto:Automobile / Assicurazione|Bollo auto:Automobile / Bollo')
register34(5,3,'Visite mediche:Salute / Visite|Esami diagnostici:Salute / Esami|Farmacia:Salute / Farmaci|Dentista:Salute / Dentista|Altre cure:Salute / Altro|Integratori:Salute / Integratori')
register34(5,2,'Assicurazione sanitaria:Salute / Assicurazione sanitaria')
register34(6,4,'Ristoranti e aperitivi:Alimentazione / Ristoranti:Alimentazione / Bar e snack|Viaggi e vacanze:Viaggi / Ristoranti:Viaggi / Altro:Viaggi / Pernottamenti:Viaggi / Trasporti:Viaggi / Attività|Videogiochi:Svago / Videogiochi:Digitale / PS Plus|Streaming, DAZN e intrattenimento:Digitale / TV:Digitale / DAZN:Digitale / Spotify:Digitale / Amazon Prime:Digitale / Altro:Svago / Eventi|Sport e hobby:Svago / Sport e hobby|Tecnologia personale:Svago / Elettronica|Shopping non necessario:Shopping non necessario|Regali:Regali|Altri extra:Svago / Altro:Svago / Libri:Cura personale / Estetica|Tabacchi:Tabacchi')
register34(7,5,'Investimenti finanziari:Investimenti finanziari|Fondo di emergenza:Fondo di emergenza|Accantonamenti per progetti futuri:Accantonamenti per progetti futuri')
const keys34=()=>[...new Set([...db.cats,...catalog34.keys()])]
const title34=c=>catalog34.get(c)?.label||c
function classify34(x){
 let c=history34(x),n=[x.n,x.desc].join(' ').trim(),check=false
 if(!x.confirm34&&c===tax&&x.o){
 const rule=[[/canva|software|app |fatture in cloud/i,'Studio / Software'],[/commercialista/i,'Studio / Commercialista'],[/panca|attrezzatura/i,'Studio / Attrezzatura'],[/^tari$/i,'Casa / TARI'],[/\bimu\b/i,'Casa / IMU'],[/boll[oi]/i,'Studio / Bolli']].find(([re])=>re.test(n))
 if(rule)c=rule[1]
 else if(x.q&&!/f\s?24/i.test(n)){check=true;if(n)c=other;else if(!['06','07','11'].includes(x.d.slice(5,7)))c='Altre imposte e tributi'}
 }
 const item=catalog34.get(c)
 const g=item?.g??8
 let f=item?.f??3
 if(x.need==='Essenziale')f=x.kind==='Fissa'?2:3
 if(x.need==='Discrezionale')f=4
 if(types34.includes(x.fn34))f=types34.indexOf(x.fn34)
 if(g===7||x.t==='Giroconto')f=5
 const house=g===2||item?.label==='IMU'||c.endsWith(' / Internet')
 const property=house?(properties34.indexOf(x.prop34)>0?x.prop34:/^Immobile incerto/.test(c)?properties34[4]:/^(Lignano|Seconda casa)/.test(c)?properties34[2]:/entrambe|casa principale e lignano/i.test(n)||(!x.confirm34&&(c==='Casa / Assicurazione'||c==='Casa / Luce'&&x.d<'2027-01-01')&&x.o)?properties34[3]:properties34[1]):''
 return {g,f,c,property,label:item?.label||c,check:check||g===8||property===properties34[4]||!!(x.q&&!x.confirm34)}
}
const capital34=x=>x.t==='Giroconto'||(['Uscita','Rimborso'].includes(x.t)&&(x.fn34===types34[5]||catalog34.get(x.c)?.g===7))
function fields34(x={},bulk=false){
 return grid(sel('fn34','Funzione',bulk?['','Automatica',...types34]:['Automatica',...types34],x.fn34)+sel('prop34','Immobile',bulk?['',...properties34]:properties34,x.prop34||(!bulk&&x.c?classify34(x).property:'')))
}
function set34(x,bulk=false){
 if(!['Uscita','Rimborso','Giroconto'].includes(x.t))return
 if(val('fn34'))x.fn34=val('fn34')==='Automatica'?'':val('fn34')
 if(val('prop34'))x.prop34=val('prop34')
 if(x.prop34===properties34[2]&&x.c.startsWith('Casa / ')){
 const propertyKey=['Lignano','Seconda casa'].map(k=>x.c.replace('Casa',k)).find(k=>db.cats.includes(k))
 if(propertyKey)x.c=propertyKey
 }else if([properties34[1],properties34[3]].includes(x.prop34))x.c=x.c.replace(/^(Lignano|Seconda casa|Immobile incerto) \/ /,'Casa / ')
 if(!bulk||val('cc'))x.confirm34=true
 if(!bulk&&x.t==='Giroconto')x.purpose34=val('purpose34')
}
function totals34(rows){
 const a={studio:0,personal:0,house:0,g:Array(9).fill(0),f:Array(6).fill(0)}
 for(const x of rows){
 if(x.t==='Entrata'){a[x.c===pro?'studio':'personal']+=x.v;continue}
 if(!cost(x)||capital34(x))continue
 const {g,f,property}=classify34(x)
 a.g[g]+=cost(x);a.f[f]+=cost(x)
 if(property&&g!==3)a.house+=cost(x)
 }
 a.income=a.studio+a.personal
 const [taxes,work,fixed,variable,extra]=a.f
 a.taxes=taxes;a.work=work;a.life=fixed+variable;a.extra=extra
 a.prof=a.studio-taxes-work;a.available=a.prof+a.personal-a.life
 a.saved=a.available-extra
 return a
}
const periodic34=x=>{
 const a=classify34(x)
 return a.f===0||[2,1].includes(a.f)&&(/assicuraz|condominio|bollo|tari/i.test(x.c)||intervals[x.repeat]>1)||x.annual34
}
function annual34(year,rows){
 const lo=year+'-01-01',hi=year+'-12-31',real=range(rows,lo,hi),future=[]
 const ref=lo.slice(0,7),now=today.slice(0,7)
 const scheduled=[],used=new Set()
 for(const plan of db.plans){
 if(!['Uscita','Entrata'].includes(plan.t)||capital34(plan))continue
 let x={...plan,anchor:plan.anchor||+plan.d.slice(-2)}
 while(x.d<=hi){
 if(x.d>=lo&&x.d<=hi){
 const match=real.find(r=>!used.has(r.id)&&r.t===x.t&&(r.linkedPlan===x.id||
 (r.c===x.c&&r.a===x.a&&r.v===x.v&&Math.abs(dayNum(r.d)-dayNum(x.d))<=5)))
 if(match)used.add(match.id)
 else scheduled.push({...x})
 }
 if(!repeats(x))break
 const next=advance(x);if(next<=x.d)break
 x.d=next
 }
 }
 if(hi>=today){
 const fiscal=fiscal18(+year)
 if(fiscal.ok||fiscal.s.tax!=null){
 const override=!fiscal.manual&&fiscal.s.tax!=null
 const quota=override?Math.round(fiscal.s.tax*(fiscal.total?fiscal.june/fiscal.total:0.5)):fiscal.june
 const due=override?fiscal.s.tax:fiscal.total
 for(const [suffix,amount] of [['06-30',Math.max(0,quota-fiscal.paidOut)],['11-30',Math.max(0,due-Math.max(fiscal.paidOut,quota))]]){
 const d=year+'-'+suffix
 const covered=sum(scheduled.filter(x=>x.c===tax&&(x.d.slice(5,7)<='08')===(suffix==='06-30')),cost)
 if((d>=today||fiscal.manual||override)&&amount>covered)scheduled.push({d:d<today?today:d,t:'Uscita',c:tax,v:covered-amount})
 }
 }
 const events=scheduled.filter(x=>x.c===pro&&x.t==='Entrata').map(x=>({...x,title:pro,income:true}))
 const count=events.length
 studioEvents20(events)
 for(const x of events.slice(count))if(x.d>=lo&&x.d<=hi)scheduled.push({t:'Entrata',c:pro,v:x.v,d:x.d})
 }
 const pool=rows.filter(x=>!x.virtual&&x.d<lo&&x.d.slice(0,7)<now&&+x.d.slice(0,4)>=+year-2)
 const byKey=x=>{const a=classify34(x);return [x.t==='Entrata'?'in':'out',a.c,a.property].join('|')}
 const estimates=[]
 for(let i=0;i<12;i++){
 const k=shift(ref,i),before=pool.filter(x=>x.d.slice(5,7)===k.slice(5)),n=new Set(before.map(x=>x.d.slice(0,4))).size
 const paid=period(k,real),plans=period(k,scheduled)
 const history=new Map()
 for(const x of before){
 const key=byKey(x)
 if(!history.has(key))history.set(key,{...x,v:0,d:end(k)})
 history.get(key).v+=x.v
 }
 for(const [key,x] of history){
 if(x.t==='Rimborso')x.t='Uscita'
 x.v=Math.round(x.v/n)
 estimates.push(x)
 if(end(k)<today||x.t==='Entrata'||classify34(x).f===4||classify34(x).c===tax||!x.v)continue
 const same=r=>byKey(r)===key||r.c===x.c&&classify34(x).property===properties34[3]
 if(plans.some(same)||periodic34(x)&&[...scheduled,...real].some(r=>same(r)&&Math.abs(dayNum(r.d)-dayNum(x.d))<55))continue
 const missing=-x.v-sum(paid.filter(same),cost)
 if(missing>0)future.push({...x,v:-missing})
 }
 }
 future.push(...scheduled)
 return {real,future,estimates}
}
// Round cumulative shares so twelve months always reconcile to the cent.
function slice34(rows,span,smooth){
 const result=range(rows,span.lo,span.hi)
 if(!smooth)return result
 const start=+span.lo.slice(5,7)-1
 const spread=rows.filter(x=>cost(x)&&periodic34(x)).map(x=>({...x,v:Math.round(x.v*(start+span.size)/12)-Math.round(x.v*start/12)}))
 return [...result.filter(x=>!cost(x)||!periodic34(x)),...spread]
}
function model34(k,size,smooth){
 const span=window33(k,size),y=span.start.slice(0,4),rows=flows()
 const a=annual34(y,rows),slice=r=>slice34(r,span,smooth)
 const real=range(a.real,span.lo,span.hi),cash=totals34(real)
 const actual=totals34(slice(a.real)),pending=totals34(slice(a.future))
 const previous=totals34(range(rows,shift(span.start,-12)+'-01',end(shift(span.start,size34-13))))
 const estimate=a.estimates.length?totals34(range(a.estimates,span.lo,span.hi)):null
 const goal=db.savings28?.[y]||12*(db.target||0),i=+span.lo.slice(5,7)-1
 const yearBefore=net(a.real.filter(x=>x.d<span.lo))
 const target=db.savings28?.[y]?Math.max(0,Math.round((goal-yearBefore)*size/(12-i))):(db.target||0)*size
 const protect=pending.life+pending.taxes+pending.work
 const budget=actual.available-target-protect
 const left=budget-actual.extra-pending.extra
 const current=span.lo<=today&&today<=span.hi
 const horizon=addDays(today,365)
 const next=current?[...a.future,...annual34(String(+y+1),rows).future].filter(x=>x.d<=horizon):[]
 const locked=sum(next.filter(x=>cost(x)>0&&periodic34(x)),cost)
 const taxDue=sum(next.filter(x=>classify34(x).c===tax),cost)
 const remaining=Math.max(0,locked-Math.min(db.fund||0,taxDue))
 const liquidNet=free()-remaining
 const cashDue=sum(next.filter(x=>cost(x)>0&&!periodic34(x)&&(x.d<=span.hi||x.d<=addDays(today,30)&&classify34(x).f!==4)),cost)
 const cashLimit=liquidNet-cashDue-target
 const safe=current?Math.min(left,cashLimit):left
 const last=rows.filter(x=>x.d>=shift(today.slice(0,7),-12)+'-01'&&x.d<today.slice(0,7)+'-01')
 const avg=totals34(last).life/new Set(last.map(x=>x.d.slice(0,7))).size
 const h=db.years[y],hrs=(h?.hours||0)+(h?.admin||0)
 const hourly=hrs?totals34(a.real).prof/hrs:db.rate
 return {a,span,actual,cash,pending,estimate,previous,target,protect,budget,left,safe,current,remaining,liquidNet,cashDue,cashLimit,avg,hourly,hrs,real,goal}
}
let size34=1,smooth34=false,focus34='',open34=false
function bars34(items){
 const scale=Math.max(1,...items.map(x=>Math.abs(x[1])))
 return items.map(([name,v,g,sub,fn])=>'<div class="b34">'+line(name,fmt(v),sub,fn)+'<i><em style="width:'+Math.abs(v)*100/scale+'%;background:'+colors34[g]+'"></em></i></div>').join('')
}
function waterfall34(values){
 let total=0
 const steps=values.map(([label,v,g])=>{const from=total;total+=v;return {label,v,g,from,to:total}})
 const min=Math.min(0,...steps.map(x=>x.to)),max=Math.max(0,...steps.map(x=>x.to)),scale=100/(max-min||1)
 return steps.map(x=>'<div class="b34">'+line(x.label,signed(x.v))+'<i><em style="margin-left:'+((Math.min(x.from,x.to)-min)*scale)+'%;width:'+Math.abs(x.v)*scale+'%;background:'+colors34[x.g]+'"></em></i></div>').join('')
}
function view34(){
 const k=focus34||(page===0&&homeAnnual?homeYear+'-01':m)
 const r=model34(k,size34,smooth34),{span,actual:a,pending:p,cash,estimate,previous,target,budget,left,safe,current,real}=r
 const y=k.slice(0,4)
 const change=fn=>()=>{fn();open34=true;render();$('b34')?.scrollIntoView({block:'nearest'})}
 const unit=v=>r.hourly>0?(v/r.hourly).toLocaleString('it-IT',{maximumFractionDigits:1})+' h':'—'
 const row=(name,v,info)=>line(name,fmt(v),info??unit(v))
 const controls='<div class="tabs34">'+[1,3,6,12].map((n,i)=>button(['Mese','Trimestre','Semestre','Anno'][i],change(()=>size34=n),size34===n?'on34':'')).join('')+'</div>'+
 '<div class="period34">'+button('‹',change(()=>focus34=shift(span.start,-size34)))+'<b>'+esc(span.label)+'</b>'+button('›',change(()=>focus34=shift(span.start,size34)))+'</div>'+
 '<div class="tabs34">'+[false,true].map(n=>button(n?'Normalizzato':'Cassa reale',change(()=>smooth34=n),smooth34===n?'on34':'')).join('')+'</div>'
 const review=db.rows.filter(check34)
 const keys=[['Costo della vita','life',2],['Attività','work',1],['Risparmio','saved',7]]
 const trend=keys.map(([label,key,g])=>{
 const vals=Array.from({length:6},(_,i)=>{
 const s=window33(shift(span.start,(i-5)*size34),size34)
 const rows=period(s.start.slice(0,4),flows())
 return [s.label,totals34(slice34(rows,s,smooth34))[key],g]
 })
 return '<details><summary>'+label+'</summary>'+bars34(vals)+'</details>'
 }).join('')
 const compare=[['Entrate','income'],['Tasse','taxes'],...keys,['Extra','extra']].map(([label,key])=>line(label,fmt(cash[key]),(estimate?'Stima '+fmt(estimate[key])+' · scarto '+signed(cash[key]-estimate[key]):'Stima non disponibile')+' · anno prima '+fmt(previous[key]))).join('')
 const houses=properties34.slice(1).map(z=>[z,sum(slice34(r.a.real,span,smooth34).filter(x=>classify34(x).property===z&&classify34(x).g!==3),cost),2])
 const budgetRows=db.bud.map(b=>{
 const spent=spend(real.filter(x=>group(x.c)===b.n))
 const goal=Math.round((b.annual??b.b*12)*size34/12)
 return [b.n,spent,spent>goal?0:7,'Budget '+fmt(goal)+' · residuo '+signed(goal-spent)]
 })
 const ready=(!current||liquidKnown())&&span.lo<=today
 const warn=span.lo>today?'Periodo futuro · consulta le previsioni':!ready?'Completa i saldi dei conti':safe<0?'Margine negativo · extra da sospendere':current?'Margine extra stimato oggi':'Margine del periodo'
 const warning=review.length?small('Stima provvisoria · '+review.length+' movimenti da controllare nello storico'):''
 const headline='<div class="amount34">'+small(warn)+'<strong class="'+(safe<0?'neg':'pos')+'">'+(ready?fmt(safe):'—')+'</strong>'+
 '<i><em style="width:'+Math.min(100,Math.max(0,(a.extra+p.extra)/Math.max(1,budget)*100))+'%"></em></i>'+small('Extra '+fmt(a.extra)+' · budget '+fmt(budget))+(current&&safe<left?small('Limite di cassa dopo le riserve · margine del periodo '+fmt(left)):'')+warning+'</div>'
 const details='<div class="numbers34">'+row('Entrate professionali',a.studio,'')+row('Entrate personali',a.personal,'')+
 row(smooth34?'Quota tasse pagate':'Tasse pagate',a.taxes)+row('Costi professionali',a.work)+row('Netto professionale',a.prof,'')+
 row('Vita essenziale',a.life)+row('Reddito disponibile',a.available,'')+
 row('Tasse previste residue',p.taxes)+row('Studio e vita ancora previsti',p.work+p.life)+
 line('Obiettivo di risparmio',fmt(target),'Quota su '+fmt(r.goal)+' annui',()=>editGoal28(y))+
 row('Budget extra',budget,'Prima degli extra')+row('Extra già spesi',a.extra)+row('Extra programmati',p.extra)+row('Residuo del periodo',left,'')+
 row('Incasso professionale minimo',Math.max(0,a.work+a.life+a.taxes+r.protect+target-a.personal),'Esclusi gli extra, a imposte stimate invariate')+
 row('Risparmio effettivo',cash.saved,pct(cash.saved,cash.income)+' delle entrate · cassa')+
 row('Incassi futuri stimati',p.income,'Esclusi dal margine di oggi')+
 line('Netto orario',r.hourly>0?fmt(r.hourly):'—',r.hrs?'Ore registrate nell’anno':'Tariffa impostata')+
 (current?row('Ancora da coprire',r.remaining,'Spese periodiche nei prossimi 365 giorni, al netto del fondo F24')+
 row('Liquidità dopo le riserve',r.liquidNet,'Al netto di fondi e impegni periodici')+row('Altre uscite da coprire',r.cashDue,'Nel periodo, incluse le necessità dei prossimi 30 giorni')+row('Limite di cassa',r.cashLimit,'Dopo le altre uscite e la quota di risparmio')+line('Autonomia',r.avg>0&&ready?(Math.max(0,r.liquidNet)/r.avg).toFixed(1)+' mesi':'—','Media essenziale dei mesi con dati negli ultimi 12'):'')+'</div>'
 const calendar=Array.from({length:span.size},(_,i)=>{
 const month=shift(span.start,i),v=totals34(period(month,r.a.future))
 return line(monthName(month),signed(v.saved),'Incassi '+fmt(v.income)+' · uscite '+fmt(v.income-v.saved))
 }).join('')
 const fold=(title,s)=>'<details><summary>'+title+'</summary>'+s+'</details>'
 const charts=fold('Scadenze e stime residue',calendar)+fold('Distribuzione e costi',bars34([['Incassi studio',a.studio,1],['Altre entrate',a.personal,7]])+
 '<h3>Spese per categoria</h3>'+bars34(a.g.flatMap((v,i)=>v?[[groups34[i],v,i,unit(v),()=>drill(real.filter(x=>cost(x)&&classify34(x).g===i))]]:[]))+
 '<h3>Funzione della spesa</h3>'+bars34(a.f.slice(0,5).map((v,i)=>[types34[i],v,[0,1,2,3,6][i],pct(v,a.income-a.saved)]))+
 row('Immobili, IMU inclusa',a.house)+bars34(houses.filter(x=>x[1])))+
 fold('Dagli incassi agli extra',waterfall34([['Entrate',a.income,7],['Imposte',-a.taxes-p.taxes,0],['Studio',-a.work-p.work,1],['Vita',-a.life-p.life,2],['Obiettivo',-target,7],['Extra',-a.extra-p.extra,6]])+row('Residuo',left,''))+
 fold('Andamento · sei periodi',trend)+fold('Cassa, stime e anno scorso',small('Stime dai mesi corrispondenti dei due anni precedenti disponibili. Confronto con periodi interi.')+compare)+
 fold('Budget programmati · cassa',bars34(budgetRows))+
 fold('Come leggere il margine',small('Il margine sottrae obiettivo, spese sostenute e impegni residui. Oggi vale il minore tra questo risultato e la liquidità dopo le riserve. Le stime usano scadenze, F24 e storico stagionale. Verifica le spese mancanti e gli importi incerti. In modalità normalizzata le spese periodiche annuali sono ripartite sui mesi. Il risparmio effettivo resta quello di cassa.'))+
 (review.length?button('Da verificare · '+review.length,()=>drill(review)):'')
 return '<section id="b34">'+controls+headline+'<div class="quick34">'+[['Netto studio',a.prof],['Vita',a.life],['Risparmio',cash.saved]].map(([l,v])=>'<div>'+small(l)+'<b>'+fmt(v)+'</b></div>').join('')+'</div>'+
 '<details '+(open34?'open':'')+' ontoggle="open34=this.open"><summary>Calcolo e grafici</summary>'+details+charts+'</details></section>'
}
let lastM34=''

function check34(x){
 return ['Uscita','Rimborso'].includes(x.t)?classify34(x).check:!!x.q
}

// A projection, not a rewrite. A manual selection always takes precedence.
function history34(x){
 const n=(x.n||x.desc||'').trim(),c=x.c
 if(x.confirm34||!x.o||!['Uscita','Rimborso'].includes(x.t))return c
 if(c==='Immobile incerto / Internet'&&/ps plus/i.test(n))return 'Digitale / PS Plus'
 if(c.startsWith('Immobile incerto / ')&&x.d<'2027-01-01'&&!/bonifica/i.test(n)){
 if(/cafc/i.test(n))return 'Casa / Acqua'
 if(/idraulico/i.test(n))return 'Casa / Manutenzione'
 return c.replace('Immobile incerto','Casa')
 }
 if(c===other||c==='Salute / Altro'){
 return [[/kite|trekking/i,'Svago / Sport e hobby'],[/poker|betting|4 bet/i,'Svago / Altro'],[/^regal/i,'Regali'],[/^tari$/i,'Casa / TARI'],[/^benzina$/i,'Automobile / Carburante'],[/autost.r?ada|pedaggio/i,'Automobile / Parcheggi'],[/gioco play/i,'Svago / Videogiochi'],[/^treno$/i,'Viaggi / Trasporti'],[/viaggio|vacanza estiva/i,'Viaggi / Altro'],[/dentista/i,'Salute / Dentista'],[/osteopata|otorino|visita/i,'Salute / Visite'],[/multivitaminico/i,'Salute / Integratori']].find(([re])=>re.test(n+' '+(x.o.Categoria||''))||re.test(n))?.[1]||c
 }
 return c
}
