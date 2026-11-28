/* Pickle TV: a 90s pixel TV on the home page that flips through four channels.
     CH 1 Next drop: countdown to the next drop, from drops.js (load ../drops.js first), in Eastern and the viewer's own time.
     CH 2 Trivia questions packed, CH 4 Cards to guess: real counts from tv-stats.json (made by node tools/tv-stats.js).
     CH 3 Games live: counted from the home page grid when the page loads.
   Flips every 6 seconds and on tap. With reduced motion it only flips on tap, with no static.
   Fills <div id="pickle-tv"></div>. */
(function () {
  "use strict";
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
    { k: "Games live", v: function () { return String(liveGames().live); }, s: function () {
        var g = liveGames(); return g.soon ? g.soon + " more coming soon" : "All free to play";
      } },
    { k: "Cards to guess", v: function () { return S ? fmt(S.cards) : "…"; }, s: function () {
        return S ? S.shows + " TV shows · " + S.cinemas + " cinemas · " + fmt(S.players) + " players" : "";
      } }
  ];

  var CSS =
    ".ptv{margin:18px auto 0;max-width:560px}" +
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
    ".ptv-scr{position:relative;display:block;width:100%;min-height:128px;overflow:hidden;text-align:left;cursor:pointer;font:inherit;color:inherit;" +
      "border:0;border-radius:20px/16px;padding:10px 14px 12px;background:radial-gradient(120% 95% at 50% 42%,#173A16,#0C2010 62%,#040A05)}" +
    ".ptv-scr:focus-visible{outline:3px solid var(--gold,#FFC83D);outline-offset:3px}" +
    ".ptv-scr::after{content:'';position:absolute;inset:0;pointer-events:none;border-radius:inherit;" +
      "background:repeating-linear-gradient(to bottom,rgba(255,255,255,.035) 0 1px,transparent 1px 3px),radial-gradient(130% 100% at 50% 50%,transparent 58%,rgba(0,0,0,.5))}" +
    ".ptv-top{display:flex;justify-content:space-between;gap:8px;font-family:var(--f-pixel,monospace);font-size:9px;line-height:1.4;text-transform:uppercase;letter-spacing:.04em}" +
    ".ptv-ch{color:var(--gold,#FFC83D)}.ptv-brand{color:rgba(217,255,168,.55)}" +
    ".ptv-body{position:relative;z-index:1;margin-top:10px}" +
    ".ptv-k{display:block;font-family:var(--f-display,system-ui);font-weight:600;font-size:15px;color:#BFE89A}" +
    ".ptv-v{display:block;margin-top:6px;font-family:var(--f-pixel,monospace);font-size:clamp(22px,7.4vw,34px);line-height:1.15;color:var(--lime,#A3E635);" +
      "font-variant-numeric:tabular-nums;text-shadow:0 0 8px rgba(163,230,53,.45),2px 2px 0 #000}" +
    ".ptv-s{display:block;margin-top:8px;font-size:13.5px;line-height:1.35;color:rgba(230,255,210,.78)}" +
    ".ptv-dots{position:absolute;right:12px;bottom:10px;z-index:1;display:flex;gap:4px}" +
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
    "@media (prefers-reduced-motion:reduce){.ptv-scr.zap::before{display:none}.ptv-knob::after{transition:none}}";

  var st = document.createElement("style"); st.id = "ptv-css"; st.textContent = CSS; document.head.appendChild(st);
  host.className = "ptv";
  host.innerHTML =
    '<div class="ptv-set"><div class="ptv-ears" aria-hidden="true"><i></i><i></i><b></b></div>' +
    '<div class="ptv-cab"><div class="ptv-bez"><button type="button" class="ptv-scr" id="ptv-scr" aria-label="Pickle TV. Tap to change channel">' +
    '<span class="ptv-top" aria-hidden="true"><span class="ptv-ch" id="ptv-ch">CH 1</span><span class="ptv-brand">Pickle TV</span></span>' +
    '<span class="ptv-body" id="ptv-body" aria-live="off"><span class="ptv-k" id="ptv-k"></span><span class="ptv-v" id="ptv-v"></span><span class="ptv-s" id="ptv-s"></span></span>' +
    '<span class="ptv-dots" aria-hidden="true">' + CH.map(function () { return "<i></i>"; }).join("") + "</span></button></div>" +
    '<div class="ptv-pnl"><button type="button" class="ptv-knob" id="ptv-knob" aria-label="Next channel"></button><span class="ptv-knob sm" aria-hidden="true"></span><span class="ptv-grill" aria-hidden="true"></span></div></div>' +
    '<div class="ptv-feet" aria-hidden="true"><i></i><i></i></div></div>';

  var scr = host.querySelector("#ptv-scr"), body = host.querySelector("#ptv-body"), chEl = host.querySelector("#ptv-ch"),
    kEl = host.querySelector("#ptv-k"), vEl = host.querySelector("#ptv-v"), sEl = host.querySelector("#ptv-s"),
    knob = host.querySelector("#ptv-knob"), dots = [].slice.call(host.querySelectorAll(".ptv-dots i"));
  var cur = 0, flipT = null, seen = true;

  function paint() {
    var c = CH[cur];
    chEl.textContent = "CH " + (cur + 1);
    kEl.textContent = c.k; vEl.textContent = c.v(); sEl.textContent = c.s();
    dots.forEach(function (d, i) { d.className = i === cur ? "on" : ""; });
    knob.style.setProperty("--r", (cur * 90 - 45) + "deg");
  }
  function zap() {
    if (calm) return;
    scr.classList.remove("zap"); void scr.offsetWidth; scr.classList.add("zap");
  }
  function go(i, byHand) {
    cur = (i + CH.length) % CH.length;
    body.setAttribute("aria-live", byHand ? "polite" : "off");
    zap(); paint(); arm();
  }
  function arm() {
    clearTimeout(flipT);
    if (!calm && seen && !document.hidden) flipT = setTimeout(function () { go(cur + 1, false); }, SPIN);
  }
  scr.onclick = knob.onclick = function () { go(cur + 1, true); };
  document.addEventListener("visibilitychange", arm);
  if ("IntersectionObserver" in window) new IntersectionObserver(function (e) { seen = e[0].isIntersecting; arm(); }).observe(host);
  setInterval(function () { if (cur === 0 && !document.hidden) { vEl.textContent = CH[0].v(); sEl.textContent = CH[0].s(); } }, 1000);

  paint(); arm();
  fetch("tv-stats.json", { cache: "no-cache" }).then(function (r) { return r.ok ? r.json() : null; })
    .then(function (j) { if (j) { S = j; paint(); } }).catch(function () {});
})();
