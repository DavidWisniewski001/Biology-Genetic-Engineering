// Pure model of the bench. Everything the page shows comes from here.
export const SIZES=[199,204,209,211,213,219,224,227,238];
export const TABLE={ // Table 9.1, marker SMC371CG
Q110:[199,204,209,211,224,227],Q117:[199,209,211,213,227],Q120:[209,211,213,224,227],
Q121:[199,209,211,213,224,238],Q124:[199,204,209,238],Q135:[209,211,213,224],
Q136:[204,209,211,213,227],Q137:[199,204,209,211],Q138:[199,209,211,213,219]};
export const NAMES=Object.keys(TABLE);
// lane-to-lane variation, fixed so that every run of the lesson is the same
export const TAIL=[.15,.3,.7,.2,.35,.8,.25,.1,.65,.75]; // share of product with an extra A when tailing is uneven
export const SLIP=[.9,1.1,.85,1.15,1,.8,1.2,.95,1.05,1.25]; // stutter relative to the slider
export function peaks(sizes,lane,s){
  const m=new Map(),add=(x,h)=>h>.004&&m.set(x,(m.get(x)||0)+h);
  const a=s.tail==='none'?0:s.tail==='all'?1:TAIL[lane], st=Math.min(.95,s.stutter*SLIP[lane]);
  for(const x of sizes)for(let j=0;j<4;j++){const h=st**j;if(j&&!st)break;add(x-2*j,h*(1-a));add(x-2*j+1,h*a);}
  const off=lane===9?-(s.offset||0)+(s.correct||0):0;
  return [...m].map(([x,h])=>({x:x+off,h})).sort((p,q)=>p.x-q.x);
}
export function bands(pk,res){ // peaks closer than the gel can resolve run together
  const out=[];
  for(const p of pk){const l=out.at(-1);if(l&&p.x-l.hi<res-1e-9){l.parts.push(p);l.hi=p.x;}else out.push({parts:[p],hi:p.x});}
  return out.map(b=>{const h=b.parts.reduce((t,p)=>t+p.h,0);return{x:Math.round(b.parts.reduce((t,p)=>t+p.x*p.h,0)/h),h:Math.max(...b.parts.map(p=>p.h)),lo:b.parts[0].x,hi:b.hi}});
}
export function call(bs,th){const top=Math.max(...bs.map(b=>b.h));return bs.filter(b=>b.h>=th*top-1e-9).map(b=>b.x);}
export function lane(sizes,i,s){const pk=peaks(sizes,i,s),b=bands(pk,s.res);return{pk,b,calls:call(b,s.th)};}
// two bands closer than the gel resolves cannot be told apart, so they count as the same band
export function shared(A,B,res){const used=new Set();let a=0;
  for(const x of A){let bi=-1;B.forEach((y,i)=>{if(!used.has(i)&&Math.abs(x-y)<res-1e-9&&(bi<0||Math.abs(x-y)<Math.abs(x-B[bi])))bi=i;});if(bi>=0){used.add(bi);a++;}}
  return a;}
export const equal=(A,B,res)=>A.length===B.length&&shared(A,B,res)===A.length;
export function classes(all,res){const u=[...new Set(all)].sort((p,q)=>p-q),o=[];for(const x of u)if(!o.length||x-o.at(-1)>=res-1e-9)o.push(x);return o;}
export function sim(A,B,kind,N,res=1){const a=shared(A,B,res),b=A.length-a,c=B.length-a,d=Math.max(0,N-a-b-c);
  return kind==='dice'?2*a/(2*a+b+c):kind==='jaccard'?a/(a+b+c):(a+d)/(a+b+c+d);}
export function run(s){
  const truth=[...NAMES.map(n=>TABLE[n]),TABLE[s.unknown]];
  const lanes=truth.map((t,i)=>lane(t,i,s)),refs=lanes.slice(0,9),u=lanes[9];
  const twins=refs.map((l,i)=>NAMES.filter((_,j)=>j!==i&&equal(l.calls,refs[j].calls,s.res)));
  const apart=twins.filter(t=>!t.length).length;
  // a call is right when it is one true size (or that size + 1 when every product carries the A)
  const sh=s.tail==='all'?1:0;let ok=0,n=0,pk=0,bn=0,tr=0;
  lanes.forEach((l,i)=>{const T=truth[i].map(x=>x+sh);tr+=T.length;pk+=l.pk.filter(p=>p.h>=.05).length;bn+=l.b.filter(p=>p.h>=.05).length;
    const calls=i===9?l.calls.map(x=>x+(s.offset||0)-(s.correct||0)):l.calls;
    const solo=l.b.filter(b=>l.calls.includes(b.x));
    const good=calls.filter((x,j)=>T.includes(x)&&T.filter(t=>{const o=i===9?-(s.offset||0)+(s.correct||0):0;return t+o>=solo[j].lo&&t+o<=solo[j].hi;}).length===1&&!(i===9&&s.offset!==s.correct)).length;
    ok+=good;n+=new Set([...calls,...T]).size;});
  const uni=classes(lanes.flatMap(l=>l.calls),s.res);
  const same=NAMES.filter((_,i)=>equal(refs[i].calls,u.calls,s.res));
  const score=NAMES.map((nm,i)=>({nm,v:sim(refs[i].calls,u.calls,'dice',uni.length,s.res)})).sort((a,b)=>b.v-a.v);
  return{lanes,apart,twins,acc:ok/n,uni,same,score,peaks:pk,bands:bn,truth:tr};
}
export function upgma(names,D){ // average linkage on similarity
  let cl=names.map((n,i)=>({n,ids:[i],h:1}));
  while(cl.length>1){let best=[-1,0,1];
    for(let i=0;i<cl.length;i++)for(let j=i+1;j<cl.length;j++){let t=0;for(const a of cl[i].ids)for(const b of cl[j].ids)t+=D[a][b];t/=cl[i].ids.length*cl[j].ids.length;if(t>best[0]+1e-12)best=[t,i,j];}
    const[h,i,j]=best,m={kids:[cl[i],cl[j]],ids:[...cl[i].ids,...cl[j].ids],h};cl=cl.filter((_,k)=>k!==i&&k!==j);cl.push(m);}
  return cl[0];
}
// Chapter 20: Silverstar x Frame
export function wanted({genes,pop,link,r}){ // genes: chosen loci
  const arm=genes.filter(g=>['Sr9','Yr7','Lr13'].includes(g)).length,rest=genes.filter(g=>!['Sr9','Yr7','Lr13','Rht'].includes(g)).length;
  const step=link==='coupling'?1-r:link==='repulsion'?r:.5;
  let g=.5**rest*(arm?.5*step**(arm-1):1);
  const h=genes.includes('Rht');
  return pop==='dh'?g*(h?.5:1):g*g*(h?1/8:1);
}
export const plants=(q,p)=>q>=1?1:Math.ceil(Math.log(1-p)/Math.log1p(-q)-1e-9);
