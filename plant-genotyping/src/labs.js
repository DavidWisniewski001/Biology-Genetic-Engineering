/* ===== marker lab, seed collection, outbreeding field ===== */
const cap=(n,a,b)=>Math.max(a,Math.min(b,n)),sm=v=>v>=100?nf(v):v>=10?nd(v,0):v>=1?nd(v,1):v>0&&v<.01?T('under {0}',nd(.01,2)):nd(v,2);
const pc=(v,d=0)=>nd(v*100,v&&v<.01?Math.max(1,d):d)+(lang==='es'?' %':'%'),px=v=>v>.9995?T('over {0}',pc(.999,1)):pc(v,v>.99?1:0);
const R_=(k,l,a,b,s,f)=>['r',k,l,a,b,s,f],G_=(k,l,o)=>['g',k,l,o],M_=(k,l,o)=>['m',k,l,o],clones=e=>{const n=10**e,p=10**Math.floor(Math.log10(n)-1.5);return n<100?Math.round(n):Math.round(n/p)*p;};
const COL=['#6fb487','#8cc7dd','#e3cf73','#c6a3dc','#e79aa8','#5f93c9','#b9d98a','#d8d8d8'];
const LABS={
lab:{h:'Marker lab',intro:'Before anyone can read a fingerprint, someone has to get clean DNA and find markers worth reading. Each problem lights the part of the bench it uses.',
 take:'Take away: every route to a marker is a chain of losses. Pick the route whose worst step you can afford.',
 pr:[
 {c:16,t:'Is this DNA good enough?',q:'A leaf extract absorbs 0.90 at 260 nm and 0.60 at 280 nm. Pure DNA gives a ratio of 1.8. Which test should this extract go to?',set:{a:.9,b:.6},ops:['Microsatellites (SSR)','AFLP','Neither will work'],ok:'Microsatellites (SSR)',
  ctl:[R_('a','Reading at 260 nm',.05,2,.05,v=>nd(v,2)),R_('b','Reading at 280 nm',.05,1.5,.05,v=>nd(v,2))],
  yes:'The ratio is 1.5, so something other than DNA is absorbing light. Microsatellite PCR tolerates a rough extract. AFLP and RAPD need clean, even DNA. Lower the 280 nm reading to 0.50 to see a clean extract. In an impure extract the DNA amount is an overestimate too, because the impurities also absorb at 260 nm.',
  no:'The ratio is 1.5, well under 1.8. Think about which test copes best with a rough extract.',src:'Chapter 16, pp. 244–246. The two readings are made up for this lesson.',
  f:v=>{const d=M.dna(v.a,v.b);return{st:['dna'],dna:d,v,read:T('Ratio {0}',nd(d.ratio,2)),work:`${nd(v.a,2)} × 50 = ${nd(d.conc,1)} µg/ml;  ${nd(v.a,2)} ÷ ${nd(v.b,2)} = ${nd(d.ratio,2)}`,
   chain:[['DNA by light meter',nd(d.conc,1)+' µg/ml',d.pure?'reading can be trusted':'an overestimate if impure'],['Purity ratio',nd(d.ratio,2),'pure DNA: 1.8'],['SSR test',T('Fine'),'copes with rough extracts',1],['AFLP or RAPD test',T(d.pure?'Fine':'Risky'),'needs clean, even DNA',1]]};}},
 {c:3,t:'How picky is a primer?',q:'A single 10-base primer of random sequence is put on a genome of 1,000 million bp. The book says the last 8 bases do most of the choosing. If only 8 of the 10 must match, how does the number of possible fragments change?',set:{G:1000,n:10},ops:['About 4 times more','About 16 times more','About 250 times more'],ok:'About 250 times more',go:{n:8},
  ctl:[R_('n','Bases that must match',6,12,1,v=>v),R_('G','Genome, million bp',100,17000,100,v=>nf(v))],
  yes:'Each base you stop checking makes a site 4 times as common. A fragment needs two sites, so two fewer bases give 4 × 4 × 4 × 4 = 256 times more. That is why a random primer gives a rich pattern. Most of these sites still lose the race: only a fraction are copied well, and the ratio of primer to DNA decides which. RAPD uses a ratio below 1, DAF from 5 to 50,000, and more primer gives steadier patterns.',
  no:'One base fewer makes a site 4 times as common. Count the bases dropped, then remember that a fragment needs a site at each end.',src:'Chapter 3, pp. 32–35. The count assumes random sequence and fragments up to 2,000 bp.',
  f:v=>{const p=M.primer(v.G,v.n);return{st:['card'],card:p.frag,read:T('{0} possible fragments',sm(p.frag)),work:`${nf(v.G)} × 10⁶ × 2,000 ÷ 16^${v.n} = ${sm(p.frag)}`.replace('2,000',nf(2000)),
   chain:[['Sites that match',sm(p.sites),'on both strands'],['Possible fragments',sm(p.frag),'two sites within 2,000 bp',1],['What the gel shows',T(p.frag<.5?'Nothing':p.frag<60?'Separate bands':p.frag<4000?'Crowded':'A smear'),'if every one were copied',1]]};}},
 {c:13,t:'Fishing for microsatellites',q:'A breeding map needs about 500 working markers. In a plain library only 0.2% of clones carry a repeat. Then 70% of those cannot take a primer, and 65% of the primers show no difference between plants. How many clones must you screen?',set:{lib:'plain',e:4},ops:['About 8,000','About 200,000','About 2.4 million'],ok:'About 2.4 million',go:{e:6.38},
  ctl:[G_('lib','Library',[['plain','Plain, 0.2% have repeats'],['beads','Enriched on magnetic beads'],['rye','Ryegrass project (ch. 21)'],['wheat','Wheat project (ch. 10)']]),R_('e','Clones screened',1.68,6.5,.02,v=>nf(clones(v)))],
  yes:'500 ÷ (0.002 × 0.30 × 0.35) is about 2.4 million. Now switch to the bead-enriched library: 29 of 48 clones carried a repeat, so about 7,900 clones are enough. Two real projects are here too. Ryegrass sequenced 1,853 clones for about 199 markers. Wheat sequenced 48 and kept 3.',
  no:'Work backwards. Divide 500 by each share that survives: 0.35, then 0.30, then 0.002.',src:'Chapter 13, pp. 195 and 201; chapter 21, pp. 312–313; chapter 10, pp. 151–153. The 70% and 65% are the book’s worst cases.',
  f:v=>{const n=clones(v.e),x=M.funnel(v.lib,n),r=M.LIB[v.lib];return{st:['p0','p1','p2','p3'],w:[96,96*r[0],96*r[0]*r[1],96*x.use/n],read:T('One well stands for {0} clones',sm(n/96)),work:`${nf(n)} × ${pc(r[0],1)} × ${pc(r[1])} × ${pc(r[2])} = ${sm(x.use)}`,
   chain:[['Clones screened',nf(n),'first plate'],['Carry a repeat',sm(x.rep),'second plate'],['Take a primer pair',sm(x.pair),'third plate'],['Working markers',sm(x.use),'a map needs about 500'],['Clones needed for 500',nf(M.clonesFor(v.lib,500)),'at these rates',1]]};}},
 {c:14,t:'Borrow from a relative',q:'Your crop has no markers, but a relative does. Primers from the same subgenus give about 70 useful markers per 100 tried. What if the nearest relative is only in the same family?',set:{rel:'subgenus',n:100},ops:['About 65','About 45','About 20'],ok:'About 20',go:{rel:'family'},
  ctl:[G_('rel','Closest relative with markers',[['subgenus','Same subgenus'],['genus','Same genus'],['alliance','Same alliance'],['family','Same family']]),R_('n','Primer pairs tried',10,300,10,v=>v)],
  yes:'Two losses multiply. Only 35% of primers still find their site, and 58% of those show a difference: about 21 per 100. Within a genus it is still about 66. Check borrowed bands by sequencing, since a band of the right size can come from something that is not a repeat.',
  no:'Two things must go right: the primer must still find its site (35.2%), and the marker must differ between plants (58.4%). Multiply them.',src:'Chapter 14, Table 14.3, p. 219',
  f:v=>{const x=M.borrow(v.rel,v.n),r=M.REL[v.rel];return{st:['p0','p1','p2'],w:[96,96*r[0],96*r[0]*r[1],0],read:T('{0} useful markers from {1} primer pairs',sm(x.use),v.n),work:`${v.n} × ${pc(r[0],1)} × ${pc(r[1],1)} = ${nd(x.use,1)}`,
   chain:[['Primer pairs tried',nf(v.n),'first plate'],['Still find their site',sm(x.amp),pc(r[0],1),1],['Differ between plants',sm(x.use),T('{0} of those',pc(r[1],1)),1],['Primers to try for 20 markers',nf(Math.ceil(20/r[0]/r[1])),'at this distance',1]]};}},
 {c:15,t:'Repeats hidden in genes',q:'A grape project already has 5,000 gene sequences, and 2.5% contain a repeat. You want markers that separate two closely related cultivars. Which part of the gene should the repeats come from?',set:{reg:'cds',lev:'C',n:5000},ops:['Before the coding part (5′ end)','The coding part','After the coding part (3′ end)'],ok:'After the coding part (3′ end)',go:{reg:'utr3'},
  ctl:[G_('reg','Repeats taken from',[['utr5','5′ end'],['cds','Coding part'],['utr3','3′ end']]),G_('lev','You want to separate',[['C','Two cultivars'],['S','Two species'],['G','Two genera']]),R_('n','Gene sequences on file',1000,50000,1000,v=>nf(v))],
  yes:'All three working 3′ markers separated the cultivars, against one of three from the coding part. Coding sequence is held steady because changes there can break the protein, so its repeats suit distant comparisons: switch to two genera and see. The test was small, only 16 primer pairs, so read it as a trend.',
  no:'Ask which part of a gene can change without harm. That is where close relatives already differ.',src:'Chapter 15, pp. 231–233, Table 15.1',
  f:v=>{const x=M.est(v.reg,v.lev,v.n),z=96/x.rep;return{st:['p0','p1','p2','p3'],w:[96,x.here*z,x.work*z,x.use*z],read:T('{0} of {1} tested markers did this job',x.hit,x.of),work:`${nf(v.n)} × ${pc(.025,1)} × ${pc(M.EST[v.reg].share,1)} × ${M.EST[v.reg].w}/${M.EST[v.reg].t} × ${x.hit}/${x.of} = ${sm(x.use)}`,
   chain:[['Sequences with a repeat',nf(x.rep),'2.5% of the file'],['In this part of the gene',nf(x.here),pc(M.EST[v.reg].share,1),1],['Primers that work',sm(x.work),T('{0} of {1} in the test',M.EST[v.reg].w,M.EST[v.reg].t),1],['Markers for this job',sm(x.use),T('{0} of {1} in the test',x.hit,x.of),1]]};}},
 {c:12,t:'Three groups, how few letters?',q:'Eight maize lines were read at seven variable positions in one gene. They fall into three groups. Switch positions off until the fewest still separate all three.',set:{on:[0,1,2,3,4,5,6]},
  ctl:[M_('on','Positions you pay to read',()=>M.POS.map((p,i)=>[i,String(p)]))],goal:v=>v.on.length===2&&M.haplo(v.on).n===3,
  yes:'Two are enough. One position has only two versions, so it can never split three groups. Neighbouring letters travel together as a haplotype, which is why most of the seven repeat what another already says. Not every pair works: 130 and 165 carry the same news.',
  hint:v=>{const h=M.haplo(v.on);return h.n<3?'Some lines now look alike that should not. Try a different pair.':'All three groups are separate. Can you do it with fewer?';},src:'Chapter 12, Table 12.1, p. 183',
  f:v=>{const h=M.haplo(v.on);return{st:['p0'],hap:h,on:v.on,read:T('Rows are lines, columns are positions 57 to 374'),work:M.GLB.map(([n,s])=>`${n} ${v.on.map(i=>s[i]).join('')||'·'}`).join(', '),
   chain:[['Positions read',String(v.on.length),'of 7'],['Groups told apart',T('{0} of {1}',h.n,3),'colours on the first plate'],['SNPs in a 350 bp stretch',nd(350/83,1),'one per 83 bp in maize']]};}},
 {c:4,t:'Pack a DNA chip',q:'To score one SNP, a chip carries probes for a 13-letter window around it: a matching and a mismatching probe, for both strands and both versions. A chip holds 400,000 tiles. How many SNPs fit?',set:{w:13,s:2,n:4e5},ops:['About 400','About 4,000','About 40,000'],ok:'About 4,000',
  ctl:[R_('w','Window, letters',1,25,2,v=>v),G_('s','Strands read',[[2,'Both'],[1,'One']]),R_('n','Tiles on the chip',5e4,4e6,5e4,v=>nf(v))],
  yes:'13 × 2 × 2 × 2 = 104 tiles for each SNP, so 3,846 fit; the book rounds to 4,000. The mismatching probes show how much signal is only stickiness. One chip reader could give about 400,000 results a day, against 288 for a machine that takes 5 minutes each. The catch is the price, and a design you cannot change.',
  no:'Tiles per SNP: 13 positions × match or mismatch × 2 strands × 2 versions. Divide 400,000 by that.',src:'Chapter 4, pp. 52–55',
  f:v=>{const x=M.chip(v.n,v.w,v.s);return{st:['chip'],chip:x.per,read:T('Orange tiles: the probes for one SNP'),work:`${v.w} × 2 × ${v.s} × 2 = ${x.per};  ${nf(v.n)} ÷ ${x.per} = ${nf(x.snps)}`,
   chain:[['Tiles for one SNP',nf(x.per),'match and mismatch'],['SNPs on one chip',nf(x.snps),'read in one go',1],['Same work, one at a time',T('{0} days',sm(x.snps/288)),'at 5 minutes each',1]]};}},
 {c:19,t:'Read it without a gel',q:'A molecular beacon is a hairpin that glows only when it opens on its target. Its stem should melt 7 to 10 °C above the temperature at which the primers bind. Your primers bind at 55 °C. Pick a stem so that only the tubes with the target glow.',set:{ta:55,st:5},
  ctl:[G_('st','Stem length',[[5,'5 letters'],[6,'6 letters'],[7,'7 letters']]),R_('ta','Primers bind at',48,62,1,v=>v+' °C')],goal:v=>M.beacon(v.ta,v.st).state==='good',
  yes:'Only the four target tubes glow. The tube is never opened, so copies cannot leak out and spoil the next run. Keep the binding temperature at 55 °C or more, because the enzyme that destroys old copies must be inactive while the new ones are made.',
  hint:v=>M.beacon(v.ta,v.st).state==='open'?'The stem falls open by itself, so every tube glows. Use a longer stem or a lower temperature.':'The stem is so strong that it stays shut even on its target. Use a shorter stem or a higher temperature.',src:'Chapter 19, pp. 278–281. Stem temperatures are midpoints of the book’s ranges.',
  f:v=>{const x=M.beacon(v.ta,v.st);return{st:['tube'],tube:x.state,read:T('Four tubes hold the target, four do not'),work:`${nd(M.STEM[v.st],1)} − ${v.ta} = ${nd(x.d,1)} °C`,
   chain:[['Stem melts at',nd(M.STEM[v.st],1)+' °C',T('{0} letters, rich in G and C',v.st)],['Above the primers',nd(x.d,1)+' °C','should be 7 to 10'],['Target tubes glowing',T('{0} of {1}',x.state==='shut'?0:4,4),'should be 4'],['Empty tubes glowing',T('{0} of {1}',x.state==='open'?4:0,4),'should be 0']]};}}]},
coll:{h:'Seed collection',intro:'Sixty jars stand in for a seed bank. The question changes from “what is this plant?” to “which plants are worth keeping, testing or crossing?”',
 take:'Take away: count what is different, not how many you hold. Relatives repeat each other.',
 pr:[
 {c:5,t:'What counts as diverse?',q:'Sample A has 8 versions of a gene, but one makes up 79%. Sample B has 4, all equally common. Which one should a seed bank keep for breeders who do not yet know what they will need?',set:{k:8,top:.79},ops:['Sample A, 8 versions','Sample B, 4 even versions'],ok:'Sample A, 8 versions',
  ctl:[R_('k','Versions in the sample',2,8,1,v=>v),R_('top','Share of the commonest',.15,.95,.02,v=>pct(v))],
  yes:'For future use, what matters is which alleles exist, not how even they are. Nei’s index says the opposite: 0.37 for A and 0.75 for B, because it favours evenness. The book prefers counting alleles and comparing samples for this job. Set 4 versions at 25% to see sample B.',
  no:'B is more even, and Nei’s index would score it higher. But breeders cannot use an allele that was never stored.',src:'Chapter 5, p. 65. The two samples are made up for this lesson.',
  f:v=>{const top=Math.max(v.top,1/v.k),f=M.freqs(v.k,top),c=M.spread(f,60),l=[];c.forEach((n,i)=>{for(let j=0;j<n;j++)l.push(COL[i]);});return{lid:l,read:T('Each lid colour is one version of the gene'),work:`1 − (${nd(top,2)}² + ${v.k-1} × ${nd(f[1],3)}²) = ${nd(M.nei(f),2)}`,
   chain:[['Versions kept',String(v.k),'richness'],['Nei’s index',nd(M.nei(f),2),'richness and evenness together'],['Jars with the rarest',String(Math.min(...c)),'easy to lose when seed is regrown']]};}},
 {c:6,t:'Five tests, sixty lines',q:'You want new versions of a known gene. Sixty lines fall into five family groups of 30, 14, 8, 5 and 3. You can afford to sequence five. How should you choose them?',set:{how:'rand',n:5},ops:['Five at random','One from each family group','Five from the largest group'],ok:'One from each family group',go:{how:'group'},
  ctl:[G_('how','Choose',[['rand','At random'],['group','By family group']]),R_('n','Lines you can sequence',1,30,1,v=>v)],
  yes:'Close relatives usually carry the same version, so a second test in a group is mostly wasted. Five random picks reach about 3 groups on average. To reach nearly all five at random takes about 26 tests. A seed bank with 130,000 wheat samples has no other way to search.',
  no:'Think about what a second test inside the same family is likely to tell you.',src:'Chapter 6, pp. 85–86. The groups are made up, and each is assumed to carry one version.',
  f:v=>{const x=M.found(v.n,v.how==='group'?'group':'r'),l=[],fl=[];let a=0;const st=[];M.FAM.forEach((s,i)=>{st.push(a);a+=s;for(let j=0;j<s;j++)l.push(COL[i]);});
   if(v.how==='group'){const u=M.FAM.map(()=>0);for(let i=0,g=0;i<v.n;g=(g+1)%5)if(u[g]<M.FAM[g]){fl.push(st[g]+u[g]++);i++;}}else fl.push(...[...Array(60).keys()].sort((p,q)=>hash(p+77)-hash(q+77)).slice(0,v.n));
   return{lid:l,flag:fl,read:T('Lid colour is the family group, flags are the lines you test'),chain:[['Lines sequenced',String(v.n),'of 60'],['Versions found',nd(x,v.how==='group'?0:1),v.how==='group'?'of 5':'of 5, on average',1],['Tests that teach nothing new',nd(v.n-x,v.how==='group'?0:1),'repeats of a group',1]]};}},
 {c:7,t:'One valley or many?',q:'Wild tea tree was sampled at 40 sites in three river catchments. Suppose you could visit one site only and sample five trees. How much of the species’ variation would you hold?',set:{k:'catch',S:1,n:5},ops:['About 5%','About 30%','About 70%'],ok:'About 70%',
  ctl:[R_('S','Sites visited',1,12,1,v=>v),R_('n','Trees at each site',1,5,1,v=>v),G_('k','Sites grouped by',[['catch','Catchment'],['state','State'],['nsw','NSW rivers only']])],
  yes:'91% of the variation is between trees at the same site, because tea tree crosses freely and pollen and seed travel. Compare 1 site × 5 trees with 5 sites × 1 tree. Then group by state: the share between groups jumps to 11%, because the cool highland Severn trees seem to descend from a few founders.',
  no:'Look at where the variation lies: 91% of it is between trees standing at the same site.',src:'Chapter 7, Table 7.2, p. 99. The sampling sum is this lesson’s.',
  f:v=>{const a=M.AMOVA[v.k],x=M.captured(v.k,v.S,v.n)/100,l=[],fl=[];for(let i=0;i<60;i++){const s=i%12,t=Math.floor(i/12);l.push(COL[Math.floor(s/4)]);if(s<v.S&&t<v.n)fl.push(i);}
   return{lid:l,flag:fl,read:T('Columns are sites, jars in a column are trees'),work:`${nd(a[2],1)} × (1 − 1/${v.S*v.n}) + ${nd(a[1],1)} × (1 − 1/${v.S}) + ${nd(a[0],1)} × (1 − 1/${Math.min(v.S,a[3])}) = ${nd(x*100,1)}`,
    chain:[['Trees sampled',String(v.S*v.n),''],['Between trees at a site',pc(a[2]/100,1),'share of all variation'],['Between the groups',pc(a[0]/100,1),'share of all variation'],['Variation you hold',pc(x),'of the species',1]]};}},
 {c:10,key:'10a',t:'New blood for wheat',q:'Bread wheat was built from three wild grasses, called A, B and D after the genome each gave. Four markers were read in bread wheat and in nine samples of each grass. Which grass holds the most alleles that bread wheat lacks?',set:{sp:'A',mk:[144,141,136,146]},ops:['A, wild einkorn','B, Triticum speltoides','D, goat grass'],ok:'D, goat grass',go:{sp:'D'},
  ctl:[G_('sp','Wild parent',[['A','A genome'],['B','B genome'],['D','D genome']]),M_('mk','Markers read',()=>[144,141,136,146].map(m=>[m,'WMC'+m]))],
  yes:'Goat grass has seven alleles not seen in bread wheat, against four from B and two from A. Bread wheat arose from few crosses and has mostly been bred apart since, so it kept a small part of what its parents had. Those missing alleles are what breeders go back for.',
  no:'Try each parent below and count the alleles that bread wheat does not have.',src:'Chapter 10, Table 10.4, p. 153',
  f:v=>{const x=M.fresh(v.sp,v.mk),n=x.reduce((a,b)=>a+b[1].length,0),at={A:24,B:33,D:42}[v.sp],l=[...Array(60)].map((_,i)=>i<24?COL[0]:i<33?COL[1]:i<42?COL[2]:i<51?COL[3]:null);
   return{lid:l,flag:[...Array(9)].map((_,i)=>at+i),read:T('24 bread wheats, then nine jars each of A, B and D'),work:x.filter(q=>q[1].length).map(q=>`WMC${q[0]}: ${q[1].join(', ')}`).join('   ')||T('No new alleles'),
    chain:[['Markers read',String(v.mk.length),'of 4'],['Alleles in bread wheat',String(v.mk.reduce((a,m)=>a+M.WMC[m].hex.length,0)),'in 24 varieties'],['New alleles in this parent',String(n),'not seen in bread wheat',1]]};}},
 {c:10,key:'10b',t:'Which chromosome?',q:'Marker WMC136 gives three peaks in ‘Chinese Spring’ wheat: 183, 189 and 195 bp. Some special lines each lack one chromosome pair. Use them to find where the 189 bp allele sits.',set:{no:'none'},ops:['4A','5B','5D'],ok:'5D',go:{no:'5D'},free:1,
  ctl:[G_('no','Line grown',[['none','Complete'],['2D','Lacks 2D'],['4A','Lacks 4A'],['5B','Lacks 5B'],['5D','Lacks 5D']])],
  yes:'Without 5D the 189 peak is gone, and without 5B the 195 peak is gone. A missing chromosome takes its alleles with it. The 183 peak never vanished in any line the authors had. They suspect 4A, but could not show it, so the 4A line here is drawn as untested.',
  no:'Grow the lines one at a time and watch which one loses the 189 peak.',src:'Chapter 10, Figure 10.5, p. 156',
  f:v=>{const p=M.nulli(v.no);return{lid:[...Array(60)].map((_,i)=>i<24?COL[0]:null),flag:[0],peaks:v.no==='4A'?null:p,read:T('One flagged jar: the line you are growing'),work:v.no==='4A'?T('4A: not shown in the book'):p.join(' + ')+' '+T('bp'),
    chain:[['Peaks seen',v.no==='4A'?'?':String(p.length),'of 3'],['Peak missing',v.no==='4A'?'?':M.LOC[v.no]?M.LOC[v.no]+' '+T('bp'):T('None'),'sits on the missing chromosome']]};}},
 {c:11,t:'RFLP or AFLP?',q:'Two barleys, ‘Research’ and ‘Weeah’, are almost twins: they differ in under 3% of bands. One RFLP probe gives about 8 usable bands, one AFLP primer pair about 49. How many AFLP pairs make you 99% sure to see a difference?',set:{mk:'aflp',n:1},ops:['1','4','21'],ok:'4',go:{n:4},
  ctl:[G_('mk','Marker system',[['rflp','RFLP probes'],['aflp','AFLP primer pairs']]),R_('n','Assays run',1,30,1,v=>v)],
  yes:'Four AFLP pairs give about 194 bands and a 99.5% chance. RFLP needs about 21 probes for the same confidence. Both systems grouped the 80 barleys much the same way, and AFLP got there with less work. RFLP sorted the two-row barleys more sensibly by pedigree, so speed was not everything.',
  no:'You need about 170 bands. Divide by 49.',src:'Chapter 11, pp. 168–169 and 176. The chance assumes that bands differ independently.',
  f:v=>{const x=M.lines(v.mk,v.n),ok=x.split>=.99;return{lid:[...Array(60)].map((_,i)=>i===29||i===30?(ok?COL[1]:'#ff9d5c'):COL[0]),flag:ok?[29,30]:[],read:T(ok?'The two flagged jars can now be told apart':'The two orange jars still look the same'),work:`1 − (1 − ${nd(v.mk==='rflp'?.028:.027,3)})^${nf(x.bands)} = ${px(x.split)}`,
   chain:[['Usable bands',nf(x.bands),'all assays together'],['Two typical barleys differ at',nf(x.typical),T('about {0} of bands',pc(M.MK[v.mk].gd))],['The near twins differ at',nd(x.close,1),'bands, on average',1],['Chance to separate them',px(x.split),'99% or more is safe',1]]};}}]},
out:{h:'Outbreeding field',intro:'Ryegrass and clover cannot pollinate themselves, so a variety is a crowd of different plants. One plant is never the variety.',
 take:'Take away: for a crop that outcrosses, decide how many plants before you decide how many markers.',
 pr:[
 {c:21,key:'1',t:'How many plants to sample?',q:'An allele is carried by 5% of the gene copies in a ryegrass population. How many plants does the book advise you to sample so that you do not miss it?',set:{p:.05,n:40},ops:['40 plants','100 plants','300 to 400 plants'],ok:'100 plants',go:{n:100},
  ctl:[R_('p','How common the allele is',.01,.3,.01,v=>pct(v)),R_('n','Plants sampled',5,400,5,v=>v)],
  yes:'The advice is 40 plants for alleles above 10%, 100 for 5%, and 300 to 400 for 1%. Try 1% with 40 plants: you would miss the allele about 45% of the time. The rarest allele sets the sample size, not the number of alleles.',
  no:'40 plants is the advice for alleles above 10%, and 300 to 400 is for 1%.',src:'Chapter 21, p. 302. The chance shown assumes two gene copies per plant.',
  f:v=>{const x=M.caught(v.p,v.n),c=1-(1-v.p)**2;return{car:c,sam:v.n,read:T('Orange plants carry the allele, flags mark your sample'),work:`(1 − ${nd(v.p,2)})^${2*v.n} = ${1-x<1e-4?T('under {0}',pc(1e-4,2)):pc(1-x,1)}`,
   chain:[['Plants with the allele',pc(c),'one or two copies'],['Chance you catch it',px(x),'at least once',1],['Chance you miss it',1-x<.001?T('under {0}',pc(.001,1)):pc(1-x,1),'and never know',1],['The book’s advice',v.p>.1?'40':v.p>=.05?'100':'300–400','plants',1]]};}},
 {c:21,key:'2',t:'Pool the leaves',q:'To name a variety cheaply, leaves from several plants go into one tube. You want bands that most plants share to show every time, and rare bands to stay out. Choose the pool size.',set:{k:5,f:.1},ctl:[G_('k','Plants in the pool',[[3,'3'],[5,'5'],[7,'7'],[20,'20'],[30,'30']]),R_('f','Plants that carry the rare band',.02,.4,.02,v=>pct(v))],
  goal:v=>v.k>=20&&M.bulk(v.f,v.k)<=.16,
  yes:'In a pool of 20, a band from one or two plants is diluted away and the shared bands always show. The clover study found the same: 10% of bands vanished from pools, mostly ones carried by fewer than 20% of plants. For the opposite job, hunting rare alleles, the book advises small repeated pools of 3 to 5.',
  hint:v=>v.k<20?'The rare band still turns up often, so two pools of the same variety would not match. Use more plants.':'This band is no longer rare. It belongs to a good part of the variety.',src:'Chapter 21, pp. 303 and 312. A band is assumed to show when 20% of the pool carries it.',
  f:v=>{const a=M.bulk(v.f,v.k),b=M.bulk(.6,v.k);return{car:v.f,sam:v.k,pool:[b,a],read:T('Small gel: shared band, then rare band'),
   chain:[['Shared band shows',px(b),'carried by 60% of plants'],['Rare band shows',px(a),'should be rare'],['Two pools disagree on it',pc(2*a*(1-a)),'same variety, two tubes']]};}},
 {c:21,key:'3',t:'How many parents?',q:'A new ryegrass variety is built by letting chosen parents cross freely. One breeder uses 5 parents, another 10. What does the 5-parent variety gain and lose?',set:{N:10,p:.1},ops:['Easier to identify, fewer rare alleles','Harder to identify, more rare alleles','No difference'],ok:'Easier to identify, fewer rare alleles',go:{N:5},
  ctl:[R_('N','Parent plants',4,100,1,v=>v),R_('p','How common the allele is',.01,.3,.01,v=>pct(v))],
  yes:'Fewer parents mean fewer versions of each gene, so the plants resemble each other and the variety is easier to tell from others. The price is lost alleles: at 10% frequency, 5 parents keep it about 65% of the time and 10 parents about 88%. Even so, most variation stays inside a variety. In three clovers it was 84% within and 16% between.',
  no:'Count the gene copies: 5 plants carry at most 10 versions of any gene. What does that do to variety inside the crop?',src:'Chapter 21, pp. 300–302 and 312',
  f:v=>{const x=M.caught(v.p,v.N);return{car:1-(1-v.p)**2,sam:v.N,read:T('Flags mark the parent plants'),work:`1 − (1 − ${nd(v.p,2)})^${2*v.N} = ${px(x)}`,
   chain:[['Gene copies in the parents',String(2*v.N),'the most versions possible'],['Chance the allele is kept',px(x),'in the new variety',1],['Genetic base',T(v.N<=6?'Restricted':'Broad'),'book: 4 to 6 parents is restricted',1]]};}}]}};

