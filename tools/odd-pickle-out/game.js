/* Odd Pickle Out: name the answer fewest other players give. 5 prompts a drop, 25 seconds each.
   Oddness per answer: the crowd's top answer scores 10; the rarer yours is next to it, the closer to 100. Drop max 500, day score out of 1000.
   Answer counts: the database on the live site (op_answer / op_counts); this browser only on previews. */
(function () {
"use strict";
var LINK = "https://pickle-arcade.com/odd-pickle-out/";
var SECS = 25, PER = 5, MAX = 500;
var RPC = "https://qkvxzcrpgxivuvzptwzq.supabase.co/rest/v1/rpc/";
var KEY = "sb_publishable_FcDEuF1AOC5HgzFGrEUmdA_giruVnns";
var LIVE = /(^|\.)pickle-arcade\.com$/.test(location.hostname);
var D = PKDrops, $ = function (id) { return document.getElementById(id); }, esc = D.esc;

/* ---------- prompts ---------- */
var BYID = {};
function prep(p, tag) {
  p.tag = tag; p.keys = {}; p.list = [];
  p.a.forEach(function (x) {
    var k = slug(x[0]), al = [x[0]].concat(x[2] ? x[2].split("|") : []);
    var row = { k: k, name: x[0], w: x[1], exact: al.map(norm), forms: al.map(squash).filter(function (f) { return f.length >= 3; }), words: norm(x[0]).split(" ") };
    p.keys[k] = row; p.list.push(row);
  });
  p.goldKey = slug(p.gold); BYID[p.id] = p;
}
OP_CINEMA.forEach(function (p) { prep(p, "Cinema"); });
OP_CRICKET.forEach(function (p) { prep(p, "Cricket"); });
// Drop n: cinema, cricket, cinema, cricket, cinema. Each pool runs in a shuffled order that's the same for everyone, no repeats until it's used up.
function from(pool, key, i) { var c = Math.floor(i / pool.length); return D.shuffle(pool, D.rng(D.hash(key) + c * 7919))[i % pool.length]; }
function item(n) {
  var ps = [], ci = (n - 1) * 3, ki = (n - 1) * 2;
  ps.push(from(OP_CINEMA, "op-cin", ci), from(OP_CRICKET, "op-cri", ki), from(OP_CINEMA, "op-cin", ci + 1), from(OP_CRICKET, "op-cri", ki + 1), from(OP_CINEMA, "op-cin", ci + 2));
  return { n: n, ps: ps };
}

/* ---------- answer matching: aliases, spelling variants, small typos ---------- */
function norm(s) { return String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/&/g, " and ").replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim(); }
function slug(s) { return norm(s).replace(/ /g, "-").slice(0, 60) || "x"; }
// Telugu/Hindi titles get spelt many ways: Magadheera/Magadhira, Baahubali/Bahubali, Thammudu/Tammudu.
function squash(s) {
  var t = norm(s).replace(/^the /, "").replace(/ /g, "");
  return t.replace(/aa+/g, "a").replace(/ee+/g, "i").replace(/oo+/g, "u").replace(/([bdgkpt])h/g, "$1").replace(/sh/g, "s").replace(/w/g, "v").replace(/z/g, "j").replace(/y$/g, "i").replace(/(.)\1+/g, "$1");
}
function lev(a, b, cap) {
  if (Math.abs(a.length - b.length) > cap) return cap + 1;
  var prev = [], cur, i, j;
  for (j = 0; j <= b.length; j++) prev[j] = j;
  for (i = 1; i <= a.length; i++) {
    cur = [i]; var lo = i;
    for (j = 1; j <= b.length; j++) { cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (cur[j] < lo) lo = cur[j]; }
    if (lo > cap) return cap + 1; prev = cur;
  }
  return prev[b.length];
}
function match(p, text) {
  var t = norm(text); if (!t) return null;
  for (var i = 0; i < p.list.length; i++) if (p.list[i].exact.indexOf(t) >= 0) return p.list[i];
  var s = squash(text); if (s.length < 3) return null;   // short typed answers must match exactly (RRR, MI, CSK)
  var best = null, bd = 9;
  p.list.forEach(function (r) {
    r.forms.forEach(function (f) {
      var cap = f.length >= 9 ? 2 : f.length >= 5 ? 1 : 0, d = f === s ? 0 : lev(s, f, cap);
      if (d <= cap && d < bd) { bd = d; best = r; }
    });
  });
  return best;
}
// Suggestions: after 3 letters, names with a word that starts with what you typed (helps spelling, gives nothing away up front).
function suggest(p, text) {
  var t = norm(text); if (t.replace(/ /g, "").length < 3) return [];
  return p.list.filter(function (r) { var n = norm(r.name); return n.indexOf(t) === 0 || r.words.some(function (w) { return w.indexOf(t) === 0; }); }).slice(0, 4);
}

/* ---------- counts: real answers, blended with our starter guess until 30 come in ("Early split") ---------- */
var EARLY = 30, PRIOR = 20;
function shares(p, counts) {
  var real = 0, tw = 0, k; counts = counts || {};
  for (k in counts) if (p.keys[k]) real += +counts[k] || 0;
  p.list.forEach(function (r) { tw += r.w; });
  var w = real < EARLY ? PRIOR * (1 - real / EARLY) : 0, tot = real + w, out = {};
  p.list.forEach(function (r) { out[r.k] = tot ? ((+counts[r.k] || 0) + w * r.w / tw) / tot : 0; });
  return { s: out, real: real, early: w > 0 };
}
function mostSaid(p, sh) { var b = p.list[0]; p.list.forEach(function (r) { if (sh.s[r.k] > sh.s[b.k]) b = r; }); return b; }
function pct(x) { var v = Math.round(x * 100); return x > 0 && v < 1 ? "<1" : String(v); }
function odd(x, t) { return !t ? 100 : Math.max(10, Math.min(100, 10 + Math.round(90 * (1 - x / t)))); }

function mockCounts(n, pid, add) {
  var all = {}; try { all = JSON.parse(localStorage.getItem("op:mock") || "{}"); } catch (e) {}
  var key = n + ":" + pid, c = all[key];
  if (!c) {   // a few pretend players so the preview has something to blend; never on the live site
    c = {}; var p = BYID[pid], r = D.rng(D.hash(key)), tw = 0;
    p.list.forEach(function (x) { tw += x.w; });
    for (var i = 0; i < 6; i++) { var t = r() * tw; for (var j = 0; j < p.list.length; j++) { t -= p.list[j].w; if (t <= 0) { c[p.list[j].k] = (c[p.list[j].k] || 0) + 1; break; } } }
  }
  if (add && !c._mine) { c[add] = (c[add] || 0) + 1; c._mine = add; }
  all[key] = c; try { localStorage.setItem("op:mock", JSON.stringify(all)); } catch (e) {}
  var out = {}; for (var k in c) if (k !== "_mine") out[k] = c[k];
  return Promise.resolve(out);
}
function send(n, pid, k) {
  if (!LIVE) return mockCounts(n, pid, k);
  var PP = window.PicklePoints;
  if (!PP || !PP.asPlayer) return Promise.reject(new Error("points not loaded"));
  return PP.asPlayer("op_answer", { p_drop: n, p_prompt: pid, p_answer: k });
}
function counts(n, pid) {
  if (!LIVE) return mockCounts(n, pid);
  return fetch(RPC + "op_counts", { method: "POST", headers: { apikey: KEY, "Content-Type": "application/json" }, body: JSON.stringify({ p_drop: n, p_prompt: pid }) })
    .then(function (r) { return r.ok ? r.json() : Promise.reject(r); });
}
function withTimeout(pr, ms) { return Promise.race([pr, new Promise(function (_, no) { setTimeout(function () { no(new Error("slow")); }, ms); })]); }

/* ---------- Golden Gherkins found (this browser) ---------- */
function shelf() { try { return JSON.parse(localStorage.getItem("op:gold") || "[]"); } catch (e) { return []; } }
function addGold(pid) { var s = shelf(); if (s.indexOf(pid) < 0) { s.push(pid); try { localStorage.setItem("op:gold", JSON.stringify(s)); } catch (e) {} } }

/* ---------- one round ---------- */
function play(el, q, n, finish) {
  var i = 0, out = [], done = false, clock = null, last = "";
  function step() {
    if (i >= PER) {
      var p = out.reduce(function (a, r) { return a + (r.o || 0); }, 0);
      done = true; return finish({ p: p, g: p >= 300 ? "🌶️" : p >= 150 ? "🥒" : "🫙", x: { r: out } });
    }
    var pr = q.ps[i], answered = false, tried = 0;
    if (clock) clock.stop();
    clock = D.qtimer(SECS, function () { if (answered || done) return; answered = true; out.push({ id: pr.id, k: null, o: 0 }); last = "⏰ Time's up on that one: 0 oddness."; i++; step(); });
    el.innerHTML = '<div class="op">' +
      '<div class="op-tagrow"><span class="op-track">' + pr.tag + '</span><span class="op-step">' + (i + 1) + " of " + PER + "</span>" + clock.html() + "</div>" +
      '<p class="op-q">' + esc(pr.q) + "</p>" +
      '<form class="op-form" autocomplete="off"><input id="op-in" type="text" inputmode="text" enterkeyhint="go" autocapitalize="words" spellcheck="false" placeholder="Type your answer" aria-label="Your answer" maxlength="60">' +
      '<button type="submit" class="op-go">Lock it</button></form>' +
      '<div class="op-sugs" id="op-sugs" role="listbox" aria-label="Suggestions"></div>' +
      '<p class="op-hook" id="op-hook">' + esc(last || (i === 0 ? "Name one the crowd won't. The crowd's top answer scores 10, a rare one up to 100." : "")) + "</p></div>";
    var inp = $("op-in"), sugs = $("op-sugs"), hook = $("op-hook");
    function lock(r) {
      if (answered || done) return; answered = true; clock.stop();
      inp.disabled = true; el.querySelector(".op-go").disabled = true; sugs.innerHTML = "";
      hook.textContent = "Locked: " + r.name + ". Checking the crowd…";
      var go = false;
      function next(c) {
        if (go) return; go = true;
        var sh = shares(pr, c || {}), o = odd(sh.s[r.k] || 0, sh.s[mostSaid(pr, sh).k]), gold = r.k === pr.goldKey;
        if (gold) addGold(pr.id);
        out.push({ id: pr.id, k: r.k, o: o, s: sh.s[r.k] || 0, e: sh.early, g: gold });
        last = (gold ? "🌟 Golden Gherkin! " : "") + r.name + ": " + pct(sh.s[r.k] || 0) + "% said it, +" + o + " oddness.";
        i++; step();
      }
      withTimeout(send(q.n, pr.id, r.k), 5000).then(next, function () { counts(q.n, pr.id).then(function (c) { var x = {}; for (var k in c) x[k] = c[k]; x[r.k] = (+x[r.k] || 0) + 1; next(x); }, function () { next({}); }); });
    }
    function drawSugs() {
      var list = suggest(pr, inp.value);
      sugs.innerHTML = list.map(function (r) { return '<button type="button" class="op-sug" data-k="' + r.k + '">' + esc(r.name) + "</button>"; }).join("");
      sugs.querySelectorAll(".op-sug").forEach(function (b) { b.onclick = function () { lock(pr.keys[b.dataset.k]); }; });
    }
    inp.addEventListener("input", function () { drawSugs(); if (hook.classList.contains("no")) { hook.classList.remove("no"); hook.textContent = ""; } });
    el.querySelector(".op-form").addEventListener("submit", function (e) {
      e.preventDefault(); if (answered) return;
      var r = match(pr, inp.value);
      if (r) return lock(r);
      tried++;
      hook.classList.add("no");
      hook.textContent = inp.value.trim() ? "Not on our list for this one. Try another." : "Type an answer first.";
    });
    inp.focus({ preventScroll: true });
  }
  step();
}

/* ---------- result: one compact row per prompt ---------- */
function row(r, n) {
  var p = BYID[r.id]; if (!p) return "";
  var mine = r.k && p.keys[r.k];
  return '<li class="op-row' + (r.g ? " gold" : "") + '" data-id="' + p.id + '"><span class="op-rq">' + esc(p.q) + "</span>" +
    '<span class="op-ra"><b>' + (mine ? esc(mine.name) : "⏰ no answer") + "</b>" + (mine ? " · " + pct(r.s) + "% said it" : "") + '<i class="op-pts">+' + (r.o || 0) + "</i></span>" +
    '<span class="op-rm">Most say: <b class="op-most">…</b>' + (r.g ? " · 🌟 you found the Golden Gherkin" : ' · 🌟 Golden Gherkin: <b>' + esc(p.gold) + "</b>") + "</span></li>";
}
function reveal(q, res, n) {
  var rs = (res.x && res.x.r) || [], early = rs.some(function (r) { return r.e; });
  return '<div class="op-res" data-n="' + n + '"><div class="op-tagrow"><span class="op-track">Your jar label</span><span class="op-early"' + (early ? "" : " hidden") +
    ' title="A starting guess, blended with real answers until 30 come in for a question">Early split</span></div><ol class="op-rows">' + rs.map(function (r) { return row(r, n); }).join("") + "</ol></div>";
}
// Fill in "Most say" from the latest counts. Your own oddness stays as it was scored.
function refresh(n) {
  var box = document.querySelector('.op-res[data-n="' + n + '"]'); if (!box) return;
  box.querySelectorAll(".op-row").forEach(function (li) {
    var p = BYID[li.dataset.id];
    counts(n, p.id).then(function (c) { if (!li.isConnected) return; var sh = shares(p, c), t = mostSaid(p, sh); li.querySelector(".op-most").textContent = t.name + " (" + pct(sh.s[t.k]) + "%)"; },
      function () { var sh = shares(p, {}), t = mostSaid(p, sh); li.querySelector(".op-most").textContent = t.name; });
  });
}
function bar(r) { return !r.k ? "⬛" : r.g ? "🌟" : r.o >= 80 ? "🟪" : r.o >= 50 ? "🟩" : "🟨"; }
function today(n) {   // today's two drops added up, once both are played (same rule as every drop game)
  var a = D.firstOfDay(D.dropNow()), b = a + 1; if (n < a || b > D.dropNow()) return null;
  try { var x = JSON.parse(localStorage.getItem("op:drop:" + a)), y = JSON.parse(localStorage.getItem("op:drop:" + b)); return x && y ? x.p + y.p : null; } catch (e) { return null; }
}
D.mount({
  stage: $("stage"), ns: "op", first: 49, title: "Odd Pickle Out", label: "Odd Pickle Out", boxId: "opsb", max: MAX, link: LINK, nextLabel: "Next drop 👉",
  item: item, play: play, reveal: reveal,
  score: function (res) { return "ODDNESS " + res.p + "/" + MAX; },
  badge: function (res) { return "🥒 " + res.p; },
  cell: function (n, x) { return D.slot(n) + " #" + n; },
  share: function (n, res, isToday) {
    var rs = (res.x && res.x.r) || [], t = isToday ? today(n) : null, g = rs.filter(function (r) { return r.g; }).length;
    var out = [rs.map(bar).join("") + " " + res.p + "/" + MAX + " oddness" + (g ? " · " + g + " Golden Gherkin" + (g > 1 ? "s" : "") : "")];
    if (t != null) out.push("Today: " + t + "/" + 2 * MAX + " pts");
    return out;
  },
  onView: function (n) { $("dayno").textContent = D.dropNow(); $("golds").textContent = shelf().length; setTimeout(function () { refresh(n); }, 0); }
});

// for tests and the preview
window.OddPickle = { item: item, match: match, suggest: suggest, shares: shares, BYID: BYID };
})();
