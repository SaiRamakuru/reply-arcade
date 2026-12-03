/* Pickle TV: a 90s pixel TV on the home page that flips through five channels.
     CH 1 Next drop: countdown to the next drop, from drops.js (load ../drops.js first), in Eastern and the viewer's own time.
     CH 2 Trivia questions packed, CH 4 Cards to guess: real counts from tv-stats.json (made by node tools/tv-stats.js).
     CH 3 Games live: counted from the home page grid when the page loads.
    CH 5 Dill Drive: our own pixel map of the Hyderabad ORR; features each drivable highway in turn, with a button to drive it.
    CH 6 Quiz Hour: two pickle hosts trade pop culture trivia from pickle-tv/quiz-hour.json. Dill asks, Gherk blurts a guess
      (usually wrong), Dill reveals. It plays like a broadcast: the clock picks the question on air, the same for every viewer.
      The big page also shows the banter as a running feed under the TV.
   A pixel pickle news anchor reads each channel out from the desk.
   Flips every 6 seconds and on tap. With reduced motion it only flips on tap, with no static and a still anchor.
   Fills <div id="pickle-tv"></div>. Home page: <script src="pickle-tv.js" defer>.
   Big TV page (/pickle-tv/): <script src="../pickle-tv.js" data-mode="page" defer>, which also draws a channel guide. */