const LS={};for(const k in LABS)LS[k]={p:0,ans:{},v:LABS[k].pr.map(x=>structuredClone(x.set))};
S.labs=LS;
const H=k=>i=>$(k+'-'+i);
function mount(k){const L=LABS[k],h=H(k);
 h('tabs').innerHTML=L.pr.map((p,i)=>`<button type="button" id="${k}-t${i}" data-lab="${k}" data-i="${i}"></button>`).join('');
 h('rig').addEventListener('click',e=>{});}
function lpanel(k){const L=LABS[k],st=S.labs[k],p=L.pr[st.p],h=H(k),v=st.v[st.p];
 L.pr.forEach((x,i)=>{const b=h('t'+i),ok=lok(k,i);b.textContent=k==='out'?x.key:T('Ch {0}',x.key||x.c);b.setAttribute('aria-pressed',i===st.p);b.setAttribute('aria-label',T('Problem {0}: {1}',i+1,T(x.t))+(ok?T(', solved'):''));b.className=ok?'done':'';});
 h('pt').textContent=T(p.t);h('pq').textContent=T(p.q);h('ps').textContent=T(p.src);
 h('pa').hidden=!p.ops;h('pa').innerHTML=(p.ops||[]).map(o=>`<button type="button" data-lab="${k}" data-op="${o}">${T(o)}</button>`).join('');
 h('ctl').innerHTML=p.ctl.map(([t,key,lab,a,b,s])=>{const id=`${k}-c-${key}`;
  if(t==='r')return`<div><div class="row"><label for="${id}">${T(lab)}</label><output id="${id}-o"></output></div><input type="range" id="${id}" data-lab="${k}" data-key="${key}" min="${a}" max="${b}" step="${s}" value="${v[key]}"></div>`;
  const o=typeof a==='function'?a():a;return`<div><span class="lab" id="${id}">${T(lab)}</span><div class="btns" role="group" aria-labelledby="${id}">${o.map(([x,y])=>`<button type="button" data-lab="${k}" data-key="${key}" data-kind="${t}" data-v="${x}">${T(y)}</button>`).join('')}</div></div>`;}).join('');
 lsync(k);}
