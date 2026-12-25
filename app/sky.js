/* Baby Pickle's home page sky. It shows the weather in a city a grown-up picked, day or night there, and the season.
   - With no city, or no answer, the sky is clear and follows this device's own clock. It never asks the device where it is.
   - With a city, it asks the US National Weather Service what the weather is at that city's airport. The airport's code is all it sends.
     At most once an hour, and only on the home page. The last answer is kept, and used for three hours when there is no internet.
   bp.sky = the city [name, airport, how far north, how far east], bp.wx = its last weather { s: airport, k: kind, t: when, a: last asked }.
   index.html#sky=rain,night,autumn shows one scene, for testing. */
(function () {
  "use strict";
  var root = document.documentElement, HOUR = 36e5, KINDS = ["clear", "cloud", "rain", "snow"];
  function read(k) { try { return JSON.parse(localStorage.getItem("bp." + k)); } catch (e) { return null; } }
  function save(k, v) { try { localStorage.setItem("bp." + k, JSON.stringify(v)); } catch (e) {} }
  function city() { var c = read("sky"); return Array.isArray(c) && /^[A-Z]{4}$/.test(c[1]) && isFinite(c[2]) && isFinite(c[3]) ? c : null; }

  /* how high the sun is. The place is only used here, on the device */
  function yearDay(d) { return (Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(d.getFullYear(), 0, 0)) / 864e5; }
  function up(day, north, hour) { // hour: the sun's own time, 12 when it is highest
    var r = Math.PI / 180, tilt = -23.44 * r * Math.cos(2 * Math.PI * (day + 10) / 365.25), n = north * r;
    return Math.sin(n) * Math.sin(tilt) + Math.cos(n) * Math.cos(tilt) * Math.cos((hour - 12) * 15 * r) > -0.0145; // -0.83 degrees: sunrise and sunset
  }
  function south() { try { return /^(Australia|Antarctica)|Auckland|Sao_Paulo|Buenos|Argentina|Santiago|Montevideo|Asuncion|La_Paz|Lima|Johannesburg|Harare|Maputo|Windhoek/.test(Intl.DateTimeFormat().resolvedOptions().timeZone || ""); } catch (e) { return false; } }
  function light(c, d) {
    if (c) return up(yearDay(d), c[2], (((d.getUTCHours() + d.getUTCMinutes() / 60 + c[3] / 15) % 24) + 24) % 24) ? "day" : "night";
    var y = d.getFullYear(), std = Math.max(new Date(y, 0, 1).getTimezoneOffset(), new Date(y, 6, 1).getTimezoneOffset());
    return up(yearDay(d), south() ? -35 : 35, d.getHours() + d.getMinutes() / 60 - (d.getTimezoneOffset() < std ? 1.25 : .25)) ? "day" : "night"; // no place to go by: a middle one
  }
  function season(c, d) { return ["winter", "spring", "summer", "autumn"][(Math.floor((d.getMonth() + 1) % 12 / 3) + (!c && south() ? 2 : 0)) % 4]; }

  /* the service names its weather pictures: .../land/day/rain_showers,40?size=medium */
  function kind(p) {
    var m = /\/(?:day|night)\/([a-z_]+)/.exec(p && p.icon || ""), w = m ? m[1] : "", t = String(p && p.textDescription || "").toLowerCase();
    if (/snow|sleet|fzra|blizzard/.test(w) || !w && /snow|sleet|ice|freezing/.test(t)) return "snow";
    if (/rain|tsra|tropical|hurricane|tornado/.test(w) || !w && /rain|drizzle|storm|shower/.test(t)) return "rain";
    if (/bkn|ovc|fog|haze|smoke|dust/.test(w) || !w && /cloudy|overcast|fog|mist|haze/.test(t) && !/partly/.test(t)) return "cloud";
    return w || t ? "clear" : null;
  }

  function show() {
    var d = new Date(), c = city(), w = read("wx"), k = c && w && w.s === c[1] && KINDS.indexOf(w.k) >= 0 && d - w.t < 3 * HOUR && d >= w.t ? w.k : "clear", l = light(c, d), s = season(c, d);
    (/^#sky=([a-z,]+)/.exec(location.hash) || ["", ""])[1].split(",").forEach(function (x) { if (KINDS.indexOf(x) >= 0) k = x; else if (/^(day|night)$/.test(x)) l = x; else if (/^(winter|spring|summer|autumn)$/.test(x)) s = x; });
    root.setAttribute("data-sky", k); root.setAttribute("data-time", l); root.setAttribute("data-season", s);
    var m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = getComputedStyle(root).getPropertyValue("--air").trim() || m.content; // the phone's own bar matches
  }
  function ask() {
    var c = city(), w = read("wx"), now = Date.now();
    if (!c || !window.fetch || navigator.onLine === false) return;
    if (!w || w.s !== c[1]) w = { s: c[1] };
    if (now - (w.a || 0) < (w.a === w.t ? HOUR : HOUR / 4) && now >= w.a) return; // no answer last time: try again after a quarter of an hour
    w.a = now; save("wx", w);
    var stop = window.AbortController && new AbortController(); if (stop) setTimeout(function () { stop.abort(); }, 8000);
    fetch("https://api.weather.gov/stations/" + c[1] + "/observations/latest", { credentials: "omit", referrerPolicy: "no-referrer", signal: stop ? stop.signal : undefined })
      .then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (j) { var k = kind(j.properties), at = Date.parse(j.properties.timestamp); if (!k || now - at > 3 * HOUR) return; var n = city(); if (n && n[1] === c[1]) { save("wx", { s: c[1], k: k, t: now, a: now }); show(); } })
      .catch(function () {});
  }
  window.BPSky = { city: city, kind: kind, light: light, season: season };
  show(); ask();
  window.addEventListener("hashchange", show);
  document.addEventListener("DOMContentLoaded", show); // now the phone's bar can be set too
  document.addEventListener("visibilitychange", function () { if (!document.hidden) { show(); ask(); } });
  setInterval(function () { if (!document.hidden) show(); }, 3e5);
})();
