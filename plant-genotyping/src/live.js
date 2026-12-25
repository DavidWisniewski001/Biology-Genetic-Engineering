/* ----- language ----- */
const LG=['en','tl','es','pt'],LOC={en:'en-US',tl:'en-US',es:'es-MX',pt:'pt-BR'};let lang='en';
const T=(s,...a)=>{const d=I.D[s];return(lang==='en'||!d?s:d[LG.indexOf(lang)-1]).replace(/\{(\d)\}/g,(_,i)=>a[i]);};
const nd=(v,d=0)=>Number(v).toLocaleString(LOC[lang],{minimumFractionDigits:d,maximumFractionDigits:d});
const O=new WeakMap(),norm=s=>s.replace(/\s+/g,' ').trim();
function tr(root){ // fixed text: swap each text node and label for its translation, keeping the English to go back to
 const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){if(/SCRIPT|STYLE/.test(n.parentNode.nodeName))continue;const o=O.get(n)??norm(n.data);if(I.D[o]){O.set(n,o);const t=T(o);if(n.data!==t)n.data=t;}}
 for(const e of root.querySelectorAll('[aria-label]')){const o=O.get(e)??e.getAttribute('aria-label');if(I.D[o]){O.set(e,o);e.setAttribute('aria-label',T(o));}}}
const $=i=>document.getElementById(i),q=(s,r=document)=>r.querySelector(s),qa=(s,r=document)=>[...r.querySelectorAll(s)];
const {P1,P2,G,TR}=C,X=s=>G.x0+(G.max-s)*G.per,N=[...M.NAMES,'Sample'];
const still=matchMedia('(prefers-reduced-motion: reduce)'),pct=v=>nd(v*100)+(lang==='es'?' %':'%'),nf=n=>nd(n),nam=n=>n==='Sample'?T('Sample'):n;
const CLEAN={res:1,stutter:0,tail:'none',th:.3,offset:0,correct:0};
const S0={p:1,...CLEAN,unknown:'Q121',ans:{},lane:7,size:211,m:1,pr:.3,coef:'dice',i:'Q137',j:'Q110',
 genes:['Sr9','Yr7','Lr13','Lr1','GluD1','GluD3','Rht'],pop:'dh',link:'free',r:.1,conf:.95,tally:[0,0],
 sum:{snp:[2500,40],ssr:[16,440],err:[5000,100,1],rep:[30,10]}};
let S=structuredClone(S0),R;
const hidden=()=>S.p===1&&!S.ans[1];

/* ----- controls ----- */
const seg=(id,lab,opts)=>`<div><span class="lab" id="l-${id}">${lab}</span><div class="btns" role="group" aria-labelledby="l-${id}" data-seg="${id}">${opts.map(([v,t])=>`<button type="button" id="${id}-${String(v).replace('.','')}" data-v="${v}">${t}</button>`).join('')}</div></div>`;
const rng=(id,lab,a,b,s)=>`<div><div class="row"><label for="c-${id}">${lab}</label><output id="o-${id}"></output></div><input type="range" id="c-${id}" data-rng="${id}" min="${a}" max="${b}" step="${s}"></div>`;
const CT={
 res:()=>seg('res','Gel',[[1,'Denaturing gel, 1 bp'],[3,'MetaPhor agarose, 3 bp'],[8,'Standard agarose, 8 bp']]),
 tail:()=>seg('tail','Extra A on the copies',[['uneven','Left uneven'],['none','Trimmed with T4 polymerase'],['all','Forced on all (pigtail primer)']]),
 stutter:()=>rng('stutter','Stutter, share of the true peak',0,.7,.05),
 th:()=>rng('th','Calling line, share of the tallest peak',.05,.9,.05),
 offset:()=>rng('offset','Capillary reads short by',0,6,1),
 correct:()=>rng('correct','Correction added back',0,6,1),
 unknown:()=>`<div><label for="c-unk">Plant in the sample lane</label><select id="c-unk">${M.NAMES.map(n=>`<option>${n}</option>`).join('')}</select></div>`,
 m:()=>rng('m','Markers that match',1,20,1),
 pr:()=>rng('pr','Chance a different plant matches at one marker',.05,.95,.05)};
const FMT={stutter:v=>pct(v),th:v=>pct(v),offset:v=>v+' '+T('bp'),correct:v=>v+' '+T('bp'),m:v=>v,pr:v=>pct(v),r:v=>pct(v),conf:v=>nd(v*100,v>.99?1:0)+(lang==='es'?' %':'%')};