const lok=(k,i)=>{const p=LABS[k].pr[i],a=S.labs[k].ans[i];return p.ops?a===p.ok:!!a;};
function lsync(k){const st=S.labs[k],p=LABS[k].pr[st.p],h=H(k),v=st.v[st.p],a=st.ans[st.p],open_=!p.ops||a||p.free;
 const o=p.f(v),o0=p.f(p.set);
 h('ctl').hidden=!open_;h('later').hidden=!!open_;
 for(const c of p.ctl){if(c[0]==='r'){const e=h('c-'+c[1]);if(+e.value!==v[c[1]])e.value=v[c[1]];h('c-'+c[1]+'-o').textContent=c[6](v[c[1]]);}}
 qa('[data-kind]',h('ctl')).forEach(b=>{const x=v[b.dataset.key];b.setAttribute('aria-pressed',b.dataset.kind==='m'?x.map(String).includes(b.dataset.v):String(x)===b.dataset.v);});
 qa('button',h('pa')).forEach(b=>b.className=b.dataset.op===a?(a===p.ok?'ok':'no'):'');
 if(p.goal&&p.goal(v)&&!a){st.ans[st.p]=1;const b=h('t'+st.p);b.className='done';b.setAttribute('aria-label',b.getAttribute('aria-label')+T(', solved'));}
 const t=p.goal?T(p.goal(v)?p.yes:p.hint(v)):a?T(a===p.ok?p.yes:p.no):'';if(h('fb').textContent!==t)h('fb').textContent=t;
 h('work').hidden=!open_||!o.work;h('wk').textContent=o.work||'';
 h('reset').hidden=!open_||JSON.stringify(v)===JSON.stringify(p.set);
 const hid=!open_;h('chain').innerHTML=o.chain.map((c,i)=>{const q=hid&&c[3],ch=!q&&c[1]!==o0.chain[i][1];return`<li class="${ch?'ch':''}"><span class="n">${T(c[0])}</span><span class="v">${q?'?':c[1]}</span><span class="w">${ch?T('was {0}',o0.chain[i][1]):q?T('answer first'):T(c[2])}</span></li>`;}).join('');
 h('chain').style.setProperty('--n',o.chain.length);h('read').textContent=hid&&o.chain.some(c=>c[3])&&k==='lab'?'':o.read;
 PAINT[k](o,hid);
 const pk=h('peaks');if(pk){pk.hidden=!('peaks'in o);if('peaks'in o)peakPlot(pk,o.peaks);}}
