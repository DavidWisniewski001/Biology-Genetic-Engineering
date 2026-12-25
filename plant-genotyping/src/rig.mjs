import * as k from "./vendor/anatomy/iso-kit.mjs";
const S=k.solidSvg,L=k.lineSvg,D=k.dotsSvg;
const curve=(pts,P)=>{const q=pts.map(p=>k.iso(p,P));let d=`M${q[0].map(v=>v.toFixed(2))}`;for(let i=0;i<q.length-1;i++){const a=q[i-1]||q[i],b=q[i],c=q[i+1],e=q[i+2]||c;d+=`C${[b[0]+(c[0]-a[0])/6,b[1]+(c[1]-a[1])/6,c[0]-(e[0]-b[0])/6,c[1]-(e[1]-b[1])/6,c[0],c[1]].map(v=>v.toFixed(2))}`;}return d;};
export const cable=(pts,P)=>{const d=curve(pts,P);return`<path class="cb-o" d="${d}"/><path class="cb-i" d="${d}"/>`;};
export function base(P,PL,foot,H=10){const o=[`<path class="iso-halo" d="${k.haloOf(PL,-H-foot,H,P)}"/>`];
  const c=k.corners(PL,20).sort((a,b)=>k.depthOf([...a,0],P)-k.depthOf([...b,0],P));
  for(const[x,y]of c)o.push(S(k.cylinder(x,y,8,-H-foot,1.6,P,28),{tone:"lo"}),S(k.cylinder(x,y,6,-H-foot+1.6,foot-1.6,P,28),{tone:"mid"}));
  o.push(S(k.slabOf(PL,-H,H,P,8,1.4),{tone:"mid"}),L(k.planOutline(k.insetPlan(PL,4),0,P),{tone:"lo"}));
  const s=k.corners(PL,10);o.push(L(s.map(([x,y])=>k.ring(x,y,2.4,0,P,16)).join(""),{tone:"lo"}),D(s.map(([x,y])=>k.iso([x,y,0],P)),{size:.6}));return o.join("");}

