import * as k from "./vendor/anatomy/iso-kit.mjs";
import {base,cable} from "./rig.mjs";
const S=k.solidSvg,L=k.lineSvg,D=k.dotsSvg;
const seam=(p,z,P,f=4)=>L(k.sideSeam(p,z,P,f),{tone:"faint"});
/* ---------- marker lab ---------- */
export const A={W:760,H:500};
const PA={x:-186,y:-82,w:372,d:170,r:10};
export const Q1=k.fitProjection([...k.boxCorners(PA,-16,0),[-170,-60,42],[170,-60,30]],A.W,A.H,{pad:14,azimuth:62,elevation:46});
export const PLT=[0,1,2,3].map(i=>({x:-104+i*71,y:-70,w:66,d:48}));
export const TUB=[...Array(8)].map((_,i)=>[-13+(i%4)*17,24+Math.floor(i/4)*20]);
export const CARD={x:-100,y:6,w:62,d:66},CHIP={x:92,y:12,w:56,d:56},CUV=[-160,-46];
export function lab(){const P=Q1,at=p=>k.iso(p,P),o=[base(P,PA,6)];const g=(n,s)=>o.push(`<g data-st="${n}">${s.join("")}</g>`);
  // station: DNA (meter, mortar)
  let s=[];const M={x:-176,y:-72,w:52,d:44,r:3};
  for(const[x,y]of k.corners(M,6))s.push(S(k.cylinder(x,y,3,0,3,P,16),{tone:"lo"}));
  s.push(S(k.slabOf(M,3,22,P,5,.8),{tone:"mid",inner:seam(M,20,P,5)}));
  s.push(L(k.planOutline({x:-171,y:-57,w:22,d:22,r:2},25,P,4),{tone:"lo"}));
  s.push(S(k.slabOf({x:-166,y:-52,w:12,d:12,r:1},25,16,P,2,.3),{tone:"hi"}),`<path data-p="cuv"/>`);
  s.push(L([0,1].map(i=>k.planOutline({x:-144+i*8,y:-68,w:5,d:34,r:1},25,P,2)).join(""),{tone:"mid"}),`<path data-p="m260"/><path data-p="m280"/>`);
  s.push(S(k.cylinder(-133,-33,2.6,25,3,P,18,.3),{tone:"mid"}));
  const lv=(z0,h,r)=>S(k.cylinder(-150,30,r,z0,h,P,36,.4),{tone:"mid",crease:"none"});
  s.push(lv(0,3,11),lv(3,4,8),lv(7,5,13),lv(12,7,18),L(k.ring(-150,30,14.5,19,P,34),{tone:"mid"}),`<path class="powder" d="${k.ring(-150,30,11,19,P,30)}Z"/>`);
  s.push(S(k.cylinder(-146,27,3.4,19,20,P,20,.4),{tone:"hi",crease:"none"}),S(k.cylinder(-146,27,4.8,39,5,P,22,.6),{tone:"hi"}));
  g("dna",s);
  // four plates
  PLT.forEach((p,i)=>{const s=[],pl={...p,r:2.5};s.push(S(k.slabOf(pl,0,3,P,3),{tone:"mid",crease:"none"}),S(k.slabOf({x:p.x+1.2,y:p.y+1.2,w:p.w-2.4,d:p.d-2.4,r:2},3,7,P,3,.5),{tone:"mid"}));
    let d="";for(let m=0;m<96;m++)d+=k.ring(p.x+5.5+(m%12)*5,p.y+6.4+Math.floor(m/12)*5,1.9,10,P,10)+"Z";
    s.push(`<path class="plug" d="${d}"/><g data-p="w${i}"></g>`);g("p"+i,s);});
  // gel card
  s=[S(k.slabOf({...CARD,r:3},0,5,P,4,.6),{tone:"mid",inner:seam(CARD,3,P)}),`<g class="gel">${S(k.slabOf({x:CARD.x+5,y:CARD.y+5,w:CARD.w-10,d:CARD.d-10,r:1.5},5,3,P,3,.4),{tone:"hi",crease:"lo"})}</g>`,`<path class="well" d="${[0,1,2].map(i=>k.planOutline({x:CARD.x+8,y:CARD.y+11+i*16,w:3,d:11,r:.5},8,P,2)).join("")}"/>`,`<g data-p="card"></g>`];g("card",s);
  // closed tubes in a block
  const BK={x:-24,y:10,w:76,d:50,r:3};s=[S(k.slabOf(BK,0,10,P,4,.7),{tone:"mid",inner:seam(BK,6,P)})];
  TUB.map((t,i)=>[...t,i]).sort((a,b)=>k.depthOf([a[0],a[1],0],P)-k.depthOf([b[0],b[1],0],P)).forEach(([x,y,i])=>s.push(L(k.ring(x,y,6.4,10,P,24),{tone:"lo"}),S(k.cylinder(x,y,5.2,10,9,P,24),{tone:"mid",crease:"none"}),S(k.cylinder(x,y,6,19,3,P,24,.4),{tone:"mid"}),`<path data-tube="${i}" d="${k.ring(x,y,4.6,22,P,22)}Z"/>`));
  s.push(S(k.slabOf({x:-24,y:62,w:76,d:7,r:1.5},0,5,P,3,.4),{tone:"mid"}),D([-18,46].map(x=>at([x,65.5,5])),{size:.6}));g("tube",s);
  // chip and scanner
  const CB={x:78,y:0,w:84,d:80,r:4};s=[S(k.slabOf(CB,0,8,P,5,.8),{tone:"mid",inner:seam(CB,5,P,5)}),S(k.slabOf({x:CHIP.x-3,y:CHIP.y-3,w:CHIP.w+6,d:CHIP.d+6,r:2},8,1.4,P,3),{tone:"hi",crease:"none"}),`<g data-p="chip"></g>`];
  for(const y of[4,74])s.push(S(k.slabOf({x:84,y:y-2,w:72,d:4,r:1},8,4,P,2,.3),{tone:"mid"}));
  s.push(S(k.slabOf({x:148,y:1,w:7,d:7,r:1},12,10,P,2),{tone:"mid"}),S(k.slabOf({x:148,y:71,w:7,d:7,r:1},12,10,P,2),{tone:"mid"}),S(k.slabOf({x:147,y:0,w:9,d:79,r:1.5},22,6,P,3,.5),{tone:"hi"}),D([10,40,70].map(y=>at([151.5,y,28])),{size:.7}));g("chip",s);
  return k.figureSvg({width:A.W,height:A.H,label:"A marker lab bench: a light meter and mortar for DNA extraction, four plates of 96 wells that show how many clones or primers survive each step, a gel card, a block of eight closed tubes, and a DNA chip under a scanner.",body:o.join("")});}