function peakPlot(el,ps){const W=460,x=s=>10+(s-176)/(202-176)*(W-20);let o='';
 if(ps)o=[[183,.62],[189,.5],[195,1]].map(([s,h])=>{const on=ps.includes(s);return on?`<path d="M${x(s-1.4)},110Q${x(s-.35)},110 ${x(s)},${110-84*h}Q${x(s+.35)},110 ${x(s+1.4)},110Z" fill="var(--hot)"/>`:`<path d="M${x(s)},50V96M${x(s)-5},88L${x(s)},98L${x(s)+5},88" fill="none" stroke="var(--ink)" stroke-width="2"/>`;}).join('');
 else o=`<text x="${W/2}" y="70" text-anchor="middle">${T('4A: not shown in the book')}</text>`;
 el.innerHTML=o+`<path d="M10,110H${W-10}" stroke="var(--soft)"/>`+[180,183,189,195,200].map(s=>`<text class="m" x="${x(s)}" y="130" text-anchor="middle">${s}</text>`).join('');}
/* painting */
const {Q1,Q2,Q3,PLT,TUB,CARD,CHIP,JAR,CLP,GC}=C;
const lf=$('lab-rig'),cf=$('coll-rig'),of=$('out-rig'),dp=(r,n)=>q(`[data-p="${n}"]`,r);
const well=(p,m)=>K.ring(p.x+5.5+(m%12)*5,p.y+6.4+Math.floor(m/12)*5,2,10,Q1,10)+'Z';
const flat=(x,y,w,d,z,P)=>K.onTop([[x,y],[x+w,y],[x+w,y+d],[x,y+d]],z,P,true);
const PAINT={
lab(o,hid){qa('[data-st]',lf).forEach(g=>g.style.opacity=o.st.includes(g.dataset.st)?1:.38);
 PLT.forEach((p,i)=>{const g=dp(lf,'w'+i);if(o.hap&&i===0){const by={};for(let r=0;r<8;r++)for(let c=0;c<7;c++){const col=o.on.includes(c)?COL[o.hap.of[r]]:'#33614c';(by[col]??=[]).push(well(p,r*12+c));}g.innerHTML=Object.entries(by).map(([c,d])=>`<path fill="${c}" d="${d.join('')}"/>`).join('');return;}
  const n=o.w&&!(hid&&i)?Math.round(o.w[i]):0;let d='';for(let m=0;m<n;m++)d+=well(p,m);g.innerHTML=`<path fill="${i===3||(o.w&&!o.w[3]&&i===2)?'#ff9d5c':'#d9efe0'}" d="${d}"/>`;});
 const D=o.dna;dp(lf,'cuv').setAttribute('d',D?flat(-165,-51,10,10,41,Q1):'');dp(lf,'cuv').style.cssText=D?`fill:${D.pure?'#d9efe0':'#ff9d5c'};opacity:${cap(.25+o.v.a*.5,.25,1)}`:'';
 ['a','b'].forEach((k,i)=>dp(lf,i?'m280':'m260').setAttribute('d',D?flat(-143.4+i*8,-35-32*o.v[k]/2,3.8,32*o.v[k]/2,25.1,Q1):''));
 let c='';if(o.card!=null&&!hid){const n=o.card;if(n>4000)c=`<path fill="#d9efe0" opacity=".6" d="${flat(CARD.x+13,CARD.y+28,38,9,8.1,Q1)}"/>`;else for(let i=0;i<Math.min(Math.round(n),90);i++)c+=`<path fill="#ff9d5c" opacity="${(.45+.55*hash(i+5)).toFixed(2)}" d="${flat(CARD.x+13+hash(i+31)*37,CARD.y+27.5,n>60?.5:1.1,10,8.1,Q1)}"/>`;}dp(lf,'card').innerHTML=c;
 qa('[data-tube]',lf).forEach((e,i)=>{const tg=[0,3,5,6].includes(i),on=o.tube&&(o.tube==='open'||(o.tube==='good'&&tg));e.style.fill=on?'#ffb27d':tg?'#2f6b53':'#0b2a1e';e.style.stroke=tg?'#ff9d5c':'var(--anatomy-mid)';e.style.strokeWidth=tg?1.6:.8;});
 let h='',b='';if(o.chip){const n=24,s=CHIP.w/n;for(let i=0;i<n*n;i++){const c=i%n,r=Math.floor(i/n),d=flat(CHIP.x+c*s+.2,CHIP.y+r*s+.2,s-.4,s-.4,9.5,Q1);if(!hid&&i<o.chip)b+=d;else if(hash(i)>.45)h+=d;}}
 dp(lf,'chip').innerHTML=`<path fill="#33614c" d="${h}"/><path fill="#ff9d5c" d="${b}"/>`;},
coll(o,hid){qa('[data-jar]',cf).forEach((g,i)=>{const c=o.lid[i];g.style.opacity=c?1:.25;q('.lid',g).style.fill=c||'#0b2a1e';});
 const f=o.flag&&!(hid&&!o.peaks&&o.chain.some(x=>x[3]))?o.flag:[];for(let r=0;r<5;r++)q(`[data-flags="${r}"]`,cf).innerHTML=f.filter(i=>Math.floor(i/12)===r).map(i=>{const[x,y,z]=JAR[i],[a,b]=K.iso([x,y,z],Q2);return`<path class="pin" d="M${a.toFixed(1)},${b.toFixed(1)}v-20"/><path class="pen" d="M${a.toFixed(1)},${(b-20).toFixed(1)}l11,3.6l-11,3.6Z"/>`;}).join('');},
out(o){const n=120,ord=[...Array(n).keys()].sort((a,b)=>hash(a+400)-hash(b+400)),car=new Set(ord.slice(0,Math.round(o.car*n))),sam=new Set([...Array(n).keys()].sort((a,b)=>hash(a+900)-hash(b+900)).slice(0,Math.min(n,o.sam)));
 for(let r=0;r<10;r++){let g='',w='',f='';for(let c=0;c<12;c++){const i=r*12+c,[x,y]=CLP[i],[a,b]=K.iso([x,y,4],Q3),h=9+hash(i)*4,t=[-5,-2.4,.2,2.6,5].map((d,j)=>`M${(a-.9).toFixed(1)},${b.toFixed(1)}q${(d*.3).toFixed(1)},${(-h*.7).toFixed(1)} ${d.toFixed(1)},${(-h*(1-Math.abs(d)*.06)).toFixed(1)}q${(-d*.4+.8).toFixed(1)},${(h*.4).toFixed(1)} ${(1.8-d).toFixed(1)},${(h*(1-Math.abs(d)*.06)).toFixed(1)}Z`).join('');car.has(i)?w+=t:g+=t;
   if(sam.has(i))f+=`<path class="pin w" d="M${(a+4).toFixed(1)},${b.toFixed(1)}v-19"/><path class="pen w" d="M${(a+4).toFixed(1)},${(b-19).toFixed(1)}l8,2.6l-8,2.6Z"/>`;}
  q(`[data-row="${r}"]`,of).innerHTML=`<path class="leaf" d="${g}"/><path class="leaf w" d="${w}"/>${f}`;}
 dp(of,'bulk').style.fill=o.pool?'#6fb487':'#0b2a1e';
 dp(of,'lane').innerHTML=o.pool?[0,1,2].map(i=>`<path fill="#d9efe0" opacity="${o.pool[0].toFixed(2)}" d="${flat(GC.x+20,GC.y+8+i*14,3,10,8.1,Q3)}"/><path fill="#ff9d5c" opacity="${Math.max(.06,o.pool[1]).toFixed(2)}" d="${flat(GC.x+34,GC.y+8+i*14,3,10,8.1,Q3)}"/>`).join(''):'';}};