/* ---------- figure 1: the gel bench ---------- */
export const G={W:760,H:480,top:24,x0:-84,per:3.4,max:243,min:186,ly:i=>-40+i*9.2,lw:3.3};
export const X=s=>G.x0+(G.max-s)*G.per;
const PL={x:-198,y:-88,w:348,d:172,r:10};
export const P1=k.fitProjection([...k.boxCorners(PL,-16,0),[-180,-60,46],[130,-60,40]],G.W,G.H,{pad:16,azimuth:62,elevation:44});
export function bench(names){const P=P1,at=p=>k.iso(p,P),o=[base(P,PL,6)];
  // comb on its stand, behind the tank
  o.push(S(k.slabOf({x:-40,y:-80,w:112,d:9,r:1.5},0,4,P,4,.5),{tone:"mid"}));
  for(const x of[-36,60])o.push(S(k.slabOf({x,y:-78.5,w:8,d:6,r:1},4,5,P,3,.4),{tone:"mid"}));
  for(let i=0;i<10;i++)o.push(S(k.slabOf({x:-27+i*8.8,y:-76.5,w:5.4,d:2,r:.4},9,9,P,2),{tone:"mid",crease:"none"}));
  o.push(S(k.slabOf({x:-34,y:-77.5,w:100,d:4,r:1},18,12,P,3,.5),{tone:"mid"}));
  o.push(D([-28,60].map(x=>at([x,-75.5,30])),{size:.6}));
  // power supply
  const PS={x:-188,y:-70,w:36,d:56,r:3};
  for(const[x,y]of k.corners(PS,6))o.push(S(k.cylinder(x,y,3,0,3,P,16),{tone:"lo"}));
  const seam=k.sideSeam(PS,33,P,5);
  o.push(S(k.slabOf(PS,3,35,P,5,.9),{tone:"mid",inner:L(seam,{tone:"faint"})}));
  o.push(L(k.planOutline({x:-183,y:-64,w:16,d:32,r:1.5},38,P,4),{tone:"mid"}),L([0,1,2].map(i=>k.planOutline({x:-180+i*4.2,y:-61,w:2,d:26,r:.9},38,P,3)).join(""),{tone:"lo"}));
  o.push(S(k.cylinder(-173,-23,6,38,5,P,32,.4),{tone:"mid"}),L(k.knurl(-173,-23,6,38,43,34,P),{tone:"lo"}),L(k.lineOnTop([-173,-23],[-168,-27],43,P),{tone:"hi",free:"end"}));
  o.push(L([-42,-28].map(y=>k.sideRing([-152,y,16],3.4,"x",P)+k.sideRing([-152,y,16],1.6,"x",P)).join(""),{tone:"mid"}));
  o.push(L(k.segment([-152,-62,27],[-152,-50,27],P)+k.segment([-152,-50,27],[-152,-50,12],P)+k.segment([-152,-50,12],[-152,-62,12],P)+k.segment([-152,-62,12],[-152,-62,27],P),{tone:"mid"}));
  o.push(D([22,17].map(z=>at([-152,-56,z])),{size:.9,tone:"hi"}));
  o.push(`<g class="lead">${cable([[-152,-42,16],[-145,-45,9],[-138,-54,2],[-124,-62,1.5],[-100,-66,1.5],[-76,-66,1.5],[-56,-60,1.5]],P)}${cable([[-152,-28,16],[-146,-27,8],[-140,-25,2],[-128,-22,1.5],[-116,-20,1.5]],P)}</g>`);
  // tank: far walls, buffer, platform, gel, near walls
  const T={x:-110,y:-58,w:240,d:122};
  o.push(S(k.slabOf({...T,r:4},0,4,P,5,.6),{tone:"mid"}));
  o.push(S(k.slabOf({x:T.x+1,y:T.y,w:T.w-2,d:6,r:1.4},4,16,P,3,.5),{tone:"mid"}));
  o.push(S(k.slabOf({x:T.x,y:T.y+1,w:6,d:T.d-2,r:1.4},4,16,P,3,.5),{tone:"mid"}));
  o.push(S(k.slabOf({x:-139,y:-47,w:30,d:98,r:1.6},16.5,3.5,P,3,.4),{tone:'mid'}));
  const liq={x:-104,y:-52,w:228,d:110,r:1};
  o.push(`<g class="liq">${S(k.slabOf(liq,4,10,P,3),{tone:"lo",crease:"none"})}</g>`);
  for(const x of[-101,121])o.push(L(k.segment([x,-51,14],[x,57,14],P),{tone:"hi"}),D([at([x,-51,14]),at([x,57,14])],{size:.9,tone:"hi"}));
  const pf={x:-97,y:-48,w:214,d:101,r:1.6};
  o.push(S(k.slabOf(pf,14,3,P,3,.4),{tone:"mid"}));
  const gel={x:-94,y:-46,w:208,d:96,r:1.4};
  o.push(`<g class="gel">${S(k.slabOf(gel,17,7,P,3,.6),{tone:"hi",crease:"lo"})}</g>`);
  o.push(L(k.onTop([[-88,-46],[-88,50]],G.top,P)+k.onTop([[-81.5,-46],[-81.5,50]],G.top,P),{tone:"faint"}));
  let w="";for(let i=0;i<10;i++)w+=k.planOutline({x:-87,y:G.ly(i)-3.2,w:4.2,d:6.4,r:.6},G.top,P,2);
  o.push(`<path class="well" d="${w}"/>`);
  o.push(`<g data-p="bands"></g><path data-p="ray"/><g data-p="hits"></g>`);
  // right wall, front wall, rails
  o.push(S(k.slabOf({x:T.x+T.w-6,y:T.y+1,w:6,d:T.d-2,r:1.4},4,16,P,3,.5),{tone:"mid"}));
  const FW={x:T.x+1,y:T.y+T.d-6,w:T.w-2,d:6,r:1.4};
  o.push(S(k.slabOf(FW,4,16,P,3,.5),{tone:"mid",inner:L(k.sideSeam(FW,8,P,3),{tone:"faint"})}));
  o.push(S(k.slabOf({x:-98,y:-57,w:218,d:4,r:.8},20,3,P,2,.3),{tone:"mid"}));
  o.push(S(k.slabOf({x:-98,y:59,w:218,d:4,r:.8},20,3,P,2,.3),{tone:"mid"}));
  for(const x of[-103,120])for(const y of[-58.5,57.5])o.push(S(k.slabOf({x,y,w:5,d:7,r:1},20,7,P,2,.3),{tone:"mid"}),D([at([x+2.5,y+3.5,27])],{size:.5}));
  // size ruler on the bench in front of the tank
  const R={x:X(243)-3,y:70,w:(243-186)*G.per+6,d:11,r:1};
  o.push(S(k.slabOf(R,0,1,P,3),{tone:"lo",crease:"none"}));
  let mi="",ma="";for(let s=187;s<=242;s++){const len=s%5===0?4:2.4;const g=k.segment([X(s),R.y,1],[X(s),R.y+len,1],P);s%5===0?ma+=g:mi+=g;}
  o.push(L(mi,{tone:"lo"}),L(ma,{tone:"mid"}));
  for(const s of[190,200,210,220,230,240])o.push(k.faceTextSvg(k.topMatrix([X(s)-6.8,79.7],1,P,"x"),`${s}`,{size:7.4,tone:"hi"}).replace("<text",`<text data-rul`));
  // sample tubes in a rack, front left
  const RK={x:-184,y:4,w:34,d:66,r:3};
  o.push(S(k.slabOf(RK,0,9,P,4,.7),{tone:"mid",inner:L(k.sideSeam(RK,5,P,4),{tone:"faint"})}));
  const tb=[];for(let i=0;i<10;i++)tb.push([-175.5+(i%2)*17,11+Math.floor(i/2)*13,i]);
  tb.sort((a,b)=>k.depthOf([a[0],a[1],0],P)-k.depthOf([b[0],b[1],0],P)).forEach(([x,y,i])=>o.push(`<g ${i===9?'class="smp"':''}>`,S(k.cylinder(x,y,4,9,6,P,20),{tone:"mid",crease:"none"}),S(k.cylinder(x,y,4.9,15,3.4,P,22,.3),{tone:i===9?"hi":"mid"}),L(k.ring(x,y,3,18.4,P,18),{tone:"lo"}),"</g>"));
  // lane names on a strip at the well end
  names.forEach((n,i)=>o.push(k.faceTextSvg(k.topMatrix([-136.5,G.ly(i)+2.9],20,P,"x"),n,{size:i===9?7.3:8,tone:"hi"}).replace("<text",`<text data-lane="${i}"`)));
  // reading bar on its rails
  const c=[];
  c.push(S(k.slabOf({x:7,y:-59,w:9,d:8,r:1},23,4,P,3,.4),{tone:"mid"}),S(k.slabOf({x:9,y:-57,w:5,d:4,r:.8},27,7,P,2),{tone:"mid"}));
  c.push(S(k.slabOf({x:9,y:57,w:5,d:6,r:.8},23,11,P,2),{tone:"mid"}));
  c.push(S(k.slabOf({x:8.5,y:-60,w:6,d:125,r:1.4},34,4,P,3,.5),{tone:"hi",lit:true}));
  c.push(S(k.cylinder(11.5,68,3.6,33,6,P,24,.3),{tone:"hi"}),L(k.knurl(11.5,68,3.6,33,39,20,P),{tone:"lo"}));
  for(let i=0;i<10;i++){const[cx,cy]=at([11.5,G.ly(i),38]);c.push(`<path class="lampr" d="${k.ring(11.5,G.ly(i),2.2,38,P,18)}Z" data-lamp="${i}"/>`);}
  o.push(`<g data-p="bar">${c.join("")}</g>`);
  return k.figureSvg({width:G.W,height:G.H,label:"A gel electrophoresis bench. Nine sugarcane cultivars and one sample run in ten lanes across a gel in a buffer tank. Each bright bar is a DNA fragment, placed by its size. A reading bar slides along the gel on two rails and lights a lamp above every lane that holds a fragment of the size under it.",body:o.join("")});}

