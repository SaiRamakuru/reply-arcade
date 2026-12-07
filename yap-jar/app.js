/* Pickle Yap Jar: the story screens. All counting happens in parse.js, in this browser.
   The page's security policy blocks every network request, so a chat can't leave the phone. */
(function () {
  "use strict";
  var Y = window.YapParse, $ = function (id) { return document.getElementById(id); };
  var DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  var MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function n(x) { return Number(x).toLocaleString("en-US"); }
  function hour(h) { return (h % 12 || 12) + (h < 12 ? " AM" : " PM"); }
  function niceDay(k) { var p = k.split("-"); return MON[+p[1] - 1] + " " + (+p[2]) + ", " + p[0]; }

  var all = null, S = null, i = 0, slides = [], year = null;

  $("file").addEventListener("change", function () {
    var f = this.files && this.files[0]; if (!f) return;
    $("err").textContent = "Reading…";
    var isZip = /\.zip$/i.test(f.name) || f.type === "application/zip";
    (isZip ? f.arrayBuffer().then(Y.readZip) : f.text()).then(load).catch(function () {
      $("err").textContent = "That file didn't open. Export the chat again and pick the .txt or .zip file.";
    });
  });
  $("demo").addEventListener("click", function () { load(sampleChat()); });

  function load(text) {
    all = Y.parse(text);
    if (all.length < 10) { $("err").textContent = "We found only " + all.length + " messages. Is this a WhatsApp chat export?"; return; }
    $("err").textContent = "";
    var thisYear = new Date().getFullYear(), inYear = all.filter(function (m) { return m.t.getFullYear() === thisYear; }).length;
    year = inYear >= 30 ? thisYear : null;
    build();
    $("intro").hidden = true; $("story").hidden = false; window.scrollTo(0, 0);
  }

  function build() {
    S = Y.stats(all, year);
    var people = S.ranked, span = Math.max(1, Math.round((S.last - S.first) / 864e5) + 1), when = year ? "in " + year : "all time";
    slides = [];
    slides.push('<p class="kicker">Your chat, ' + when + '</p><div class="big">' + n(S.count) + '</div><p class="mid">messages</p><p class="muted">between ' + people.length + (people.length === 1 ? " person" : " people") + '. That\'s about ' + n(Math.round(S.count / span * 10) / 10) + ' a day, every day.</p>');
    var max = people[0].msgs;
    slides.push('<p class="kicker">Top yappers</p><div class="bars">' + people.slice(0, 6).map(function (p) {
      return '<div class="bar"><b>' + esc(p.name) + '</b><span class="mono">' + n(p.msgs) + '</span><span class="track"><i style="width:' + Math.max(3, 100 * p.msgs / max) + '%"></i></span></div>';
    }).join("") + '</div><p class="muted">' + esc(people[0].name) + ' carried ' + Math.round(100 * people[0].msgs / S.count) + '% of the jar.</p>');
    if (S.busiestDay) slides.push('<p class="kicker">Biggest day</p><div class="big gold" style="font-size:clamp(22px,8vw,40px)">' + esc(niceDay(S.busiestDay[0])) + '</div><p class="mid">' + n(S.busiestDay[1]) + ' messages in one day</p><p class="muted">Something went down. You know what you did.</p>');
    var hmax = Math.max.apply(null, S.hours);
    slides.push('<p class="kicker">Rush hour</p><div class="big">' + hour(S.busiestHour) + '</div><div class="clock" aria-hidden="true">' + S.hours.map(function (h, k) {
      return '<i class="' + (k === S.busiestHour ? "hot" : "") + '" style="height:' + Math.max(2, 100 * h / hmax) + '%"></i>';
    }).join("") + '</div><p class="muted small">midnight → 11 PM</p><p class="mid">' + DAYS[S.busiestWeekday] + 's are the loudest.</p>');
    if (S.topEmojis.length) slides.push('<p class="kicker">Top emoji</p><div class="emo">' + S.topEmojis.map(function (e) { return esc(e[0]); }).join(" ") + '</div><p class="mid">' + esc(S.topEmojis[0][0]) + ' showed up ' + n(S.topEmojis[0][1]) + ' times</p>' + (S.laughs ? '<p class="muted">Plus ' + n(S.laughs) + ' typed-out laughs.</p>' : ''));
    if (S.topWords.length) slides.push('<p class="kicker">The words you kept saying</p><div class="wordcloud">' + S.topWords.map(function (w, k) {
      return '<span style="font-size:' + (30 - k * 2.4) + 'px;color:' + (k === 0 ? "var(--gold)" : k < 3 ? "var(--lime)" : "var(--ink)") + '">' + esc(w[0]) + '</span>';
    }).join("") + '</div><p class="muted">"' + esc(S.topWords[0][0]) + '" came up ' + n(S.topWords[0][1]) + ' times.</p>');
    slides.push('<p class="kicker">Longest streak</p><div class="big">' + S.streak + '</div><p class="mid">days in a row</p><p class="muted">You talked on ' + n(S.activeDays) + ' different days. ' + (S.media ? n(S.media) + ' photos, stickers and voice notes. ' : '') + (S.deleted ? n(S.deleted) + ' messages deleted (suspicious).' : '') + '</p>');
    var fast = people.filter(function (p) { return p.replyMin != null && p.replies.length >= 5; }).sort(function (a, b) { return a.replyMin - b.replyMin; })[0];
    var owl = people.slice().sort(function (a, b) { return b.night - a.night; })[0];
    slides.push('<p class="kicker">Speed and sleep</p>' +
      (fast ? '<p class="mid">⚡ Fastest reply: <b style="color:var(--lime)">' + esc(fast.name) + '</b></p><p class="muted">usually answers in ' + Y.fmtMin(fast.replyMin) + '</p>' : '') +
      (owl && owl.night ? '<p class="mid">🌙 Night owl: <b style="color:var(--gold)">' + esc(owl.name) + '</b></p><p class="muted">' + n(owl.night) + ' messages between midnight and 5 AM</p>' : '<p class="mid">🌙 Nobody texts after midnight. Respect.</p>'));
    slides.push('<p class="kicker">Your pickle types</p><div class="title-list">' + people.slice(0, 6).map(function (p) {
      var t = S.titles[p.name]; return '<div><b>' + esc(t.name) + '</b>' + esc(p.name) + ' · <span class="muted">' + esc(t.why) + '</span></div>';
    }).join("") + '</div>');
    slides.push('<p class="kicker">Your Yap Jar</p><canvas id="share" width="720" height="1080" aria-label="Your Yap Jar summary card"></canvas>' +
      '<div class="row" style="justify-content:center"><a class="btn gold" id="save" download="yap-jar.png" href="#">💾 Save image</a><button class="btn" id="again" type="button">📂 Another chat</button></div>' +
      '<p class="small muted">The image is made on your phone. Share it wherever you like.</p>');
    i = 0; yearRow(); show();
  }

  function yearRow() {
    var years = {}; all.forEach(function (m) { years[m.t.getFullYear()] = 1; });
    var ys = Object.keys(years).map(Number).sort();
    if (ys.length < 2) { $("yearrow").innerHTML = ""; return; }
    var cur = new Date().getFullYear();
    $("yearrow").innerHTML = '<div class="seg" role="group" aria-label="Which time range">' +
      (ys.indexOf(cur) >= 0 ? '<button type="button" data-y="' + cur + '" aria-pressed="' + (year === cur) + '">' + cur + ' only</button>' : '') +
      '<button type="button" data-y="all" aria-pressed="' + (year === null) + '">All time</button></div>';
    $("yearrow").onclick = function (e) { var b = e.target.closest("[data-y]"); if (!b) return; year = b.getAttribute("data-y") === "all" ? null : +b.getAttribute("data-y"); build(); };
  }

  function show() {
    $("slide").innerHTML = slides[i];
    $("bars").innerHTML = slides.map(function (_, k) { return '<span class="' + (k <= i ? "on" : "") + '"></span>'; }).join("");
    $("count").textContent = (i + 1) + " / " + slides.length;
    $("prev").disabled = i === 0; $("next").hidden = i === slides.length - 1;
    if (i === slides.length - 1) { drawCard(); $("again").onclick = function () { $("story").hidden = true; $("intro").hidden = false; $("file").value = ""; window.scrollTo(0, 0); }; }
  }
  $("next").addEventListener("click", function () { if (i < slides.length - 1) { i++; show(); } });
  $("prev").addEventListener("click", function () { if (i > 0) { i--; show(); } });
  $("slide").addEventListener("click", function (e) {
    if (e.target.closest("a,button,canvas")) return;
    var r = this.getBoundingClientRect();
    if (e.clientX - r.left < r.width / 3) { if (i > 0) { i--; show(); } } else if (i < slides.length - 1) { i++; show(); }
  });

  function drawCard() {
    var c = $("share"), x = c.getContext("2d"), W = 720, H = 1080;
    var g = x.createRadialGradient(600, 0, 50, 600, 0, 900); g.addColorStop(0, "#3A1868"); g.addColorStop(1, "#1B0B2E");
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.strokeStyle = "#FFC83D"; x.lineWidth = 10; x.strokeRect(24, 24, W - 48, H - 48);
    x.textAlign = "center"; x.fillStyle = "#A3E635"; x.font = "bold 64px 'Pixelify Sans', system-ui, sans-serif";
    x.fillText("YAP JAR", W / 2, 130);
    x.fillStyle = "#C9BCE6"; x.font = "28px Nunito, system-ui, sans-serif"; x.fillText(year ? "My chat in " + year : "My chat, all time", W / 2, 180);
    x.fillStyle = "#FFC83D"; x.font = "bold 120px 'Pixelify Sans', system-ui, sans-serif"; x.fillText(n(S.count), W / 2, 320);
    x.fillStyle = "#F6F1FF"; x.font = "34px Nunito, system-ui, sans-serif"; x.fillText("messages", W / 2, 370);
    var rows = [
      ["Top yapper", S.ranked[0].name],
      ["Rush hour", hour(S.busiestHour)],
      ["Longest streak", S.streak + " days"],
      ["Top emoji", S.topEmojis[0] ? S.topEmojis[0][0] : "none"],
      ["Word of the year", S.topWords[0] ? S.topWords[0][0] : "none"],
    ];
    rows.forEach(function (r, k) {
      var y = 470 + k * 100;
      x.fillStyle = "#2C1650"; x.fillRect(70, y - 56, W - 140, 82);
      x.textAlign = "left"; x.fillStyle = "#C9BCE6"; x.font = "26px Nunito, system-ui, sans-serif"; x.fillText(r[0], 96, y - 4);
      x.textAlign = "right"; x.fillStyle = "#A3E635"; x.font = "bold 34px Nunito, system-ui, sans-serif";
      var v = String(r[1]); if (v.length > 18) v = v.slice(0, 17) + "…"; x.fillText(v, W - 96, y - 2);
    });
    x.textAlign = "center"; x.fillStyle = "#C9BCE6"; x.font = "26px Nunito, system-ui, sans-serif"; x.fillText("pickle-arcade.com/yap-jar", W / 2, H - 70);
    try { c.toBlob(function (b) { if (b) $("save").href = URL.createObjectURL(b); }); } catch (e) {}
  }

  // A made-up group chat so anyone can try it without their own file.
  function sampleChat() {
    var s = 7, r = function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
    var who = ["Gherkin", "Dill", "Relish", "Cornichon"], weights = [0.38, 0.3, 0.2, 0.12];
    var lines = ["who's up for pickleball sunday", "hahaha no way", "😂😂😂", "i'm literally in a pickle", "brb making nachos 🌮", "did you see the match", "lol", "that's so sour 🥒",
      "good morning pickles ☀️", "can't sleep again", "who ate my jar", "omw", "this group is unhinged 😂", "send the pics", "<Media omitted>", "pickleball at 7?", "fine but you're buying snacks",
      "crunchy times", "i'm so tired", "happy birthday dill!! 🎉🎉", "haha legend", "brine time", "why is everyone awake 🌙", "okay pickleball it is", "🥒🥒🥒", "This message was deleted"];
    var out = [], t = new Date(new Date().getFullYear(), 0, 1, 9, 0).getTime(), end = Date.now();
    while (t < end) {
      var d = new Date(t), burst = 1 + Math.floor(r() * (d.getMonth() === 2 && d.getDate() === 14 ? 60 : 9));
      for (var k = 0; k < burst; k++) {
        var x = r(), idx = 0, acc = weights[0]; while (x > acc && idx < 3) { idx++; acc += weights[idx]; }
        t += Math.floor(r() * 6 * 60000) + 20000; d = new Date(t);
        out.push((d.getMonth() + 1) + "/" + d.getDate() + "/" + String(d.getFullYear()).slice(2) + ", " + (d.getHours() % 12 || 12) + ":" + ("0" + d.getMinutes()).slice(-2) + " " + (d.getHours() < 12 ? "AM" : "PM") + " - " + who[idx] + ": " + lines[Math.floor(r() * lines.length)]);
      }
      t += (r() < 0.15 ? 60 : 8 + r() * 16) * 3600000;
    }
    return out.join("\n");
  }
})();