function lgo(k,i){S.labs[k].p=i;lpanel(k);}
const labsDraw=()=>{for(const k in LABS)lpanel(k);};
document.addEventListener('click',e=>{const b=e.target.closest('[data-lab]');if(!b||b.tagName!=='BUTTON')return;const k=b.dataset.lab,st=S.labs[k],p=LABS[k].pr[st.p],v=st.v[st.p];
 if(b.dataset.i){lgo(k,+b.dataset.i);try{history.replaceState(null,'',`#${k}-${+b.dataset.i+1}`)}catch{}}
 else if(b.dataset.op){st.ans[st.p]=b.dataset.op;if(b.dataset.op===p.ok){if(p.go)Object.assign(v,p.go);H(k)('t'+st.p).className='done';}lsync(k);}
 else if(b.dataset.reset){st.v[st.p]=structuredClone(p.set);lpanel(k);H(k)('pt').scrollIntoView({block:'nearest'});}
 else if(b.dataset.kind){const key=b.dataset.key,x=isNaN(+b.dataset.v)?b.dataset.v:+b.dataset.v;if(b.dataset.kind==='m'){const a=v[key].includes(x)?v[key].filter(y=>y!==x):[...v[key],x];v[key]=p.ctl.find(c=>c[1]===key)[3]().map(o=>o[0]).filter(y=>a.includes(y));}else v[key]=x;lsync(k);}save();});
document.addEventListener('input',e=>{const t=e.target;if(!t.dataset.lab)return;const st=S.labs[t.dataset.lab];st.v[st.p][t.dataset.key]=+t.value;lsync(t.dataset.lab);save();});
/* links from the chapter list */
function route(){const m=location.hash.match(/^#(lab|coll|out)-(\d)$/);if(m&&LABS[m[1]].pr[m[2]-1]){lgo(m[1],m[2]-1);return m[1];}return null;}
document.addEventListener('click',e=>{const a=e.target.closest('[data-go]');if(!a)return;e.preventDefault();const[s,i]=a.dataset.go.split(':');if(s==='bench'){if(i)open(+i);}else if(LABS[s])lgo(s,i-1);
 try{history.replaceState(null,'','#'+(s==='bench'&&i?'problem-'+i:i?s+'-'+i:s))}catch{}$(s).scrollIntoView();});
for(const k in LABS)mount(k);
