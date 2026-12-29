import * as m from "./model.mjs"; import assert from "node:assert/strict";
const near=(a,b,e,n)=>{assert.ok(Math.abs(a-b)<=e,`${n}: ${a} vs ${b}`);console.log("ok",n,+a.toPrecision(5),"book",b)};
// Table 33.1
[[0,0],[2,1],[5,2],[10,3],[20,4],[40,5],[60,6],[80,7],[90,8],[95,9],[99,10],[100,11]].forEach(([s,g])=>assert.equal(m.hbGrade(s),g));
[[0,0],[10,1],[30,2],[50,3],[70,4],[90,5],[100,5]].forEach(([s,g])=>assert.equal(m.fifthGrade(s),g));console.log("ok Table 33.1");
// p376 / Fig 33.2
let g=m.growth({R:20,p:5,day:5});near(g.pct,.0001,1e-12,"p376 second generation %");assert.ok(g.c1>4);console.log("ok more than four cycles to 1%",g.c1);
near(g.c100-g.c1,1.6,.1,"p376 cycles 1%->100%");
// Fig 33.8 graph, r = 0.73 inferred
near(m.logistic(.0025,.73,8),.46,.006,"p380 line C t=8");near(m.logistic(.0025,.73,9),.64,.006,"p380 line C t=9");
near(m.logistic(.01,.73,9),.88,.01,"Fig 33.8 A t=9 (graph)");near(m.logistic(.005,.73,9),.78,.01,"Fig 33.8 B t=9 (graph)");
// Fig 33.9
near(m.logistic(.01,1,5),.6,.01,"Fig 33.9 A t=5");near(m.logistic(.01,.75,6),.48,.02,"Fig 33.9 B t=6");near(m.logistic(.01,.56,12),.9,.02,"Fig 33.9 C t=12");
// Fig 33.6
near(m.mono(.01,.56,1),.43,.02,"Fig 33.6 t=1");near(m.mono(.01,.56,2),.67,.02,"Fig 33.6 t=2");near(m.mono(.01,.56,7),.98,.02,"Fig 33.6 t=7");
// Fig 33.4
near(m.gradient(.4,.35,2),.2,.006,"Fig 33.4 dashed x=2");near(m.gradient(.4,.35,4),.1,.006,"Fig 33.4 dashed x=4");near(m.gradient(.4,1.15,1),.127,.003,"Fig 33.4 solid x=1");
assert.equal(m.audpc(m.READINGS).total,2968);assert.equal(m.audpc(m.READINGS,2).total,3080);const u=[...m.READINGS];u[4]=60;assert.equal(m.audpc(u).total,3108);
console.log("35-day",m.audpc(m.READINGS,5).total,"P3 lines t=10",[[.01,.48],[.01,.24],[.005,.48]].map(([y,r])=>m.logistic(y,r,10)));
// range ends
const fin=(o)=>{for(const v of Object.values(o))if(typeof v==="number")assert.ok(Number.isFinite(v),JSON.stringify(o))};
for(const R of[2,40])for(const p of[3,21])for(const day of[0,90])fin(m.growth({R,p,day}));
for(const y0 of[.0005,.05])for(const r of[.1,1])for(const t of[0,20]){const y=m.logistic(y0,r,t);assert.ok(y>0&&y<=1);assert.ok(Number.isFinite(m.logisticTime(.5,y0,r)))}
for(const y0 of[.002,.1])for(const Q of[.1,1.5])for(const t of[0,12])for(const spread of[true,false])fin(m.soil({y0,Q,t,spread}));
for(let i=0;i<11;i++)for(const v of[0,100])for(const e of[1,2,5]){const l=[...m.READINGS];l[i]=v;assert.ok(Number.isFinite(m.audpc(l,e).total))}
console.log("all passed");
