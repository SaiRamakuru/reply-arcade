/* Brine Gallery: a small 3D hall built with CSS 3D. Pickle art is drawn on a canvas by this page;
   your own photos are shown from this device only (object URLs), never uploaded. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var HW = 300, HH = 290, SEG = 100, GAP = 420, EYE = 300;
  var world = $("world"), hall = $("hall");
  var cam = { z: -20, yaw: 0, vz: 0, vy: 0 }, L = 0, segs = [], frames = [], items = [], urls = [], raf = 0, hold = null;

  /* ---------- pickle art ---------- */
  var TITLES = ["Portrait of a Gherkin", "Starry Brine", "Jar at Dusk", "Still Life with Dill", "The Great Crunch", "Self-Portrait in Sunglasses", "Cornichon No. 5", "Vinegar Sunset"];
  var PALS = [["#2C1650", "#A3E635", "#FFC83D"], ["#0E2A47", "#7DD3FC", "#FFC83D"], ["#3B0D1E", "#FF8A8A", "#A3E635"], ["#13301F", "#6EE7A0", "#F6F1FF"], ["#2B1A05", "#FFC83D", "#A3E635"], ["#1B0B2E", "#F9A8D4", "#A3E635"], ["#0B2B2B", "#99F6E4", "#FDBA74"], ["#3A1868", "#FDBA74", "#A3E635"]];
  function rng(s) { return function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
  function pickle(x, cx, cy, w, h, rot, shades) {
    x.save(); x.translate(cx, cy); x.rotate(rot);
    x.fillStyle = "#5BA82A"; x.strokeStyle = "#1C3A0B"; x.lineWidth = 6;
    x.beginPath(); x.ellipse(0, 0, w / 2, h / 2, 0, 0, Math.PI * 2); x.fill(); x.stroke();
    x.fillStyle = "#7BC63A"; x.beginPath(); x.ellipse(-w * 0.12, -h * 0.08, w * 0.22, h * 0.36, 0, 0, Math.PI * 2); x.fill();
    x.fillStyle = "#3E7A16"; for (var k = 0; k < 7; k++) { x.beginPath(); x.arc((k % 2 ? 0.18 : -0.2) * w, (k / 7 - 0.4) * h, w * 0.04, 0, Math.PI * 2); x.fill(); }
    if (shades) {
      x.fillStyle = "#121016"; x.fillRect(-w * 0.42, -h * 0.2, w * 0.84, h * 0.08);
      x.beginPath(); x.ellipse(-w * 0.2, -h * 0.14, w * 0.2, h * 0.07, 0, 0, Math.PI * 2); x.ellipse(w * 0.2, -h * 0.14, w * 0.2, h * 0.07, 0, 0, Math.PI * 2); x.fill();
    } else { x.fillStyle = "#121016"; x.beginPath(); x.arc(-w * 0.14, -h * 0.15, w * 0.05, 0, Math.PI * 2); x.arc(w * 0.14, -h * 0.15, w * 0.05, 0, Math.PI * 2); x.fill(); }
    x.strokeStyle = "#3A0D1A"; x.lineWidth = 5; x.beginPath(); x.arc(0, -h * 0.02, w * 0.14, 0.2, Math.PI - 0.2); x.stroke();
    x.restore();
  }
  function art(k) {
    var c = document.createElement("canvas"); c.width = 360; c.height = 450;
    var x = c.getContext("2d"), r = rng(1000 + k * 77), p = PALS[k % PALS.length];
    var g = x.createLinearGradient(0, 0, 0, 450); g.addColorStop(0, p[0]); g.addColorStop(1, "#0B0414"); x.fillStyle = g; x.fillRect(0, 0, 360, 450);
    if (k === 1) { for (var s = 0; s < 14; s++) { x.strokeStyle = s % 2 ? p[1] : p[2]; x.lineWidth = 5; x.beginPath(); x.arc(180 + r() * 40 - 20, 150, 20 + s * 14, r() * 6, r() * 6 + 2.5); x.stroke(); } }
    else if (k === 7) { for (var b = 0; b < 8; b++) { x.fillStyle = b % 2 ? p[1] : p[2]; x.globalAlpha = 0.5; x.fillRect(0, 240 + b * 26, 360, 13); } x.globalAlpha = 1; x.fillStyle = p[1]; x.beginPath(); x.arc(180, 250, 70, Math.PI, 0); x.fill(); }
    else { for (var q = 0; q < 26; q++) { x.globalAlpha = 0.25 + r() * 0.4; x.fillStyle = r() < 0.5 ? p[1] : p[2]; var sz = 6 + r() * 40; x.fillRect(r() * 360, r() * 450, sz, sz); } x.globalAlpha = 1; }
    if (k === 3) { x.fillStyle = "#C9971F"; x.fillRect(40, 360, 280, 18); pickle(x, 130, 300, 70, 130, -0.3, false); pickle(x, 230, 310, 60, 110, 0.4, false); }
    else if (k === 4) { pickle(x, 180, 240, 210, 330, 0, true); }
    else if (k === 2) { x.strokeStyle = "#F6F1FF"; x.lineWidth = 6; x.strokeRect(95, 130, 170, 250); x.fillStyle = "rgba(125,211,252,.25)"; x.fillRect(95, 130, 170, 250); x.fillStyle = "#C9971F"; x.fillRect(85, 110, 190, 26); pickle(x, 150, 270, 60, 150, 0.15, false); pickle(x, 210, 265, 55, 140, -0.12, false); }
    else pickle(x, 180, 260, 120 + r() * 50, 220 + r() * 40, (r() - 0.5) * 0.6, k === 5 || k === 0);
    return c.toDataURL("image/png");
  }
  function pickleShow() { var a = []; for (var k = 0; k < 8; k++) a.push({ src: art(k), title: TITLES[k], w: 360, h: 450 }); return a; }

  /* ---------- build the hall ---------- */
  function plane(cls, w, h, tf, style) {
    var d = document.createElement("div"); d.className = "plane " + cls;
    d.style.width = w + "px"; d.style.height = h + "px"; d.style.left = -w / 2 + "px"; d.style.top = -h / 2 + "px"; d.style.transform = tf;
    if (style) d.style.cssText += style;
    world.appendChild(d); return d;
  }
  function build() {
    world.innerHTML = ""; segs = []; frames = [];
    var perSide = Math.ceil(items.length / 2); L = perSide * GAP + 360;
    for (var z = -SEG / 2; z > -L; z -= SEG) {
      var f1 = plane("floor", 2 * HW, SEG, "translate3d(0," + HH + "px," + z + "px) rotateX(90deg)"), c1 = plane("ceil", 2 * HW, SEG, "translate3d(0," + -HH + "px," + z + "px) rotateX(-90deg)");
      var wl = plane("wall", SEG, 2 * HH, "translate3d(" + -HW + "px,0," + z + "px) rotateY(90deg)"), wr = plane("wall", SEG, 2 * HH, "translate3d(" + HW + "px,0," + z + "px) rotateY(-90deg)");
      segs.push({ el: f1, x0: -HW, x1: HW, z0: z - SEG / 2, z1: z + SEG / 2 }, { el: c1, x0: -HW, x1: HW, z0: z - SEG / 2, z1: z + SEG / 2 },
        { el: wl, x0: -HW, x1: -HW, z0: z - SEG / 2, z1: z + SEG / 2 }, { el: wr, x0: HW, x1: HW, z0: z - SEG / 2, z1: z + SEG / 2 });
      if (Math.round(z / SEG) % 3 === 0) { var lamp = document.createElement("div"); lamp.className = "plane lamp"; lamp.style.left = "-45px"; lamp.style.top = "-45px"; lamp.style.transform = "translate3d(0," + (-HH + 1) + "px," + z + "px) rotateX(-90deg)"; world.appendChild(lamp); segs.push({ el: lamp, x0: -45, x1: 45, z0: z - 45, z1: z + 45 }); }
    }
    var end = plane("endwall", 2 * HW, 2 * HH, "translate3d(0,0," + -L + "px)");
    var name = ($("showname").value || "").trim() || "Brine Gallery";
    end.innerHTML = '<div class="sign" style="left:0;right:0;top:120px;font-size:30px">' + esc(name.toUpperCase()) + '</div><div class="sign" style="left:0;right:0;top:190px;font-size:14px;color:#FFC83D">THANKS FOR VISITING 🥒</div>';
    items.forEach(function (it, k) {
      var left = k % 2 === 0, z = -GAP * (Math.floor(k / 2) + 0.75) - (left ? 0 : GAP / 2);
      var ar = it.w / it.h, fw = ar >= 1 ? 300 : Math.round(300 * ar), fh = ar >= 1 ? Math.round(300 / ar) : 300;
      var f = document.createElement("div"); f.className = "frame"; f.setAttribute("data-k", k);
      f.style.left = -(fw + 28) / 2 + "px"; f.style.top = -(fh + 28) / 2 - 20 + "px";
      f.style.transform = "translate3d(" + (left ? -HW + 3 : HW - 3) + "px,-10px," + z + "px) rotateY(" + (left ? 90 : -90) + "deg)";
      f.innerHTML = '<div class="art" style="width:' + (fw + 28) + 'px;height:' + (fh + 28) + 'px"><img alt="" draggable="false"></div><div class="plaque">' + esc(it.title) + '</div>';
      f.querySelector("img").src = it.src;
      world.appendChild(f); segs.push({ el: f, x0: left ? -HW : HW, x1: left ? -HW : HW, z0: z - fw / 2 - 14, z1: z + fw / 2 + 14 });
    });
    $("c-n").textContent = items.length;
    cam.z = START; cam.yaw = 0; render();
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  /* ---------- camera ---------- */
  var START = -20, STOP = 300;
  function clamp() { cam.z = Math.max(-L + STOP, Math.min(START, cam.z)); cam.yaw = Math.max(-75, Math.min(75, cam.yaw)); }
  function fit() { EYE = Math.round(Math.max(220, Math.min(460, hall.clientWidth * 0.55))); hall.style.perspective = EYE + "px"; }
  /* The eye sits at (0, 0, cam.z). A plane is hidden once any corner reaches the eye's plane, so nothing is drawn from behind. */
  function depth(x, z, sn, cs) { return -x * sn + (z - cam.z) * cs; }
  function render() {
    clamp();
    world.style.transform = "translateZ(" + EYE + "px) rotateY(" + cam.yaw + "deg) translate3d(0,0," + (-cam.z) + "px)";
    var a = cam.yaw * Math.PI / 180, sn = Math.sin(a), cs = Math.cos(a);
    segs.forEach(function (s) {
      var d = Math.max(depth(s.x0, s.z0, sn, cs), depth(s.x0, s.z1, sn, cs), depth(s.x1, s.z0, sn, cs), depth(s.x1, s.z1, sn, cs));
      s.el.style.display = d > -24 ? "none" : "";
    });
    var p = Math.round(100 * (START - cam.z) / (START + L - STOP));
    $("where").textContent = (p >= 99 ? "End of the hall" : "Hall · " + Math.max(0, p) + "%");
  }
  function loop() {
    raf = 0;
    if (hold) { cam.z += hold.dz * 7; cam.yaw += hold.dy * 1.6; }
    if (Math.abs(cam.vz) > 0.2 || Math.abs(cam.vy) > 0.05) { cam.z += cam.vz; cam.yaw += cam.vy; cam.vz *= 0.9; cam.vy *= 0.85; }
    render();
    if (hold || Math.abs(cam.vz) > 0.2 || Math.abs(cam.vy) > 0.05) raf = requestAnimationFrame(loop);
  }
  function kick() { if (!raf) raf = requestAnimationFrame(loop); }

  function holdBtn(id, dz, dy) {
    var b = $(id);
    b.addEventListener("pointerdown", function (e) { e.preventDefault(); hold = { dz: dz, dy: dy }; kick(); });
    ["pointerup", "pointerleave", "pointercancel"].forEach(function (ev) { b.addEventListener(ev, function () { hold = null; }); });
    b.addEventListener("click", function (e) { if (e.detail === 0) { cam.z += dz * 120; cam.yaw += dy * 20; render(); } }); // keyboard
  }
  holdBtn("fwd", -1, 0); holdBtn("back", 1, 0); holdBtn("left", 0, -1); holdBtn("right", 0, 1);
  document.addEventListener("keydown", function (e) {
    if (!$("lb").hidden) { if (e.key === "Escape") closeLb(); return; }
    if (/^(INPUT|TEXTAREA)$/.test(document.activeElement && document.activeElement.tagName)) return;
    var m = { ArrowUp: [-60, 0], ArrowDown: [60, 0], ArrowLeft: [0, -8], ArrowRight: [0, 8] }[e.key];
    if (m) { e.preventDefault(); cam.z += m[0]; cam.yaw += m[1]; render(); }
  });

  var drag = null;
  hall.addEventListener("pointerdown", function (e) { drag = { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: Date.now() }; cam.vz = cam.vy = 0; hall.setPointerCapture && hall.setPointerCapture(e.pointerId); });
  hall.addEventListener("pointermove", function (e) {
    if (!drag) return;
    var dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY;
    cam.z += dy * 2.2; cam.yaw -= dx * 0.25; cam.vz = dy * 2.2; cam.vy = -dx * 0.25; render();
  });
  hall.addEventListener("pointerup", function (e) {
    if (!drag) return;
    var moved = Math.abs(e.clientX - drag.x0) + Math.abs(e.clientY - drag.y0); drag = null;
    if (moved < 8) {
      cam.vz = cam.vy = 0;
      var el = document.elementFromPoint(e.clientX, e.clientY), f = el && el.closest && el.closest(".frame");
      if (f) openLb(+f.getAttribute("data-k"));
    } else kick();
  });
  hall.addEventListener("pointercancel", function () { drag = null; });

  function openLb(k) { var it = items[k]; $("lb-img").src = it.src; $("lb-img").alt = it.title; $("lb-cap").textContent = it.title; $("lb").hidden = false; $("lb-close").focus(); }
  function closeLb() { $("lb").hidden = true; }
  $("lb-close").addEventListener("click", closeLb);
  $("lb").addEventListener("click", function (e) { if (e.target === this) closeLb(); });

  /* ---------- your photos ---------- */
  $("pics").addEventListener("change", function () {
    var fs = Array.prototype.slice.call(this.files || []).filter(function (f) { return /^image\//.test(f.type); }).slice(0, 24);
    if (!fs.length) return;
    urls.forEach(function (u) { URL.revokeObjectURL(u); }); urls = [];
    Promise.all(fs.map(function (f, k) {
      return new Promise(function (res) {
        var u = URL.createObjectURL(f); urls.push(u);
        var im = new Image();
        im.onload = function () { res({ src: u, w: im.naturalWidth || 4, h: im.naturalHeight || 5, title: title(f.name, k) }); };
        im.onerror = function () { res(null); };
        im.src = u;
      });
    })).then(function (list) { items = list.filter(Boolean); if (items.length) { build(); hall.scrollIntoView({ behavior: "smooth", block: "center" }); } });
  });
  function title(name, k) {
    var t = name.replace(/\.[a-z0-9]+$/i, "").replace(/[_-]+/g, " ").trim();
    return /^(img|dsc|pxl|photo|image|screenshot)?\s*[\d ]+$/i.test(t) || !t ? "Untitled No. " + (k + 1) : t.slice(0, 32);
  }
  $("reset").addEventListener("click", function () { urls.forEach(function (u) { URL.revokeObjectURL(u); }); urls = []; items = pickleShow(); build(); });
  $("showname").addEventListener("change", build);

  window.addEventListener("resize", function () { fit(); render(); });
  fit(); items = pickleShow(); build();
})();