/* ----- problems ----- */
const PR={
1:{t:'Name the sample',q:'The orange lane holds one of the nine cultivars. Slide the bar along the gel and match its bands. Which cultivar is it?',set:{unknown:'Q121'},ops:M.NAMES,ok:'Q121',ctl:[],
 yes:'Q121. It shares 238 bp only with Q124, and Q124 has no 211, 213 or 224. Sugarcane carries many copies of each chromosome, so one marker can show four to six alleles and give all nine cultivars their own pattern.',
 no:a=>{const A=M.TABLE[a],B=M.TABLE.Q121,x=B.filter(v=>!A.includes(v)),y=A.filter(v=>!B.includes(v));return[T('Not {0}.',a),x.length?T('The sample has {0} bp and {1} does not.',x.join(', '),a):'',y.length?T('{1} has {0} bp and the sample does not.',y.join(', '),a):''].filter(Boolean).join(' ')},src:'Chapter 9, Table 9.1, p. 138'},
2:{t:'A cheaper gel',q:'MetaPhor agarose is easier to run, but it only separates fragments 3 bp or more apart. Which alleles will run together?',set:{unknown:'Q124'},ops:['199 and 204','209, 211 and 213','224 and 227'],ok:'209, 211 and 213',ctl:['res'],go:{res:3},
 yes:'Right: they sit 2 bp apart, so the gel shows one thick bar. Now try standard agarose and watch how many cultivars stay distinct.',
 no:a=>a==='199 and 204'?'Those are 5 bp apart, which this gel can just separate. Look for a smaller gap.':'Those are exactly 3 bp apart, which this gel can just separate. Look for a smaller gap.',src:'Chapter 2, p. 16. The 8 bp limit is this lesson’s assumption.'},
3:{t:'The extra A',q:'The sample is a true Q137, yet the bench finds no match. The gel separates single bases and the plant was labelled correctly. What went wrong?',set:{unknown:'Q137',tail:'uneven',lane:7},ops:['The sample mutated','The copying enzyme added a base','The gel ran too long'],ok:'The copying enzyme added a base',ctl:['tail'],
 yes:'Taq polymerase often adds one extra A to the end of a copy. Some lanes got it on most copies and some did not, so the same allele reads 1 bp apart. Fix it: trim every A, or force it onto every copy. Either works, because what matters is that all lanes agree.',
 no:()=>'Compare the sample with Q137 in the trace. Every peak is moved by exactly 1 bp, and has a smaller twin beside it.',src:'Chapter 2, p. 17, and chapter 17, pp. 252–253'},
4:{t:'Stutter',q:'The enzyme also slips on two-base repeats and leaves shorter ghost copies, 2 bp apart. Move the calling line until every call is right.',set:{unknown:'Q137',stutter:.35,th:.2,lane:7},ops:[],ctl:['th','stutter'],goal:r=>r.acc>.999&&S.stutter>=.3,
 yes:'Every call is right. The line is above the ghosts and below the real peaks. Now raise the stutter to 50%: no line works, because some ghosts are taller than some real alleles. The book’s cure is a marker with three-base repeats, which may vary less between plants.',
 hint:()=>S.stutter<.3?'With little stutter there is nothing to solve. Set stutter back to 35%.':S.stutter>.4?'At this much stutter, ghosts and real peaks overlap in height, so no line gets every call right.':R.acc<.6?'Ghost peaks are being called as alleles. Raise the line.':S.th>.6?'Real peaks are now being missed. Lower the line.':'Closer. A few ghosts are still called.',src:'Chapter 2, pp. 16–17, and chapter 17, pp. 254–255'},
5:{t:'Two labs, two machines',q:'Your lab ran the sample on a capillary machine. The reference lanes came from a slab gel. The capillary reads short, so Q137 matches nothing. Sequencing shows that the sample’s band at 204 is really 209 bp. Set the correction.',set:{unknown:'Q137',offset:5,correct:0,lane:7},ops:[],ctl:['correct','offset'],goal:r=>S.offset>1&&S.offset===S.correct,
 yes:'Matched. One sequenced allele gave the correction for all of them. The book reports 14 of 19 wheat markers reading 2 to 6 bp short on the capillary machine. Labs that share data can also use allele names in place of sizes.',
 hint:()=>S.offset<2?'Set the capillary error back to 2 bp or more.':S.correct>S.offset?'Too far. The sample is now to the left of its reference.':T('The sample still reads {0} bp short.',S.offset-S.correct),src:'Chapter 17, pp. 256–257'},
6:{t:'Can you prove it is the same?',q:'A nursery says its cane is Q137. Every band of the sample matches Q137. Does that prove the two plants are the same variety?',set:{unknown:'Q137',lane:7,m:1,pr:.3},ops:['Yes, all bands match','No, it only makes it likely'],ok:'No, it only makes it likely',ctl:['m','pr','unknown'],
 yes:'One different band proves two plants differ. No number of matching bands proves they are the same, short of reading the whole genome. More markers only shrink the chance of a lucky match, and it shrinks slowly in crops with a narrow genetic base. Put Q110 in the sample lane to see a case that one marker settles.',
 no:()=>'A close relative could share all these bands and differ somewhere this marker does not look.',src:'Chapter 18, p. 268. The chance per marker is yours to set.'},
7:{t:'Free bench',q:'Every control at once. Break the system in two places and see which fault hides the other: a coarse gel, for one, hides the extra A.',set:{},ops:[],ctl:['res','tail','stutter','th','offset','correct','unknown'],src:'Settings carry over from the last problem you opened.'}};

