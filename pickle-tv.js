/* Pickle TV: a 90s pixel TV on the home page that flips through four channels.
     CH 1 Next drop: countdown to the next drop, from drops.js (load ../drops.js first), in Eastern and the viewer's own time.
     CH 2 Trivia questions packed, CH 4 Cards to guess: real counts from tv-stats.json (made by node tools/tv-stats.js).
     CH 3 Games live: counted from the home page grid when the page loads.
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
  var D = window.PKDrops, SPIN = 6000;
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
    ".ptv-anchor .sc{display:none}.ptv-anchor[data-ch='0'] .sc0,.ptv-anchor[data-ch='1'] .sc1,.ptv-anchor[data-ch='2'] .sc2,.ptv-anchor[data-ch='3'] .sc3{display:inline}" +
    ".ptv-anchor .mo,.ptv-anchor .a2,.ptv-anchor .l2,.ptv-anchor .w2,.ptv-anchor .sp2{opacity:0}" +
    ".ptv-anchor .sc0 .mo,.ptv-anchor.talk .sc1 .mo{animation:ptvOn .4s linear infinite}.ptv-anchor .sc0 .mc,.ptv-anchor.talk .sc1 .mc{animation:ptvOff .4s linear infinite}" +
    ".ptv-anchor .dz{animation:ptvSway .7s steps(1) infinite}.ptv-anchor .a1{animation:ptvOn .7s linear infinite}.ptv-anchor .a2{animation:ptvOff .7s linear infinite}" +
    ".ptv-anchor .sp1{animation:ptvOn 1.1s linear infinite}.ptv-anchor .sp2{animation:ptvOff 1.1s linear infinite}.ptv-anchor .lt{animation:ptvOn .5s linear infinite}" +
    ".ptv-anchor .nt{animation:ptvRise 1.8s steps(7) infinite}.ptv-anchor .nt.n2{animation-delay:.9s}" +
    ".ptv-anchor .pg{transform-origin:10px 19px}.ptv-anchor.talk .pg{animation:ptvPaper 1.1s steps(1) infinite}" +
    ".ptv-anchor .tw{animation:ptvRoll 3.6s steps(28) infinite}.ptv-anchor .l1{animation:ptvOn .5s linear infinite}.ptv-anchor .l2{animation:ptvOff .5s linear infinite}" +
    ".ptv-anchor .car{animation:ptvShake .2s steps(1) infinite}.ptv-anchor .ds{animation:ptvDash .3s steps(3) infinite}.ptv-anchor .sl{animation:ptvOn .3s linear infinite}" +
    ".ptv-anchor .w1{animation:ptvOn .16s linear infinite}.ptv-anchor .w2{animation:ptvOff .16s linear infinite}" +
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
    "@media (max-width:380px){.ptv-pnl{width:40px}.ptv-knob{width:30px;height:30px}.ptv-scr{padding:9px 11px 11px}}" +
    "@media (prefers-reduced-motion:reduce){.ptv-scr.zap::before{display:none}.ptv-knob::after{transition:none}.ptv-anchor *{animation:none!important}.ptv-anchor .mo{opacity:0!important}.ptv-anchor .mc{opacity:1!important}}" +
    ".ptv-guide{margin-top:26px;display:grid;gap:12px}@media (min-width:640px){.ptv-guide{grid-template-columns:repeat(2,minmax(0,1fr))}}" +
    ".ptv-row{all:unset;box-sizing:border-box;cursor:pointer;display:flex;flex-direction:column;gap:4px;padding:12px 14px;border-radius:10px;background:var(--panel-2,#22103F);border:3px solid var(--line,#7E62AE)}" +
    ".ptv-row:hover{border-color:var(--lime,#A3E635)}.ptv-row[aria-pressed=true]{border-color:var(--gold,#FFC83D)}.ptv-row:focus-visible{outline:3px solid var(--gold,#FFC83D);outline-offset:2px}" +
    ".ptv-row small{font-family:var(--f-pixel,monospace);font-size:9px;line-height:1.5;text-transform:uppercase;color:var(--gold,#FFC83D)}" +
    ".ptv-row b{font-family:var(--f-display,system-ui);font-size:15px;color:var(--ink,#F6F1FF)}" +
    ".ptv-row .gv{font-family:var(--f-pixel,monospace);font-weight:400;font-size:18px;color:var(--lime,#A3E635);font-variant-numeric:tabular-nums}" +
    ".ptv-row span{font-size:13.5px;color:var(--muted,#C9BCE6)}" +
    ".ptv-nav{display:inline-flex;align-items:center;justify-content:center;width:40px;height:36px;padding:0;border-radius:8px;border:2px solid var(--gold,#FFC83D);background:var(--panel,#2C1650);text-decoration:none}" +
    ".ptv-nav:hover,.ptv-nav[aria-current=page]{background:var(--panel-2,#22103F);border-color:var(--lime,#A3E635)}";

  var TV_ICON = '<svg viewBox="0 0 16 16" width="26" height="26" shape-rendering="crispEdges" aria-hidden="true">' +
    '<path fill="#C9BCE6" d="M4 0h1v1h-1zM5 1h1v1h-1zM6 2h1v1h-1zM11 0h1v1h-1zM10 1h1v1h-1zM9 2h1v1h-1z"/><path fill="#FFC83D" d="M7 3h2v1h-2z"/>' +
    '<path fill="#2A1209" d="M1 4h14v1h-14zM0 5h1v8h-1zM15 5h1v8h-1zM1 13h14v1h-14zM2 14h2v1h-2zM12 14h2v1h-2z"/>' +
    '<path fill="#7A4528" d="M1 5h14v8h-14z"/><path fill="#0C2010" d="M2 6h9v6h-9z"/><path fill="#A3E635" d="M3 7h3v1h-3zM3 9h5v1h-5zM3 10h2v1h-2z"/>' +
    '<path fill="#FFC83D" d="M12 6h2v2h-2zM12 9h2v2h-2z"/></svg>';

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
  var ANCHOR = '<svg class="ptv-anchor" id="ptv-anchor" data-ch="0" viewBox="0 0 22 24" shape-rendering="crispEdges" aria-hidden="true">' + S0 + S1 + S2 + S3 + "</svg>";

  var st = document.createElement("style"); st.id = "ptv-css"; st.textContent = CSS; document.head.appendChild(st);
  host.className = "ptv";
  host.innerHTML =
    '<div class="ptv-set"><div class="ptv-ears" aria-hidden="true"><i></i><i></i><b></b></div>' +
    '<div class="ptv-cab"><div class="ptv-bez"><button type="button" class="ptv-scr" id="ptv-scr" aria-label="Pickle TV. Tap to change channel">' +
    '<span class="ptv-txt"><span class="ptv-top" aria-hidden="true"><span class="ptv-ch" id="ptv-ch">CH 1</span><span class="ptv-brand">Pickle TV</span></span>' +
    '<span class="ptv-body" id="ptv-body" aria-live="off"><span class="ptv-k" id="ptv-k"></span><span class="ptv-v" id="ptv-v"></span><span class="ptv-s" id="ptv-s"></span></span>' +
    '<span class="ptv-dots" aria-hidden="true">' + CH.map(function () { return "<i></i>"; }).join("") + "</span></span>" + ANCHOR + "</button></div>" +
    '<div class="ptv-pnl"><button type="button" class="ptv-knob" id="ptv-knob" aria-label="Next channel"></button><span class="ptv-knob sm" aria-hidden="true"></span><span class="ptv-grill" aria-hidden="true"></span></div></div>' +
    '<div class="ptv-feet" aria-hidden="true"><i></i><i></i></div></div>' +
    (PAGE ? '<div class="ptv-guide" id="ptv-guide" role="group" aria-label="Channel guide">' + CH.map(function (c, i) {
      return '<button type="button" class="ptv-row" data-i="' + i + '" aria-pressed="false"><small>CH ' + (i + 1) + '</small><b>' + c.k + '</b><span class="gv"></span><span class="gs"></span></button>';
    }).join("") + "</div>" : "");

  var scr = host.querySelector("#ptv-scr"), body = host.querySelector("#ptv-body"), chEl = host.querySelector("#ptv-ch"),
    kEl = host.querySelector("#ptv-k"), vEl = host.querySelector("#ptv-v"), sEl = host.querySelector("#ptv-s"),
    knob = host.querySelector("#ptv-knob"), dots = [].slice.call(host.querySelectorAll(".ptv-dots i")),
    anchor = host.querySelector("#ptv-anchor"), rows = [].slice.call(host.querySelectorAll(".ptv-row"));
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

  function paint() {
    var c = CH[cur];
    chEl.textContent = "CH " + (cur + 1);
    kEl.textContent = c.k; vEl.textContent = c.v(); sEl.textContent = c.s();
    dots.forEach(function (d, i) { d.className = i === cur ? "on" : ""; });
    anchor.setAttribute("data-ch", String(cur));
    knob.style.setProperty("--r", (cur * 90 - 45) + "deg");
    guide();
  }
  function zap() {
    if (calm) return;
    scr.classList.remove("zap"); void scr.offsetWidth; scr.classList.add("zap");
  }
  function go(i, byHand) {
    cur = (i + CH.length) % CH.length;
    body.setAttribute("aria-live", byHand ? "polite" : "off");
    zap(); paint(); talk(); arm();
  }
  function arm() {
    clearTimeout(flipT);
    if (!calm && seen && !document.hidden) flipT = setTimeout(function () { go(cur + 1, false); }, SPIN);
  }
  scr.onclick = knob.onclick = function () { go(cur + 1, true); };
  document.addEventListener("visibilitychange", arm);
  if ("IntersectionObserver" in window) new IntersectionObserver(function (e) { seen = e[0].isIntersecting; arm(); }).observe(host);
  setInterval(function () { if (cur === 0 && !document.hidden) { vEl.textContent = CH[0].v(); sEl.textContent = CH[0].s(); } if (rows.length) guide(); }, 1000);

  // Small TV button in the top bar, beside the Hot Pickle crown. Opens the big Pickle TV page.
  var links = document.querySelector(".ra-nav .ra-links");
  if (links && !links.querySelector(".ptv-nav")) {
    var nb = document.createElement("a");
    nb.className = "ptv-nav"; nb.href = new URL("pickle-tv/", me && me.src ? me.src : location.href).href;
    nb.title = "Pickle TV"; nb.setAttribute("aria-label", "Pickle TV");
    if (PAGE) nb.setAttribute("aria-current", "page");
    nb.innerHTML = TV_ICON;
    links.insertBefore(nb, links.firstChild);
  }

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
  }
  fit();
  window.addEventListener("resize", fit);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);

  paint(); talk(); arm();
  fetch(STATS, { cache: "no-cache" }).then(function (r) { return r.ok ? r.json() : null; })
    .then(function (j) { if (j) { S = j; paint(); } }).catch(function () {});
})();