/* ---------- seed collection ---------- */
export const Bz={W:760,H:480};
const PB={x:-176,y:-78,w:352,d:166,r:8};
export const Q2=k.fitProjection([...k.boxCorners(PB,-12,0),[-160,-60,92],[160,-60,92]],Bz.W,Bz.H,{pad:14,azimuth:66,elevation:36});
export const JAR=[...Array(60)].map((_,i)=>{const r=Math.floor(i/12),c=i%12;return[-143+c*26,-56+r*27,58-r*12+15.5];});
export function rack(){const P=Q2,at=p=>k.iso(p,P),o=[base(P,PB,4,8)];
  for(const x of[-166,160])o.push(S(k.slabOf({x,y:-72,w:6,d:6,r:1},0,78,P,3,.4),{tone:"mid"}));
  o.push(S(k.slabOf({x:-162,y:-71,w:324,d:4,r:1},72,5,P,2,.4),{tone:"mid"}));
  for(let r=0;r<5;r++){const y=-69+r*27,h=58-r*12,t={x:-160,y,w:320,d:26.4,r:2};
    let fr="";for(let c=1;c<6;c++)fr+=k.segment([-160+c*320/6,y+26.4,r<4?46-r*12+1:1],[-160+c*320/6,y+26.4,h-1.2],P);
    o.push(S(k.slabOf(t,0,h,P,3,.7),{tone:"mid",inner:r===4?L(fr,{tone:"lo",free:true}):""}));
    if(r===4)o.push(D([0,1,2,3,4,5].map(c=>at([-160+(c+.5)*320/6,y+26.4,5.5])),{size:1.1,tone:"hi"}));
    for(let c=0;c<12;c++){const i=r*12+c,[x,yy]=JAR[i];o.push(`<g data-jar="${i}">`,S(k.cylinder(x,yy,8.4,h,11,P,26),{tone:"mid",crease:"none"}),S(k.cylinder(x,yy,9,h+11,4.5,P,26,.5),{tone:"mid"}),`<path class="lid" d="${k.ring(x,yy,7.2,h+15.5,P,24)}Z"/>`,"</g>");}
    o.push(`<g data-flags="${r}"></g>`);}
  return k.figureSvg({width:Bz.W,height:Bz.H,label:"A stepped seed bank rack holding sixty jars in five tiers of twelve. Lid colours show which group each sample belongs to, and orange flags mark the jars you have chosen.",body:o.join("")});}