(function () {
  "use strict";
  var me = document.currentScript;
  var PAGE = !!(me && me.getAttribute("data-mode") === "page");
  var STATS = me && me.src ? new URL("tv-stats.json", me.src).href : "tv-stats.json";
  var host = document.getElementById("pickle-tv");
  if (!host || !window.PKDrops) return;
  var D = window.PKDrops, SPIN = 6000, DD = me && me.src ? new URL("dill-drive/", me.src).pathname : "/dill-drive/";
  var calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var S = null; // tv-stats.json once loaded

  function clock(ms) { var t = Math.max(0, Math.floor(ms / 1000)), p = function (x) { return String(x).padStart(2, "0"); }; return p(Math.floor(t / 3600)) + ":" + p(Math.floor(t % 3600 / 60)) + ":" + p(t % 60); }
  function fmt(n) { return Number(n).toLocaleString("en-US"); }
  function timeIn(t, tz) {
    try { return new Date(t).toLocaleTimeString("en-US", { timeZone: tz, hour: "numeric", minute: "2-digit" }); }
    catch (e) { return ""; }
  }
  function sameClock(t) { try { return timeIn(t) === timeIn(t, "America/New_York"); } catch (e) { return true; } }
  function liveGames() {
    var all = [].slice.call(document.querySelectorAll("#grid > li[data-tags]"));
    if (!all.length) return { live: S ? S.games : 0, soon: 0 };
    var live = all.filter(function (li) { return !/\bsoon\b/.test(li.dataset.tags); }).length;
    return { live: live, soon: all.length - live };
  }

  // Dill Drive's highways, featured one at a time on CH 5 (same order players care about: Hyderabad first).
  var ROADS = [["orr", "ORR", "the ORR", "158 km round Hyderabad, all 22 exits"], ["i35", "I-35", "I-35", "Laredo to Duluth, 1,569 miles"],
    ["n44", "NH 44", "NH 44", "Srinagar to Kanyakumari, 3,745 km"], ["i10", "I-10", "I-10", "Los Angeles to Jacksonville, 2,460 miles"],
    ["n48", "NH 48", "NH 48", "Delhi to Chennai, 2,807 km"], ["i95", "I-95", "I-95", "Miami to Houlton, 1,906 miles"],
    ["h65", "NH 65", "NH 65", "Pune to Vijayawada via Hyderabad, about 855 km"], ["i5", "I-5", "I-5", "San Diego to Blaine, 1,381 miles"],
    ["n16", "NH 16", "NH 16", "Kolkata to Chennai, 1,711 km"], ["i90", "I-90", "I-90", "Seattle to Boston, 3,100 miles"],
    ["n66", "NH 66", "NH 66", "Panvel to Kanyakumari, 1,622 km"], ["i40", "I-40", "I-40", "Barstow to Wilmington, 2,557 miles"],
    ["n27", "NH 27", "NH 27", "Porbandar to Silchar, 3,507 km"], ["i80", "I-80", "I-80", "San Francisco to Teaneck, 2,901 miles"],
    ["n19", "NH 19", "NH 19", "Delhi to Kolkata, 1,435 km"], ["i75", "I-75", "I-75", "Miami to Sault Ste. Marie, 1,786 miles"],
    ["n53", "NH 53", "NH 53", "Hajira to Paradip, 1,781 km"], ["i70", "I-70", "I-70", "Cove Fort to Baltimore, 2,061 miles"],
    ["h163", "NH 163", "NH 163", "Chevella to Warangal, about 195 km"], ["i15", "I-15", "I-15", "San Diego to Sweetgrass, 1,434 miles"],
    ["h765", "NH 765", "NH 765", "Hyderabad to Srisailam, about 180 km"], ["i55", "I-55", "I-55", "New Orleans to Chicago, 964 miles"],
    ["h765d", "NH 765D", "NH 765D", "Hyderabad to Medak, about 85 km"], ["h930p", "NH 930P", "NH 930P", "Hyderabad to Kothagudem, about 255 km"],
    ["h161", "NH 161", "NH 161", "Hyderabad to Akola, about 465 km"], ["h161aa", "NH 161AA", "NH 161AA", "Narsapur to Bhongir, about 100 km"]];
  var road = 0, roadT = null;

  // CH 6 Quiz Hour. Every question gets a 14 s slot: Dill asks (0-6.5 s), Gherk guesses (6.5-10 s), Dill reveals (10-14 s).
  // Each loop through the bank is a fresh shuffle seeded by the UTC day and loop number, so everyone sees the same question.
  var QH = me && me.src ? new URL("pickle-tv/quiz-hour.json", me.src).href : "/pickle-tv/quiz-hour.json";
  var QSLOT = 14000, QASK = 6500, QGUESS = 3500, Q = null, qOrd = {};
  var QG = ["Ooh ooh! {x}!", "Easy. {x}.", "Final answer: {x}!", "I'm 100% brined on this. {x}.", "{x}! Don't even check.", "Pickle intuition says {x}.",
    "Buzz! {x}!", "My gut says {x}. My gut is a pickle.", "{x}, obviously.", "Lock it in. {x}!", "Ooh, I know this one. {x}!", "Is it {x}? It's {x}."];
  var QW = ["Nope. It's {x}.", "Brine-dead wrong. It's {x}.", "Not even close. It's {x}.", "Swing and a miss. It's {x}.", "Sour answer. It's {x}.",
    "Wrong jar, Gherk. It's {x}.", "Dill-appointing. It's {x}.", "You're in a pickle. It's {x}.", "Ha. No. It's {x}."];
  var QR = ["Ugh. Correct. It's {x}.", "Fine. Yes. It's {x}.", "Even a soggy pickle gets one right. {x}!", "Correct! Somebody check his brine. {x}!"];
  function qFill(t, x) { x = String(x).replace(/[.!?]+$/, ""); return t.split("{x}").join(x); }
  function qAt(t) {               // the question on air at instant t
    if (!Q) return null;
    var n = Q.q.length, day = Math.floor(t / 864e5), into = t - day * 864e5, s = Math.floor(into / QSLOT), key = day + ":" + Math.floor(s / n);
    if (!qOrd[key]) {
      if (Object.keys(qOrd).length > 3) qOrd = {};
      qOrd[key] = D.shuffle(Q.q.map(function (_, i) { return i; }), D.rng(D.hash("quiz-hour:" + key)));
    }
    var at = into - s * QSLOT;
    return { i: qOrd[key][s % n], no: s % n + 1, n: n, into: at, left: QSLOT - at, ph: at < QASK ? 0 : at < QASK + QGUESS ? 1 : 2 };
  }
  function qLines(i) {            // [Dill asks, Gherk guesses, Dill reveals]; Gherk gets about one in seven right
    var x = Q.q[i], h = D.hash(x[1]), right = h % 7 === 0, R = right ? QR : QW;
    return [{ w: "d", t: x[1] }, { w: "g", t: qFill(QG[h % QG.length], right ? x[2] : x[3]) }, { w: "d", t: qFill(R[(h >>> 5) % R.length], x[2]), right: right, a: x[2] }];
  }
  function qCat(i) { return Q.c[Q.q[i][0]]; }

  var CH = [
    { k: "Next drop", v: function () { return clock(D.msToNext()); }, s: function () {
        var n = D.dropNow() + 1, at = D.dropAt(n), et = D.slot(n) + " ET";
        return "Lands " + et + (sameClock(at) ? "" : " · " + timeIn(at) + " your time");
      } },
    { k: "Trivia questions packed", v: function () { return S ? fmt(S.questions) : "…"; }, s: function () {
        return S ? fmt(S.trivia["fandom-trivia"]) + " in Fandom Trivia alone" : "Counting the jar…";
      } },
    { k: "Games live", v: function () { return liveGames().live ? String(liveGames().live) : "…"; }, s: function () {
        var g = liveGames(); return g.soon ? g.soon + " more coming soon" : "All free to play";
      } },
    { k: "Cards to guess", v: function () { return S ? fmt(S.cards) : "…"; }, s: function () {
        return S ? S.shows + " TV shows · " + S.cinemas + " cinemas · " + fmt(S.players) + " players" : "";
      } },
    { k: "Drive across highways", v: function () { return ROADS[road][1]; }, s: function () {
        return ROADS[road][3] + " · 11 in the US, 16 in India";
      } },
    { k: "Quiz Hour", quiz: true, v: function () { return Q ? fmt(Q.q.length) : "…"; }, s: function () {
        return "pop culture questions. Dill asks, Gherk guesses, on air all day.";
      } }
  ];

  var CSS =
    ".ptv{width:100%;margin:18px auto 0;max-width:" + (PAGE ? "760px" : "560px") + "}" +
    ".ptv-set{position:relative;padding-top:30px}" +
    ".ptv-ears{position:absolute;top:0;left:50%;width:96px;height:34px;transform:translateX(-50%);pointer-events:none}" +
    ".ptv-ears i{position:absolute;bottom:4px;left:calc(50% - 2px);width:4px;height:34px;background:#B9AED6;transform-origin:50% 100%;box-shadow:2px 0 0 var(--hard,#0B0414)}" +
    ".ptv-ears i:nth-child(1){transform:rotate(-38deg)}.ptv-ears i:nth-child(2){transform:rotate(32deg)}" +
    ".ptv-ears i::before{content:'';position:absolute;top:-6px;left:-3px;width:10px;height:10px;background:var(--gold,#FFC83D);box-shadow:2px 2px 0 var(--hard,#0B0414)}" +
    ".ptv-ears b{position:absolute;bottom:-2px;left:50%;width:30px;height:10px;transform:translateX(-50%);background:#3A1A0E;border:2px solid var(--hard,#0B0414);border-bottom:0;border-radius:8px 8px 0 0}" +
    ".ptv-cab{display:flex;gap:10px;padding:10px;border:3px solid var(--hard,#0B0414);border-radius:14px;" +
      "background:repeating-linear-gradient(97deg,rgba(0,0,0,.10) 0 2px,transparent 2px 7px,rgba(255,220,170,.06) 7px 8px,transparent 8px 13px),linear-gradient(180deg,#7A4528,#5A2F1A 55%,#4A2414);" +
      "box-shadow:inset 0 2px 0 rgba(255,220,170,.25),inset 0 -3px 0 rgba(0,0,0,.35),5px 5px 0 var(--hard,#0B0414)}" +
    ".ptv-bez{flex:1;min-width:0;padding:6px;border-radius:16px;background:#2A1A12;box-shadow:inset 0 0 0 2px #120804}" +
    ".ptv-scr{position:relative;display:flex;align-items:flex-end;gap:10px;width:100%;min-height:" + (PAGE ? "clamp(200px,48vw,300px)" : "128px") + ";overflow:hidden;text-align:left;cursor:pointer;font:inherit;color:inherit;" +
      "border:0;border-radius:20px/16px;padding:10px 14px 12px;background:radial-gradient(120% 95% at 50% 42%,#173A16,#0C2010 62%,#040A05)}" +
    ".ptv-scr:focus-visible{outline:3px solid var(--gold,#FFC83D);outline-offset:3px}" +
    ".ptv-scr::after{content:'';position:absolute;inset:0;pointer-events:none;border-radius:inherit;" +
      "background:repeating-linear-gradient(to bottom,rgba(255,255,255,.035) 0 1px,transparent 1px 3px),radial-gradient(130% 100% at 50% 50%,transparent 58%,rgba(0,0,0,.5))}" +
    ".ptv-top{display:flex;justify-content:space-between;gap:8px;font-family:var(--f-pixel,monospace);font-size:9px;line-height:1.4;text-transform:uppercase;letter-spacing:.04em}" +
    ".ptv-ch{color:var(--gold,#FFC83D)}.ptv-brand{color:rgba(217,255,168,.55)}" +
    ".ptv-txt{flex:1;min-width:0;align-self:stretch;display:flex;flex-direction:column}" +
    ".ptv-body{position:relative;z-index:1;margin-top:10px}" +
    ".ptv-k{display:block;font-family:var(--f-display,system-ui);font-weight:600;font-size:15px;color:#BFE89A}" +
    ".ptv-v{display:block;margin-top:6px;white-space:nowrap;overflow:hidden;font-family:var(--f-pixel,monospace);font-size:" + (PAGE ? "clamp(26px,7.4vw,52px)" : "clamp(22px,7.4vw,34px)") + ";line-height:1.15;color:var(--lime,#A3E635);" +
      "font-variant-numeric:tabular-nums;text-shadow:0 0 8px rgba(163,230,53,.45),2px 2px 0 #000}" +
    ".ptv-s{display:block;margin-top:8px;font-size:13.5px;line-height:1.35;min-height:2.7em;color:rgba(230,255,210,.78)}" +
    ".ptv-dots{margin-top:auto;padding-top:10px;display:flex;gap:4px}" +
    ".ptv-anchor{flex:none;position:relative;z-index:1;width:" + (PAGE ? "clamp(84px,20vw,150px)" : "58px") + ";margin:0 -4px -8px 0;image-rendering:pixelated;filter:drop-shadow(0 0 6px rgba(163,230,53,.22))}" +
    ".ptv-anchor .hd{animation:ptvBob 1.6s steps(1) infinite}" +
    ".ptv-anchor .sc{display:none}.ptv-anchor[data-ch='0'] .sc0,.ptv-anchor[data-ch='1'] .sc1,.ptv-anchor[data-ch='2'] .sc2,.ptv-anchor[data-ch='3'] .sc3,.ptv-anchor[data-ch='4'] .sc4,.ptv-anchor[data-ch='5'] .sc5{display:inline}" +
    ".ptv-anchor[data-spk='d'] .sc5 .dl .mo,.ptv-anchor[data-spk='g'] .sc5 .gk .mo{animation:ptvOn .4s linear infinite}" +
    ".ptv-anchor[data-spk='d'] .sc5 .dl .mc,.ptv-anchor[data-spk='g'] .sc5 .gk .mc{animation:ptvOff .4s linear infinite}" +
    ".ptv-anchor .sc5 .bang,.ptv-anchor .sc5 .crd{opacity:0}.ptv-anchor[data-spk='g'] .sc5 .bang{opacity:1}.ptv-anchor[data-spk='d'] .sc5 .crd{opacity:1}" +
    ".ptv-anchor[data-spk='g'] .sc5 .gk{animation:ptvShake .3s steps(1) infinite}" +
    ".ptv-qz{display:none;position:absolute;left:0;right:0;bottom:0;overflow:hidden;font-size:" + (PAGE ? "clamp(15px,3vw,21px)" : "15px") + ";line-height:1.3;color:#E6FFD2}" +
    ".ptv-scr.quiz .ptv-qz{display:block}.ptv-scr.quiz .ptv-v,.ptv-scr.quiz .ptv-s{visibility:hidden}" +
    ".ptv-qz .qq{display:block}.ptv-qz.mid .qq{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;font-size:.82em;color:rgba(230,255,210,.6)}" +
    ".ptv-qz .ql{display:block;margin-top:4px;color:var(--gold,#FFC83D);font-weight:700}.ptv-qz .ql.dl{color:var(--lime,#A3E635)}" +
    ".ptv-qh{margin-top:22px;border:3px solid var(--line,#7E62AE);border-radius:12px;background:var(--panel-2,#22103F);padding:12px 14px}" +
    ".ptv-qh-hd{display:flex;justify-content:space-between;align-items:baseline;gap:8px;flex-wrap:wrap}" +
    ".ptv-qh-hd b{font-family:var(--f-pixel,monospace);font-weight:400;font-size:11px;text-transform:uppercase;color:var(--gold,#FFC83D)}" +
    ".ptv-qh-hd b i{font-style:normal;color:#FF5A5A;margin-right:6px}.ptv-qh-hd span{font-size:13px;color:var(--muted,#C9BCE6)}" +
    ".ptv-qh-feed{list-style:none;padding:0;margin:10px 0 0;height:330px;overflow:hidden;display:flex;flex-direction:column;justify-content:flex-end;gap:8px;" +
      "-webkit-mask-image:linear-gradient(to bottom,transparent,#000 70px);mask-image:linear-gradient(to bottom,transparent,#000 70px)}" +
    ".ptv-qh-feed li{display:flex;gap:8px;align-items:flex-end;max-width:92%}.ptv-qh-feed li.g{align-self:flex-end;flex-direction:row-reverse}" +
    ".ptv-qh-feed svg{flex:none;width:30px;height:30px;image-rendering:pixelated}" +
    ".ptv-qh-feed .bb{padding:7px 11px 8px;border-radius:12px 12px 12px 3px;background:#2C1650;border:2px solid var(--line,#7E62AE)}" +
    ".ptv-qh-feed li.g .bb{border-radius:12px 12px 3px 12px;background:#1E3A12;border-color:#4F8A12}" +
    ".ptv-qh-feed li.r .bb{border-color:var(--lime,#A3E635)}" +
    ".ptv-qh-feed small{display:block;font-family:var(--f-display,system-ui);font-weight:700;font-size:12px;color:var(--gold,#FFC83D)}.ptv-qh-feed li.g small{color:var(--lime,#A3E635)}" +
    ".ptv-qh-feed p{font-size:15px;line-height:1.35;color:var(--ink,#F6F1FF)}.ptv-qh-feed p b{color:var(--lime,#A3E635)}" +
    ".ptv-qh-ft{margin-top:10px;font-size:13px;color:var(--muted,#C9BCE6)}" +
    ".ptv-anchor .mo,.ptv-anchor .a2,.ptv-anchor .l2,.ptv-anchor .w2,.ptv-anchor .sp2{opacity:0}" +
    ".ptv-anchor .sc0 .mo,.ptv-anchor.talk .sc1 .mo{animation:ptvOn .4s linear infinite}.ptv-anchor .sc0 .mc,.ptv-anchor.talk .sc1 .mc{animation:ptvOff .4s linear infinite}" +
    ".ptv-anchor .dz{animation:ptvSway .7s steps(1) infinite}.ptv-anchor .a1{animation:ptvOn .7s linear infinite}.ptv-anchor .a2{animation:ptvOff .7s linear infinite}" +
    ".ptv-anchor .sp1{animation:ptvOn 1.1s linear infinite}.ptv-anchor .sp2{animation:ptvOff 1.1s linear infinite}.ptv-anchor .lt{animation:ptvOn .5s linear infinite}" +
    ".ptv-anchor .nt{animation:ptvRise 1.8s steps(7) infinite}.ptv-anchor .nt.n2{animation-delay:.9s}" +
    ".ptv-anchor .pg{transform-origin:10px 19px}.ptv-anchor.talk .pg{animation:ptvPaper 1.1s steps(1) infinite}" +
    ".ptv-anchor .tw{animation:ptvRoll 3.6s steps(28) infinite}.ptv-anchor .l1{animation:ptvOn .5s linear infinite}.ptv-anchor .l2{animation:ptvOff .5s linear infinite}" +
    ".ptv-anchor .car{animation:ptvShake .2s steps(1) infinite}.ptv-anchor .ds{animation:ptvDash .3s steps(3) infinite}.ptv-anchor .sl{animation:ptvOn .3s linear infinite}" +
    ".ptv-anchor .w1{animation:ptvOn .16s linear infinite}.ptv-anchor .w2{animation:ptvOff .16s linear infinite}" +
    ".ptv-anchor .bp{opacity:0;animation:ptvBp 3s linear infinite}" +
    "@keyframes ptvBp{0%,8.2%{opacity:1}8.4%,100%{opacity:0}}" +
    "@keyframes ptvOn{0%,49.9%{opacity:1}50%,100%{opacity:0}}@keyframes ptvOff{0%,49.9%{opacity:0}50%,100%{opacity:1}}" +
    "@keyframes ptvBob{0%{transform:translateY(0)}50%{transform:translateY(1px)}}" +
    "@keyframes ptvSway{0%{transform:translateX(-1px)}50%{transform:translateX(1px)}}" +
    "@keyframes ptvRise{0%{transform:translateY(2px);opacity:0}30%{opacity:1}100%{transform:translateY(-5px);opacity:0}}" +
    "@keyframes ptvPaper{0%{transform:translateY(0)}50%{transform:translateY(-1px)}}" +
    "@keyframes ptvRoll{0%{transform:translateX(22px)}100%{transform:translateX(-6px)}}" +
    "@keyframes ptvShake{0%{transform:translateY(0)}50%{transform:translateY(-1px)}}" +
    "@keyframes ptvDash{0%{transform:translateX(0)}100%{transform:translateX(-6px)}}" +
    "@media (max-width:340px){.ptv-anchor{display:none}}" +
    ".ptv-dots i{width:6px;height:6px;background:rgba(217,255,168,.25)}.ptv-dots i.on{background:var(--gold,#FFC83D)}" +
    ".ptv-scr.zap::before{content:'';position:absolute;inset:0;z-index:2;pointer-events:none;border-radius:inherit;opacity:.55;" +
      "background:repeating-linear-gradient(0deg,rgba(255,255,255,.14) 0 1px,rgba(0,0,0,.25) 1px 3px);animation:ptvZap .22s steps(3) forwards}" +
    "@keyframes ptvZap{0%{opacity:.6;transform:translateY(0)}50%{opacity:.35;transform:translateY(-3px)}100%{opacity:0;transform:translateY(0)}}" +
    ".ptv-pnl{flex:none;width:52px;display:flex;flex-direction:column;align-items:center;gap:10px;padding-top:4px}" +
    ".ptv-knob{width:34px;height:34px;padding:0;border-radius:50%;cursor:pointer;background:radial-gradient(circle at 35% 35%,#F3D58A,var(--gold-deep,#A8740C));" +
      "border:3px solid #2A1209;box-shadow:2px 2px 0 var(--hard,#0B0414);position:relative}" +
    ".ptv-knob::after{content:'';position:absolute;left:50%;top:3px;width:3px;height:11px;margin-left:-1.5px;background:#2A1209;transform-origin:50% 11px;transform:rotate(var(--r,0deg));transition:transform .2s}" +
    ".ptv-knob:focus-visible{outline:3px solid var(--lime,#A3E635);outline-offset:2px}" +
    ".ptv-knob.sm{width:24px;height:24px;cursor:default;pointer-events:none}.ptv-knob.sm::after{top:2px;height:8px;transform-origin:50% 8px}" +
    ".ptv-grill{width:34px;flex:1;min-height:24px;background:repeating-linear-gradient(0deg,#2A1209 0 2px,transparent 2px 5px)}" +
    ".ptv-feet{display:flex;justify-content:space-between;padding:0 28px}.ptv-feet i{width:22px;height:7px;background:#2A1209;border-radius:0 0 4px 4px}" +
    ".ptv-go{display:flex;flex-wrap:wrap;justify-content:center;gap:8px 12px;margin-top:10px;visibility:hidden}.ptv-go.on{visibility:visible}" +
    ".ptv-go a{font-family:var(--f-display,system-ui);font-weight:700;font-size:15px;color:var(--lime,#A3E635);text-decoration:none;border:2px solid var(--line,#7E62AE);border-radius:8px;padding:6px 12px;background:var(--panel-2,#22103F)}" +
    ".ptv-go a:hover,.ptv-go a:focus-visible{border-color:var(--lime,#A3E635)}" +
    "@media (max-width:380px){.ptv-pnl{width:40px}.ptv-knob{width:30px;height:30px}.ptv-scr{padding:9px 11px 11px}}" +
    "@media (prefers-reduced-motion:reduce){.ptv-scr.zap::before{display:none}.ptv-knob::after{transition:none}.ptv-anchor *{animation:none!important}.ptv-anchor .mo{opacity:0!important}.ptv-anchor .bp:first-of-type{opacity:1!important}.ptv-anchor .mc{opacity:1!important}}" +
    ".ptv-guide{margin-top:26px;display:grid;gap:12px}@media (min-width:640px){.ptv-guide{grid-template-columns:repeat(2,minmax(0,1fr))}}" +
    ".ptv-row{all:unset;box-sizing:border-box;cursor:pointer;display:flex;flex-direction:column;gap:4px;padding:12px 14px;border-radius:10px;background:var(--panel-2,#22103F);border:3px solid var(--line,#7E62AE)}" +
    ".ptv-row:hover{border-color:var(--lime,#A3E635)}.ptv-row[aria-pressed=true]{border-color:var(--gold,#FFC83D)}.ptv-row:focus-visible{outline:3px solid var(--gold,#FFC83D);outline-offset:2px}" +
    ".ptv-row small{font-family:var(--f-pixel,monospace);font-size:9px;line-height:1.5;text-transform:uppercase;color:var(--gold,#FFC83D)}" +
    ".ptv-row b{font-family:var(--f-display,system-ui);font-size:15px;color:var(--ink,#F6F1FF)}" +
    ".ptv-row .gv{font-family:var(--f-pixel,monospace);font-weight:400;font-size:18px;color:var(--lime,#A3E635);font-variant-numeric:tabular-nums}" +
    ".ptv-row span{font-size:13.5px;color:var(--muted,#C9BCE6)}";

  // Pixel pickle on Pickle TV. A different scene on every channel:
  // CH1 Bollywood star singing and dancing, CH2 news reader at the desk, CH3 cowboy in the desert, CH4 F1 racer.
  function px(f, r) { return '<path fill="' + f + '" d="' + r.map(function (a) { return "M" + a[0] + " " + a[1] + "h" + a[2] + "v" + a[3] + "h-" + a[2] + "z"; }).join("") + '"/>'; }
  var HEAD_IN = '<path fill="#1C3A0B" d="M6 0h6v1h-6zM5 1h1v1h-1zM12 1h1v1h-1zM4 2h1v1h-1zM13 2h1v1h-1zM4 3h1v1h-1zM13 3h1v1h-1zM3 4h1v1h-1zM14 4h1v1h-1zM3 5h1v1h-1zM14 5h1v1h-1zM4 6h1v1h-1zM8 6h1v1h-1zM13 6h1v1h-1zM4 7h1v1h-1zM13 7h1v1h-1zM4 8h1v1h-1zM13 8h1v1h-1zM4 9h1v1h-1zM13 9h1v1h-1zM4 10h1v1h-1zM13 10h1v1h-1zM4 11h1v1h-1zM13 11h1v1h-1zM4 12h1v1h-1zM13 12h1v1h-1zM4 13h1v1h-1zM13 13h1v1h-1zM5 14h1v1h-1zM12 14h1v1h-1zM6 15h6v1h-6z"/><path fill="#B4EB5A" d="M6 1h1v1h-1zM5 2h1v1h-1zM5 3h1v1h-1zM5 7h1v1h-1zM5 8h1v1h-1zM5 9h1v1h-1zM5 10h1v1h-1zM5 11h1v1h-1zM5 12h1v1h-1zM5 13h1v1h-1zM6 14h1v1h-1z"/><path fill="#7BC63A" d="M7 1h4v1h-4zM6 2h2v1h-2zM9 2h3v1h-3zM6 3h6v1h-6zM6 7h6v1h-6zM6 8h6v3h-6zM8 11h4v1h-4zM6 11h1v1h-1zM6 12h4v1h-4zM11 12h1v1h-1zM6 13h6v1h-6zM7 14h4v1h-4z"/><path fill="#559A22" d="M11 1h1v1h-1zM12 2h1v1h-1zM12 3h1v1h-1zM12 7h1v1h-1zM12 8h1v1h-1zM12 9h1v1h-1zM12 10h1v1h-1zM12 11h1v1h-1zM12 12h1v1h-1zM12 13h1v1h-1zM11 14h1v1h-1z"/><path fill="#3E7A16" d="M8 2h1v1h-1zM7 11h1v1h-1zM10 12h1v1h-1z"/><path fill="#121016" d="M4 4h10v1h-10zM4 5h1v1h-1zM6 5h4v1h-4zM11 5h3v1h-3zM5 6h3v1h-3zM9 6h4v1h-4z"/><path fill="#FFFFFF" d="M5 5h1v1h-1zM10 5h1v1h-1z"/><g class="mo"><path fill="#3A0D1A" d="M6 8h6v1h-6zM7 9h1v1h-1zM10 9h1v1h-1zM8 10h2v1h-2z"/><path fill="#FF7096" d="M8 9h2v1h-2z"/></g><g class="mc"><path fill="#3A0D1A" d="M6 8h1v1h-1zM11 8h1v1h-1zM7 9h4v1h-4z"/></g>';
  function head(extra) { return '<g class="hd" transform="translate(1,1)">' + HEAD_IN + (extra || "") + "</g>"; }
  var DK = "#1C3A0B", GOLD = "#FFC83D";
  var LEGS = px(DK, [[7, 17, 1, 3], [11, 17, 1, 3]]);
  var S0 = '<g class="sc sc0">' +
    px("#B8336A", [[0, 20, 22, 1]]) + px("#FF7096", [[0, 21, 22, 3]]) + '<g class="lt">' + px(GOLD, [[2, 22, 1, 1], [8, 22, 1, 1], [14, 22, 1, 1], [20, 22, 1, 1]]) + "</g>" +
    '<g class="sp1">' + px(GOLD, [[1, 2, 1, 1], [20, 9, 1, 1], [0, 1, 1, 1], [2, 1, 1, 1], [1, 0, 1, 1]]) + "</g>" +
    '<g class="sp2">' + px(GOLD, [[20, 2, 1, 1], [1, 15, 1, 1], [19, 2, 1, 1], [21, 2, 1, 1], [20, 1, 1, 1]]) + "</g>" +
    '<g class="nt">' + px("#F6F1FF", [[19, 4, 1, 4], [17, 7, 2, 2], [20, 4, 1, 1]]) + "</g>" +
    '<g class="nt n2">' + px("#D9FFA8", [[3, 3, 1, 4], [1, 6, 2, 2], [4, 3, 1, 1]]) + "</g>" +
    '<g class="dz">' + head() + LEGS + px(DK, [[6, 20, 2, 1], [11, 20, 2, 1]]) +
    '<g class="a1">' + px("#7BC63A", [[4, 10, 1, 1], [3, 9, 1, 1], [2, 8, 1, 1], [2, 7, 1, 1], [15, 11, 1, 1], [16, 12, 1, 1], [17, 13, 1, 1]]) + px(GOLD, [[1, 6, 2, 1], [18, 13, 1, 1]]) + "</g>" +
    '<g class="a2">' + px("#7BC63A", [[15, 10, 1, 1], [16, 9, 1, 1], [17, 8, 1, 1], [17, 7, 1, 1], [4, 11, 1, 1], [3, 12, 1, 1], [2, 13, 1, 1]]) + px(GOLD, [[17, 6, 2, 1], [1, 13, 1, 1]]) + "</g>" +
    "</g></g>";
  var S1 = '<g class="sc sc1">' + head() + '<path fill="#2A2A33" d="M17 13h1v6h-1z"/><path fill="#C9BCE6" d="M16 10h3v3h-3z"/><path fill="#7E62AE" d="M16 12h3v1h-3z"/><path fill="#1C3A0B" d="M15 15h2v1h-2z"/><g class="pg"><path fill="#F6F1FF" d="M4 17h6v2h-6z"/><path fill="#C9BCE6" d="M5 17h4v1h-4z"/></g><path fill="#FFC83D" d="M1 19h20v1h-20z"/><path fill="#A8740C" d="M1 20h20v4h-20z"/><path fill="#1B0B2E" d="M7 21h8v2h-8z"/><path fill="#A3E635" d="M8 21h1v1h-1zM10 21h1v1h-1zM12 21h2v1h-2z"/>' + "</g>";
  var HAT = px("#7A4528", [[5, -1, 8, 3]]) + px(GOLD, [[5, 1, 8, 1]]) + px("#5A2F1A", [[2, 2, 14, 1]]);
  var S2 = '<g class="sc sc2">' +
    px(GOLD, [[17, 1, 3, 3]]) + px("#C98F43", [[0, 19, 6, 1], [14, 19, 8, 1]]) + px("#D9A65A", [[0, 20, 22, 4]]) + px("#A8740C", [[3, 22, 1, 1], [10, 23, 1, 1], [17, 21, 1, 1]]) +
    px("#3E7A16", [[19, 9, 2, 11], [17, 12, 1, 3], [18, 14, 1, 1], [21, 11, 1, 3]]) + px("#559A22", [[19, 9, 1, 11]]) +
    head(HAT) + '<g class="l1">' + px(DK, [[7, 17, 1, 3], [11, 17, 1, 2], [12, 19, 1, 1]]) + "</g>" +
    '<g class="l2">' + px(DK, [[7, 17, 1, 2], [6, 19, 1, 1], [11, 17, 1, 3]]) + "</g>" + px("#5A2F1A", [[6, 20, 2, 1], [11, 20, 2, 1]]) +
    '<g class="tw">' + px("#A8740C", [[1, 17, 3, 1], [0, 18, 1, 2], [4, 18, 1, 2], [1, 20, 3, 1], [2, 18, 1, 2]]) + "</g></g>";
  var S3 = '<g class="sc sc3">' +
    px("#3A3A44", [[0, 21, 22, 3]]) + '<g class="ds">' + px("#F6F1FF", [[0, 22, 3, 1], [6, 22, 3, 1], [12, 22, 3, 1], [18, 22, 3, 1], [24, 22, 3, 1]]) + "</g>" +
    '<g class="sl">' + px("#C9BCE6", [[0, 9, 3, 1], [1, 12, 2, 1], [0, 18, 2, 1]]) + "</g>" +
    '<g class="car"><g transform="translate(5,5) scale(.625)">' + head() + "</g>" +
    px("#E8423F", [[0, 11, 3, 1], [1, 12, 1, 4], [2, 15, 16, 3], [4, 14, 3, 1], [14, 14, 4, 1], [18, 16, 3, 2]]) + px(GOLD, [[3, 16, 14, 1]]) + px("#1B0B2E", [[19, 18, 3, 1]]) +
    px("#121016", [[3, 17, 4, 4], [14, 17, 4, 4]]) +
    '<g class="w1">' + px("#C9BCE6", [[4, 18, 1, 1], [5, 19, 1, 1], [15, 18, 1, 1], [16, 19, 1, 1]]) + "</g>" +
    '<g class="w2">' + px("#C9BCE6", [[5, 18, 1, 1], [4, 19, 1, 1], [16, 18, 1, 1], [15, 19, 1, 1]]) + "</g></g></g>";
  // Our own pixel map of the Hyderabad ORR: the ring's shape and the exits' order traced by eye from SK's reference map (Dec 2).
  var S4 = '<g class="sc sc4">' +
    px("#4A4A56", [[7, 1, 8, 1], [3, 2, 14, 1], [1, 3, 7, 1], [13, 3, 6, 1], [0, 4, 6, 1], [16, 4, 4, 1], [0, 5, 2, 1], [17, 5, 3, 1], [0, 6, 2, 1], [18, 6, 3, 1], [0, 7, 2, 1], [18, 7, 3, 1], [0, 8, 2, 1], [19, 8, 3, 1], [0, 9, 3, 1], [19, 9, 3, 1], [0, 10, 4, 1], [19, 10, 3, 1], [1, 11, 5, 1], [19, 11, 2, 1], [3, 12, 3, 1], [19, 12, 2, 1], [4, 13, 3, 1], [19, 13, 2, 1], [5, 14, 2, 1], [18, 14, 3, 1], [5, 15, 2, 1], [18, 15, 3, 1], [5, 16, 2, 1], [17, 16, 3, 1], [5, 17, 2, 1], [16, 17, 3, 1], [5, 18, 3, 1], [15, 18, 4, 1], [5, 19, 3, 1], [13, 19, 5, 1], [6, 20, 11, 1], [6, 21, 9, 1]]) +
    px(GOLD, [[2, 11, 1, 1], [1, 4, 1, 1], [12, 2, 1, 1], [20, 9, 1, 1], [19, 15, 1, 1], [10, 21, 1, 1], [6, 18, 1, 1]]) +
    px("#7B3FCF", [[8, 11, 1, 3], [9, 9, 2, 5], [11, 10, 1, 4], [12, 12, 1, 2], [7, 12, 1, 2]]) + px("#FFE08A", [[9, 10, 1, 1], [10, 12, 1, 1], [11, 11, 1, 1]]) +
    '<g class="bp" style="animation-delay:-3.00s">' + px("#A3E635", [[1, 10, 2, 2]]) + px(DK, [[2, 10, 1, 1]]) + '</g>' + '<g class="bp" style="animation-delay:-2.75s">' + px("#A3E635", [[0, 6, 2, 2]]) + px(DK, [[1, 6, 1, 1]]) + '</g>' + '<g class="bp" style="animation-delay:-2.50s">' + px("#A3E635", [[3, 2, 2, 2]]) + px(DK, [[4, 2, 1, 1]]) + '</g>' + '<g class="bp" style="animation-delay:-2.25s">' + px("#A3E635", [[8, 1, 2, 2]]) + px(DK, [[9, 1, 1, 1]]) + '</g>' + '<g class="bp" style="animation-delay:-2.00s">' + px("#A3E635", [[14, 2, 2, 2]]) + px(DK, [[15, 2, 1, 1]]) + '</g>' + '<g class="bp" style="animation-delay:-1.75s">' + px("#A3E635", [[18, 5, 2, 2]]) + px(DK, [[19, 5, 1, 1]]) + '</g>' + '<g class="bp" style="animation-delay:-1.50s">' + px("#A3E635", [[19, 9, 2, 2]]) + px(DK, [[20, 9, 1, 1]]) + '</g>' + '<g class="bp" style="animation-delay:-1.25s">' + px("#A3E635", [[18, 14, 2, 2]]) + px(DK, [[19, 14, 1, 1]]) + '</g>' + '<g class="bp" style="animation-delay:-1.00s">' + px("#A3E635", [[15, 19, 2, 2]]) + px(DK, [[16, 19, 1, 1]]) + '</g>' + '<g class="bp" style="animation-delay:-0.75s">' + px("#A3E635", [[10, 20, 2, 2]]) + px(DK, [[11, 20, 1, 1]]) + '</g>' + '<g class="bp" style="animation-delay:-0.50s">' + px("#A3E635", [[6, 19, 2, 2]]) + px(DK, [[7, 19, 1, 1]]) + '</g>' + '<g class="bp" style="animation-delay:-0.25s">' + px("#A3E635", [[5, 13, 2, 2]]) + px(DK, [[6, 13, 1, 1]]) + '</g>' + "</g>";
  // CH6 Quiz Hour: a game show stage. Dill in a bow tie with a cue card on the left, Gherk at the buzzer on the right.
  var BOW = px("#E8423F", [[6, 11, 2, 3], [10, 11, 2, 3]]) + px(GOLD, [[8, 12, 2, 1]]);
  var S5 = '<g class="sc sc5">' +
    px("#3A1868", [[0, 21, 22, 3]]) + px("#7B3FCF", [[0, 20, 22, 1]]) + '<g class="lt">' + px(GOLD, [[1, 22, 1, 1], [6, 22, 1, 1], [11, 22, 1, 1], [16, 22, 1, 1], [21, 22, 1, 1]]) + "</g>" +
    '<g class="dl"><g transform="translate(-1,6) scale(.64)">' + head(BOW) + px(DK, [[7, 17, 1, 4], [11, 17, 1, 4]]) + px("#7BC63A", [[15, 12, 2, 1]]) + "</g>" +
      px("#F6F1FF", [[10, 9, 3, 4]]) + '<g class="crd">' + px("#7B3FCF", [[11, 10, 1, 1], [11, 12, 1, 1]]) + "</g></g>" +
    '<g class="gk"><g transform="translate(12.5,7) scale(.5)">' + head() + "</g></g>" +
    px("#7B3FCF", [[14, 16, 8, 4]]) + px("#5A2C9E", [[14, 19, 8, 1]]) + px("#E8423F", [[16, 15, 3, 1]]) + px(GOLD, [[17, 17, 1, 1]]) +
    '<g class="bang">' + px(GOLD, [[20, 1, 1, 3], [20, 5, 1, 1]]) + "</g></g>";
  var ANCHOR = '<svg class="ptv-anchor" id="ptv-anchor" data-ch="0" viewBox="0 0 22 24" shape-rendering="crispEdges" aria-hidden="true">' + S0 + S1 + S2 + S3 + S4 + S5 + "</svg>";

  var st = document.createElement("style"); st.id = "ptv-css"; st.textContent = CSS; document.head.appendChild(st);
  host.className = "ptv";
  host.innerHTML =
    '<div class="ptv-set"><div class="ptv-ears" aria-hidden="true"><i></i><i></i><b></b></div>' +
    '<div class="ptv-cab"><div class="ptv-bez"><button type="button" class="ptv-scr" id="ptv-scr" aria-label="Pickle TV. Tap to change channel">' +
    '<span class="ptv-txt"><span class="ptv-top" aria-hidden="true"><span class="ptv-ch" id="ptv-ch">CH 1</span><span class="ptv-brand">Pickle TV</span></span>' +
    '<span class="ptv-body" id="ptv-body" aria-live="off"><span class="ptv-k" id="ptv-k"></span><span class="ptv-v" id="ptv-v"></span><span class="ptv-s" id="ptv-s"></span><span class="ptv-qz" id="ptv-qz"></span></span>' +
    '<span class="ptv-dots" aria-hidden="true">' + CH.map(function () { return "<i></i>"; }).join("") + "</span></span>" + ANCHOR + "</button></div>" +
    '<div class="ptv-pnl"><button type="button" class="ptv-knob" id="ptv-knob" aria-label="Next channel"></button><span class="ptv-knob sm" aria-hidden="true"></span><span class="ptv-grill" aria-hidden="true"></span></div></div>' +
    '<div class="ptv-feet" aria-hidden="true"><i></i><i></i></div></div>' +
    '<p class="ptv-go" id="ptv-go"><a id="ptv-drive" href="' + DD + '?route=orr">Drive the ORR ▸</a><a href="' + DD + '">All routes ▸</a></p>' +
    (PAGE ? '<section class="ptv-qh" aria-label="Quiz Hour banter"><div class="ptv-qh-hd"><b><i>●</i>Quiz Hour · on air</b><span id="ptv-qh-no"></span></div>' +
      '<ol class="ptv-qh-feed" id="ptv-qh-feed"></ol><p class="ptv-qh-ft" id="ptv-qh-ft">Dill asks. Gherk guesses. You shout the answer at your screen.</p></section>' : "") +
    (PAGE ? '<div class="ptv-guide" id="ptv-guide" role="group" aria-label="Channel guide">' + CH.map(function (c, i) {
      return '<button type="button" class="ptv-row" data-i="' + i + '" aria-pressed="false"><small>CH ' + (i + 1) + '</small><b>' + c.k + '</b><span class="gv"></span><span class="gs"></span></button>';
    }).join("") + "</div>" : "");

  var goRow = host.querySelector("#ptv-go"), DRIVE = 4;
  ["mouseenter", "focusin"].forEach(function (e) { goRow.addEventListener(e, function () { goBusy = true; }); });
  ["mouseleave", "focusout"].forEach(function (e) { goRow.addEventListener(e, function () { goBusy = false; }); });
  var scr = host.querySelector("#ptv-scr"), body = host.querySelector("#ptv-body"), chEl = host.querySelector("#ptv-ch"),
    kEl = host.querySelector("#ptv-k"), vEl = host.querySelector("#ptv-v"), sEl = host.querySelector("#ptv-s"),
    knob = host.querySelector("#ptv-knob"), dots = [].slice.call(host.querySelectorAll(".ptv-dots i")),
    anchor = host.querySelector("#ptv-anchor"), rows = [].slice.call(host.querySelectorAll(".ptv-row")),
    qzEl = host.querySelector("#ptv-qz"), feed = host.querySelector("#ptv-qh-feed"), feedNo = host.querySelector("#ptv-qh-no");
  var cur = 0, flipT = null, talkT = null, seen = true;
  function talk() {
    if (calm) return;
    anchor.classList.add("talk"); clearTimeout(talkT);
    talkT = setTimeout(function () { anchor.classList.remove("talk"); }, 2400);
  }
  function guide() {
    rows.forEach(function (r, i) {
      r.setAttribute("aria-pressed", i === cur ? "true" : "false");
      r.querySelector(".gv").textContent = CH[i].v(); r.querySelector(".gs").textContent = CH[i].s();
    });
  }
  rows.forEach(function (r) { r.onclick = function () { go(+r.dataset.i, true); }; });

  // Quiz Hour on the screen. The question stays up (dimmed, two lines) while Gherk guesses and Dill reveals,
  // so anyone tuning in mid-question still knows what was asked. The text shrinks to fit, never the screen.
  var qKey = "", fKey = "";
  function qPaint(force) {
    var on = qAt(Date.now()), k = on ? on.i + ":" + on.ph : "wait";
    if (k === qKey && !force) return;
    qKey = k; qzEl.className = "ptv-qz";
    if (!on) { kEl.textContent = "Quiz Hour"; qzEl.textContent = "Dill is shuffling the cue cards…"; anchor.setAttribute("data-spk", "d"); qFit(); return; }
    var L = qLines(on.i), cat = qCat(on.i), e = D.esc;
    kEl.textContent = on.ph === 0 ? "Dill asks · " + cat : on.ph === 1 ? "Gherk buzzes in" : L[2].right ? "Dill, grudgingly" : "Dill reveals";
    anchor.setAttribute("data-spk", on.ph === 1 ? "g" : "d");
    if (on.ph === 0) qzEl.innerHTML = '<span class="qq">' + e(L[0].t) + "</span>";
    else { qzEl.className = "ptv-qz mid"; qzEl.innerHTML = '<span class="qq">' + e(L[0].t) + '</span><span class="ql' + (on.ph === 2 ? " dl" : "") + '">' + e(L[on.ph].t) + "</span>"; }
    qFit();
  }
  function qFit() {
    if (!scr.classList.contains("quiz")) return;
    qzEl.style.top = (kEl.offsetTop + kEl.offsetHeight + 4) + "px"; qzEl.style.fontSize = "";
    var fs = parseFloat(getComputedStyle(qzEl).fontSize);
    while (qzEl.scrollHeight > qzEl.clientHeight + 1 && fs > 10.5) { fs -= 0.5; qzEl.style.fontSize = fs + "px"; }
  }
  // The big page's running feed: the last two questions in full, then the one on air so far.
  var AV_D = '<svg viewBox="0 0 20 20" shape-rendering="crispEdges" aria-hidden="true">' + head(BOW) + "</svg>",
    AV_G = '<svg viewBox="0 0 20 20" shape-rendering="crispEdges" aria-hidden="true">' + head() + "</svg>";
  function feedPaint() {
    if (!feed) return;
    var now = Date.now(), on = qAt(now);
    if (!on) { feed.innerHTML = '<li class="d">' + AV_D + '<div class="bb"><small>Dill</small><p>Shuffling the cue cards…</p></div></li>'; return; }
    var k = on.i + ":" + on.ph; if (k === fKey) return; fKey = k;
    var out = [], e = D.esc;
    [2, 1, 0].forEach(function (back) {
      var q = back ? qAt(now - back * QSLOT) : on, L = qLines(q.i), upto = back ? 2 : q.ph;
      for (var j = 0; j <= upto; j++) {
        var l = L[j], t = e(l.t);
        if (j === 2) t = t.split(e(qFill("{x}", l.a))).join("<b>" + e(qFill("{x}", l.a)) + "</b>");
        out.push('<li class="' + l.w + (j === 2 ? " r" : "") + '">' + (l.w === "d" ? AV_D : AV_G) + '<div class="bb"><small>' +
          (l.w === "d" ? "Dill" + (j === 0 ? " · " + e(qCat(q.i)) : "") : "Gherk") + "</small><p>" + t + "</p></div></li>");
      }
    });
    feed.innerHTML = out.join("");
    feedNo.textContent = "Question " + fmt(on.no) + " of " + fmt(on.n) + " this loop";
  }

  function paint() {
    var c = CH[cur];
    chEl.textContent = "CH " + (cur + 1);
    kEl.textContent = c.k; vEl.textContent = c.v(); sEl.textContent = c.s();
    scr.classList.toggle("quiz", !!c.quiz);
    if (c.quiz) qPaint(true); else anchor.removeAttribute("data-spk");
    dots.forEach(function (d, i) { d.className = i === cur ? "on" : ""; });
    anchor.setAttribute("data-ch", String(cur));
    goRow.classList.toggle("on", cur === DRIVE);
    var r = ROADS[road], dl = host.querySelector("#ptv-drive"); dl.href = DD + "?route=" + r[0]; dl.textContent = "Drive " + r[2] + " ▸";
    knob.style.setProperty("--r", (cur * 360 / CH.length - 45) + "deg");
    guide();
  }
  function zap() {
    if (calm) return;
    scr.classList.remove("zap"); void scr.offsetWidth; scr.classList.add("zap");
  }
  var driveSeen = false;
  function go(i, byHand) {
    cur = (i + CH.length) % CH.length;
    if (cur === DRIVE) { if (driveSeen) road = (road + 1) % ROADS.length; driveSeen = true; }
    body.setAttribute("aria-live", byHand ? "polite" : "off");
    zap(); paint(); talk(); arm();
  }
  var goBusy = false;
  function roadTick() {
    clearTimeout(roadT);
    if (cur !== DRIVE || calm || document.hidden) return;
    roadT = setTimeout(function () { if (cur === DRIVE && !goBusy) { road = (road + 1) % ROADS.length; paint(); } roadTick(); }, 3000);
  }
  function arm() {
    clearTimeout(flipT); roadTick();
    var wait = SPIN, on = CH[cur].quiz && qAt(Date.now());
    if (on) wait = (on.into < 4000 ? on.left : on.left + QSLOT) + 600; // stay for one whole question, ask to reveal
    if (!calm && seen && !document.hidden) flipT = setTimeout(function () { go(cur + 1, false); }, wait);
  }
  scr.onclick = knob.onclick = function () { go(cur + 1, true); };
  document.addEventListener("visibilitychange", arm);
  if ("IntersectionObserver" in window) new IntersectionObserver(function (e) { seen = e[0].isIntersecting; arm(); }).observe(host);
  setInterval(function () { if (cur === 0 && !document.hidden) { vEl.textContent = CH[0].v(); sEl.textContent = CH[0].s(); } if (rows.length) guide(); }, 1000);
  setInterval(function () { if (document.hidden) return; if (CH[cur].quiz) qPaint(); feedPaint(); }, 500);

  // One size for the big number on every channel: fit the widest value ("88:88:88") to the screen once,
  // and again on resize, so switching channels never moves anything.
  var probe = document.createElement("span");
  probe.className = "ptv-v"; probe.setAttribute("aria-hidden", "true"); probe.textContent = "88:88:88";
  probe.style.cssText = "position:absolute;left:0;top:0;visibility:hidden;overflow:visible;margin:0";
  body.appendChild(probe);
  function fit() {
    vEl.style.fontSize = probe.style.fontSize = "";
    var base = parseFloat(getComputedStyle(vEl).fontSize), w = probe.scrollWidth, room = body.clientWidth;
    if (w > room && room > 0) vEl.style.fontSize = Math.max(14, Math.floor(base * room / w * 0.96)) + "px";
    qFit();
  }
  fit();
  window.addEventListener("resize", fit);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);

  paint(); talk(); arm();
  fetch(STATS, { cache: "no-cache" }).then(function (r) { return r.ok ? r.json() : null; })
    .then(function (j) { if (j) { S = j; paint(); } }).catch(function () {});
  feedPaint();
  fetch(QH).then(function (r) { return r.ok ? r.json() : null; })
    .then(function (j) { if (j && j.q && j.q.length) { Q = j; paint(); feedPaint(); arm(); } }).catch(function () {});
})();