function open(p){S.p=p;if(p<7)Object.assign(S,CLEAN,PR[p].set);if(S.ans[p]===PR[p].ok&&PR[p].go)Object.assign(S,PR[p].go);panel();draw();}
function panel(){const p=PR[S.p];
 $('tabs').innerHTML=Object.keys(PR).map(k=>`<button type="button" id="t-${k}" data-p="${k}" aria-pressed="${+k===S.p}" class="${solved(k)?'done':''}" aria-label="${k<7?T('Problem {0}: {1}',k,T(PR[k].t)):T(PR[k].t)}${solved(k)?T(', solved'):''}">${k<7?k:T('Free bench')}</button>`).join('');
 $('pt').textContent=T(p.t);$('pq').textContent=T(p.q);$('ps').textContent=T(p.src);
 $('pa').innerHTML=p.ops.map((o,i)=>`<button type="button" id="a-${i}" data-a="${o}">${T(o)}</button>`).join('');$('pa').hidden=!p.ops.length;
 $('ctl').innerHTML=p.ctl.map(c=>CT[c]()).join('');$('ctl').hidden=!p.ctl.length;tr($('ctl'));sync();}
const solved=k=>PR[k].ok?S.ans[k]===PR[k].ok:!!S.ans[k];
function sync(){qa('[data-seg]').forEach(g=>qa('button',g).forEach(b=>b.setAttribute('aria-pressed',String(S[g.dataset.seg])===b.dataset.v)));
 qa('[data-rng]').forEach(e=>{const k=e.dataset.rng;if(+e.value!==S[k])e.value=S[k];const o=$('o-'+k);if(o)o.textContent=FMT[k](S[k]);});if($('c-unk'))$('c-unk').value=S.unknown;}
function feedback(){const p=PR[S.p],a=S.ans[S.p];
 qa('#pa button').forEach(b=>{b.className=b.dataset.a===a?(a===p.ok?'ok':'no'):''});
 let t='';if(p.goal){if(p.goal(R)&&!a){S.ans[S.p]=1;const b=$('t-'+S.p);b.classList.add('done');b.setAttribute('aria-label',b.getAttribute('aria-label')+T(', solved'));}t=T(p.goal(R)?p.yes:p.hint());}
 else if(a)t=T(a===p.ok?p.yes:p.no(a));
 if(S.p===6){const c=S.pr**S.m;t+=(t?' ':'')+(R.same.includes('Q137')?T('With these settings, 1 unrelated plant in {0} would match by luck.',c>.1?nd(1/c,1):nf(1/c)):T('The sample differs from Q137, so it is not Q137. No sum is needed.'));}
 if($('fb').textContent!==t)$('fb').textContent=t;}

/* ----- figure 1 ----- */
const svg1=q('#stage svg'),gB=q('[data-p=bands]',svg1),ray=q('[data-p=ray]',svg1),hits=q('[data-p=hits]',svg1),bar=q('[data-p=bar]',svg1),lamps=qa('[data-lamp]',svg1);
const quad=(a,b,y,w)=>K.onTop([[a,y-w],[b,y-w],[b,y+w],[a,y+w]],G.top,P1,true);
hits.innerHTML=N.map((n,i)=>`<path data-l="${i}" d="${quad(-89,112,G.ly(i),4.6)}"/>`).join('');
let pos=X(211),want=pos,raf=0,last=0,tour=!still.matches,clock=0,seen=false;
function gel(){const w=.42+S.res*.17;let h='';
 R.lanes.forEach((l,i)=>l.b.forEach(b=>{if(b.h<.04)return;const on=l.calls.includes(b.x),a=Math.max(-81,X(b.hi)-w*G.per),z=Math.min(113.4,X(b.lo)+w*G.per);if(z<=a)return;h+=`<path class="bd${i===9?' s':''}${on?'':' off'}" d="${quad(a,z,G.ly(i),G.lw)}"${on?` style="opacity:${Math.min(1,.45+.55*Math.min(1,b.h)).toFixed(2)}"`:''}/>`;}));gB.innerHTML=h;}
