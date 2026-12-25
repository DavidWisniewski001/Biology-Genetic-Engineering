// Run: node build.mjs   Writes ../index.html, one self-contained page.
import fs from"node:fs";process.chdir(import.meta.dirname);
import*as r from"./rig.mjs";import*as k from"./vendor/anatomy/iso-kit.mjs";import*as m from"./model.mjs";
const wrap=(n,f)=>{const s=fs.readFileSync(f,"utf8"),e=[...s.matchAll(/^export (?:const|function|let) (\w+)/gm)].map(x=>x[1]);return`const ${n}=(()=>{${s.replace(/^export /gm,"")}\nreturn{${e.join(",")}};})();`;};
// only the drawing helpers the page calls are shipped
const css=k.ISO_CSS.split("\n").filter(l=>/^\.iso-(svg|solid|fill|shade|top|halo|line|dots|face)|^\.iso-svg/.test(l)).join("\n");
const C=`const C={P1:${JSON.stringify(r.P1)},P2:${JSON.stringify(r.P2)},G:{...${JSON.stringify(r.G)},ly:i=>-40+i*9.2},TR:${JSON.stringify(r.TR)}};C.plug=n=>{const t=C.TR[Math.floor(n/96)],m=n%96;return[t.x+5.5+(m%12)*6,t.y+7+Math.floor(m/12)*6];};`;
const put={ISO:css,FIG1:r.bench([...m.NAMES,"Sample"]),FIG2:r.field(),KIT:wrap("K","vendor/anatomy/iso-kit.mjs"),MODEL:wrap("M","model.mjs")+C,TEXT:wrap("I","i18n.mjs"),LIVE:fs.readFileSync("live.js","utf8")};
let h=fs.readFileSync("page.html","utf8");for(const k of["KIT","MODEL","LIVE"])put[k]=put[k].replaceAll("</script","<\\/script").replaceAll("<!--","<\\!--");for(const[a,b]of Object.entries(put))h=h.replace(`/*${a}*/`,()=>b);
h=h.replace("</body>",()=>"<!-- Drawing kit: Anatomy by Ryan, https://github.com/wheresryan22/anatomy\n"+fs.readFileSync("vendor/anatomy/LICENSE","utf8").trim()+"\n-->\n</body>");
fs.writeFileSync("../index.html",h);console.log(h.length);
