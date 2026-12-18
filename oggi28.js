'use strict'
function goal28(k=today.slice(0,7)){
 const y=k.slice(0,4),target=db.savings28?.[y]||0
 const rows=period(y,flows().filter(x=>!x.virtual)),prior=net(rows.filter(x=>x.d<k+'-01'))
 const months=13-Number(k.slice(-2))
 return {y,target,prior,done:net(rows),months,quota:target?Math.max(0,Math.ceil((target-prior)/months)):db.pockets37?.saving??(db.target||0)}
}
function editGoal28(year=today.slice(0,4)){
 const g=goal28(year+'-01')
 modal('Risparmio annuale',money('goal28','Obiettivo '+g.y+' in euro',g.target)+small('Il saldo dei mesi conclusi riduce il traguardo residuo. Dividiamo il resto tra i mesi ancora aperti. Con zero torna il vecchio obiettivo mensile di '+fmt(db.target||0)+'. Nessun trasferimento automatico.'),()=>{
 const v=eur('goal28')
 if(!Number.isSafeInteger(v)||v<0)throw Error('Verifica l’importo.')
 db.savings28={...db.savings28,[g.y]:v}
 save('Obiettivo aggiornato')
 })
}
function goalCard28(){
 const g=goal28()
 return panel('Risparmio '+g.y,line('Saldo da gennaio',fmt(g.done),g.target?'Obiettivo '+fmt(g.target)+' · '+pct(g.done,g.target):'Solo movimenti effettivi')+
 (g.target?meter17(g.done,g.target,'gain')+line('Quota del mese',fmt(g.quota),fmt(Math.max(0,g.target-g.done))+' da raggiungere · quota ricalcolata ogni mese'):'')+
 tools(button(g.target?'Modifica obiettivo':'Imposta obiettivo annuale',()=>editGoal28())+button('Pianifica '+(+g.y+1),()=>editGoal28(String(+g.y+1)))))
}
// Separa le rate con riscontro nello storico. Ogni movimento può essere usato una volta.
function recurring28(rows){
 const matched=new Set()
 const liquidAccounts=new Set(db.accounts.filter(a=>a.k==='Liquido').map(a=>a.n))
 for(const p of db.plans){
 const step=intervals[p.repeat]
 if(!(step>1)||p.t!=='Uscita'||!liquidAccounts.has(p.a))continue
 const seen=new Set()
 for(const x of rows){
 if(x.t!=='Uscita'||x.c!==p.c||x.v!==p.v||matched.has(x))continue
 const k=x.d.slice(0,7),delta=(+p.d.slice(0,4)- +k.slice(0,4))*12+Number(p.d.slice(5,7))-Number(k.slice(5))
 if(delta%step===0&&!seen.has(k)){seen.add(k);matched.add(x)}
 }
 }
 return matched
}
function variable28(h){
 const map=new Map(h.averages),matched=recurring28(h.past)
 if(matched.size)for(const c of new Set([...matched].map(x=>x.c)))
 map.set(c,Math.round(spend(h.past.filter(x=>x.c===c&&!matched.has(x)))/h.n))
 return map
}
function pending28(){
 const names=new Set(db.accounts.filter(a=>a.k==='Liquido').map(a=>a.n))
 const due=db.plans.filter(p=>p.d<=today&&p.t==='Uscita'&&names.has(p.a))
 const pending=due.filter(p=>!repeats(p)).map(x=>({x,d:x.d}))
 pending.push(...bills42(due.filter(recurringExpense)).dates.filter(e=>e.d<=today))
 return pending.map(({x:p,d})=>({jar37:p.jar37,d:today,v:p.v,expense:-p.v,tax:p.c===tax,title:p.c,pending:true,period:d.slice(0,7),long:intervals[p.repeat]>1}))
}
let tab28='Budget'
function planning28(){
 const main=$('view'),bar=main.querySelector(':scope > .tools')
 if(!bar||!main.querySelector('.cash18'))return
 const tabs=['Budget','Previsioni','Studio','Fisco']
 const buttons=[...bar.children]
 const sections=[...main.children].filter(x=>x.matches('section,.cash18,.due18'))
 const buckets=new Map(tabs.map(k=>[k,[]]))
 for(const el of sections){
 const title=el.querySelector('h2')?.textContent||''
 const key=/F24|Fondo tasse/.test(title)?'Fisco':/Quanto lavorare|Incassi e rinnovi|Cassa studio|prezzo del tuo tempo/.test(title)?'Studio':/liquidità|Liquidità|Patrimonio|Scenari/.test(title)?'Previsioni':'Budget'
 buckets.get(key).push(el)
 }
 const nav=document.createElement('div')
 nav.className='nav28';nav.setAttribute('role','group');nav.setAttribute('aria-label','Aree di pianificazione')
 bar.before(nav)
 buttons[0].textContent='Modifica budget'
 buttons[1].hidden=true
 function change(key){
 tab28=key
 for(const [k,els] of buckets)for(const el of els)el.hidden=k!==key
 for(const b of nav.children)b.setAttribute('aria-pressed',String(b.textContent===key))
 buttons.forEach((b,i)=>b.hidden=![['Budget'],[],['Budget'],['Studio','Fisco'],['Budget','Previsioni'],['Previsioni']][i]?.includes(key))
 }
 for(const k of tabs){
 const b=document.createElement('button');b.textContent=k;b.onclick=()=>change(k);nav.append(b)
 }
 change(tab28)
}
function summary28(){
 const h=history25(),a=allowance25(h,plan25()),g=goal28(),ok=liquidKnown()&&h.n
 if(db.pockets37&&ok){
 const p=db.pockets37,cap=pockets37.spendable(p,pockets37.view(p,liquid()).a)
 a.cap=Math.min(cap,a.cap);a.daily=Math.min(a.daily,Math.floor(cap/(1+dayNum(end(today.slice(0,7)))-dayNum(today))))
 }
 const projection=ok?scenario25(h,db.rate20??85,.5).points.find(x=>x.days===180).b:NaN
 const tile=(title,value,sub,fn,cls)=>visualButton(title,small(title)+'<b>'+value+'</b>'+small(sub),fn,'tile28 '+cls)
 return '<div class="today28">'+tile('Spendibile oggi',ok?fmt(a.daily):'—',ok?fmt(a.cap)+' fino a fine mese':'Completa saldi e storico',()=>{tab28='Budget';jump(5)},'mint28')+
 tile('Tra 180 giorni',fmt(projection),'Liquidità stimata · centrale',()=>{tab28='Previsioni';jump(5)},'violet28')+'</div>'+
 '<div class="goal28">'+line('Risparmio '+g.y,fmt(g.done),g.target?'Su '+fmt(g.target)+' · quota del mese '+fmt(g.quota):'Tocca per impostare il traguardo',()=>editGoal28())+(g.target?meter17(g.done,g.target,'gain'):'')+'</div>'
}
