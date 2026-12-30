import * as M from "./model.mjs"; import assert from "node:assert/strict";
const near=(a,b,e)=>assert.ok(Math.abs(a-b)<=e,`${a} vs ${b}`);
// book checks
assert.equal(M.trap({gap:30,touches:2}).stage,"loose"); assert.equal(M.trap({gap:31,touches:2}).stage,"open"); assert.equal(M.trap({gap:10,touches:1}).stage,"open");
near(M.lamps({lamps:6,dist:20,hours:16}).pct,8,1e-9);
M.WILM.f.forEach((f,i)=>near(M.WILM.c[i],(f-32)*5/9,.56));
const w=M.winter({shift:0,swing:100,fridge:0}); assert.deepEqual(w.months.map(x=>Math.round(x*1e6)/1e6),M.WILM.c); assert.equal(w.grow,5); assert.equal(w.cool,3);
near(M.tray({ppm:50,loss:.2,days:10,treat:"none",flush:0}).now,100,1e-9);
// numeric check of closed forms
{const {out}={out:40},B=M.BLADDER;let s=.4,t=0,dt=1e-8,A=Math.PI*B.door**2/4;while(s>1e-7){s-=A/B.volume*Math.sqrt(2*B.fullSuction*s/B.fullOut/B.rho)*dt;t+=dt}near(t*1e3,M.bladder({out,prey:50}).timeMs,.01)}
{let c=50,V=2;for(let i=0;i<10000;i++)c+=50*.2/V*.001;near(c,100,1e-6)}
{const h=.2,a=.6;let n=0,m=0;for(const N of [6,4]){let q=0;for(let i=0;i<N;i++){const y=(i-(N-1)/2)*.06,r=Math.hypot(h,y);for(let k=0;k<20000;k++){const x=-a+(k+.5)*2*a/20000;q+=r*h/(r*r+x*x)**2*2*a/20000}}N==6?n=q:m=q}near(m/n*8,M.FLOOR,1e-4)}
// ends of every range
const R={trap:{gap:[2,60],touches:[1,6]},bladder:{out:[0,40],prey:[20,160]},lamps:{lamps:[1,6],dist:[10,50],hours:[0,24]},tray:{ppm:[0,400],loss:[.05,.5],days:[0,60],treat:Object.keys(M.TREAT),flush:[0,7,14]},winter:{shift:[-8,10],swing:[0,120],fridge:[0,4]}};
let n=0;for(const[k,r]of Object.entries(R)){let c=[{}];for(const[p,v]of Object.entries(r))c=c.flatMap(o=>v.map(x=>({...o,[p]:x})));for(const s of c){n++;for(const[q,v]of Object.entries(M[k](s)))for(const x of [v].flat())assert.ok(typeof x!=="number"||(!Number.isNaN(x)&&(Number.isFinite(x)||q==="toLimit")),k+q+JSON.stringify(s))}}
console.log("ok",n,"corner cases");console.log(M.trap({gap:10,touches:2}),M.bladder({out:40,prey:60}),M.bladder({out:20,prey:60}),M.FLOOR,[[6,10],[6,40],[4,20],[2,20],[4,10]].map(a=>M.lightPct(...a)),M.winter({shift:10,swing:15,fridge:0}),M.MEAN);
