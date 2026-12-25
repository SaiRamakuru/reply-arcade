// the home page sky: which scene shows when, what is asked, how often, and what stays on the device
const {JSDOM}=require("jsdom"),fs=require("fs"),path=require("path"),R=path.join(__dirname,"../../"),src=fs.readFileSync(R+"app/sky.js","utf8");
let wrong=0;const ok=(n,c)=>{if(!c)wrong++;console.log(c?"ok  ":"FAIL",n)};
const obs=(icon,min=20)=>({properties:{icon:icon&&"https://api.weather.gov/icons/land/day/"+icon+"?size=medium",textDescription:"",timestamp:new Date(Date.now()-min*6e4).toISOString()}});
async function open(store={},answer,opt={}){const calls=[],w=new JSDOM("<!doctype html><html><head><meta name=theme-color content=x></head><body></body></html>",{runScripts:"outside-only",url:"https://baby.test/index.html"+(opt.hash||"")}).window;
 for(const k in store)w.localStorage.setItem(k,typeof store[k]==="string"?store[k]:JSON.stringify(store[k]));
 w.fetch=(u,o)=>{calls.push([u,o]);return answer instanceof Error?Promise.reject(answer):Promise.resolve({ok:!opt.bad,json:()=>Promise.resolve(answer)})};w.AbortController=undefined;
 if(opt.offline)Object.defineProperty(w.navigator,"onLine",{value:false});
 w.eval(src);await new Promise(r=>setTimeout(r,20));const h=w.document.documentElement;return{w,calls,sky:h.getAttribute("data-sky"),time:h.getAttribute("data-time"),season:h.getAttribute("data-season"),wx:()=>JSON.parse(w.localStorage.getItem("bp.wx"))}}
const AUS=["Austin","KAUS",30.2,-97.7],now=Date.now(),MIN=6e4;
(async()=>{
 let p=await open();ok("no city: clear, nothing is asked",p.sky==="clear"&&!p.calls.length&&/day|night/.test(p.time)&&p.season);
 p=await open({"bp.sky":AUS},obs("rain_showers,40"));ok("a city: rain shows",p.sky==="rain"&&p.calls.length===1);
 ok("it sends the airport's code and nothing else",p.calls[0][0]==="https://api.weather.gov/stations/KAUS/observations/latest"&&p.calls[0][1].credentials==="omit"&&p.calls[0][1].referrerPolicy==="no-referrer"&&!p.calls[0][1].body&&!p.calls[0][1].headers);
 p=await open({"bp.sky":AUS,"bp.wx":{s:"KAUS",k:"snow",t:now-50*MIN,a:now-50*MIN}},obs("skc"));ok("not again within the hour",p.sky==="snow"&&!p.calls.length);
 p=await open({"bp.sky":AUS,"bp.wx":{s:"KAUS",k:"snow",t:now-61*MIN,a:now-61*MIN}},obs("ovc"));ok("again after an hour",p.sky==="cloud"&&p.calls.length===1);
 p=await open({"bp.sky":AUS,"bp.wx":{s:"KAUS",k:"rain",t:now-120*MIN,a:now-120*MIN}},new Error("down"));ok("no answer: the last one stays",p.sky==="rain"&&p.calls.length===1);
 p=await open({"bp.sky":AUS,"bp.wx":p.wx()},obs("skc"));ok("and it waits before trying again",!p.calls.length);
 p=await open({"bp.sky":AUS,"bp.wx":{s:"KAUS",k:"rain",t:now-181*MIN,a:now-181*MIN}},null,{offline:true});ok("offline for three hours: a clear sky, nothing asked",p.sky==="clear"&&!p.calls.length);
 p=await open({"bp.sky":AUS,"bp.wx":{s:"KDFW",k:"rain",t:now,a:now}},obs("skc"));ok("a new city does not show the old city's weather",p.sky==="clear"&&p.calls.length===1);
 p=await open({"bp.sky":AUS},obs("rain",400));ok("a very old report is not used",p.sky==="clear");
 p=await open({"bp.sky":AUS},{properties:{}});ok("an empty answer is fine",p.sky==="clear");p=await open({"bp.sky":AUS},{},{bad:1});ok("an error page is fine",p.sky==="clear");
 for(const bad of["x",'["A","../x",1,2]','{"a":1}','["A","KAUS",null,"z"]','["A","KAUS/../",1,2]']){p=await open({"bp.sky":bad},obs("rain"));ok("a broken city is ignored: "+bad,!p.calls.length&&p.sky==="clear")}
 p=await open({},null,{hash:"#sky=snow,night,winter"});ok("a scene can be tested",p.sky==="snow"&&p.time==="night"&&p.season==="winter");
 const S=p.w.BPSky,t=x=>S.light(AUS,new Date(x));ok("sunrise and sunset in Austin, winter and summer",t("2026-12-24T13:15Z")==="night"&&t("2026-12-24T13:35Z")==="day"&&t("2026-12-24T23:25Z")==="day"&&t("2026-12-24T23:50Z")==="night"&&t("2026-06-22T01:25Z")==="day"&&t("2026-06-22T01:50Z")==="night");
 ok("the far north in winter and summer",S.light(["F","PAFA",64.8,-147.9],new Date("2026-12-21T16:00Z"))==="night"&&S.light(["F","PAFA",64.8,-147.9],new Date("2026-06-21T07:00Z"))==="day");
 const w={window:{}};new Function("window",fs.readFileSync(R+"app/cities.js","utf8"))(w.window);const l=w.window.BPCities.flatMap(s=>s[1]);ok(l.length+" cities, each with an airport and a place",l.every(c=>c[0]&&/^[KPT][A-Z]{3}$/.test(c[1])&&c[2]>17&&c[2]<66&&c[3]<-65&&c[3]>-161));
 const csp=f=>/connect-src ([^;]+);/.exec(fs.readFileSync(R+f,"utf8"))[1];ok("only the home page may ask",csp("index.html")==="https://api.weather.gov"&&["games/index.html","stars/index.html","privacy.html","games/pickle-bus/index.html"].every(f=>csp(f)==="'none'"));
 if(wrong)process.exitCode=1;process.exit();
})();
