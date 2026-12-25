// Run: node build.mjs   Writes ../index.html, one self-contained page.
import fs from"node:fs";process.chdir(import.meta.dirname);
import*as r from"./rig.mjs";import*as k from"./vendor/anatomy/iso-kit.mjs";import*as m from"./model.mjs";import*as f from"./figs.mjs";
const SEC=[["lab","Marker lab","Before anyone can read a fingerprint, someone has to get clean DNA and find markers worth reading. Each problem lights the part of the bench it uses.","Take away: every route to a marker is a chain of losses. Pick the route whose worst step you can afford.",f.lab,"Choose a problem in the marker lab"],
["coll","Seed collection","Sixty jars stand in for a seed bank. The question changes from “what is this plant?” to “which plants are worth keeping, testing or crossing?”","Take away: count what is different, not how many you hold. Relatives repeat each other.",f.rack,"Choose a problem in the seed collection"],
["out","Outbreeding field","Ryegrass and clover cannot pollinate themselves, so a variety is a crowd of different plants. One plant is never the variety.","Take away: for a crop that outcrosses, decide how many plants before you decide how many markers.",f.plot,"Choose a problem in the field"]];
const labs=SEC.map(([k,h,intro,take,fig,lab])=>`<section class="work" id="${k}" aria-label="${h}" style="border-top:12px solid var(--bg)">
<div class="rig on"><div class="hold"><h2>${h}</h2><p>${intro}</p>
<div class="iso"><div class="stage static" id="${k}-rig">${fig()}</div></div>
<div class="read"><div id="${k}-read" aria-live="off"></div></div><p class="take">${take}</p></div></div>
<div class="panel"><div class="tabs" id="${k}-tabs" role="group" aria-label="${lab}"></div>
<h2 id="${k}-pt"></h2><p id="${k}-pq"></p><div class="btns" id="${k}-pa"></div>
<p class="later" id="${k}-later">Answer first. Then the controls open and you can test your answer.</p>
<div class="ctl" id="${k}-ctl"></div>${k==="coll"?`<svg class="plot" id="coll-peaks" viewBox="0 0 460 140" role="img" aria-label="Peaks seen" hidden></svg>`:""}
<div class="fb" id="${k}-fb" role="status"></div>
<div id="${k}-work"><span class="lab">Worked with your numbers</span><p class="wk" id="${k}-wk"></p></div>
<div class="btns"><button type="button" id="${k}-reset" data-lab="${k}" data-reset="1">Back to the starting values</button></div>
<p class="src" id="${k}-ps"></p></div>
<div class="chain" data-k="${k}"><h3>What this does down the line</h3><ol id="${k}-chain"></ol></div></section>`).join("\n");
const CH=[["Single-letter differences (SNPs)","four"],["Microsatellites","bench:2"],["Random primers","lab:2"],["SNPs on DNA chips","lab:7"],["Plant genetic resources","coll:1"],["International seed collections","coll:2"],["Wild tea tree","coll:3"],["Pacific taro","similar"],["Sugarcane","bench:1"],["Wheat and its wild parents","coll:4"],["Barley, RFLP against AFLP","coll:6"],["Finding SNPs in maize","lab:6"],["Enriched libraries","lab:3"],["Markers from related species","lab:4"],["Markers from gene sequences","lab:5"],["Extracting DNA","lab:1"],["Recording microsatellite data","bench:3"],["Commercial uses","bench:6"],["Reading without a gel","lab:8"],["Decisions in wheat breeding","seedlings"],["Outbreeding forage crops","out:1"]];
const chapters=`<section class="sec" id="chapters"><div class="wrap"><h2>Find a chapter</h2><p class="lead2">All 21 chapters of the book, with the place in this lesson where each one is put to work.</p><ol class="chs">${CH.map(([t,g],i)=>{const[s,n]=g.split(":");return`<li><a href="#${n?(s==="bench"?"problem-":s+"-")+n:s}" data-go="${g}"><b>${i+1}</b><span>${t}</span></a></li>`;}).join("")}</ol></div></section>
<style>.chs{list-style:none;margin:24px 0 0;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,280px),1fr));gap:4px 24px}.chs a{display:flex;gap:14px;align-items:baseline;min-height:44px;padding:9px 0;color:var(--ink);text-decoration:none;border-bottom:1px solid var(--rule)}.chs b{font-size:22px;font-stretch:88%;min-width:1.4em;color:var(--hot);font-variant-numeric:tabular-nums}.chs a:hover span{text-decoration:underline}</style>`;
const wrap=(n,f)=>{const s=fs.readFileSync(f,"utf8"),e=[...s.matchAll(/^export (?:const|function|let) (\w+)/gm)].map(x=>x[1]);return`const ${n}=(()=>{${s.replace(/^export /gm,"")}\nreturn{${e.join(",")}};})();`;};
// only the drawing helpers the page calls are shipped
const css=k.ISO_CSS.split("\n").filter(l=>/^\.iso-(svg|solid|fill|shade|top|halo|line|dots|face)|^\.iso-svg/.test(l)).join("\n");
const C=`const C={P1:${JSON.stringify(r.P1)},P2:${JSON.stringify(r.P2)},G:{...${JSON.stringify(r.G)},ly:i=>-40+i*9.2},TR:${JSON.stringify(r.TR)}};Object.assign(C,${JSON.stringify({Q1:f.Q1,Q2:f.Q2,Q3:f.Q3,PLT:f.PLT,TUB:f.TUB,CARD:f.CARD,CHIP:f.CHIP,JAR:f.JAR,CLP:f.CLP,GC:f.GC})});C.plug=n=>{const t=C.TR[Math.floor(n/96)],m=n%96;return[t.x+5.5+(m%12)*6,t.y+7+Math.floor(m/12)*6];};`;
const put={ISO:css,FIG1:r.bench([...m.NAMES,"Sample"]),FIG2:r.field(),KIT:wrap("K","vendor/anatomy/iso-kit.mjs"),MODEL:wrap("M1","model.mjs")+wrap("M2","labs-model.mjs")+"const M={...M1,...M2};"+C,TEXT:wrap("I1","i18n.mjs")+wrap("I2","i18n-labs.mjs")+"const I={D:{...I1.D,...I2.E}};",LIVE:fs.readFileSync("live.js","utf8").replace("/*LABSJS*/",()=>fs.readFileSync("labs.js","utf8")),LABS:labs,CHAPTERS:chapters};
let h=fs.readFileSync("page.html","utf8");for(const k of["KIT","MODEL","LIVE"])put[k]=put[k].replaceAll("</script","<\\/script").replaceAll("<!--","<\\!--");for(const[a,b]of Object.entries(put))h=h.replace(`/*${a}*/`,()=>b);
h=h.replace("</body>",()=>"<!-- Drawing kit: Anatomy by Ryan, https://github.com/wheresryan22/anatomy\n"+fs.readFileSync("vendor/anatomy/LICENSE","utf8").trim()+"\n-->\n</body>");
fs.writeFileSync("../index.html",h);console.log(h.length);
