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
 const original=tiers23(),rows=original.length?original:[{months:12,fee:0,count:0,mins:60,freq:1}]
 const completed=Array.from({length:12},(_,i)=>period(shift(today.slice(0,7),-1-i))),available=completed.filter(a=>a.length)
 const source={name:'Scenario studio',tiers:rows,weeks:48,days:5,admin:0,other:0,costs:available.length?Math.max(0,Math.round(sum(available,business)*12/available.length)):0,tax:Math.max(0,target18(next18())),target:0}
 const draft=structuredClone(saved||source),num=(id,label,v,max,min=0,step=1)=>input(id,label,v,'number','min="'+min+'" max="'+max+'" step="'+step+'" required')
 if(copy)draft.name='Copia · '+draft.name.slice(0,64)
 const card=(t,i)=>'<div class="tier23"><h3>'+(i+1)+' · '+(t.months===12?'Annuale':'Semestrale')+'</h3>'+grid(num('clients23_'+i,'Clienti',t.count,10000)+money('fee23_'+i,'€/mese per cliente',t.fee)+num('sessions23_'+i,'Sedute / settimana',t.freq,30,0,.5)+num('mins23_'+i,'Minuti a seduta',t.mins,480,1))+'</div>'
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
 $('results23').innerHTML='<div class="score23">'+small('Netto medio mensile stimato')+'<strong class="'+tone(r.netYear)+'">'+fmt(r.netYear/12)+'</strong>'+small(r.users+' clienti · '+h(r.weekly)+'/settimana')+'</div>'+
 line('Fatturato annuo simulato',fmt(r.annualRevenue),original.length?signed(delta)+' rispetto al portafoglio attuale annualizzato':'Tariffe mensili × 12 + extra')+
 line('Netto annuo',fmt(r.netYear),'Dopo costi e F24 indicati')+line('Netto per ora',fmt(r.hourly),h(r.perDay)+'/giorno · '+h(r.annualHours)+'/anno')+
 (s.target?line('Clienti per l’obiettivo',r.required??'—','A tariffa media e costi costanti · '+signed(r.netYear/12-s.target)+'/mese rispetto all’obiettivo'):'')+
 (r.perDay>24?small('Carico impossibile. Riduci le sedute o aumenta i giorni.'):r.perDay>8?small('Il carico supera 8 ore per giornata lavorativa.'):'')
 }catch{$('results23').textContent='Controlla gli importi e i tempi inseriti.'}
 }
 modal('Simulatore studio',small('Ipotesi su 12 mesi, con abbonamenti sempre attivi e semestrali rinnovati. Le ferie riducono le ore, a canone invariato. Costi e F24 restano fissi finché non li modifichi.')+
 '<div id="results23"></div>'+tools(button('4 giorni',()=>{$('days23').value=4;update()})+button('4 settimane di ferie',()=>{$('weeks23').value=48;update()})+button('Obiettivo 3.000 €/mese',()=>{$('target23').value=3000;update()}))+
 input('name23','Nome scenario',draft.name,'text','maxlength="72"')+
 small(saved?'Scenario salvato. Imposta zero clienti per escludere un gruppo.':original.length?'Tariffe medie dei contratti lordi attivi già disponibili. Esclusi pacchetti e sovrapposizioni. Verifica le sedute, inizialmente una a settimana per gruppo. Durata mancante impostata a 60 minuti.':'Aggiungi i tuoi gruppi. Le sedute e i tempi sono modificabili.')+
 '<div id="groups23">'+draft.tiers.map(card).join('')+'</div>'+tools(button('+ Annuale',()=>add(12))+button('+ Semestrale',()=>add(6)))+
 grid(num('days23','Giorni / settimana',draft.days,7,1)+num('weeks23','Settimane lavorate',draft.weeks,52,1)+num('admin23','Ore extra / settimana',draft.admin,168,0,.25)+money('target23','Obiettivo netto / mese',draft.target)+money('other23','Altri ricavi annui',draft.other)+money('costs23','Costi studio annui',draft.costs)+money('tax23','F24 annui',draft.tax))+
 small('Base proposta per i nuovi scenari · costi medi annualizzati dai '+available.length+' mesi con dati sugli ultimi 12 conclusi e F24 del piano '+next18()+'. Verifica i valori. Il risultato esclude le spese personali e non modifica il piano fiscale.')+
 tools(button('Vedi risultati',()=>{$('box').scrollTop=0})+(saved&&!copy?button('Elimina',()=>remove(db.studioScenarios,saved)):'')),()=>{
 const x=read()
 if(saved&&!copy)Object.assign(saved,x);else(db.studioScenarios??=[]).push(x)
 save('Scenario salvato')
 },'Salva scenario')
 $('box').querySelector('form').oninput=update;update()
}
function businessPanel23(){
 return panel('Tariffe e ore di lavoro',small('Confronta prezzi, numero di clienti, ferie e obiettivi senza cambiare i contratti.')+tools(button('Simula lo studio',()=>editBusiness23(),'cta')+
 (db.studioScenarios?.length?button('Duplica scenario',()=>compare24(true)):'')+
 (db.studioScenarios?.length>1?button('Confronta scenari',()=>compare24(false)) :''))+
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
 if(db.target>0){
 const gap=net(a)-db.target
 tip(gap>=0?'Obiettivo raggiunto':'Risparmio sotto obiettivo',gap,'Saldo di '+fmt(net(a))+' rispetto al traguardo mensile di '+fmt(db.target)+(gap<0?'. Per colmare la differenza servirebbero '+fmt(-gap*7/Number(end(k).slice(-2)))+' in più a settimana, in media':''),a)
 }
 const d=net(a)-avg(net)
 tip('Saldo mensile',d,'Variazione rispetto alla media di '+fmt(avg(net))+'. '+(d<0?'Verifica le uscite una tantum prima di cambiare budget':d>0?'Verifica quanto del miglioramento è stabile':'Saldo in linea con la media'),a)
 return panel(title,small('Ultimo mese concluso del periodo rispetto alla media dei tre precedenti. Gli effetti sul saldo non si sommano.')+'<div class="tips23">'+items.join('')+'</div>')
}

// Confronto in sola lettura. I valori monetari restano in centesimi.
function compare24(copy){
 const list=db.studioScenarios
 function picker(id,label,index){
 return '<label>'+label+'<select style="width:100%;min-width:0" id="'+id+'">'+list.map((s,i)=>'<option value="'+i+'" '+(i===index?'selected':'')+'>'+(i+1)+' · '+esc(s.name)+'</option>').join('')+'</select></label>'
 }
 function update(){
 const i=+$('base24').value,j=+$('variant24').value
 if(i===j){$('diff24').innerHTML=small('Scegli due scenari diversi.');return}
 const a=business23(list[i]),b=business23(list[j])
 const hours=v=>v.toLocaleString('it-IT',{maximumFractionDigits:2})+' h'
 function metric(label,x,y,format,weight=1){
 const delta=y-x,valid=Number.isFinite(x)&&Number.isFinite(y)
 const max=Math.max(Math.abs(x),Math.abs(y),1)
 const bar=(n,color)=>'<div style="background:#e8eaf3;border-radius:8px;margin:6px 0"><div style="height:7px;border-radius:8px;background:'+color+';width:'+Math.abs(n)*100/max+'%"></div></div>'
 return '<div class="tier23"><b>'+label+'</b><p style="font-size:19px;margin:6px 0" class="'+tone(valid?delta*weight:0)+'">'+(valid?(delta>0?'+':'')+format(delta):'—')+'</p>'+
 small('A · '+format(x))+(valid?bar(x,'#75B9ED'):'')+small('B · '+format(y))+(valid?bar(y,'#9D90EB'):'')+'</div>'
 }
 const cash=(b.netYear-a.netYear)/12,time=b.annualHours-a.annualHours
 $('diff24').innerHTML='<div class="score23">'+small('B rispetto ad A · stima')+'<strong class="'+tone(cash)+'">'+signed(cash)+'/mese</strong>'+small(time===0?'Stesse ore annue':hours(Math.abs(time))+(time<0?' in meno':' in più')+' all’anno')+'</div>'+
 small('Scarto B − A. Le barre confrontano i valori assoluti. Costi e F24 sono quelli indicati nei due scenari.')+
 metric('Netto mensile',a.netYear/12,b.netYear/12,fmt)+metric('Netto orario',a.hourly,b.hourly,fmt)+metric('Ore settimanali',a.weekly,b.weekly,hours,-1)+metric('Ore per giornata',a.perDay,b.perDay,hours,-1)+metric('Fatturato annuo',a.annualRevenue,b.annualRevenue,fmt)+metric('Costi e F24 annui',list[i].costs+list[i].tax,list[j].costs+list[j].tax,fmt,-1)+metric('Clienti',a.users,b.users,String,0)
 }
 modal(copy?'Duplica scenario':'Confronta scenari',picker('base24',copy?'Scenario da copiare':'A · Riferimento',0)+(copy?small('Salva la nuova versione con un nome diverso. Lo scenario originale resta invariato.'):picker('variant24','B · Alternativa',list.length-1)+'<div id="diff24" aria-live="polite"></div>'),copy?()=>{const s=list[+$('base24').value];$('box').close();editBusiness23(s,true)}:undefined,'Crea copia')
 if(!copy){$('base24').onchange=$('variant24').onchange=update;update()}
}
