'use strict'
const sync21=(()=>{
 let running=false,timer,conn,conflict,token,expires=0,historyError='',state='Solo su questo dispositivo',stamp=''
 const disabled=()=>location.hash==='#demo'||db.demo||key.endsWith('.demo')
 const ident=()=>key+'.sync21'
 const enc=new TextEncoder()
 const fail=s=>{throw new Error(s)}
 let opening
 function store(name,value){
  if(!opening)opening=new Promise((ok,no)=>{
   const req=indexedDB.open('jf-local-recovery',1)
   req.onupgradeneeded=()=>req.result.createObjectStore('records')
   req.onsuccess=()=>ok(req.result)
   req.onerror=()=>no(req.error)
  })
  return opening.then(base=>new Promise((ok,no)=>{
   const tx=base.transaction('records',value===undefined?'readonly':'readwrite'),os=tx.objectStore('records'),id=ident()+'.'+name
   const req=value===undefined?os.get(id):value===null?os.delete(id):os.put(value,id)
   tx.oncomplete=()=>ok(req.result)
   tx.onabort=()=>no(tx.error)
  }))
 }
 let queue=Promise.resolve()
 function keep(text,why){
  if(!text||disabled())return Promise.resolve()
  const work=async()=>{
   let list=await store('history')||[]
   if(list[0]?.text===text)return
   list.unshift({text,why,date:Date.now()})
   await store('history',list.slice(0,8))
   historyError=''
  }
  queue=queue.then(work,work)
  return queue
 }
 const when=ms=>new Date(ms).toLocaleString('it-IT',{dateStyle:'short',timeStyle:'short'})
 const count=t=>t?JSON.parse(t).rows.length:0
 function localCopy(){
  keep(raw,'Prima della modifica').catch(()=>{historyError='Impossibile creare la copia locale.';paint()})
 }
 async function history(){
  try{
   await queue.catch(()=>{})
   const list=await store('history')||[]
   modal('Copie di recupero',small('Ultime 8 versioni in questo browser. Se cancelli i dati del sito perdi anche queste copie. Conserva anche un backup con password.')+
   (list.map(x=>line(when(x.date),count(x.text)+' movimenti',x.why)+tools(button('Scarica JSON',()=>download('Recupero-'+x.date+'.json',x.text))+button('Ripristina',async()=>{
    if(!confirm('Sostituire l’archivio locale? La sincronizzazione verrà scollegata per proteggere la versione cloud.'))return
    try{
     if(running)fail('Attendi la fine della sincronizzazione.')
     const text=raw,next=validate(JSON.parse(x.text))
     await keep(text,'Prima del recupero')
     await disconnect(false)
     if(raw!==text||localStorage.getItem(key)!==text)fail('Dati cambiati, ricarica la pagina.')
     db=next;trail.length=0;filter={};save('Copia ripristinata')
    }catch(e){alert(e.message)}
   }))).join('')||small('Nessuna versione precedente. Le copie iniziano dalla prossima modifica.')))
  }catch{alert('Copie locali non disponibili in questo browser.')}
 }
 function paint(){
  const s=$('status21'),b=document.querySelector('button.settings')
  if(s)s.textContent=[state,stamp,historyError].filter(Boolean).join(' · ')
  if(b){b.dataset.sync=conflict||historyError||state.startsWith('Errore')?'warn':running?'wait':conn?(state==='Sincronizzato'?'ok':'wait'):'off';b.title='Dati · '+state}
  const actions=$('buttons21')
  if(actions)actions.hidden=!conflict
 }
 function panel21(){
  if(disabled())return ''
  return panel('Sincronizzazione e recupero','<div class="top19" id="status21" role="status">'+esc(state)+'</div><div id="buttons21" hidden>'+button('Confronta versioni',compare,'cta')+'</div>'+
   tools((conn?button('Sincronizza ora',()=>run(true),'cta')+button('Scollega dispositivo',()=>disconnect(true).catch(e=>alert(e.message))):button('Collega dispositivo',connect,'cta'))+button('Copie locali',history))+
   small('Salvataggio locale sempre attivo. Con il cloud collegato, controllo dopo le modifiche, al rientro e ogni minuto con l’app aperta. Le modifiche offline restano sul dispositivo fino alla riconnessione.')+
   '<details class="year19"><summary>Prima configurazione</summary>'+small('Nel progetto Firebase gestionale-pt attiva Email/Password e crea un utente dedicato. Inserisci nelle regole Firestore solo il blocco Finance indicato sotto, dentro il blocco documents esistente. Mantieni le regole della palestra. Sostituisci UID_UTENTE con l’UID dell’utente creato.')+
   '<pre style="white-space:pre-wrap;overflow-wrap:anywhere">'+esc(rules)+'</pre>'+small('Collega prima il dispositivo più aggiornato, poi l’altro con lo stesso account e la stessa frase di cifratura. Non condividere password o frase. Una regola generale già aperta può concedere permessi ulteriori.')+'</details>')
 }
 const rules=`match /juri_finance/{uid} {
  allow get, create, update: if request.auth != null
    && request.auth.uid == uid
    && uid == "UID_UTENTE";
}`
 function connect(){
  if(disabled()||running)return
  modal('Collega Firebase',small('Progetto gestionale-pt · archivio Finance separato. Usa un dispositivo personale. La sessione e la chiave di cifratura restano in questo browser fino allo scollegamento.')+
   input('api21','Chiave API web del progetto Firebase','','password','required autocomplete="off"')+
   input('mail21','Email Firebase','','email','required autocomplete="username"')+
   input('pass21','Password Firebase','','password','required autocomplete="current-password"')+
   input('phrase21','Frase di cifratura indipendente','','password','required minlength="16" autocomplete="new-password"')+
   input('repeat21','Ripeti la frase di cifratura','','password','required minlength="16" autocomplete="new-password"')+
   small('Scegli una frase unica di almeno 16 caratteri e conservala fuori dall’app. Se la perdi non è recuperabile. L’archivio viene cifrato prima dell’invio. I dati locali restano leggibili in questo browser.'),()=>{
    const api=val('api21'),email=val('mail21'),password=$('pass21').value,phrase=$('phrase21').value
    if(!/^AIza[\w-]{30,50}$/.test(api))fail('Verifica la chiave API web Firebase.')
    if(phrase.trim().length<16||phrase===password||phrase!==$('repeat21').value)fail('Verifica la frase e usa una password diversa.')
    $('box').close();$('box').innerHTML=''
    run(true,{api,email,password,phrase})
   },'Verifica e collega')
 }
 async function request(url,opts={},doc=false){
  const c=new AbortController(),timeout=setTimeout(()=>c.abort(),20000)
  try{
   const r=await fetch(url,{...opts,cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:c.signal})
   const body=await r.json()
   if(doc&&r.status===404&&body.error?.status==='NOT_FOUND'&&!opts.method)return null
   if(!r.ok){
    if(doc&&r.status===401)expires=0
   if(doc&&[409,412].includes(r.status)||body.error?.status==='FAILED_PRECONDITION')fail('Versione cloud cambiata. Ripeti il controllo.')
    if(r.status===403)fail('Permessi Firebase insufficienti. Controlla progetto e regole.')
    if(!doc||r.status===401)fail('Accesso non riuscito. Controlla utente, password e configurazione Firebase.')
    fail('Servizio cloud non disponibile.')
   }
   return body
  }catch(e){if(e instanceof TypeError||e.name==='AbortError'||e instanceof SyntaxError)fail('Connessione non disponibile. Dati locali conservati.');throw e}
  finally{clearTimeout(timeout)}
 }
 async function digest(text){return b64(new Uint8Array(await crypto.subtle.digest('SHA-256',enc.encode(text||''))))}
 function b64(bytes){let s='';for(let i=0;i<bytes.length;i+=16384)s+=String.fromCharCode(...bytes.subarray(i,i+16384));return btoa(s)}
 const unpack=s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0))
 async function zip(bytes,decode=false){
  const stream=new Blob([bytes]).stream().pipeThrough(decode?new DecompressionStream('gzip'):new CompressionStream('gzip'))
  const reader=stream.getReader(),chunks=[]
  let size=0
  for(;;){const {done,value}=await reader.read();if(done)break
   if((size+=value.length)>16000000){await reader.cancel();fail('Archivio troppo grande.')}
   chunks.push(value)
  }
  return new Uint8Array(await new Blob(chunks).arrayBuffer())
 }
 async function seal(text,c){
  const iv=crypto.getRandomValues(new Uint8Array(12)),bytes=enc.encode(text)
  if(bytes.length>16000000)fail('Archivio troppo grande.')
  const encrypted=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:enc.encode('finance-v1:'+c.uid)},c.cryptoKey,await zip(bytes))
  if(encrypted.byteLength>990000)fail('Archivio compresso troppo grande per il cloud. Salva un backup.')
  return {fields:{iv:{bytesValue:b64(iv)},payload:{bytesValue:b64(new Uint8Array(encrypted))}}}
 }
 async function openDoc(doc,c){
  try{
   const bytes=await crypto.subtle.decrypt({name:'AES-GCM',iv:unpack(doc.fields.iv.bytesValue),additionalData:enc.encode('finance-v1:'+c.uid)},c.cryptoKey,unpack(doc.fields.payload.bytesValue))
   const text=new TextDecoder().decode(await zip(bytes,true))
   const data=validate(JSON.parse(text))
   if(data.demo||!doc.updateTime)fail('Archivio non valido')
   return JSON.stringify(data)
  }catch{fail('Frase errata o archivio cloud non valido. Nessun dato sostituito.')}
 }
 async function login({api,email,password,phrase}){
  const a=await request('https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key='+api,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email,password,returnSecureToken:true})})
  const uid=a.localId
  if(!uid||!a.idToken||!a.refreshToken)fail('Risposta Firebase incompleta.')
  const cryptoKey=await derive(phrase,enc.encode('jf-sync-v1:'+uid))
  token=a.idToken;expires=Date.now()+3000000
  return {uid,cryptoKey,refresh:a.refreshToken,api,id:crypto.randomUUID()}
 }
 async function authorize(c){
  if(token&&expires>Date.now())return
  const a=await request('https://securetoken.googleapis.com/v1/token?key='+c.api,{method:'POST',body:new URLSearchParams({grant_type:'refresh_token',refresh_token:c.refresh})})
  if(a.user_id!==c.uid||!a.id_token)fail('Sessione scaduta. Ricollega il dispositivo.')
  token=a.id_token;expires=Date.now()+3000000;c.refresh=a.refresh_token||c.refresh
 }
 const url=c=>'https://firestore.googleapis.com/v1/projects/gestionale-pt/databases/(default)/documents/juri_finance/'+encodeURIComponent(c.uid)
 function headers(){return {Authorization:'Bearer '+token,'Content-Type':'application/json'}}
 async function disconnect(ask){
  if(running)fail('Attendi la fine della sincronizzazione.')
  if(ask&&!confirm('Scollegare questo browser? Archivio locale e cloud restano separati.'))return
  clearTimeout(timer);localStorage.removeItem(ident());conn=null;token=null;conflict=null;stamp='';state='Solo su questo dispositivo'
  await store('session',null)
  if(ask)render()
 }
 function compare(){
  if(!conflict)return
  modal('Due versioni diverse',small('Sincronizzazione sospesa. I due archivi non vengono sommati. Confronta le versioni e conserva una copia prima di scegliere.')+
  [raw,conflict.text].map((t,i)=>{const a=JSON.parse(t||'{}'),dates=(a.rows||[]).map(x=>x.d).sort()
   return line(i?'Cloud':'Questo dispositivo',count(t)+' movimenti','Ultimo movimento '+(dates.length?it(dates.at(-1)):'—')+' · '+(a.plans||[]).length+' scadenze · '+(a.gym20?.clients?.length||0)+' profili ASD')+line('Saldo dei movimenti',fmt(net((a.rows||[]).filter(x=>x.d<=today))),'Esclusi saldi iniziali e trasferimenti')+(t?button('Scarica JSON '+(i?'cloud':'locale'),()=>download((i?'Cloud-':'Locale-')+today+'.json',t)):'')
  }).join('')+tools(button('Usa il cloud',()=>resolve('pull'),'cta')+(raw?button('Usa la copia locale',()=>resolve('push')):'')))
 }
 function resolve(choice){
  if(!conflict||!confirm(choice==='pull'?'Sostituire i dati locali con la versione cloud?':'Sostituire la versione cloud per tutti i dispositivi?'))return
  $('box').close();run(true,null,choice)
 }
 async function run(manual=false,credentials=null,choice=''){
  if(running||disabled()||(!conn&&!credentials)||(!manual&&($('box').open||document.hidden||conflict)))return
  if(conflict&&!choice){if(manual)compare();return}
  running=true;state='Verifica in corso…';paint()
  let changed=false,show=false
  try{
   const local=raw,marker=localStorage.getItem(ident())
   if(credentials&&marker)fail('Esiste già una sessione. Ricarica la pagina.')
   if(local)validate(JSON.parse(local))
   const check=()=>{
    if(local!==raw||localStorage.getItem(key)!==local||marker!==localStorage.getItem(ident()))fail('Dati cambiati durante la verifica. Ricarica se hai aperto altre schede.')
   }
   check()
   const c=credentials?await login(credentials):conn
   if(!credentials&&marker!==c.id)fail('Collegamento cambiato. Ricarica la pagina.')
   await authorize(c)
   const doc=await request(url(c),{headers:headers()},true)
   if(!credentials&&!choice&&doc&&c.version===doc.updateTime&&c.base===await digest(local)){
    check();c.time=Date.now();await store('session',c);stamp=when(c.time);state='Sincronizzato';return
   }
   const lh=await digest(local),remote=doc?await openDoc(doc,c):null,rh=await digest(remote)
   check()
   if(choice&&(conflict?.local!==local||conflict?.version!==doc?.updateTime)){conflict=null;fail('Versioni cambiate. Ripeti la verifica.')}
   let push=false,pull=false
   if(!doc){
    if(c.base||!credentials)fail('Archivio cloud mancante. Ricollega il dispositivo.')
    if(!local)fail('Collega prima il dispositivo che contiene i dati.')
    if(!confirm('Creare il primo archivio cloud cifrato con '+count(local)+' movimenti?'))fail('Creazione annullata.')
    push=true
   }else if(lh!==rh){
    if(choice==='pull')pull=true
    else if(choice==='push')push=true
    else if(!credentials&&lh===c.base&&!(count(local)>0&&count(remote)===0))pull=true
    else if(!credentials&&rh===c.base&&local&&!(count(remote)>0&&count(local)===0))push=true
    else if(!local&&credentials&&confirm('Caricare su questo dispositivo i '+count(remote)+' movimenti presenti nel cloud?'))pull=true
    else{conflict={text:remote,local,version:doc.updateTime};show=true}
   }
   if(push){
    if(!local)fail('Archivio locale vuoto.')
    if(remote)await keep(remote,'Cloud prima della sostituzione')
    const body=JSON.stringify(await seal(local,c));check()
    const written=await request(url(c)+(doc?'?currentDocument.updateTime='+encodeURIComponent(doc.updateTime):'?currentDocument.exists=false'),{method:'PATCH',headers:headers(),body},true)
    c.version=written.updateTime
   }
   if(pull){
    await keep(local,'Prima della sincronizzazione');check()
    if($('box').open||document.querySelector('main input:focus,main textarea:focus'))fail('Completa la modifica aperta e riprova.')
    const next=validate(JSON.parse(remote))
    localStorage.setItem(key,remote);db=next;raw=remote;undo=null;filter={};selected.clear();trail.length=0;visiblePage=null;changed=true
   }
   if(!show){if(!push)c.version=doc.updateTime;c.base=pull?rh:lh;conflict=null;c.time=Date.now()}
   if(marker!==localStorage.getItem(ident()))fail('Collegamento cambiato.')
   await store('session',c)
   localStorage.setItem(ident(),c.id)
   conn=c;stamp=c.time?when(c.time):''
   state=show?'Conflitto da risolvere':raw!==local&&!pull?'Modifiche in attesa':'Sincronizzato'
   if(changed||credentials||choice){if(!$('box').open)render()}
   if(changed)note('Dati aggiornati dal cloud');else if(show&&!manual)note('Versioni diverse · apri Dati per confrontarle')
  }catch(e){
   state='Errore · '+e.message
   if(!conn)conflict=null
   if(!manual&&conflict)paint()
   if(manual)alert(e.message)
  }finally{running=false;paint();if(show&&conn&&manual&&!$('box').open)compare()}
 }
 function modified(){
  if(conflict&&raw!==conflict.local)conflict=null
  if(!conn||disabled())return
  state=conflict?'Conflitto da risolvere':'Modifiche in attesa';paint()
  clearTimeout(timer);timer=setTimeout(()=>run(),1300)
 }
 async function init(){
  if(disabled())return
  try{
   const c=await store('session')
   if(c&&c.id===localStorage.getItem(ident())){conn=c;stamp=c.time?when(c.time):'';if(page===6)render();run()}
  }catch{historyError='Recupero locale non disponibile.'}
  paint()
  addEventListener('online',()=>run())
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)run()})
  setInterval(()=>run(),60000)
 }
 async function erase(){await disconnect(false);await queue.catch(()=>{});await store('history',null)}
 return {erase,init,panel:panel21,localCopy,modified,paint,disconnect,run}
})()