const under=s=>R.lanes.map(l=>l.b.some(b=>l.calls.includes(b.x)&&s>=b.lo-(S.res>1?S.res*.2:0)-.45&&s<=b.hi+(S.res>1?S.res*.2:0)+.45));
function place(){const s=G.max-(pos-G.x0)/G.per;bar.setAttribute('transform',K.translateAlong(P1,[pos,0,0]));ray.setAttribute('d',K.segment([pos,-46,G.top],[pos,50,G.top],P1));
 const u=under(s);lamps.forEach((e,i)=>e.setAttribute('class','lampr'+(u[i]?' lit':'')+(i===9?' s':'')));
 const r=Math.round(s),n=u.slice(0,9).filter(Boolean).length,w=T(u[9]?'{0} of 9 cultivars, and the sample':'{0} of 9 cultivars',n),t=`${r} ${T('bp')}: ${w}`;
 if($('rd').dataset.t!==t){$('rd').dataset.t=t;$('rd').innerHTML=`<b>${r} ${T('bp')}</b> ${w}`;$('stage').setAttribute('aria-valuenow',r);$('stage').setAttribute('aria-valuetext',t);}}
function tick(now){const dt=last?Math.min(.05,(now-last)/1000):.016;last=now;if(tour){clock+=dt;want=X(M.SIZES[Math.floor(clock/2.4)%9]);}
 pos=still.matches?want:pos+(want-pos)*(1-Math.exp(-dt/.16));if(Math.abs(want-pos)<.03)pos=want;place();raf=seen&&(tour||pos!==want)?requestAnimationFrame(tick):0;}
const go=()=>{if(!raf&&seen){last=0;raf=requestAnimationFrame(tick);}};
new IntersectionObserver(e=>{seen=e.at(-1).isIntersecting;go();}).observe($('stage'));
const inv=(()=>{const o=K.iso([0,0,G.top],P1),a=K.iso([1,0,G.top],P1).map((v,i)=>v-o[i]),b=K.iso([0,1,G.top],P1).map((v,i)=>v-o[i]),D=a[0]*b[1]-a[1]*b[0];return(u,v)=>{u-=o[0];v-=o[1];return[(u*b[1]-v*b[0])/D,(v*a[0]-u*a[1])/D];};})();
const floor=e=>{const r=svg1.getBoundingClientRect();return inv((e.clientX-r.left)*G.W/r.width,(e.clientY-r.top)*G.H/r.height);};
const slide=x=>{tour=false;want=Math.max(X(242),Math.min(X(188),x));S.size=Math.round(G.max-(want-G.x0)/G.per);go();};
let down=null;const st=$('stage');
st.addEventListener('pointerdown',e=>{down=[e.clientX,e.clientY];const[x]=floor(e);slide(x);});
st.addEventListener('pointermove',e=>{if(e.pointerType==='mouse'||down)slide(floor(e)[0]);});
addEventListener('pointerup',e=>{if(down&&st.contains(e.target)&&Math.hypot(e.clientX-down[0],e.clientY-down[1])<8){const i=Math.round((floor(e)[1]+40)/9.2);if(i>=0&&i<9){S.lane=i;$('cmp').value=N[i];draw();}}down=null;});
addEventListener('pointercancel',()=>down=null);
st.addEventListener('keydown',e=>{const s=Math.round(G.max-(want-G.x0)/G.per),d={ArrowRight:-1,ArrowDown:-1,ArrowLeft:1,ArrowUp:1}[e.key];if(e.key==='Home')slide(X(242));else if(e.key==='End')slide(X(188));else if(d)slide(X(s+d));else return;e.preventDefault();});

/* ----- the chain ----- */
const big=n=>n>1e6?T('over 1 million'):nf(n);
const need=acc=>{const g=S.genes.length;return M.plants(M.wanted(S)*acc**g,S.conf);};
function chain(){const c=M.run({...S,...CLEAN}),v=r=>hidden()?T('You decide'):r.same.length===1?r.same[0]:r.same.length>2?T('{0} possible',r.same.length):r.same.length?r.same.join(T(' or ')):T('No match');
 const it=[[T('Peaks after copying'),nf(R.peaks),R.peaks!==c.peaks,T('{0} are real alleles',c.peaks)],
 [T('Bands the gel shows'),nf(R.bands),R.bands!==c.bands,T('{0} in a clean run',c.bands)],
 [T('Alleles called right'),pct(R.acc),R.acc<.999,T('{0} in a clean run',pct(1))],
 [T('Cultivars told apart'),T('{0} of 9',R.apart),R.apart<9,T('{0} in a clean run',T('{0} of 9',9))],
 [T('Verdict on the sample'),v(R),!hidden()&&v(R)!==v(c),hidden()?T('read the orange lane'):T('truth: {0}',S.unknown)],
 [T('Wheat seedlings to grow'),S.genes.length?big(need(R.acc)):'1',need(R.acc)!==need(1),T('{0} with clean calls',big(need(1)))]];
 $('chain').innerHTML=it.map(([n,x,ch,w])=>`<li class="${ch?'ch':''}"><span class="n">${n}</span><span class="v">${x}</span><span class="w">${w}</span></li>`).join('');}

