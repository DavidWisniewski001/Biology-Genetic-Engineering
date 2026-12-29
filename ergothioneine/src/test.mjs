import * as m from "./model.mjs";
import assert from "node:assert/strict";
const near=(a,b,t,l)=>{assert.ok(Math.abs(a-b)<=t,`${l}: ${a} vs ${b}`);console.log("ok",l,+a.toFixed(4))};
let r=m.p1(m.START.p1);near(r.dry,10.6,1e-6,"dry g");near(r.mg,12.826,1e-3,"LE mg");near(r.umol,55.94,.01,"umol");
near(m.p1({m:100,w:78.5,c:1.86}).mg,39.99,.001,"shiitake Lee");near(m.p1({m:100,w:78.5,c:.4}).mg,8.6,1e-9,"shiitake Ito");
near(m.p2(m.START.p2).v,50,1e-9,"half max at Km (book Km 21)");near(m.p2({S:42,Km:21,g:5}).v,66.667,.001,"2Km");near(m.p2({S:200,Km:21,g:0}).v,0,0,"knockout");
r=m.p3(m.START.p3);near(r.plateau,554,.05,"plateau");near(r.A/r.plateau,.5,1e-9,"half plateau at one half-life");
near(m.p3({u:12.8,h:30,t:130,s:100}).A/m.p3({u:12.8,h:30,t:100,s:100}).A,.5,1e-9,"halves 30 d after stopping");
// independent check: step the balance numerically
let A=0;for(let i=0;i<30000;i++)A+=(12.8-Math.LN2/30*A)*.001;near(A,r.A,.05,"numeric integration");
r=m.p4(m.START.p4);near(r.dE,.18,1e-9,"dE");near(r.dG,-34.73,.01,"dG");near(r.logK,6.085,.01,"log K");near(m.p4({Eg:-.24,El:-.06,q:r.logK}).dE,0,1e-9,"dE=0 at K");
const ends={p1:{m:[0,200],w:[70,95],c:[0,2.5]},p2:{S:[0,200],Km:[5,200],g:[0,5]},p3:{u:[0,25],h:[5,45],t:[0,360],s:[0,360]},p4:{Eg:[-.3,0],El:[-.2,.1],q:[-2,8]}};
let n=0;for(const p in ends){const ks=Object.keys(ends[p]);for(let b=0;b<1<<ks.length;b++){const o={};ks.forEach((k,i)=>o[k]=ends[p][k][b>>i&1]);for(const v of Object.values(m[p](o)))if(typeof v==="number"){assert.ok(Number.isFinite(v));n++}}}
console.log("range ends finite:",n,"| submerged 3.5 x 0.6 =",3.5*.6,"book says 1.89, 1.89/0.6 =",1.89/.6);
// Translations: same keys and same right answers as English, and the same numbers in every sentence.
import { fmt } from "./fmt.mjs";
const texts = {}; for (const [l, mark] of [["en", "."], ["tl", "."], ["es", "."], ["pt", ","]]) texts[l] = (await import(`./text.${l}.mjs`)).make(fmt(mark));
const flat = (o, p = "", out = {}) => { for (const k in o) typeof o[k] === "object" ? flat(o[k], p + k + ".", out) : (out[p + k] = o[k]); return out; };
const nums = (s, pt) => (String(s).replace(/<[^>]+>/g, " ").match(/[−+]?\d[\d.,]*/g) || []).map((x) => x.replace(/[.,]+$/, "")).map((x) => (pt ? x.replace(/\.(?=\d{3})/g, "").replace(",", ".") : x.replace(/,(?=\d{3})/g, ""))).sort().join(" ");
const base = flat(texts.en); let diffs = 0;
for (const l of ["tl", "es", "pt"]) {
  const other = flat(texts[l]); for (const key in base) if (!(key in other) && key !== "search" && !/\.o\.\w+\.3$/.test(key)) { diffs++; console.log("missing", l, key); }
  for (const key in other) { if (!(key in base) && !/\.o\.\w+\.3$/.test(key)) { diffs++; console.log("extra", l, key); } if (typeof base[key] === "number") assert.equal(other[key], base[key], l + key); if (typeof base[key] === "string" && nums(base[key]) !== nums(other[key], l === "pt")) { diffs++; console.log("numbers differ", l, key, "|", nums(base[key]), "|", nums(other[key], l === "pt")); } }
}
assert.equal(diffs, 0, "translations differ"); console.log("translations match English in keys, answers and numbers");
