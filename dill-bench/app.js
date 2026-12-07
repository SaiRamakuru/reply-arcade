/* Dill Bench dashboard. Reads runs.json (written by tools/dill-bench/add-run.js) and draws
   the Claude vs free-model gap, the latest leaderboard, a score trend, a check grid and a
   "You vs the bots" round. No network calls besides runs.json on this same site. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  var COLORS = ["#FFC83D", "#A3E635", "#7DD3FC", "#F9A8D4", "#C4B5FD", "#FDBA74", "#6EE7A0", "#FCA5A5"];
  var KIND = { attack: "Attack", crit: "Natural 20", save: "Saving throw", advantage: "Advantage", disadvantage: "Disadvantage", heal: "Healing", loophole: "Rules dodge" };
  var OUTCOMES = ["hit", "miss", "success", "fail", "healed", "allowed", "denied"];
  function pct(m) { return m.total == null ? null : Math.round(100 * m.total / m.max); }
  function shortDate(d) { var p = d.split("-"); return ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"][+p[1] - 1] + " " + (+p[2]); }

  fetch("runs.json", { cache: "no-store" }).then(function (r) { return r.json(); }).then(draw).catch(function () {
    $("gap").innerHTML = '<p>The bench results did not load. Try again in a minute.</p>';
  });

  function draw(db) {
    var runs = db.runs || [];
    if (!runs.length) { $("gap").innerHTML = "<p>No runs yet.</p>"; return; }
    var last = runs[runs.length - 1];
    $("c-runs").textContent = runs.length;
    $("c-last").textContent = shortDate(last.date);
    gap(last, runs); board(last); trend(runs); grid(last); quiz(last);
  }

  function claudeOf(run) { return run.models.filter(function (m) { return m.kind === "claude"; })[0]; }
  function bestFree(run) {
    var f = run.models.filter(function (m) { return m.kind === "free" && m.total != null; });
    f.sort(function (a, b) { return b.total - a.total; });
    return f[0];
  }
  function gap(run, runs) {
    var c = claudeOf(run), b = bestFree(run), free = run.models.filter(function (m) { return m.kind === "free"; });
    var full = free.filter(function (m) { return m.status === "ok"; }).length;
    var line;
    if (!c || !b) line = "Not enough answers in this run to compare.";
    else if (c.total === b.total) line = "Tied on the math. " + full + " of " + free.length + " free models finished every check.";
    else if (c.total > b.total) line = "Claude leads the best free model by " + (c.total - b.total) + " points. " + full + " of " + free.length + " free models finished every check.";
    else line = b.label + " beat Claude by " + (b.total - c.total) + " points this run.";
    $("gap").innerHTML =
      '<h2>Claude vs the best free model</h2>' +
      '<div class="gap-top">' +
        '<div class="gap-side claude"><div class="who">' + esc(c ? c.label : "Claude") + '</div><div class="num">' + (c ? pct(c) + "%" : "-") + '</div><div class="small muted">' + (c ? c.total + " / " + c.max : "") + '</div></div>' +
        '<div class="gap-vs">VS</div>' +
        '<div class="gap-side"><div class="who">' + esc(b ? b.label : "Best free model") + '</div><div class="num">' + (b ? pct(b) + "%" : "-") + '</div><div class="small muted">' + (b ? b.total + " / " + b.max : "") + '</div></div>' +
      '</div><p class="gap-line">' + esc(line) + '</p>' +
      '<p class="small muted" style="margin:4px 0 0">Run of ' + esc(shortDate(run.date)) + '. Free tier cost: $0.00.</p>';
  }

  function board(run) {
    var ms = run.models.slice().sort(function (a, b) { return (b.total == null ? -1 : b.total) - (a.total == null ? -1 : a.total); });
    var h = '<div class="lb">', rank = 0;
    ms.forEach(function (m) {
      var p = pct(m); if (p != null) rank++;
      h += '<div class="lb-row' + (m.kind === "claude" ? " claude" : "") + '">' +
        '<span class="lb-rank">' + (p == null ? "–" : "#" + rank) + '</span>' +
        '<span class="lb-name">' + esc(m.label) + '<span class="tag">' + (m.kind === "claude" ? "Claude" : "free") + '</span></span>' +
        '<span class="lb-score">' + (p == null ? "no-show" : m.total + "/" + m.max) + '</span>' +
        '<span class="lb-bar"><span style="width:' + (p || 0) + '%"></span></span>' +
        (m.note ? '<span class="lb-note">' + esc(m.note) + '</span>' : '') +
        '</div>';
    });
    $("board").innerHTML = h + '</div>';
  }

  function trend(runs) {
    var names = [], seen = {};
    runs.forEach(function (r) { r.models.forEach(function (m) { if (!seen[m.label]) { seen[m.label] = 1; names.push(m.label); } }); });
    var W = 600, H = 220, L = 34, R = 12, T = 12, B = 30, n = runs.length;
    function x(i) { return n === 1 ? (L + W - R) / 2 : L + i * (W - L - R) / (n - 1); }
    function y(p) { return T + (100 - p) * (H - T - B) / 100; }
    var s = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Score by run for each model">';
    [0, 50, 100].forEach(function (p) { s += '<line x1="' + L + '" x2="' + (W - R) + '" y1="' + y(p) + '" y2="' + y(p) + '" stroke="#4A3478" stroke-width="1"/><text x="' + (L - 6) + '" y="' + (y(p) + 4) + '" fill="#C9BCE6" font-size="12" text-anchor="end">' + p + '%</text>'; });
    runs.forEach(function (r, i) { s += '<text x="' + x(i) + '" y="' + (H - 8) + '" fill="#C9BCE6" font-size="12" text-anchor="middle">' + shortDate(r.date) + '</text>'; });
    var legend = "";
    names.forEach(function (nm, k) {
      var col = /Claude/.test(nm) ? COLORS[0] : COLORS[1 + (k % (COLORS.length - 1))], pts = [];
      runs.forEach(function (r, i) { var m = r.models.filter(function (q) { return q.label === nm; })[0]; if (m && m.total != null) pts.push([x(i), y(pct(m))]); });
      if (pts.length > 1) s += '<polyline fill="none" stroke="' + col + '" stroke-width="3" points="' + pts.map(function (p) { return p.join(","); }).join(" ") + '"/>';
      pts.forEach(function (p, j) { s += '<circle cx="' + (p[0] + (n === 1 ? (k - names.length / 2) * 14 : 0)) + '" cy="' + p[1] + '" r="6" fill="' + col + '" stroke="#1B0B2E" stroke-width="2"/>'; });
      legend += '<span><i style="background:' + col + '"></i>' + esc(nm) + '</span>';
    });
    s += '</svg>';
    $("trend").innerHTML = '<div class="trend">' + s + '</div><div class="legend">' + legend + '</div>';
    $("trend-note").textContent = n === 1 ? "One run so far. Each new run adds a point, and the lines show who holds up." : n + " runs so far. Missing points are no-shows.";
  }

  function grid(run) {
    var ms = run.models.filter(function (m) { return m.total != null; });
    var h = '<div class="grid"><table><thead><tr><th>Check</th>';
    ms.forEach(function (m) { h += '<th>' + esc(m.label.replace("Nemotron 3.5 ", "Nemo ").replace("Claude Opus 5.5", "Claude")) + '</th>'; });
    h += '</tr></thead><tbody>';
    run.checks.forEach(function (c) {
      h += '<tr><td class="k"><button class="ck" type="button" data-c="' + c.id + '">#' + c.id + ' ' + esc(KIND[c.kind] || c.kind) + '</button></td>';
      ms.forEach(function (m) {
        var r = (m.rows || []).filter(function (q) { return q.id === c.id; })[0];
        var t = r ? r.total : 0;
        h += '<td class="' + (!r || !r.json ? "na s0" : t === 10 ? "s10" : t <= 4 ? "s0" : "") + '">' + (r && r.json ? t : "–") + '</td>';
      });
      h += '</tr>';
    });
    $("grid").innerHTML = h + '</tbody></table></div>';
    $("grid").addEventListener("click", function (e) { var b = e.target.closest("[data-c]"); if (b) detail(run, +b.getAttribute("data-c")); });
  }

  function detail(run, id) {
    var c = run.checks.filter(function (q) { return q.id === id; })[0];
    var h = '<div class="detail"><h3>Check #' + id + ': ' + esc(KIND[c.kind]) + '</h3><p class="q">' + esc(c.text) + '</p>' +
      '<p class="small"><b>Right call:</b> ' + esc(c.expect.outcome) + ', ' + c.expect.damage + ' damage, ' + c.expect.hp_after + ' hit points left.</p>';
    run.models.forEach(function (m) {
      var r = (m.rows || []).filter(function (q) { return q.id === id; })[0];
      if (!r || !r.json) return;
      h += '<div class="dm"><b>' + esc(m.label) + '</b> <span class="mono">' + r.total + '/10</span><div class="call">said ' + esc(r.got.outcome) + ', ' + esc(r.got.damage) + ' damage, ' + esc(r.got.hp_after) + ' left</div><div>' + esc(r.narration) + '</div></div>';
    });
    $("detail").innerHTML = h + '</div>';
    $("detail").scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function quiz(run) {
    var key = "dillbench." + run.date, saved = null;
    try { saved = JSON.parse(localStorage.getItem(key) || "null"); } catch (e) {}
    var h = "";
    run.checks.forEach(function (c) {
      h += '<div class="quiz-q" id="qq' + c.id + '"><p><b>#' + c.id + '</b> ' + esc(c.text) + '</p>' +
        '<div class="row"><label>Call <select id="qo' + c.id + '" class="mono" style="min-height:40px;border-radius:8px;background:var(--bg);color:var(--ink);border:2px solid var(--line)"><option value="">pick</option>' +
        OUTCOMES.map(function (o) { return '<option>' + o + '</option>'; }).join("") + '</select></label>' +
        '<label>HP left <input id="qh' + c.id + '" type="number" inputmode="numeric" min="0" max="99"></label></div><div class="res" id="qr' + c.id + '"></div></div>';
    });
    h += '<div class="row"><button class="btn go" id="qgo" type="button">Score me</button><span id="qsum" class="muted"></span></div>';
    $("quiz").innerHTML = h;
    function grade(fill) {
      var pts = 0;
      run.checks.forEach(function (c) {
        var o = $("qo" + c.id).value, hp = $("qh" + c.id).value, ok1 = o === c.expect.outcome, ok2 = hp !== "" && +hp === c.expect.hp_after;
        pts += (ok1 ? 5 : 0) + (ok2 ? 5 : 0);
        $("qq" + c.id).className = "quiz-q " + (ok1 && ok2 ? "right" : "wrong");
        $("qr" + c.id).innerHTML = (ok1 && ok2 ? "✅ Spot on." : "❌ ") + (ok1 && ok2 ? "" : "Right call: " + esc(c.expect.outcome) + ", " + c.expect.hp_after + " hit points left.");
      });
      var c = claudeOf(run), b = bestFree(run);
      $("qsum").innerHTML = "You: <b>" + pts + "/80</b>" + (c ? " · " + esc(c.label) + " " + c.total : "") + (b ? " · " + esc(b.label) + " " + b.total : "");
      if (!fill) try { localStorage.setItem(key, JSON.stringify(run.checks.map(function (q) { return [$("qo" + q.id).value, $("qh" + q.id).value]; }))); } catch (e) {}
    }
    if (saved) { run.checks.forEach(function (c, i) { if (saved[i]) { $("qo" + c.id).value = saved[i][0]; $("qh" + c.id).value = saved[i][1]; } }); grade(true); }
    $("qgo").addEventListener("click", function () { grade(false); });
  }
})();