/* ----- traces ----- */
function trace(){const el=$('trace'),W=Math.max(320,el.clientWidth||900),narrow=W<600,H=330,L=narrow?8:16,rr=8,x=s=>L+(243-s)/(243-186)*(W-L-rr);el.setAttribute('viewBox',`0 0 ${W} ${H}`);
 const sg=S.res===1?.32:S.res===3?1.15:3,row=(i,y0,c,nm)=>{const l=R.lanes[i],ys=[];let top=0;for(let s=186;s<=243;s+=.1){let v=0;for(const p of l.pk)v+=p.h*Math.exp(-((s-p.x)**2)/(2*sg*sg));ys.push([s,v]);}top=Math.max(...ys.map(p=>p[1]));
  const ref=Math.max(...l.b.map(b=>b.h)),h=74,Y=v=>y0-v/top*h,ty=y0-S.th*h;
  let o=`<path d="M${x(186)},${y0}${ys.map(p=>`L${x(p[0]).toFixed(1)},${Y(p[1]).toFixed(1)}`).join('')}L${x(243)},${y0}Z" fill="${c}" fill-opacity=".28" stroke="${c}" stroke-width="1.6"/>`;
  o+=S.res===1?`<path d="M${L},${ty}H${W-rr}" stroke="var(--ink)" stroke-dasharray="5 4" opacity=".7"/>`:'';
  o+=`<text x="${L}" y="${y0-h-46}" font-weight="650" font-size="16">${nm}</text>`;
  const rows=[1e9,1e9,1e9];l.b.filter(b=>l.calls.includes(b.x)).sort((a,b)=>a.x-b.x).forEach(b=>{const px=x((b.lo+b.hi)/2),k=rows.findIndex(v=>v-px>=26);if(k<0)return;rows[k]=px;const yt=y0-h-5-13*k;if(k)o+=`<path d="M${px},${yt+3}V${y0-h}" stroke="var(--rule)"/>`;o+=`<text x="${px}" y="${yt}" text-anchor="middle" font-size="13">${b.x}</text>`;});return o;};
 let ax='';for(let s=190;s<=240;s+=10)ax+=`<path d="M${x(s)},302v6" stroke="var(--soft)"/><text x="${x(s)}" y="322" text-anchor="middle" class="m">${s}${s===240?' '+T('bp'):''}</text>`;
 const nm=N[S.lane];el.innerHTML=row(S.lane,138,'var(--soft)',nm)+`<path d="M${L},138H${W-rr}" stroke="var(--rule)"/>`+row(9,302,'var(--hot)',T('Sample'))+`<path d="M${L},302H${W-rr}" stroke="var(--soft)"/>`+ax;
 const A=R.lanes[S.lane].calls,B=R.lanes[9].calls,a=M.shared(A,B,S.res);
 $('tr').textContent=M.equal(A,B,S.res)?A.length===1?T('The software writes down the same single allele for both lanes, so it reports a match.'):T('The software writes down the same {0} alleles for both lanes, so it reports a match.',A.length):T('The software writes down {0} alleles for {1} and {2} for the sample. {3} agree.',A.length,nm,B.length,a);}

/* ----- similarity ----- */
const CF={dice:['Dice (Nei and Li)','2a ÷ (2a + b + c)'],jaccard:['Jaccard','a ÷ (a + b + c)'],sm:['Simple matching','(a + d) ÷ (a + b + c + d)']};
function alike(){const res=S.res,A=R.lanes[N.indexOf(S.i)].calls,B=R.lanes[N.indexOf(S.j)].calls,refs=R.lanes.slice(0,9).map(l=>l.calls),n=M.classes(refs.flat(),res).length,a=M.shared(A,B,res),b=A.length-a,c=B.length-a,d=Math.max(0,n-a-b-c);
 $('abcd').innerHTML=[['a',T('bands in both'),a],['b',T('only in {0}',S.i),b],['c',T('only in {0}',S.j),c],['d',T('seen in other lanes, absent from both'),d]].map(r=>`<tr><th scope="row" style="text-align:start;width:2em;padding:6px 0">${r[0]}</th><td>${r[1]}</td><td style="text-align:end;font-weight:650">${r[2]}</td></tr>`).join('');
 qa('#coef button').forEach(e=>e.setAttribute('aria-pressed',e.dataset.v===S.coef));$('fx').textContent=T('Similarity = {0}',CF[S.coef][1]);
 S.want=M.sim(A,B,S.coef,n,res);
 const D=refs.map(p=>refs.map(r=>M.sim(p,r,S.coef,n,res))),t=M.upgma(M.NAMES,D);
 const el=$('tree'),W=Math.max(300,el.clientWidth||640),H=340,lo=Math.floor(t.h*10)/10,x=v=>10+(v-lo)/(1-lo||1)*(W-80);let y=22,o='';
 const w=n=>{if(!n.kids){const r={y,x:x(1)};const hot=n.n===S.i||n.n===S.j;o+=`<text x="${x(1)+8}" y="${y+5}" ${hot?'font-weight="700" style="fill:var(--hot)"':''}>${n.n}</text>`;y+=31;return r;}const p=n.kids.map(w),X0=x(n.h);o+=`<path d="M${p[0].x},${p[0].y}H${X0}V${p[1].y}H${p[1].x}" fill="none" stroke="var(--ink)" stroke-width="2"/>`;return{x:X0,y:(p[0].y+p[1].y)/2};};w(t);
 for(let v=lo;v<1.001;v+=.1)o+=`<path d="M${x(v)},298v6" stroke="var(--soft)"/><text class="m" x="${x(v)}" y="322" text-anchor="middle">${nd(v,1)}</text>`;
 el.setAttribute('viewBox',`0 0 ${W} ${H}`);el.innerHTML=o+`<path d="M${x(lo)},298H${x(1)}" stroke="var(--soft)"/>`;
 $('tt').textContent=R.acc>.999?T('Tree from a clean bench'):T('Tree from the bench as it stands, {0} of alleles right',pct(R.acc));
 $('tn').textContent=T(R.acc>.999?({dice:'Q120 and Q135 join first. Switch formula: the closest pairs hold and only the looser branches, such as Q138 and Q121, move.',jaccard:'Jaccard gives lower numbers than Dice, because it counts shared bands once. The three closest pairs are the same.',sm:'Simple matching counts shared absences, so plants with few bands look more alike. The closest pairs still hold.'}[S.coef]):'Errors on the bench have moved these branches. Reset the bench to see the tree the plants deserve.');
 let rb=$('rs');if(!rb){rb=document.createElement('button');rb.id='rs';rb.type='button';rb.className='act';rb.style.alignSelf='start';rb.onclick=()=>{Object.assign(S,CLEAN);S.p=7;panel();draw();};$('tn').after(rb);}rb.textContent=T('Set the bench to a clean run');rb.hidden=R.acc>.999;}
