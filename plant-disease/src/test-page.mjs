// Moves every control and presses every button, in each language, at three sizes. Set CHROME to your browser's path if needed.
import {chromium} from "playwright-core";
const b=await chromium.launch({executablePath:process.env.CHROME||"/usr/bin/google-chrome",args:["--no-sandbox"]});let bad=0;const err=(m)=>{bad++;console.log("FAIL",m)};
for(const lang of (process.argv[2]||"en,tl,es,pt").split(","))for(const [w,h,scheme] of [[1280,900,"light"],[390,844,"light"],[768,1000,"dark"]]){
 const p=await b.newPage({viewport:{width:w,height:h},colorScheme:scheme});p.on("console",m=>m.type()==="error"&&err(m.text()));p.on("pageerror",e=>err(e.message));
 await p.goto(new URL("../index.html",import.meta.url).href);
 await p.selectOption("#lang",lang);if(await p.evaluate(()=>document.documentElement.lang)!==lang)err("lang "+lang);
 const r=await p.evaluate(async()=>{const out=[];const wait=(ms)=>new Promise(r=>setTimeout(r,ms));const junk=(s,why)=>{const t=s.innerHTML;if(/NaN|Infinity|undefined|\[object|\{\{/.test(t))out.push(s.id+" bad text "+why+": "+(t.match(/.{40}(NaN|Infinity|undefined|\[object).{20}/)||[])[0])};
  if(document.documentElement.scrollWidth>innerWidth)out.push("sideways scroll "+document.documentElement.scrollWidth);
  for(const s of document.querySelectorAll(".prob:not(.clin)")){s.scrollIntoView();await wait(120);
   for(const i of s.querySelectorAll(".ctls input")){ if(i.type==="range"){for(const v of [i.min,i.max]){i.value=v;i.dispatchEvent(new Event("input",{bubbles:true}));await wait(20);junk(s,i.id+"="+v)}} else {i.click();await wait(60);junk(s,"toggle")}}
   await wait(700);junk(s,"settled");
   for(const x of s.querySelectorAll("button")){if(x.offsetParent){x.click();await wait(50);junk(s,x.textContent)}}
   for(const x of s.querySelectorAll(".predict input,.check input")){x.click();await wait(30);if(!x.closest("fieldset").querySelector(".fb").textContent)out.push("no feedback");}
   const ok=s.querySelectorAll('fieldset[data-ok]').length;if(ok!==2)out.push("quiz "+s.id);
   s.querySelector(".reset").click();await wait(900);junk(s,"reset");
   const ch=s.querySelectorAll("tr.chg").length;if(ch)out.push(s.id+" not reset");
  }return out});
 r.forEach(err);console.log(lang,w,scheme,"done");await p.close();}
await b.close();console.log(bad?bad+" failures":"e2e passed");
