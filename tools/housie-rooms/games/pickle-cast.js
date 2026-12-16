/* The Pickle TV cast as house pickles. Same names, looks (sprite drawn like Pickle TV Live's Meet the pickles) and catchphrases.
   PKCast.face(name, px) gives the little pickle; PKCast.tag(name) gives face + name linked to Pickle TV Live + the house jar marker.
   House pickles are pretend players: they never earn points and always list under real players. */
var PKCast = (function () {
  "use strict";
  var C = {
    Dylan: { type: "Kosher Dill", skin: "#5FA626", acc: "bowtie", h: 68, line: "Actually, fact-check: incorrect." },
    Gerry: { type: "Sweet Gherkin", skin: "#C9D64B", acc: "cap", h: 58, line: "I knew it! I did not." },
    Ravi: { type: "Garlic Dill", skin: "#8FA436", acc: "shades", h: 72, line: "Hero entry! Whistle time!" },
    Dilly: { type: "Baby Dill", skin: "#86C23F", acc: "beanie", h: 48, line: "Three jars. Totally mid." },
    Bea: { type: "Bread and Butter", skin: "#D8C45A", acc: "glasses", h: 62, line: "Have some cake, dear." },
    Vince: { type: "Sour Dill", skin: "#BDBD3C", acc: "flatcap", h: 80, line: "No remakes. Pass the tissues." },
    Hallie: { type: "Half Sour", skin: "#DCE86A", acc: "headset", h: 76, line: "Episode 3... I am out." },
    Pip: { type: "Pickling Cucumber", skin: "#3F9A38", acc: "stripes", h: 92, line: "Sorry! Still not pickled!" }
  };
  var ALL = ["Dilly", "Gerry", "Bea", "Dylan", "Ravi", "Hallie", "Vince", "Pip"];
  var TIP = "House pickle from Pickle TV: a pretend player. Never earns points, and always lists under real players.";
  var JAR = '<svg viewBox="0 0 8 10" width="11" height="14" shape-rendering="crispEdges" aria-hidden="true">' +
    '<path fill="#FFC83D" d="M1 0h6v2H1z"/><path fill="#C9BCE6" d="M0 2h8v8H0z"/><path fill="#2C1650" d="M1 3h6v6H1z"/><path fill="#4F8A12" d="M3 4h2v4H3z"/><path fill="#A3E635" d="M3 4h1v3H3z"/></svg>';
  function dark(hex, f) { var n = parseInt(hex.slice(1), 16); return "#" + [n >> 16, n >> 8 & 255, n & 255].map(function (v) { return Math.min(255, Math.round(v * f)).toString(16).padStart(2, "0"); }).join(""); }
  function face(name, px) {
    var c = C[name]; if (!c) return "";
    var h = c.h, y = 104 - h, sk = c.skin, dk = dark(sk, .62), x = 16, w = 36, ey = y + Math.min(20, h * .3), my = ey + 12, a = c.acc, i;
    var s = '<svg class="pkc" viewBox="0 0 68 108" width="' + Math.round(px * 68 / 108) + '" height="' + px + '" aria-hidden="true">' +
      '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="18" fill="' + sk + '" stroke="#0B0414" stroke-width="3"/>' +
      '<rect x="' + (x + 5) + '" y="' + (y + 6) + '" width="5" height="' + (h - 16) + '" rx="2.5" fill="#fff" opacity=".22"/>';
    for (i = 0; i < 4; i++) s += '<circle cx="' + (x + 10 + i * 6) + '" cy="' + (y + 30 + (i % 2) * 14) + '" r="2" fill="' + dk + '"/>';
    if (name === "Pip") for (i = 0; i < 3; i++) s += '<rect x="' + (x + 9 + i * 8) + '" y="' + (y + 8) + '" width="2.5" height="' + (h - 16) + '" rx="1" fill="' + dark(sk, 1.3) + '" opacity=".5"/>';
    s += '<circle cx="25" cy="' + ey + '" r="8.2" fill="#fff" stroke="#0B0414" stroke-width="2"/><circle cx="43.5" cy="' + (ey - 1) + '" r="7.2" fill="#fff" stroke="#0B0414" stroke-width="2"/>' +
      '<circle cx="26" cy="' + (ey + 3) + '" r="4" fill="#121016"/><circle cx="42.5" cy="' + (ey + 2) + '" r="3.5" fill="#121016"/>' +
      '<path d="M28 ' + my + ' q6 5 12 0" fill="none" stroke="#3A0D1A" stroke-width="2.4" stroke-linecap="round"/>';
    if (a === "bowtie") s += '<path d="M26 ' + (y + h * .55) + ' l8 4 l8 -4 v9 l-8 -4 l-8 4z" fill="#FF5A5A" stroke="#0B0414" stroke-width="2"/>';
    if (a === "cap") s += '<path d="M17 ' + (y + 8) + ' q17 -16 34 0z" fill="#FFC83D" stroke="#0B0414" stroke-width="2"/><rect x="40" y="' + (y + 4) + '" width="20" height="5" rx="2" fill="#FFC83D" stroke="#0B0414" stroke-width="2"/>';
    if (a === "shades") s += '<rect x="19" y="' + (ey - 4) + '" width="13" height="8" rx="3" fill="#121016"/><rect x="36" y="' + (ey - 5) + '" width="13" height="8" rx="3" fill="#121016"/><rect x="31" y="' + (ey - 3) + '" width="6" height="2" fill="#121016"/>';
    if (a === "beanie") s += '<path d="M17 ' + (y + 10) + ' q17 -20 34 0z" fill="#B8336A" stroke="#0B0414" stroke-width="2"/><rect x="16" y="' + (y + 7) + '" width="36" height="6" rx="3" fill="#FF7096" stroke="#0B0414" stroke-width="2"/>';
    if (a === "glasses") s += '<circle cx="25" cy="' + ey + '" r="10" fill="none" stroke="#7A4528" stroke-width="2.4"/><circle cx="43.5" cy="' + (ey - 1) + '" r="9" fill="none" stroke="#7A4528" stroke-width="2.4"/>';
    if (a === "flatcap") s += '<path d="M15 ' + (y + 9) + ' q14 -14 32 -4 l10 4z" fill="#7A4528" stroke="#0B0414" stroke-width="2"/>';
    if (a === "headset") s += '<path d="M15 ' + (ey + 2) + ' q19 -34 38 0" fill="none" stroke="#2A2A33" stroke-width="3"/><rect x="11" y="' + (ey - 2) + '" width="7" height="11" rx="3" fill="#7E62AE" stroke="#0B0414" stroke-width="2"/>';
    if (a === "stripes") s += '<rect x="29" y="' + (y + h * .45 + 10) + '" width="10" height="12" rx="2" fill="#F6F1FF" stroke="#0B0414" stroke-width="2"/>';
    return s + "</svg>";
  }
  function jar() { return '<button type="button" class="pk-hp" aria-expanded="false" aria-label="What is a house pickle?" title="' + TIP + '">' + JAR + "</button>"; }
  function tag(name, px) {
    return '<span class="pkc-tag">' + face(name, px || 26) + '<a href="../pickle-tv/live/" title="' + name + ", the " + (C[name] ? C[name].type : "pickle") +
      ' from Pickle TV">' + name + "</a>" + jar() + "</span>";
  }
  document.addEventListener("click", function (e) {
    var b = e.target && e.target.closest ? e.target.closest(".pkc-tag .pk-hp") : null;
    if (!b) return;
    e.preventDefault();
    var t = document.getElementById("pkc-tip"); if (!t) return;
    t.hidden = !t.hidden; b.setAttribute("aria-expanded", t.hidden ? "false" : "true");
  });
  return { C: C, ALL: ALL, TIP: TIP, face: face, tag: tag, line: function (n) { return C[n] ? C[n].line : ""; } };
})();