const abc=()=>{$('cfb').textContent='';$('ca').value='';};

/* ----- seedlings ----- */
const GN=[['Sr9','Sr9g','stem rust, 2B'],['Yr7','Yr7','stripe rust, 2B'],['Lr13','Lr13','leaf rust, 2B'],['Lr1','Lr1','leaf rust, 5D'],['GluD1','Glu-D1d','dough, 1D'],['GluD3','Glu-D3b','dough, 1D'],['Rht','Semi-dwarf','height, 4B and 4D']];
$('fc').innerHTML=`<fieldset style="border:0;margin:0;padding:0"><legend class="lab">Alleles the line must have</legend><div id="genes">${GN.map(([k,n,w])=>`<label><input type="checkbox" id="g-${k}" data-g="${k}"><span>${n}<br><small style="color:var(--soft);font-size:14px">${w}</small></span></label>`).join('')}</div></fieldset>`
 +seg('pop','Population',[['dh','Doubled haploids'],['f2','F2 plants']])+seg('link','The three genes on 2B',[['free','Unlinked'],['coupling','Good alleles on one parent'],['repulsion','Good alleles split']])
 +rng('r','Recombination between neighbours',.02,.5,.02)+rng('conf','Chance of at least one good line',.5,.999,.001)
 +`<p class="src">Chapter 20, pp. 288–293. The recombination values are yours to set.</p>`;
const hash=n=>{let t=Math.imul(n+1,2654435761)>>>0;t^=t>>>15;t=Math.imul(t,2246822519)>>>0;t^=t>>>13;return(t>>>0)/4294967296;};
const leaf=(m,big)=>{const[a,b]=C.plug(m),p=K.iso([a,b,5],P2),h=big?13:4.5+hash(m)*2.5,w=big?5:2.6,X=p[0],Y=p[1],T=Y-h;return`M${X.toFixed(1)},${Y.toFixed(1)}L${(X-.4).toFixed(1)},${T.toFixed(1)}q${-w},${-w*.2} ${-w},${-w*.95}q${w*.9},0 ${w},${w*.8}q${w*.1},${-w*.9} ${w},${-w*.95}q0,${w*.9} ${-w*.8},${w*1.15}Z`;};
let sown=null;
function sow(n,q){const hit=[];let i=0;const lq=Math.log1p(-q);for(;;){i+=q>=1?1:Math.floor(Math.log(1-Math.random())/lq)+1;if(i>n||hit.length>4000)break;hit.push(i-1);}return hit;}
function seeds(){const q0=M.wanted(S),ac=R.acc**S.genes.length,Q=q0*ac,n=M.plants(Q,S.conf);
 let hit=sown;if(!hit){hit=[];const e=1/Q;for(let i=0;(i+.55)*e<n;i++){if(hit.length>800)break;hit.push(Math.floor((i+.55)*e));}}
 const show=Math.min(n,768),hs=new Set(hit.filter(h=>h<768));
 TR.forEach((t,i)=>{let d='',w='';for(let m=0;m<96&&i*96+m<show;m++){const id=i*96+m;if(hs.has(id))w+=leaf(id,1);else d+=leaf(id,0);}q(`[data-tray="${i}"]`).innerHTML=`<path class="leaf" d="${d}"/><path class="leaf w" d="${w}"/>`;});
 $('fr').innerHTML=`<b>${T('Grow {0}',big(n))}</b> ${n>768?T('(the bench holds the first 768)'):n>96?T('in {0} trays',Math.ceil(n/96)):T('in 1 tray')}`;
 $('fr2').textContent=R.acc<.999?T('1 good line in {0}, or 1 in {1} after bench errors',nf(1/q0),big(1/Q)):T('1 good line in {0}',nf(1/q0));
 $('c-r').disabled=S.link==='free';qa('[data-g]').forEach(e=>e.checked=S.genes.includes(e.dataset.g));
 $('tl').textContent=S.tally[1]?(sown?(sown.length>1?T('This batch has {0} good lines.',nf(sown.length)):sown.length?T('This batch has 1 good line.'):T('This batch has none.'))+' ':'')+T('{0} of {1} batches had at least one, against {2} promised.',nf(S.tally[0]),nf(S.tally[1]),FMT.conf(S.conf)):T('The orange plants show the average. Sow a batch to see chance at work.');}
