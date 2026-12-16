// Run with node tests/bilancio34.cjs. Synthetic cents only.
const assert=require('node:assert/strict')
const vm=require('node:vm'),fs=require('node:fs')
let s=fs.readFileSync(__dirname+'/../bilancio34.js','utf8')
vm.runInNewContext(s+`
const tax='Tasse e F24',other='Da verificare',pro='Incassi professionali',intervals={Annuale:12}
const cost=x=>capital34(x)?0:['Uscita','Rimborso'].includes(x.t)?-x.v:0
const range=(a,l,h)=>a.filter(x=>x.d>=l&&x.d<=h)
let rows=[{t:'Entrata',c:pro,v:20000},{t:'Entrata',c:'Regali ricevuti',v:500},
 {t:'Giroconto',c:'Giroconto',v:-300},{t:'Uscita',c:'Investimenti finanziari',v:-600},
 {t:'Uscita',c:'Studio / Software',v:-500},{t:'Uscita',c:'Casa / Luce',v:-2000},
 {t:'Uscita',c:'Salute / Esami',v:-300},{t:'Rimborso',c:'Salute / Esami',v:100},
 {t:'Uscita',c:'Tabacchi',v:-400},{t:'Uscita',c:tax,v:-17500,d:'2026-06-30'}]
let r=totals34(rows)
assert.equal(r.prof,2000)
assert.equal(r.available,300)
assert.equal(r.saved,-100)
assert.equal(r.house,2000)
assert.equal(totals34([{...rows[5],fn34:types34[4]}]).extra,2000)
assert.equal(classify34({c:'Casa / Luce',prop34:properties34[3]}).property,properties34[3])
assert.equal(classify34({c:'Studio / Bolli'}).f,0)
assert.equal(classify34({c:tax,o:{},n:'Commercialista'}).f,1)
for(const size of [1,3,6,12]){
 let total=0
 for(let m=1;m<=12;m+=size){
 const lo='2026-'+String(m).padStart(2,'0')+'-01'
 total+=totals34(slice34(rows.slice(-1),{lo,hi:lo,size},true)).taxes
 }
 assert.equal(total,17500)
}
`,{assert})