/* ---------- figure 2: the seedling bench ---------- */
export const F={W:760,H:480};
const B={x:-172,y:-78,w:344,d:156,r:5};
export const P2=k.fitProjection([...k.boxCorners(B,-30,0),[-160,-70,30],[160,-70,30]],F.W,F.H,{pad:16,azimuth:62,elevation:46});
export const TR=[];for(let r=0;r<2;r++)for(let c=0;c<4;c++)TR.push({x:-162+c*82,y:-56+r*64,w:77,d:56,r:2.5});
export const plug=n=>{const t=TR[Math.floor(n/96)],m=n%96;return[t.x+5.5+(m%12)*6,t.y+7+Math.floor(m/12)*6];};
export function field(){const P=P2,at=p=>k.iso(p,P),o=[`<path class="iso-halo" d="${k.haloOf(B,-34,4,P)}"/>`];
  const legs=[[-160,-66],[0,-66],[160,-66],[-160,66],[0,66],[160,66]].sort((a,b)=>k.depthOf([...a,0],P)-k.depthOf([...b,0],P));
  for(const[x,y]of legs)o.push(S(k.cylinder(x,y,6,-34,2,P,22),{tone:"lo"}),S(k.slabOf({x:x-3,y:y-3,w:6,d:6,r:1},-32,24,P,3),{tone:"mid",crease:"none"}));
  o.push(S(k.slabOf({x:-157,y:64,w:314,d:4,r:.8},-26,4,P,2),{tone:"mid"}));
  o.push(S(k.slabOf(B,-8,8,P,6,1),{tone:"mid",inner:L(k.sideSeam(B,-4,P,6),{tone:"faint"})}));
  o.push(L(k.planOutline(k.insetPlan(B,3.5),0,P),{tone:"lo"}));
  const pipe=[];for(const x of[-150,-50,50,150])pipe.push(S(k.cylinder(x,-69,4,0,2,P,20),{tone:"mid"}),S(k.cylinder(x,-69,2,2,16,P,16),{tone:"mid",crease:"none"}));
  pipe.push(S(k.slabOf({x:-164,y:-71.5,w:328,d:5,r:2.2},18,5,P,4,.4),{tone:"mid"}));
  for(let i=0;i<8;i++)pipe.push(S(k.cylinder(-143+i*41,-69,2.8,23,2.4,P,16),{tone:"mid"}));
  pipe.push(S(k.cylinder(166,-69,4.6,16,9,P,24,.4),{tone:"mid"}),L(k.knurl(166,-69,4.6,16,25,22,P),{tone:"lo"}));
  o.push(...pipe);
  TR.forEach((t,i)=>{o.push(S(k.slabOf(t,0,5,P,3,.5),{tone:"mid",inner:L(k.sideSeam(t,3.4,P,3),{tone:"faint"})}));
    let d="";for(let m=0;m<96;m++){const[x,y]=plug(i*96+m);d+=k.planOutline({x:x-2,y:y-2,w:4,d:4,r:.9},5,P,1);}
    o.push(`<path class="plug" d="${d}"/>`,`<g data-tray="${i}"></g>`);
    o.push(S(k.slabOf({x:t.x+t.w-11,y:t.y+t.d-1.6,w:7,d:1.4,r:.3},4,8,P,1),{tone:"hi",crease:"none"}));});
  return k.figureSvg({width:F.W,height:F.H,label:"A greenhouse bench with eight trays of 96 plugs under a watering pipe. Filled plugs hold seedlings from the cross; the few that carry every wanted allele stand taller and are coloured.",body:o.join("")});}