const sowN=k=>{const Q=M.wanted(S)*R.acc**S.genes.length,n=M.plants(Q,S.conf);for(let i=0;i<k;i++){sown=sow(n,Q);S.tally[1]++;if(sown.length)S.tally[0]++;}seeds();save();};
$('sow1').onclick=()=>sowN(1);$('sow100').onclick=()=>sowN(100);

/* ----- sums ----- */
const SM=[['snp','How many SNPs could maize have?','Sequenced maize regions showed one single-letter difference (SNP) every 40 bp. Spread that over the genome.',[['Genome, million bp',1,2e5],['One SNP every … bp',1,10000]],0,v=>T('{0} million',(v[0]/v[1]).toLocaleString(LOC[lang],{maximumFractionDigits:1})),()=>'The book rounds this to 62 million. SNPs tell less per marker than microsatellites, but there are so many that the count makes up for it.','Chapter 1, p. 3'],
['ssr','How many GA repeats does wheat have?','Library screening found one GA block every 440 kb of wheat DNA.',[['Genome, million kb',.01,1000],['One block every … kb',1,1e5]],0,v=>nf(v[0]*1e6/v[1]),()=>'The book gives 36,000. Only some of them work as markers: in one study 41% of primer pairs gave a clean fragment.','Chapter 2, p. 22'],
['err','Real SNP or sequencing mistake?','A gene is 5,000 bp. If one base in 100 is read wrong, how many false differences appear? Read it more than once and keep a difference only if every read agrees.',[['Gene, bp',100,1e6],['One wrong base in …',10,1e5],['Reads of each plant',1,6]],0,v=>{const e=1/v[1],f=v[0]*e*(e/3)**(v[2]-1);return f>=1?T('{0} false',nf(f)):f<1e-4?T('under {0} false',nd(1e-4,4)):T('{0} false',(f.toPrecision(2)*1).toLocaleString(LOC[lang],{maximumFractionDigits:6}));},v=>v[2]<2?'The book warns that this error rate equals the rate of true SNPs in most plants, so half of what you find would be wrong.':'A repeat read must make the same mistake at the same base, which is rare. This is why labs clone the fragment and sequence several copies.','Chapter 1, pp. 4–5. The repeat rule is modelled here.'],
['rep','Will the fingerprint repeat?','In sorghum, 10% of RAPD bands were unreliable; for ISSR markers it was less than half that. Run the same plant twice. How often does every band come out the same?',[['Bands in the pattern',1,200],['Unreliable bands, %',0,50]],0,v=>{const p=(1-v[1]/100)**v[0]*100;const u=lang==='es'?' %':'%';return p>=1||!p?nd(p)+u:p<.01?T('under {0}',nd(.01,2)+u):nd(p,2)+u;},v=>v[1]>5?'Try 5%. Halving the band error does far more than double the chance of a perfect repeat.':'Better, yet still short of what a legal dispute needs. Commercial labs run each sample more than once.','Chapter 8, p. 114, and chapter 18, p. 272']];
$('sums').innerHTML=SM.map(([k,t,d,f,,,,src])=>`<article class="sum"><div><h3>${t}</h3><p>${d}</p></div><div>${f.map(([l,a,b],i)=>`<label for="s-${k}${i}">${l}</label><input type="number" id="s-${k}${i}" data-s="${k}" data-i="${i}" min="${a}" max="${b}" step="any" inputmode="decimal">`).join('')}</div><div><output class="big" id="b-${k}"></output><p id="n-${k}"></p><p class="src">${src}</p></div></article>`).join('');
function sums(fill){SM.forEach(([k,,,f,,big,note])=>{const v=S.sum[k];if(fill)f.forEach((_,i)=>$(`s-${k}${i}`).value=v[i]);const bad=f.findIndex(([,a,b],i)=>!(v[i]>=a&&v[i]<=b));$('b-'+k).textContent=bad>=0?'–':big(v);$('n-'+k).textContent=bad>=0?T('Enter a value from {0} to {1} for “{2}”.',f[bad][1].toLocaleString(LOC[lang]),nf(f[bad][2]),T(f[bad][0])):T(note(v));});}

