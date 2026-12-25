// Pure models for the marker lab, the seed collection and the outbreeding field.
export const LIB={ // share kept at each stage: clone has a repeat, a primer pair fits, the marker differs between plants
 plain:[.002,.30,.35], beads:[29/48,.30,.35], rye:[859/1853,366/859,.81*.67], wheat:[29/48,11/29,3/11]};
export const funnel=(k,n)=>{const r=LIB[k],a=n*r[0],b=a*r[1];return{rep:a,pair:b,use:b*r[2]};};
export const clonesFor=(k,want)=>Math.ceil(want/LIB[k].reduce((a,b)=>a*b));
export const REL={subgenus:[.898,.783],genus:[.764,.860],alliance:[.454,.504],family:[.352,.584]}; // Table 14.3
export const borrow=(k,n)=>({amp:n*REL[k][0],use:n*REL[k][0]*REL[k][1]});
// Table 15.1: tested, worked, then how many separate cultivars, species, genera
export const EST={utr5:{share:.606,t:8,w:4,C:2,S:3,G:1},cds:{share:.242,t:4,w:3,C:1,S:2,G:2},utr3:{share:.152,t:4,w:3,C:3,S:3,G:1}};
export const est=(reg,lev,n)=>{const e=EST[reg],r=n*.025,h=r*e.share;return{rep:r,here:h,work:h*e.w/e.t,use:h*e.w/e.t*e[lev]/e.w,hit:e[lev],of:e.w};};
export const dna=(a,b)=>({conc:50*a,ratio:a/b,pure:Math.abs(a/b-1.8)<=.1001});
// one primer must land twice, facing itself, within 2,000 bp
export const primer=(Mb,n)=>{const G=Mb*1e6;return{sites:2*G/4**n,frag:G*2000/16**n};};
export const POS=[57,130,165,232,236,274,374];
export const GLB=[['H_4','TTATT-C'],['H_3','TTATT-C'],['H_1','TTATT-C'],['E_2','TTATT-C'],['B73','TTATT-C'],['MO17','CTACCDC'],['B_1','CTACCDC'],['H60','CCTTTDT']]; // Table 12.1
export const haplo=on=>{const k=GLB.map(([,s])=>on.map(i=>s[i]).join(''));const u=[...new Set(k)];return{of:k.map(x=>u.indexOf(x)),n:on.length?u.length:1};};
export const chip=(tiles,win,str)=>{const per=win*str*2*2;return{per,snps:Math.floor(tiles/per)};};
export const STEM={5:57.5,6:62.5,7:67.5};
export const beacon=(ta,stem)=>{const d=STEM[stem]-ta;return{d,state:d<7?'open':d>10?'shut':'good'};};
// collections
export const freqs=(k,top)=>k===1?[1]:[top,...Array(k-1).fill((1-top)/(k-1))];
export const nei=f=>1-f.reduce((a,p)=>a+p*p,0);
export const spread=(f,n)=>{const c=f.map(p=>Math.max(1,Math.floor(p*n)));let i=0;while(c.reduce((a,b)=>a+b)<n)c[i++%c.length?i%c.length:0]++;while(c.reduce((a,b)=>a+b)>n)c[c.indexOf(Math.max(...c))]--;return c;};
export const FAM=[30,14,8,5,3];
const lnC=(n,k)=>{let s=0;for(let i=0;i<k;i++)s+=Math.log((n-i)/(k-i));return s;};
export const found=(n,how)=>how==='group'?Math.min(n,5):FAM.reduce((a,s)=>a+1-(n>60-s?0:Math.exp(lnC(60-s,n)-lnC(60,n))),0);
export const AMOVA={catch:[4.75,4.23,91.02,3],state:[11.02,4.34,84.64,2],nsw:[.97,4.07,94.96,9]}; // Table 7.2
export const captured=(k,S,Tr)=>{const[g,s,w,G]=AMOVA[k];return g*(1-1/Math.min(S,G))+s*(1-1/S)+w*(1-1/(S*Tr));};
export const WMC={ // Table 10.4
 144:{hex:[135,137,139],A:[135,137],B:[135,137],D:[135,137]},141:{hex:[78,80,84,94,96,98],A:[78,80,94,96,98,102],B:[80,92],D:[80,82,88,102]},
 136:{hex:[183,189,195],A:[183],B:[178,183,190],D:[188,204,208,210]},146:{hex:[191,195,199,203,207,209],A:[191,199,205],B:[205],D:[195]}};
export const fresh=(sp,ms)=>ms.map(m=>[m,WMC[m][sp].filter(x=>!WMC[m].hex.includes(x))]);
export const LOC={'5D':189,'5B':195};
export const nulli=c=>[183,189,195].filter(x=>x!==LOC[c]);
export const MK={rflp:{per:595/76,gd:.204,name:'RFLP',max:76},aflp:{per:243/5,gd:.234,name:'AFLP',max:12}};
export const lines=(k,n)=>{const b=MK[k].per*n;return{bands:b,typical:b*MK[k].gd,close:b*(k==='rflp'?.028:.027),split:1-(1-(k==='rflp'?.028:.027))**b};};
// outbreeding crops
export const caught=(p,n)=>1-(1-p)**(2*n);
export const bulk=(f,k)=>{const need=Math.ceil(.2*k-1e-9);let s=0,c=(1-f)**k;for(let i=0;i<need;i++){s+=c;c*=(k-i)/(i+1)*f/(1-f);}return 1-s;};