/* ---------- field plot ---------- */
export const Cz={W:760,H:480};
const PC={x:-184,y:-86,w:368,d:172,r:8},SO={x:-172,y:-74,w:262,d:148,r:4};
export const Q3=k.fitProjection([...k.boxCorners(PC,-12,0),[-160,-60,26],[150,-60,34]],Cz.W,Cz.H,{pad:14,azimuth:62,elevation:46});
export const CLP=[...Array(120)].map((_,i)=>[-160+(i%12)*21.6,-62+Math.floor(i/12)*13.8]);
export const GC={x:112,y:14,w:52,d:56};
export function plot(){const P=Q3,at=p=>k.iso(p,P),o=[base(P,PC,4,8)];
  for(const p of[{x:SO.x-5,y:SO.y-5,w:SO.w+10,d:4},{x:SO.x-5,y:SO.y,w:4,d:SO.d}])o.push(S(k.slabOf({...p,r:1},0,8,P,2,.4),{tone:"mid"}));
  o.push(`<g class="soil">${S(k.slabOf(SO,0,4,P,3),{tone:"lo",crease:"none"})}</g>`);
  let d="";for(let r=0;r<=10;r++)d+=k.segment([SO.x+2,-69+r*13.8,4],[SO.x+SO.w-2,-69+r*13.8,4],P);o.push(L(d,{tone:"faint",free:true}));
  o.push(`<path class="hole" d="${CLP.map(([x,y])=>k.ring(x,y,3,4,P,12)+"Z").join("")}"/>`);
  for(let r=0;r<10;r++)o.push(`<g data-row="${r}"></g>`);
  for(const p of[{x:SO.x+SO.w+1,y:SO.y,w:4,d:SO.d},{x:SO.x-5,y:SO.y+SO.d+1,w:SO.w+10,d:4}])o.push(S(k.slabOf({...p,r:1},0,8,P,2,.4),{tone:"mid"}));
  // bulk jar on a stand and the gel card that reads it
  o.push(S(k.slabOf({x:112,y:-66,w:52,d:52,r:4},0,6,P,4,.7),{tone:"mid"}),L(k.ring(138,-40,20,6,P,36),{tone:"lo"}));
  o.push(S(k.cylinder(138,-40,16,6,22,P,40,.5),{tone:"hi",crease:"none"}),S(k.cylinder(138,-40,17.2,28,6,P,40,.6),{tone:"mid"}),L(k.knurl(138,-40,17.2,28,33.4,46,P),{tone:"lo"}),`<path data-p="bulk" d="${k.ring(138,-40,13,34,P,34)}Z"/>`);
  o.push(S(k.slabOf({...GC,r:3},0,5,P,4,.6),{tone:"mid"}),`<g class="gel">${S(k.slabOf({x:GC.x+4,y:GC.y+4,w:GC.w-8,d:GC.d-8,r:1.4},5,3,P,3,.4),{tone:"hi",crease:"lo"})}</g>`,`<path class="well" d="${[0,1,2].map(i=>k.planOutline({x:GC.x+7,y:GC.y+8+i*14,w:3,d:10,r:.5},8,P,2)).join("")}"/>`,`<g data-p="lane"></g>`);
  return k.figureSvg({width:Cz.W,height:Cz.H,label:"A field plot of 120 ryegrass plants in ten rows, a jar for pooling leaves from several plants, and a small gel that reads the pool. Orange plants carry the allele being looked for; white flags mark the plants sampled.",body:o.join("")});}
