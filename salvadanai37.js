'use strict'
// Amounts in integer cents. This journal allocates existing cash and never creates transactions.
const pockets37=(()=>{
 const names=['Tasse e contributi','Costo della vita','Attività professionale','Risparmio e riserva','Extra e tempo libero']
 const groups=['Casa e immobili','Supermercato','Automobile','Salute','Cura personale','Animali']
 const scenarios=['Prudente','Realistico','Ottimistico']
 const zeros=()=>[0,0,0,0,0],total=a=>a.reduce((n,x)=>n+x,0),positive=x=>Math.max(0,x)
 const valid=n=>Number.isSafeInteger(n)&&Math.abs(n)<1e14
 const requireOK=b=>{if(!b)throw Error('Controlla importi e configurazione dei salvadanai.')}
 const check=(v,n)=>Array.isArray(v)&&v.length===n&&v.every(valid)
 const config=p=>{
   requireOK(check(p.life,6)&&check(p.sales,3)&&p.sales.every(x=>x>0)&&p.life.every(x=>x>=0)&&
    [p.studio,p.saving,p.goal,p.rate].every(x=>valid(x)&&x>=0)&&p.rate<=10000&&[0,1,2].includes(p.mode)&&
    [1,2,3,4,0].includes(p.after)&&[6,7].includes(p.june))
 }
 function validatePlan(p){
   if(p==null)return
   config(p)
   const okCaps=v=>Array.isArray(v)&&v.length===2&&v.every(x=>x===null||valid(x)&&x>=0)
   requireOK(!p.caps39||okCaps(p.caps39))
   requireOK(!p.closed39||Object.values(p.closed39).every(okCaps))
   requireOK(!p.transfers39||Array.isArray(p.transfers39)&&p.transfers39.every(e=>typeof e.k==='string'&&check(e.a,5)&&total(e.a)===0))
   requireOK(p.v===1&&/^\d{4}-\d\d-\d\d$/.test(p.date)&&check(p.open,5)&&check(p.moves,5)&&total(p.moves)===0&&
     Array.isArray(p.book)&&p.book.every(e=>typeof e.id==='string'&&check(e.a,5)&&typeof e.y==='string'&&valid(e.v)&&total(e.a)===e.v&&(!e.funded||(check(e.funded,5)&&total(e.funded)===e.v)))&&
     new Set(p.book.map(e=>e.id)).size===p.book.length&&Array.isArray(p.map)&&p.map.every(([k,i])=>typeof k==='string'&&names[i]&&Number.isInteger(i))&&
     Array.isArray(p.limits)&&p.limits.every(([k,v])=>typeof k==='string'&&valid(v)&&v>=0))
 }
 function bucket(c,p){
   const override=p.map.find(t=>t[0]===c)
   if(override)return override[1]
   if(c===tax||/\b(IMU|F24)\b/i.test(c))return 0
   if(/commercialista|attrezzatura palestra/i.test(c))return 2
   if(/benzina|carburante|supermercato/i.test(c))return 1
   if(/^Studio( \/|$)/.test(c))return 2
   if(/^(Casa|Seconda casa|Immobile incerto|Lignano|Automobile|Salute|Cura personale|Animali|Prodotti domestici|Alimentazione \/ Supermercato)/.test(c)||/ \/ (Condominio|Acqua|Luce|TARI|Riscaldamento)$/.test(c))return 1
   return 4
 }
 function split(n,weights){
   const denom=BigInt(total(weights))
   if(!denom)return [0,0,0,0,n]
   const products=weights.map(w=>BigInt(n)*BigInt(w))
   const a=products.map(v=>Number(v/denom))
   const order=a.map((_,i)=>i).sort((i,j)=>Number(products[j]%denom-products[i]%denom))
   for(let i=0,left=n-total(a);i<left;i++)a[order[i]]++
   return a
 }
 const add=(a,b)=>a.map((v,i)=>v+b[i])
 const month=p=>total(p.life)+p.studio
 function targets(p){
   const sales=p.sales[p.mode],taxes=split(sales,[p.rate,10000-p.rate])[0]
   const a=[taxes,total(p.life)*12,p.studio*12,p.saving*12,0]
   a[4]=sales-total(a)
   return a
 }
 function weights(p,used){
   const t=targets(p),base=t.slice(0,4).map((x,i)=>positive(x-used[i]))
   const rest=positive(p.sales[p.mode]-total(used))
   // Preserve the tax rate even if income falls short of planned expenses.
   const taxable=split(rest,[p.rate,10000-p.rate])[0]
   const available=rest-taxable
   if(!rest)return [p.rate,0,0,0,10000-p.rate]
   const fixed=base[1]+base[2]
   const [life,studio]=fixed>available?split(available,base.slice(1,3)):base.slice(1,3)
   const save=Math.min(positive(available-life-studio),base[3])
   return [taxable,life,studio,save,available-life-studio-save]
 }
 function allocate(p,n,used,held){
   const rest=positive(p.sales[p.mode]-total(used)),normal=Math.min(n,rest)
   const a=split(normal,weights(p,used))
   if(n>normal){
     const [t,x]=split(n-normal,[p.rate,10000-p.rate])
     a[0]+=t;a[4]+=x
   }
   if(p.after!==3){
     const overflow=positive(a[3]-positive(p.goal-held))
     a[3]-=overflow;a[p.after]+=overflow
   }
   return a
 }
 function cashEffect(b,x,now){
   if(x.d>now)return 0
   return b.accounts.reduce((v,a)=>a.k!=='Liquido'||(a.asof&&x.d<=a.asof)?v:v+(a.n===x.a?x.v:a.n===x.z?-x.v:0),0)
 }
 // Rebuild virtual transfers from the journal, so edits, deletes and refunds are reversible.
 function classify(p){
   const book=new Map(p.book.map(e=>[e.id,e]))
   return x=>book.get(x.id)?.a.findIndex(v=>v!==0)??x.jar37??bucket(x.c,p)
 }
 function suggested(p,k=current()){
   const tag=classify(p),months=new Map(),proByMonth=new Map()
   for(const x of db.rows){
     const key=x.d.slice(0,7)
     if(key>=k||key<shift(k,-24)||(!cost(x)&&!(x.t==='Entrata'&&x.c===pro)))continue
     if(!months.has(key))months.set(key,zeros())
     const v=months.get(key)
     if(cost(x))v[tag(x)]+=cost(x)
     else proByMonth.set(key,(proByMonth.get(key)||0)+x.v)
   }
   const records=[...months.values()]

   const keys=[...months.keys()],low=keys.filter(k=>(proByMonth.get(k)||0)*(10000-p.rate)<month(p)*10000).length
   const caps=[1,2].map(i=>{
     const base=i===1?total(p.life):p.studio
     const amounts=records.map(a=>a[i]).sort((a,b)=>a-b)
     const peak=amounts[Math.ceil(amounts.length*.9)-1]||0
     return records.length<6?null:Math.ceil((Math.max(base,peak)+base*low/keys.length)/10000)*10000
   })
   return {caps,low,n:records.length}
 }
 function policy(p,k){
   const auto=suggested(p,k)
   return auto.caps.map((x,i)=>p.caps39?.[i]??x)
 }
 function view(p,amount){
   const dates=new Map(db.rows.map(x=>[x.id,x.d.slice(0,7)])),months=new Map()
   function row(k){
     if(!months.has(k))months.set(k,{v:zeros(),saved:0})
     return months.get(k)
   }
   for(const e of p.book){
     const r=row(dates.get(e.id)||current())
     r.v=add(r.v,e.a)
     if(e.work||e.a[3]<0)r.saved+=e.a[3]
   }
   let a=add(p.open,p.moves)
   for(const move of p.transfers39||[]){
     a=add(a,move.a.map(x=>-x))
     const r=row(move.k)
     r.v=add(r.v,move.a)
     r.saved+=Math.min(0,move.a[3])
   }
   const log=[]
   const gap=amount-total(a)-total([...months.values()].map(r=>total(r.v)))
   a[3]+=gap
   for(let k=p.date.slice(0,7);k<=current();k=shift(k,1)){
     const r=row(k)
     a=add(a,r.v)
     function transfer(from,to,v){
       if(v<=0)return
       a[from]-=v;a[to]+=v;log.push({k,from,to,v})
     }
     transfer(4,1,Math.min(positive(-a[1]),positive(a[4])))
     transfer(3,1,Math.min(positive(-a[1]),positive(r.saved),positive(a[3]-goalCash())))
     if(k<current()){
       const limits=p.closed39?.[k]||policy(p,k)
       for(const i of [1,2])if(limits[i-1]!=null)transfer(i,3,a[i]-limits[i-1])
     }
   }
   requireOK(check(a,5)&&total(a)===amount)
   return {a,gap,log}
 }
 function recordPolicy(p,prev){
   if(!prev||prev.id!==p.id)return
   p.closed39={...prev.closed39}
   for(let k=p.date.slice(0,7);k<current();k=shift(k,1)){
     if(!p.closed39[k])p.closed39[k]=policy(prev,k)
   }
   const delta=p.moves.map((x,i)=>x-prev.moves[i])
   if(delta.some(Boolean))p.transfers39=[...(prev.transfers39||[]),{k:current(),a:delta}]
 }
 function reconcile(b,prev,now,amount){
   const p=b.pockets37
   if(!p)return
   validatePlan(p)
   if(!prev?.pockets37||prev.pockets37.id!==p.id){b.fund=positive(view(p,amount).a[0]);return}
   const old=new Map(prev.rows.map(x=>[x.id,x])),record=new Map(p.book.map(e=>[e.id,e]))
   const keep=[],fresh=[]
   for(const x of b.rows){
     const e=record.get(x.id),v=cashEffect(b,x,now),before=old.get(x.id)
     if(!v||x.d<p.date||(!e&&before&&before.d<=p.date))continue
     const work=x.t==='Entrata'&&x.c===pro
     const dest=work?-1:Number.isInteger(x.jar37)&&names[x.jar37]?x.jar37:
       x.t==='Entrata'||x.t==='Giroconto'||x.t==='Rettifica'?3:bucket(x.c,p)
     const y=x.d.slice(0,4)
     if(e&&e.v===v&&e.y===y&&e.work===work&&before&&before.c===x.c&&before.t===x.t&&before.jar37===x.jar37){keep.push(e);continue}
     fresh.push({id:x.id,y,v,work,d:x.d,dest})
   }
   p.book=keep
   let held=view(p,amount-total(fresh.map(e=>e.v))).a[3]
   const yearUse=new Map()
   const track=e=>{if(e.work)yearUse.set(e.y,add(yearUse.get(e.y)||zeros(),e.funded||e.a))}
   keep.forEach(track)
   for(const {id,y,v,work,dest} of fresh.sort((a,b)=>a.d.localeCompare(b.d))){
     const used=yearUse.get(y)||zeros()
     let a=zeros(),funded
     if(work&&v>0){
       a=allocate(p,v,used,held)
       funded=allocate({...p,after:3},v,used,held)
     }else a[dest<0?3:dest]=v
     const e={id,y,v,work,a,funded}
     p.book.push(e);track(e);held+=a[3]
   }
   if((b.fund||0)!==(prev.fund||0)){
     const change=b.fund-view(p,amount).a[0]
     p.moves[0]+=change;p.moves[4]-=change
   }
   recordPolicy(p,prev.pockets37)
   b.fund=positive(view(p,amount).a[0])
   validatePlan(p)
 }
 const current=()=>today.slice(0,7)
 const groupId=c=>/Supermercato|Prodotti domestici/.test(c)?1:Math.max(0,groups.findIndex(k=>c.startsWith(k)))
 const fold=(title,body)=>'<details><summary>'+esc(title)+'</summary>'+body+'</details>'
 const goalCash=()=>sum(db.goals,x=>x.b)
 const historyRows=()=>range(flows().filter(x=>!x.virtual),shift(current(),-24)+'-01',current()+'-01').filter(x=>x.d<current()+'-01')
 const hist=(rows,fn)=>Math.max(0,Math.round(spend(rows.filter(x=>x.kind!=='Straordinaria'&&fn(x)))/24))
 let seed
 const validSeed=s=>/^([0-9]{1,8}-){14}[0-9]{1,8}$/.test(s)
 const draftKey='jf.plan38.'+location.pathname.replace(/index[.]html$/,'')
 function readLink(){
   const value=location.hash.slice(5)
   if(!location.hash.startsWith('#p37=')||!validSeed(value))return
   seed=value
   try{
     localStorage.setItem(draftKey,JSON.stringify({value,until:Date.now()+86400000}))
     history.replaceState(null,'',location.pathname)
   }catch{}
 }
 try{
   const draft=JSON.parse(localStorage.getItem(draftKey))
   if(draft?.until>Date.now()&&validSeed(draft.value))seed=draft.value
   else if(validSeed(sessionStorage.getItem('p37')))seed=sessionStorage.getItem('p37')
 }catch{}
 readLink()
 addEventListener('hashchange',()=>{if(location.hash.startsWith('#p37=')){readLink();if(seed&&!hidden23()&&db.rows.length&&page===0){render();settings()}}})
 function coverage(r,fund,june){
   if(!r.ok)return small('Previsione F24 incompleta')
   let remaining=positive(fund)
   const card=(label,amount,left)=>{
     const paid=amount-left,held=Math.min(remaining,left),gap=left-held
     remaining-=held
     const state=!amount?'Nessun importo':!left?'Pagato':!gap?'Fondo completo':pct(paid+held,amount)
     return '<div class="tile17 tax18" style="margin:10px 0;padding:14px;border-radius:16px;background:rgba(255,179,94,.12)">'+
       '<div style="display:flex;justify-content:space-between;gap:6px;flex-wrap:wrap"><b>'+label+' '+r.y+'</b><b>'+state+'</b></div>'+
       '<strong>'+fmt(amount)+'</strong>'+meter17(paid+held,amount||1,'sun')+
       small('Pagato '+fmt(paid)+' · nel fondo '+fmt(held))+
       (gap?'<b>Da accantonare '+fmt(gap)+'</b>':left?small('Ancora da versare '+fmt(left)):'')+'</div>'
   }
   return card(june===7?'Luglio':'Giugno',r.june,r.leftJ)+card('Novembre',r.nov,r.leftN)+
     (remaining?small('Fondo oltre le due scadenze '+fmt(remaining)):'')
 }
 function proposal(){
   const rows=historyRows(),p={v:1,id:uid(),date:today,book:[],moves:zeros(),limits:[],map:[],mode:1,after:3,june:6}
   const data=seed?.split('-').map(x=>Number(x)*100)
   const annual=Math.max(100,Math.round(earned(rows)/2))
   p.life=data?data.slice(0,6):groups.map((_,i)=>hist(rows,x=>bucket(x.c,p)===1&&groupId(x.c)===i))
   p.studio=data?.[6]??hist(rows,x=>bucket(x.c,p)===2)
   p.saving=data?.[7]??goal28().quota
   p.goal=data?.[8]??month(p)*6
   p.rate=data?.[9]??Math.round(db.percent*100)
   p.sales=data?data.slice(10,13):[.9,1,1.1].map(f=>Math.round(annual*f))
   const r=fiscal18(next18())
   p.open=[db.fund||data?.[13]||Math.min(positive(liquid()-month(p)-goalCash()),r.ok?r.leftJ:0),total(p.life),p.studio,Math.max(goalCash(),data?.[14]??Math.min(p.goal,positive(liquid()-month(p)-(db.fund||r.leftJ||0)))),0]
   p.open[4]=liquid()-total(p.open)
   return p
 }
 function settings(apply=false){
   if(!liquidKnown())return alert('Completa prima i saldi dei conti liquidi.')
   const first=!db.pockets37
   let p=db.pockets37||proposal()
   if(!first&&apply===true&&seed){
     const {life,sales,mode,studio,saving,goal,rate,after,june}=proposal()
     p={...p,life,sales,mode,studio,saving,goal,rate,after,june}
   }
   const fields=(id,labels,values)=>grid(labels.map((n,i)=>money(id+i,n,values[i])).join(''))
   const after=['Investimenti nella riserva','Extra','Tasse','Vita','Studio'],ids=[3,4,0,1,2],r=fiscal18(next18())
   modal(first?(seed?'Piano personalizzato':'Stima dallo storico'):'Modifica il piano',
    (!first&&seed&&apply!==true?button('Carica budget del link',()=>settings(true)):apply===true?small('Aggiorni solo le impostazioni future. Le somme già assegnate restano invariate.'):first&&!seed?small('Questi valori derivano dallo storico. Per caricare i budget concordati apri il link personalizzato in questo browser.'):'')+
    (first?line('Saldo al '+it(today),fmt(liquid()),'Solo i nuovi movimenti alimenteranno i fondi.')+
     small(r.ok?'F24 residui stimati '+r.y+' · '+fmt(r.leftJ+r.leftN):'Previsione F24 incompleta')+
     fields('o37',names,p.open)+button('Calcola extra residui',()=>{$('o374').value=(liquid()-total([0,1,2,3].map(i=>eur('o37'+i))))/100})+
     small('Gli obiettivi esistenti sono inclusi nella riserva. Il fondo tasse sostituisce quello attuale.'):'')+
    (first?'<div id="cover38">'+coverage(r,p.open[0],p.june)+'</div>':'')+
    '<h3>Incassi annui · €</h3>'+sel('mode37','Scenario attivo',scenarios,scenarios[p.mode])+fields('s37',scenarios,p.sales)+
    '<h3>Vita · € al mese</h3>'+fields('l37',groups,p.life)+grid(money('studio37','Studio al mese',p.studio)+money('save37','Risparmio al mese',p.saving)+money('goal37','Obiettivo riserva',p.goal)+money('rate37','Quota tasse %',p.rate))+
    sel('after37','Oltre la riserva',after,after[ids.indexOf(p.after)])+sel('j37','Primo F24',['Giugno','Luglio'],p.june===6?'Giugno':'Luglio')+small('Le modifiche valgono per i prossimi incassi. Le somme inutilizzate restano nei fondi.'),
    ()=>{
     const read=(id,labels)=>labels.map((_,i)=>eur(id+i))
     const q={...p,life:read('l37',groups),sales:read('s37',scenarios),studio:eur('studio37'),saving:eur('save37'),goal:eur('goal37'),rate:eur('rate37'),mode:scenarios.indexOf(val('mode37')),after:ids[after.indexOf(val('after37'))],june:val('j37')==='Giugno'?6:7}
     if(first){
       q.open=read('o37',names)
       if(total(q.open)!==liquid())throw Error('Differenza da distribuire · '+fmt(liquid()-total(q.open)))
       if(q.open.some(x=>x<0))throw Error('Ribilancia la proposta prima di iniziare.')
     }
     validatePlan(q)
     db.pockets37=q
     if(save('Piano salvato')){seed=null;try{localStorage.removeItem(draftKey);sessionStorage.removeItem('p37')}catch{}}
    },first?'Conferma e attiva':'Salva piano')
   if(first){
     const preview=()=>{try{$('cover38').innerHTML=coverage(r,eur('o370'),val('j37')==='Luglio'?7:6)}catch{$('cover38').textContent='Verifica il fondo tasse'}}
     $('o370').oninput=preview
     $('j37').onchange=preview
   }
 }
 function rebalance(){
   const p=db.pockets37,a=view(p,liquid()).a
   modal('Sposta tra fondi',names.map((n,i)=>line(n,fmt(a[i]))).join('')+sel('from37','Da',names,names[3])+sel('to37','A',names,names[4])+money('amt37','Importo €'),()=>{
     const i=names.indexOf(val('from37')),j=names.indexOf(val('to37')),v=eur('amt37')
     requireOK(i!==j&&v>0&&v<=a[i])
     p.moves[i]-=v;p.moves[j]+=v;save()
   },'Sposta')
 }
 const categories37=()=>[...new Set([...db.cats,...flows().map(x=>x.c)])].filter(c=>!revenue32(c)).sort()
 function mapping(){
   const p=db.pockets37,cs=categories37()
   modal('Categorie e limiti',small('Destinazione dei prossimi movimenti e budget mensile facoltativo. I limiti di dettaglio sono interni ai budget principali.')+cs.map((c,i)=>fold(c+' · '+names[bucket(c,p)],sel('mc'+i,'Fondo',names,names[bucket(c,p)])+money('ml'+i,'Limite mensile',new Map(p.limits).get(c)))).join(''),()=>{
     const limits=cs.flatMap((c,i)=>val('ml'+i)?[[c,eur('ml'+i)]]:[])
     requireOK(limits.every(t=>t[1]>=0))
     p.limits=limits;p.map=cs.map((c,i)=>[c,names.indexOf(val('mc'+i))]);save()
   })
 }
 function destination42(e,p){
   return Number.isInteger(e.jar37)&&names[e.jar37]?e.jar37:e.tax?0:bucket(e.c||e.title||'',p)
 }
 function spendable(p,a){
   const events=[...scheduled19(0),...pending28()],due=zeros()
   for(const e of [...events,...taxExtras19(events)])if(e.v<0&&e.d<=addDays(today,30))due[destination42(e,p)]-=e.v
   const tag=classify(p),rows=period(current()).filter(x=>!x.virtual&&cost(x))
   for(const i of [1,2]){
     const used=spend(rows.filter(x=>tag(x)===i))
     due[i]=Math.max(due[i],(i===1?total(p.life):p.studio)-positive(used))
   }
   due[3]+=goalCash()
   return positive(a[4]-due[4]-total(due.slice(0,4).map((v,i)=>positive(v-a[i]))))
 }
 function fiscal(p,a){
   const r=fiscal18(next18()),left=r.leftJ+r.leftN,f=positive(a[0]),missing=positive(left-f)
   const monthsTo=n=>Math.max(1,(r.y-Number(today.slice(0,4)))*12+n-Number(today.slice(5,7)))
   const rem=positive(p.sales[p.mode]-earned(period(String(r.y))))
   return line('F24 pagati · '+r.y,fmt(r.paidOut))+line('Fondo disponibile',fmt(a[0]))+
    (r.ok?coverage(r,f,p.june)+line('Da accantonare',fmt(missing),left?'Copertura '+pct(Math.min(left,f),left):'Coperto')+
    line('Al mese',fmt(Math.max(Math.ceil(positive(r.leftJ-f)/monthsTo(p.june)),Math.ceil(missing/monthsTo(11)))),'Per coprire entrambe le scadenze')+line('Quota media necessaria',pct(missing,rem),'Sugli incassi residui dello scenario '+r.y+' · verifica le date degli incassi')+small(r.manual?'Importi comunicati':'Stima dal modello F24 · '+r.missing+' parametri storici stimati'):small('Dati fiscali insufficienti'))+button('Correggi F24 e acconti',()=>edit18(r.y))
 }
 let size40=1,anchor40='',base40=''
 function budgetWindow(size,k){
   const rolling=size===0,n=size||12
   const lo=rolling?shift(k,-11):shift(k,-((+k.slice(-2)-1)%n)),hi=end(shift(lo,n-1))
   const rows=range(flows().filter(x=>!x.virtual&&cost(x)),lo+'-01',hi)
   return {rolling,n,lo,hi,rows}
 }
 function report(size=1,k=current()){
   const p=db.pockets37,{rolling,n,lo,hi,rows}=budgetWindow(size,k),old=historyRows(),t=targets(p)
   const book=new Map(p.book.map(e=>[e.id,e]))
   const tag=x=>book.get(x.id)?.a.findIndex(v=>v!==0)??x.jar37??bucket(x.c,p)
   function item(label,fn,annual){
     const yearRows=period(k.slice(0,4),flows().filter(x=>!x.virtual&&cost(x)&&fn(x)))
     const elapsed=k.slice(0,4)===today.slice(0,4)?Number(today.slice(5,7)):k<current()?12:0
     const projection=spend(yearRows)+Math.round((12-elapsed)*(elapsed?spend(yearRows.filter(x=>x.kind!=='Straordinaria'))/elapsed:annual/12))
     const spent=spend(rows.filter(fn)),limit=Math.round(annual*n/12),delta=spent-limit
     return line(label,fmt(spent),'Budget '+fmt(limit)+' · scarto '+fmt(delta)+' ('+pct(delta,limit)+')')+bar(spent,limit)+small('Residuo '+fmt(positive(-delta))+' · stima a fine '+k.slice(0,4)+' '+fmt(projection))+
       small('Media ordinaria su 24 mesi '+fmt(hist(old,fn))+' · straordinarie totali '+fmt(spend(old.filter(x=>fn(x)&&x.kind==='Straordinaria'))))
   }
   const cs=categories37(),limits=new Map(p.limits)
   const labels=['Mese','Trimestre','Semestre','Anno','12 mobili']
   modal('Budget e spese',tools([1,3,6,12,0].map((s,i)=>button(labels[i],()=>report(s,k),s===size?'cta':'')).join(''))+
    tools(button('‹',()=>report(size,shift(k,rolling?-1:-n)))+button('Oggi',()=>report(size))+button('›',()=>report(size,shift(k,rolling?1:n))))+
    small(monthName(lo)+' – '+monthName(hi.slice(0,7))+' · mesi parziali inclusi. Dettagli senza limite basati sulla media ordinaria dei 24 mesi precedenti, anche vuoti.')+
    [1,2,4,0,3].map(i=>item(names[i],x=>tag(x)===i,positive(t[i]))+fold('Dettagli · '+names[i],
     (i===1?groups.map((g,j)=>item(g,x=>tag(x)===i&&groupId(x.c)===j,p.life[j]*12)).join(''):'')+
     cs.filter(c=>bucket(c,p)===i||rows.some(x=>x.c===c&&tag(x)===i)).map(c=>{
       const fn=x=>x.c===c&&tag(x)===i
       return item(c,fn,12*(limits.get(c)??hist(old,fn)))
     }).join(''))).join('')+tools(button('Categorie e limiti',mapping)+button('Modifica piano',settings)))
 }
 function forecast(p){
   const t=targets(p),s=p.sales[p.mode],y=today.slice(0,4)
   const events=scheduled19(),scheduled=sum(events.filter(e=>e.income&&!e.renew&&(e.key||e.title===pro)),e=>e.v)
   const hypothetical=sum(events.filter(e=>e.renew),e=>e.v)
   const future=model19({ordinary:month(p)+Math.round(positive(t[4])/12),withTax:true},[...events,...pending28()])
   const base=month(p)+p.saving
   return line('Incassato · '+y,fmt(earned(period(y))))+line('Rate e incassi programmati',fmt(scheduled),'Prossimi 365 giorni')+
    line('Rinnovi ipotizzati',fmt(hypothetical),db.use20&&db.gym20?'ASD · '+(db.rate20??85)+'%':'Attiva le previsioni ASD in Studio')+
    line('Incasso minimo mensile',p.rate<10000?fmt(Math.ceil(base*10000/(10000-p.rate))):'—','Vita, studio e risparmio con quota fiscale')+
    fold('Ripartizione annua · '+scenarios[p.mode],names.map((n,i)=>line(n,fmt(t[i]),pct(t[i],s))).join(''))+
    '<h3>Liquidità prevista · 365 giorni</h3>'+small('Incassi programmati e rinnovi ponderati, ricorrenze, F24 disponibili e integrazione delle spese ordinarie fino al budget. Lo scenario annuo non aggiunge incassi.')+
    future.calendar.map(r=>line(monthName(r.k),fmt(r.close),'+'+fmt(r.incoming)+' / −'+fmt(r.spent)+(r.full?'':' · parziale'))).join('')
 }
 function details(i){
   const p=db.pockets37,{a,gap}=view(p,liquid()),t=targets(p)
   const body=()=>{
     if(i===0)return fiscal(p,a)
     if(i===5)return forecast(p)
     if(i===3)return line('Accumulato',fmt(a[3]),'Obiettivo '+fmt(p.goal))+bar(a[3],p.goal)+line('Mancano',fmt(positive(p.goal-a[3])),pct(positive(a[3]),p.goal))+
       line('Autonomia',month(p)?(Math.min(positive(a[3]),p.goal)/month(p)).toFixed(1)+' mesi':'—','Vita e studio')+line('Oltre obiettivo',fmt(positive(a[3]-p.goal)),p.after===3?'Destinato a investimenti':'Nuovi risparmi verso '+names[p.after])
     if(i===6)return line('Liquidità reale',fmt(liquid()))+names.map((n,j)=>line(n,fmt(a[j]))).join('')+
       (gap?small('Rettifiche di saldo incluse nella riserva · '+fmt(gap)):'')+line('Libera oggi',fmt(spendable(p,a)),'Dopo impegni scoperti a 30 giorni, vita, studio e obiettivi. Nessun incasso futuro incluso.')+
       small('Avvio '+it(p.date)+' · ripartizione virtuale senza movimenti bancari')
     return line('Disponibile nel fondo',fmt(a[i]))+line('Budget mensile',fmt(Math.round(t[i]/12)))+
       (i===1?groups.map((g,j)=>line(g,fmt(p.life[j]))).join(''):'')+(i===4?line('Spendibile oggi',fmt(spendable(p,a)),'Il budget annuo residuo può essere negativo. Gli extra non usati restano disponibili.'):'')
   }
   modal([...names,'Incassi e liquidità','I tuoi salvadanai'][i],body()+tools(button('Sposta fondi',rebalance)+button('Limiti e compensazioni',limits39)+button('Budget e spese',()=>report())+button('Modifica piano',settings)+button('Categorie',mapping)))
 }
 function limits39(){
   const p=db.pockets37,{caps,n,low}=suggested(p),{log}=view(p,liquid())
   modal('Accumulo e compensazioni',
    small('A fine mese il saldo oltre il limite passa ai risparmi. Gli extra si accumulano senza limite.')+
    [1,2].map((i,j)=>line(names[i],caps[j]==null?'Senza limite':fmt(caps[j]),'Limite automatico suggerito')+
      money('cap39'+j,'Limite personale · vuoto per automatico',p.caps39?.[j])).join('')+
    small(n+' mesi con dati negli ultimi 24 · '+low+' con incassi dopo la quota fiscale inferiori a Vita e Studio.')+
    fold('Come funziona',small('Con almeno 6 mesi usiamo il maggiore tra budget e 90° percentile delle spese mensili. Aggiungiamo una quota del budget proporzionale ai mesi con incassi bassi e arrotondiamo ai 100 € superiori.')+small('Se Vita va in rosso, usiamo prima gli extra e poi solo il risparmio professionale del mese. Fino alla chiusura del mese le compensazioni si aggiornano con incassi e rimborsi. Nessun prelievo automatico da tasse o riserva precedente.'))+
    '<h3>Passaggi automatici</h3>'+(log.slice().reverse().map(e=>line(names[e.from]+' → '+names[e.to],fmt(e.v),monthName(e.k))).join('')||small('Nessuna compensazione necessaria.')),()=>{
      const values=[0,1].map(i=>val('cap39'+i)?eur('cap39'+i):null)
      requireOK(values.every(x=>x==null||x>=0))
      p.caps39=values;save()
    })
 }
 function overview39(p){
   const {a,log}=view(p,liquid()),t=targets(p),r=fiscal18(next18()),tag=classify(p)
   const base=homeAnnual?homeYear+'-'+current().slice(-2):extraRange?extraDates()[1].slice(0,7):m
   if(base!==base40){base40=base;anchor40=base}
   const k=anchor40,{n,lo,hi,rows}=budgetWindow(size40,k)
   const label=n===1?monthName(lo):n===12?lo.slice(0,4):monthName(lo).split(' ')[0]+' – '+monthName(hi.slice(0,7))
   function change(size,key,id){
     const root=$('budget40'),top=root.getBoundingClientRect().top,open=root.parentElement.querySelector('details')?.open
     size40=size;anchor40=key;render()
     const next=$('budget40')
     if(!next)return
     if(open)next.parentElement.querySelector('details').open=true
     next.querySelectorAll('button')[id].focus({preventScroll:true})
     scrollBy(0,next.getBoundingClientRect().top-top)
   }
   const filters='<div id="budget40"><div role="group" aria-label="Durata del budget">'+
     [1,3,6,12].map((v,i)=>button(['Mese','Trimestre','Semestre','Anno'][i],()=>change(v,k,i)).replace('<button','<button aria-pressed="'+(v===n)+'"')).join('')+
     '</div><div>'+visualButton('Periodo precedente','‹',()=>change(n,shift(k,-n),4))+
     '<b aria-live="polite">'+label+'</b>'+button('Oggi',()=>change(n,current(),5))+
     visualButton('Periodo successivo','›',()=>change(n,shift(k,n),6))+'</div></div>'
   const icons=['Tasse','Casa','Studio','Obiettivi','Svago'],colors=['#e56371','#21b98c','#75b9ed','#9d90eb','#ffb35e']
   const freeNow=spendable(p,a)
   const jars=['Tasse','Vita quotidiana','Studio','Riserva e risparmi','Extra'].map((label,i)=>
     visualButton(label,stamp(icons[i],colors[i])+'<span>'+label+'</span><b class="'+(a[i]<0?'neg':'')+'">'+fmt(a[i])+'</b> ›',()=>details(i),'jar39')).join('')
   const budget=groups.map((label,j)=>{
     const spent=spend(rows.filter(x=>tag(x)===1&&groupId(x.c)===j)),max=p.life[j]*n,left=max-spent
     const color=left<0?'#e56371':spent>=max*.8?'#ef9b36':'#21b98c'
     const width=max?Math.min(100,positive(spent)*100/max):spent>0?100:0
     return visualButton(label,stamp(label,['#9d90eb','#21b98c','#ffb35e','#e56371','#75b9ed','#9d90eb'][j])+
       '<div><div class="pair39"><b>'+label+'</b><span class="'+(left<0?'neg':'')+'">'+(left<0?'Oltre di ':'Restano ')+fmt(Math.abs(left))+'</span></div>'+
       '<div class="track39"><div style="width:'+width+'%;background:'+color+'"></div></div>'+
       '<div class="pair39">'+small(fmt(spent)+' su '+fmt(max))+small(pct(spent,max))+'</div></div>',()=>report(n,k),'item39')
   })
   const first=r.leftJ>0,need=first?r.leftJ:r.leftN,amount=first?r.june:r.nov
   const missing=positive(need-positive(a[0]))
   const due=first?(p.june===7?'luglio':'giugno'):'novembre'
   const taxBox=visualButton('Prossimo F24',stamp('Tasse','#ffb35e')+'<div><b>F24 · '+(r.ok&&need?due+' ':'')+r.y+'</b>'+
     (!r.ok?small('Completa le previsioni'):need?meter17(amount-missing,amount,'sun')+small('Pagato e coperto '+fmt(amount-missing)+' su '+fmt(amount))+small(missing?'Da accantonare '+fmt(missing):'Coperto · da versare '+fmt(need)):small('Nessun residuo previsto'))+'</div>',()=>details(0),'item39')
   return '<div class="plan39">'+visualButton('Extra disponibili oggi',stamp('Budget','#21b98c')+'<div>Extra disponibili oggi<strong>'+fmt(freeNow)+'</strong>'+small('Dopo gli impegni dei prossimi 30 giorni ›')+'</div>',()=>details(6),'hero37')+
    panel('I miei salvadanai',jars+(a.some(v=>v<0)?button('Deficit · sposta fondi',rebalance,'neg'):'')+tools(button(log.length?'Compensazioni e limiti':'Limiti di accumulo',limits39)+button('Sposta fondi',rebalance)))+
    panel('Budget per categoria',filters+budget.slice(0,4).join('')+fold('Cura personale e animali',budget.slice(4).join(''))+
      tools(button('Tutte le categorie ›',()=>report(n,k))+button('Modifica piano',settings)))+
    '<section>'+taxBox+'</section>'+
    visualButton('Previsioni annuali','<b>Previsioni · '+scenarios[p.mode]+' ›</b><div class="pair39"><span>'+small('Incassi annui')+fmt(p.sales[p.mode])+'</span><span>'+small(t[4]<0?'Deficit mensile':'Extra medi al mese')+fmt(Math.round(t[4]/12))+'</span></div>',()=>details(5),'forecast39')+'</div>'
 }
 function home(){
   const p=db.pockets37
   if(!p)return panel('Pianificazione finanziaria',visualButton('Configura i salvadanai','<strong>Dividi la liquidità in 5 fondi ›</strong>'+small(seed?'Piano personalizzato · controlla e attiva':'Stima basata sullo storico'),settings,'hero37'))
   return overview39(p)
 }
 function options(x,copy=false){
   if(!db.pockets37)return ''
   const events=db.gym20?project20().events.filter(e=>!e.renew):[]
   return sel('jar37','Fondo · incassi professionali sempre automatici',['Automatico',...names],names[x.jar37])+
    (events.length||x.asd37?'<label>Rata ASD già incassata<select id="asd37"><option value="">Nessuna</option>'+
     (!copy&&x.asd37?'<option selected value="'+esc(x.asd37)+'">Mantieni collegamento</option>':'')+
     events.map(e=>'<option value="'+esc(e.key)+'">'+esc(it(e.d)+' · '+e.code+' · '+fmt(e.v))+'</option>').join('')+'</select></label>':'')
 }
 return {destination42,coverage,names,home,options,reconcile,validatePlan,view,split,targets,allocate,spendable}
})()