/* ----- wiring ----- */
const save=()=>window.claude?.hot?.snapshot?.(()=>S);
function draw(){R=M.run(S);gel();qa('path',hits).forEach((e,i)=>e.classList.toggle('cur',i===S.lane));$('rd2').textContent=T('Highlighted lane: {0}',nam(N[S.lane]));place();sync();chain();feedback();trace();alike();seeds();}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.p){open(+b.dataset.p);try{history.replaceState(null,'','#problem-'+b.dataset.p)}catch{}$('t-'+S.p).focus();}
 else if(b.dataset.a){S.ans[S.p]=b.dataset.a;if(b.dataset.a===PR[S.p].ok){if(PR[S.p].go)Object.assign(S,PR[S.p].go);const t=$('t-'+S.p);t.classList.add('done');}draw();}
 else if(b.closest('[data-seg]')){const g=b.closest('[data-seg]').dataset.seg;S[g]=g==='res'?+b.dataset.v:b.dataset.v;sown=null;S.tally=[0,0];draw();}
 else if(b.closest('#coef')){S.coef=b.dataset.v;abc();alike();}save();});
document.addEventListener('input',e=>{const t=e.target;if(t.dataset.rng){S[t.dataset.rng]=+t.value;sown=null;S.tally=[0,0];draw();}
 else if(t.dataset.g){S.genes=GN.map(g=>g[0]).filter(k=>$('g-'+k).checked);sown=null;S.tally=[0,0];draw();}
 else if(t.dataset.s){S.sum[t.dataset.s][+t.dataset.i]=t.value===''?NaN:+t.value;sums();}
 else if(t.id==='c-unk'){S.unknown=t.value;draw();}else if(t.id==='cmp'){S.lane=N.indexOf(t.value);draw();}
 else if(t.id==='pi'||t.id==='pj'){S[t.id==='pi'?'i':'j']=t.value;abc();alike();}save();});
$('cf').onsubmit=e=>{e.preventDefault();const v=$('ca').value,ok=v!==''&&Math.abs(+v-S.want)<.0051;$('cfb').textContent=v===''?T('Type a number between 0 and 1.'):ok?T('Correct: {0}.',nd(S.want,2)):T('Not {0}. Put the counts from the table into the formula and try again.',(+v).toLocaleString(LOC[lang],{maximumFractionDigits:4}));};
const opts=M.NAMES.map(n=>`<option>${n}</option>`).join('');for(const i of['cmp','pi','pj'])$(i).innerHTML=opts;
$('coef').innerHTML=Object.entries(CF).map(([k,v])=>`<button type="button" id="cf-${k}" data-v="${k}">${v[0]}</button>`).join('');
let rw=0;new ResizeObserver(()=>{const w=innerWidth;if(w!==rw){rw=w;if(R){trace();alike();}}}).observe(document.body);
addEventListener('hashchange',()=>{const h=location.hash.match(/^#problem-([1-7])$/);if(h&&+h[1]!==S.p)open(+h[1]);const r=route();if(r)$(r).scrollIntoView();});
function speak(l,first){lang=LG.includes(l)?l:'en';S.lang=lang;document.documentElement.lang=lang;document.title=T('Plant genotyping bench');$('lang').value=lang;tr(document.body);if(first)return;$('rd').dataset.t='';abc();panel();draw();sums();labsDraw();}
$('lang').onchange=e=>{speak(e.target.value);try{localStorage.setItem('pgb-lang',lang)}catch{}save();};
function first(d){if(d&&d.lang)return d.lang;try{const s=localStorage.getItem('pgb-lang');if(s)return s;}catch{}const n=(navigator.language||'en').slice(0,3).replace(/-.*/,'');return n==='fil'?'tl':n;}
function start(d){speak(first(d),true);const keep=lang;const had=d&&d.p;if(had)S={...S,...d,lang:keep};$('cmp').value=N[S.lane];$('pi').value=S.i;$('pj').value=S.j;sums(true);const h=location.hash.match(/^#problem-([1-7])$/);if(!had)open(h?+h[1]:1);else{panel();draw();}labsDraw();const rt=route();if(rt)$(rt).scrollIntoView();$('cmp').value=N[S.lane];}
/*LABSJS*/
if(window.claude?.hot?.ready)window.claude.hot.ready(start);else start(window.claude?.hot?.data??{});
