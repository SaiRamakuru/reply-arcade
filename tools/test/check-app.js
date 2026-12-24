// checks: every link/file resolves, precache list is complete, gate, privacy, offline worker behaviour
const {JSDOM}=require("jsdom"),fs=require("fs"),path=require("path"),R=path.join(__dirname,"../../");
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):[path.relative(R,path.join(d,e.name))]);
const all=walk(R).filter(f=>!/^(tools|node_modules|\.git)/.test(f)&&!/README|LICENSE/.test(f)),bad=[];let links=0;
for(const f of all.filter(f=>/\.html$/.test(f))){const d=new JSDOM(fs.readFileSync(R+f,"utf8")).window.document;
 const ids=new Set([...d.querySelectorAll("[id]")].map(e=>e.id));
 d.querySelectorAll("[href],[src]").forEach(e=>{const h=e.getAttribute("href")||e.getAttribute("src");if(f==="404.html"&&h==="/")return;links++;if(h[0]==="#"){if(!ids.has(h.slice(1)))bad.push(f+" "+h);return}if(e.rel==="canonical"&&h==="https://baby.pickle-arcade.com/"+f.replace(/^index\.html$/,""))return;if(/^https?:/.test(h)){bad.push("outside link "+f+" "+h);return}const t=path.normalize(path.join(path.dirname(f),h.split(/[?#]/)[0]));if(!fs.existsSync(R+t))bad.push(f+" -> "+t);else if(h.includes("#")&&!fs.readFileSync(R+t,"utf8").includes('id="'+h.split("#")[1]+'"'))bad.push(f+" no spot "+h)})}
const sw=fs.readFileSync(R+"sw.js","utf8"),F=JSON.parse(sw.match(/FILES = (\[.*?\]);/)[1]);
F.push(...JSON.parse(sw.match(/TALK = (\[.*?\]);/)[1])); // the voice is saved too, a little later
all.filter(f=>!["sw.js","404.html","robots.txt","sitemap.xml","icons/og.png","NEW-GAMES.md"].includes(f)&&!F.includes(f)).forEach(f=>bad.push("not saved offline: "+f));F.filter(f=>!all.includes(f)).forEach(f=>bad.push("listed but missing: "+f));
if(bad.length)process.exitCode=1;console.log("files",all.length,"links",links,"offline list",F.length,bad.length?bad:"all good");
// child profiles, the grown-ups panel, and each page with something saved
const W={21:"twenty-one",32:"thirty-two",43:"forty-three",54:"fifty-four",65:"sixty-five",76:"seventy-six",87:"eighty-seven",98:"ninety-eight",39:"thirty-nine",57:"fifty-seven"};
let wrong=0;const ok=(n,c)=>{if(!c)wrong++;console.log(c?"ok  ":"FAIL",n)};let store={},reg=null;
const page=f=>{const dom=new JSDOM(fs.readFileSync(R+f,"utf8").replace(/<script[^>]*><\/script>/g,""),{runScripts:"outside-only",url:"https://baby.test/"+f}),w=dom.window;w.matchMedia=()=>({matches:false});
 for(const k in store)w.localStorage.setItem(k,store[k]);
 Object.defineProperty(w.document,"currentScript",{value:{src:"https://baby.test/app/gate.js"},configurable:true});w.navigator.serviceWorker={register:u=>(reg=u,Promise.resolve())};
 for(const s of["family","path","journey","gate","setup","pages"])w.eval(fs.readFileSync(R+"app/"+s+".js","utf8"));w.dispatchEvent(new w.Event("load"));
 const $=s=>w.document.querySelector(s);return{w,$,save:()=>{store={};for(let i=0;i<w.localStorage.length;i++){const k=w.localStorage.key(i);store[k]=w.localStorage.getItem(k)}},
 unlock(){$("[data-grownups]").click();$("#bp-gate-in").value=Object.keys(W).find(k=>$("#bp-gate-q").textContent.includes(W[k]));$("#bp-gate-ok").click()},
 submit(n,p,age=5){$("#g-add").click();$("#su-name").value=n;if(p!=null)$(`#su-pics [data-v="${p}"]`).click();if(age)$(`#su-age [data-v="${age}"]`).click();$("#su-go").click()}}};
const today=(()=>{const d=new Date(),f=x=>String(x).padStart(2,"0");return d.getFullYear()+"-"+f(d.getMonth()+1)+"-"+f(d.getDate())})();
let p=page("index.html");ok("first visit shows Start here",!p.$("#ph-start").hidden&&p.$("#ph-back").hidden&&p.$("#all-stars").hidden);ok("offline worker asked for "+reg,/sw\.js$/.test(reg));
store={"bp.pjc.total":"7","bp.pjc.d3":"7","bp.voice":"0","bp.last":JSON.stringify({s:"pickle-jar-count",n:"Pickle Jar Count",t:Date.now()}),"bp.days":JSON.stringify({[today]:["pickle-jar-count"]})};
p=page("index.html");ok("stars show with no child added",/7 stars/.test(p.$("#all-stars-n").textContent)&&p.$('[data-key="pjc"] .t-star').textContent.trim()==="7");
ok("continue card",p.$("#ph-cont-t").textContent==="Pickle Jar Count"&&/1 game today/.test(p.$("#ph-cont-d").textContent)&&p.$("#ph-try-a").textContent==="Brine Bubbles");
p.$("[data-grownups]").click();p.$("#bp-gate-in").value="1";p.$("#bp-gate-ok").click();ok("a wrong answer keeps the panel shut",p.$("#bp-gate-in-panel").hidden);
p.unlock();ok("the right one opens it",!p.$("#bp-gate-in-panel").hidden);p.submit("",0);ok("no empty name",p.w.BPFam.kids().length===0);p.$("#setup .pa-x").click();
p.submit("  Mia<b> ",1);ok("child added, name cleaned",p.w.BPFam.kids()[0].name==="Miab"&&p.w.BPFam.now().pic===1);
ok("earlier stars moved to the first child",p.w.BPFam.stats(p.w.BPFam.now().id).stars===7&&p.w.localStorage.getItem("bp.pjc.total")===null&&p.w.localStorage.getItem("bp.voice")==="0");
p.submit("Leo",2);const leo=p.w.BPFam.now();ok("a second child starts at 0",leo.name==="Leo"&&p.w.BPFam.stats(leo.id).stars===0);p.w.BPFam.set("bbl.total","4");p.save();
p=page("index.html");ok("each child sees only their own",/4 stars/.test(p.$("#all-stars-n").textContent)&&p.$('[data-key="pjc"] .t-star').textContent===""&&p.$("#ph-start").hidden);
ok("the path leads the home page",p.$("#ph-cont-t").textContent==="Pickle Jar Count"&&/#path$/.test(p.$("#ph-cont").href));p.$("#me").click();ok("who's playing lists both, no gate",p.w.document.querySelectorAll(".who").length===2);p.w.localStorage.setItem("bp.kid",p.w.BPFam.kids()[0].id);p.save();
p=page("index.html");ok("greeted by name",p.$("#back-h").textContent==="Welcome back, Miab");p=page("stars/index.html");ok("my stars",p.$("#st-n").textContent==="7"&&p.$("#st-s").textContent==="1"&&p.$("#st-g").textContent==="1 of "+fs.readdirSync(R+"games").filter(f=>!/html$/.test(f)).length&&/Miab/.test(p.$("#st-h").textContent));
p=page("games/index.html");ok("help me pick has a card for every choice",[...p.w.document.querySelectorAll(".ph-pa .ph-chip")].every(a=>(a.click(),[...p.w.document.querySelectorAll(".ph-pi .ph-chip")].every(b=>(b.click(),!!p.$("#ph-res-card a"))))));
p.unlock();const del=()=>p.$(".g-del");del().click();ok("delete asks once more",p.w.BPFam.kids().length===2);del().click();ok("one child deleted, the other kept",p.w.BPFam.kids().length===1&&p.w.BPFam.stats(leo.id).stars===4&&!Object.keys({...p.w.localStorage}).some(k=>k.includes(".pjc.")));
for(let i=0;i<7;i++)if(!p.$("#g-add").hidden)p.submit("Kid "+i,i%6);ok("six children at most",p.w.BPFam.kids().length===6&&p.$("#g-add").hidden);
p.$("#bp-gate-reset").click();ok("delete everything asks once more",p.w.localStorage.length>0);p.$("#bp-gate-reset").click();ok("then deletes everything",p.w.localStorage.length===0);
console.log("links out:",[...p.w.document.querySelectorAll("#bp-gate a")].map(a=>a.href).join(" "));
// the first setup needs no check, later ones do; the path; play time
store={};p=page("index.html");p.$("[data-setup]").click();ok("first setup opens straight away",!!p.$("#setup")&&!p.$("#bp-gate"));
const go=()=>{try{p.$("#su-go").click()}catch(e){}};
p.$("#su-name").value="Ana";go();ok("asks for the age",/age/.test(p.$("#su-msg").textContent)&&p.w.BPFam.kids().length===0);
p.$('#su-age [data-v="3"]').click();ok("a word for 2 and 3 year olds",!p.$("#su-little").hidden);p.$('#su-age [data-v="8"]').click();p.$('#su-sex [data-v="g"]').click();p.$('#su-sex [data-v="g"]').click();p.$('#su-min [data-v="30"]').click();go();
let g=p.w.BPGo;ok("saved: age, no boy or girl, 30 minutes",p.w.BPFam.now().age===8&&!p.w.BPFam.now().sex&&g.play().m===30&&!g.up());
ok("path for 8 starts in the garden",g.next().slug==="gherkin-garden"&&g.next().of===10);g.done("gherkin-garden",1,3);ok("then the robot",g.next().slug==="robot-pickle-path");
g.done("pickle-pizza",4,4);["robot-pickle-path","gherkin-grand-ramp","bridge-the-brine"].forEach(x=>g.done(x,3,3));ok("a weak set comes back a jar later",g.next().slug==="pickle-patch"&&(g.done("pickle-patch",4,4),g.next().slug==="gherkin-garden"&&g.next().back));
g.done("gherkin-garden",3,3);let seen=[];while(seen.length<4){seen.push(g.next().slug);g.done(g.next().slug,3,3)}ok("a game picked freely counts, so pizza is not repeated",!seen.includes("pickle-pizza")&&seen[0]==="gherkin-magnet-pier");
g.done("bbl",1,3);ok("another age's game leaves the path alone",g.next().slug===(seen.at(-1)==="stack-a-pickle"?"gherkin-garden":"stack-a-pickle"));
g.rest();p.save();p=page("index.html");ok("home rests when play time is over",p.w.document.body.classList.contains("resting")&&/rest, Ana/.test(p.$("#back-h").textContent)&&!p.$("#ph-cont").hasAttribute("href"));
p.$("[data-setup]").click();ok("more time needs the grown-up check",!p.$("#setup")&&p.$("#bp-gate").classList.contains("open"));p.$("#bp-gate-in").value=Object.keys(W).find(k=>p.$("#bp-gate-q").textContent.includes(W[k]));p.$("#bp-gate-ok").click();ok("then one tap on Start",!!p.$("#setup")&&p.$("#su-kid").hidden&&p.$('#su-min [aria-pressed="true"]').textContent==="30");go();ok("and play goes on",!p.w.BPGo.resting());
// worker
(async()=>{const h={},store={};let fetched=[];const cache={addAll:async rs=>rs.forEach(r=>store[new URL(r.url,"https://baby.test/").href]="saved"),match:async u=>store[new URL(u,"https://baby.test/").href],add:async r=>{store[new URL(r.url,"https://baby.test/").href]="voice saved"},put:async(u,r)=>{store[u]="kept"}};
new Function("self","caches","Request","fetch","location","URL",sw)({addEventListener:(t,f)=>h[t]=f,skipWaiting:async()=>console.log("new version takes over"),clients:{claim(){}}},{open:async()=>cache,keys:async()=>["baby-pickle-old","other"],delete:async k=>console.log("cleared",k)},class{constructor(u){this.url=u}},async u=>(fetched.push(u.url),{ok:true,clone:()=>1,toString:()=>"net"}),{origin:"https://baby.test"},URL);
const run=async(t,e)=>{let p;await h[t]({...e,waitUntil:x=>p=x,respondWith:x=>p=x});return p&&await p};
await run("install",{});await run("activate",{});
console.log("voice before",Object.keys(store).filter(k=>/voice\.js$/.test(k)).length);await run("message",{data:"save-voice"});console.log("voice after",Object.keys(store).filter(k=>/voice\.js$/.test(k)).length);
for(const u of["https://baby.test/","https://baby.test/games/pickle-bus/game.js?v=1","https://baby.test/none"])console.log(u,await run("fetch",{request:{url:u,method:"GET"}}));console.log("outside untouched",await run("fetch",{request:{url:"https://pickle-arcade.com/",method:"GET"}}))})();
if(wrong)process.exitCode=1;
