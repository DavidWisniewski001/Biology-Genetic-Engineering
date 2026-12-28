import * as m from "./model.mjs"; import assert from "node:assert";
const near=(a,b,t=1e-6)=>assert(Math.abs(a-b)<=t*Math.abs(b)||a===b,`${a} vs ${b}`);
let r=m.repertoire({V:50,D:30,J:6,Vk:40,Jk:5,N:0}); assert.equal(r.heavy,9000);assert.equal(r.light,200);near(r.pairs,1.8e6);assert.equal(r.genes,131);
r=m.repertoire({V:50,D:10,J:6,Vk:35,Jk:5,N:0}); assert.equal(r.heavy,3000);assert.equal(r.light,175);near(r.pairs,5.25e5);
near(100*100*1e4*100*2*13*1e4,2.6e15);
assert.equal(m.CELLS.length,100);
let s=m.selection({lo:4,hi:6,shown:95}); console.log(s.weak,s.strong,s.self,s.alive,s.escaped); assert.equal(s.dead,90); assert.equal(s.escaped,1);
for(let lo=0;lo<=10;lo+=.5)for(let hi=lo;hi<=10;hi+=.5)for(let q=0;q<=100;q+=5){const x=m.selection({lo,hi,shown:q});assert.equal(x.weak+x.strong+x.self+x.alive,100)}
let t=m.twoSignals({s1:1,s2:1,h:12}); assert.equal(t.drive,1); assert.equal(m.twoSignals({s1:1,s2:1,h:48}).drive,0); assert.equal(m.twoSignals({s1:1,s2:0,h:9}).status,"anergic");
near(m.maturation({n:0,logA:-1,help:1,h:7}).held,1/11); near(m.maturation({n:1,logA:-1,help:1,h:7}).held,.5); assert(m.maturation({n:1,logA:-1,help:true,h:7}).survives); assert.equal(m.maturation({n:1,logA:-1,help:1,h:21}).copies,8);
for(const c in m.HALF) near(m.decay({cls:c,day:m.HALF[c],line:10}).left[c],.5);
near(m.decay({cls:"IgG",day:180,line:10}).now,.0044,.02); console.log(m.decay({cls:"IgG",day:23,line:10}).until);
const C=(o)=>m.complement({trigger:"antibody",c1inh:false,daf:false,cd59:false,c9:14,...o});
assert(C({}).whole); assert(!C({c1inh:true}).c3); assert(C({c1inh:true,trigger:"surface"}).whole); assert.equal(C({daf:true}).alarm,.1); assert.equal(C({cd59:true}).alarm,100); assert.equal(C({cd59:true}).staves,0); assert.equal(C({trigger:"none"}).alarm,0);
// ends of every range are finite
for(const N of[0,4])for(const v of[1,50])assert(Number.isFinite(m.repertoire({V:v,D:1,J:1,Vk:1,Jk:1,N}).total));
for(const n of[0,4])for(const a of[-2,1])for(const h of[0,42])assert(Object.values(m.maturation({n,logA:a,help:true,h})).every(x=>typeof x!=="number"||Number.isFinite(x)));
console.log("model ok");
// 7
let ep=m.epitopes({allele:"HLA-A2",len:9,tap:1,escape:0});
console.log("A2",ep.hits.length,"of",ep.windows,"inShaded",ep.inShaded,ep.hits.slice(0,6).map(h=>h.at+":"+h.seq).join(" "));
assert.equal(m.PROTEIN.length,314);
assert(ep.hits.some(h=>h.seq==="GLKAGVIAV"));
assert.equal(m.epitopes({allele:"HLA-A2",len:9,tap:0,escape:0}).shown,0);
assert.equal(m.epitopes({allele:"HLA-A2",len:9,tap:1,escape:1}).shown,0);
for(const al in m.ALLELES)for(const L of[8,9,10,11])assert(Number.isFinite(m.epitopes({allele:al,len:L,tap:1,escape:0}).hits.length));
console.log("A3",m.epitopes({allele:"HLA-A3",len:9,tap:1,escape:0}).hits.length,"B7",m.epitopes({allele:"HLA-B7",len:9,tap:1,escape:0}).hits.length);
// 8
let dc=m.dendritic({danger:0,cd40:0,hours:0}); near(dc.hold,0.2); assert.equal(dc.fate,"tolerance");
dc=m.dendritic({danger:1,cd40:1,hours:0}); near(dc.hold,20); assert.equal(dc.fate,"th1");
assert.equal(m.dendritic({danger:.4,cd40:0,hours:1}).fate,"th2");
for(const x of[0,.5,1])for(const h of[0,48])assert(Object.values(m.dendritic({danger:x,cd40:1,hours:h})).every(v=>typeof v!="number"||Number.isFinite(v)));
// 9
let rr=m.rolling({selectin:1,chemokine:1,integrin:1,flow:1}); assert(rr.stick); assert.equal(rr.v,0);
rr=m.rolling({selectin:0,chemokine:1,integrin:1,flow:1}); assert(!rr.stick); near(rr.v,1500);
rr=m.rolling({selectin:1,chemokine:0,integrin:1,flow:1}); assert(!rr.stick); assert(rr.v<30);
for(const s of[0,1])for(const c of[0,1])for(const i of[0,1])for(const f of[.2,2])assert(Number.isFinite(m.rolling({selectin:s,chemokine:c,integrin:i,flow:f}).v));
// 10 against every printed relative risk
let worst=0,bad=[];
m.RISK.forEach((row,i)=>{const x=m.risk({row:i,patients:row[2],controls:row[3]});
 if(row[4]==null){assert(!x.defined)}else{const e2=Math.abs(x.rr-row[4])/row[4];worst=Math.max(worst,e2);if(e2>0.03)bad.push([row[0],x.rr.toFixed(1),row[4]])}});
console.log("risk worst rel err",worst.toFixed(3),"off:",JSON.stringify(bad));
console.log("all ok");
