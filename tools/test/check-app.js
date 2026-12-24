// checks: every link/file resolves, precache list is complete, gate, privacy, offline worker behaviour
const {JSDOM}=require("jsdom"),fs=require("fs"),path=require("path"),R=path.join(__dirname,"../../");
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):[path.relative(R,path.join(d,e.name))]);
const all=walk(R).filter(f=>!/^(tools|node_modules|\.git)/.test(f)&&!/README|LICENSE/.test(f)),bad=[];let links=0;
for(const f of all.filter(f=>/\.html$/.test(f))){const d=new JSDOM(fs.readFileSync(R+f,"utf8")).window.document;
 const ids=new Set([...d.querySelectorAll("[id]")].map(e=>e.id));
 d.querySelectorAll("[href],[src]").forEach(e=>{const h=e.getAttribute("href")||e.getAttribute("src");if(f==="404.html"&&h==="/")return;links++;if(h[0]==="#"){if(!ids.has(h.slice(1)))bad.push(f+" "+h);return}if(/^https?:/.test(h)){bad.push("outside link "+f+" "+h);return}const t=path.normalize(path.join(path.dirname(f),h.split("?")[0]));if(!fs.existsSync(R+t))bad.push(f+" -> "+t)})}
const sw=fs.readFileSync(R+"sw.js","utf8"),F=JSON.parse(sw.match(/FILES = (\[.*?\]);/)[1]);
all.filter(f=>!["sw.js","404.html","robots.txt"].includes(f)&&!F.includes(f)).forEach(f=>bad.push("not saved offline: "+f));F.filter(f=>!all.includes(f)).forEach(f=>bad.push("listed but missing: "+f));
console.log("files",all.length,"links",links,"offline list",F.length,bad.length?bad:"all good");
// gate
const dom=new JSDOM(fs.readFileSync(R+"index.html","utf8").replace(/<script[^>]*><\/script>/g,""),{runScripts:"outside-only",url:"https://baby.test/index.html"}),w=dom.window;w.matchMedia=()=>({matches:false});
Object.defineProperty(w.document,"currentScript",{value:{src:"https://baby.test/app/gate.js"},configurable:true});let reg=null;w.navigator.serviceWorker={register:u=>(reg=u,Promise.resolve())};
w.localStorage.setItem("bp.pjc.total","7");w.eval(fs.readFileSync(R+"app/gate.js","utf8"));w.eval(fs.readFileSync(R+"app/home.js","utf8"));w.dispatchEvent(new w.Event("load"));
const $=s=>w.document.querySelector(s);let asked=0;const ev=new w.Event("beforeinstallprompt",{cancelable:true});ev.prompt=()=>asked++;w.dispatchEvent(ev);
console.log("worker",reg,"| stars",$("#all-stars").textContent,"| tiles",w.document.querySelectorAll(".tile svg").length);
$("[data-grownups]").click();const W={21:"twenty-one",32:"thirty-two",43:"forty-three",54:"fifty-four",65:"sixty-five",76:"seventy-six",87:"eighty-seven",98:"ninety-eight",39:"thirty-nine",57:"fifty-seven"};
$("#bp-gate-in").value="1";$("#bp-gate-ok").click();console.log("wrong keeps shut",$("#bp-gate-in-panel").hidden);
$("#bp-gate-in").value=Object.keys(W).find(k=>$("#bp-gate-q").textContent.includes(W[k]));$("#bp-gate-ok").click();
console.log("open",!$("#bp-gate-in-panel").hidden,"install shown",!$("#bp-install").hidden,"ios line hidden",$("#bp-ios").hidden,[...w.document.querySelectorAll("#bp-gate a")].map(a=>a.href));
$("#bp-install-go").click();console.log("asked",asked);$("#bp-gate-reset").click();console.log("reset",w.localStorage.length);
// worker
(async()=>{const h={},store={};let fetched=[];const cache={addAll:async rs=>rs.forEach(r=>store[new URL(r.url,"https://baby.test/").href]="saved"),match:async u=>store[new URL(u,"https://baby.test/").href],add:async r=>{store[new URL(r.url,"https://baby.test/").href]="voice saved"},put:async(u,r)=>{store[u]="kept"}};
new Function("self","caches","Request","fetch","location","URL",sw)({addEventListener:(t,f)=>h[t]=f,clients:{claim(){}}},{open:async()=>cache,keys:async()=>["baby-pickle-old","other"],delete:async k=>console.log("cleared",k)},class{constructor(u){this.url=u}},async u=>(fetched.push(u.url),{ok:true,clone:()=>1,toString:()=>"net"}),{origin:"https://baby.test"},URL);
const run=async(t,e)=>{let p;await h[t]({...e,waitUntil:x=>p=x,respondWith:x=>p=x});return p&&await p};
await run("install",{});await run("activate",{});
console.log("voice before",Object.keys(store).filter(k=>/voice\.js$/.test(k)).length);await run("message",{data:"save-voice"});console.log("voice after",Object.keys(store).filter(k=>/voice\.js$/.test(k)).length);
for(const u of["https://baby.test/","https://baby.test/games/pickle-bus/game.js?v=1","https://baby.test/none"])console.log(u,await run("fetch",{request:{url:u,method:"GET"}}));console.log("outside untouched",await run("fetch",{request:{url:"https://pickle-arcade.com/",method:"GET"}}))})();
