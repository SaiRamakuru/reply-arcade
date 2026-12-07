/* Pickle Yap Jar: read a WhatsApp chat export (.txt or .zip) and count things.
   Runs only in this browser. Shared by the page (window.YapParse) and node tests. */
(function (root) {
  "use strict";
  var LRM = /[‎‏‪-‮⁦-⁩﻿]/g;
  // Android: 12/31/23, 10:15 PM - Name: text   |  iOS: [12/31/23, 10:15:23 PM] Name: text
  var RE = /^\[?(\d{1,4})[\/.\-](\d{1,2})[\/.\-](\d{1,4}),?\s+(\d{1,2})[:.](\d{2})(?:[:.](\d{2}))?\s*([AaPp]\.?\s?[Mm]\.?)?\]?\s*(?:-|–)?\s*(.*)$/;
  var MEDIA = /^(<media omitted>|<attached: .*>|image omitted|video omitted|audio omitted|sticker omitted|gif omitted|document omitted|.* \(file attached\))$/i;
  var DELETED = /^(this message was deleted|you deleted this message)\.?$/i;

  function splitLines(text) {
    var raw = text.replace(LRM, "").replace(/\r\n?/g, "\n").split("\n"), items = [];
    raw.forEach(function (line) {
      var m = RE.exec(line);
      if (m) items.push({ m: m, extra: [] });
      else if (items.length) items[items.length - 1].extra.push(line);
    });
    return items;
  }
  function guessOrder(items) { // which date part is the day?
    var aBig = 0, bBig = 0, yFirst = 0;
    items.forEach(function (it) { var a = +it.m[1], b = +it.m[2]; if (it.m[1].length === 4) yFirst++; else { if (a > 12) aBig++; if (b > 12) bBig++; } });
    if (yFirst > items.length / 2) return "ymd";
    if (aBig && !bBig) return "dmy";
    return "mdy";
  }
  function parse(text) {
    var items = splitLines(text), order = guessOrder(items), msgs = [];
    items.forEach(function (it) {
      var m = it.m, y, mo, d;
      if (order === "ymd") { y = +m[1]; mo = +m[2]; d = +m[3]; }
      else if (order === "dmy") { d = +m[1]; mo = +m[2]; y = +m[3]; }
      else { mo = +m[1]; d = +m[2]; y = +m[3]; }
      if (y < 100) y += 2000;
      var h = +m[4], ap = (m[7] || "").toLowerCase().replace(/[^ap]/g, "");
      if (ap === "p" && h < 12) h += 12; if (ap === "a" && h === 12) h = 0;
      var rest = m[8], c = rest.indexOf(": ");
      if (c < 1 || c > 60) return; // system line: "X joined", "Messages are end-to-end encrypted"
      var who = rest.slice(0, c).trim(), body = [rest.slice(c + 2)].concat(it.extra).join("\n").trim();
      if (!who || mo < 1 || mo > 12 || d < 1 || d > 31) return;
      msgs.push({ t: new Date(y, mo - 1, d, h, +m[5], +(m[6] || 0)), who: who, text: body,
        media: MEDIA.test(body), deleted: DELETED.test(body) });
    });
    return msgs;
  }

  var STOP = ("that this with have just like what your from they will when there were then them than been also into only some would could should about which their because really going doing gonna wanna okay yeah yes nope sure thanks thank cool good great nice right well even still much more very here where dont didnt cant wont isnt its im ive youre thats whats lets were weve theyre also omitted media message deleted http https www com null edited image video audio sticker").split(" ");
  var STOPSET = {}; STOP.forEach(function (w) { STOPSET[w] = 1; });
  var EMOJI = /\p{Extended_Pictographic}(?:️|‍\p{Extended_Pictographic}|[\u{1F3FB}-\u{1F3FF}])*/gu;
  var LAUGH = /\b(a?ha(ha)+h?|hehe+|lo+l+|lmao+|rofl)\b|😂|🤣/gi;
  function dayKey(t) { return t.getFullYear() + "-" + ("0" + (t.getMonth() + 1)).slice(-2) + "-" + ("0" + t.getDate()).slice(-2); }
  function median(a) { if (!a.length) return null; var s = a.slice().sort(function (x, y) { return x - y; }); return s[Math.floor(s.length / 2)]; }
  function top(obj, n) { return Object.keys(obj).map(function (k) { return [k, obj[k]]; }).sort(function (a, b) { return b[1] - a[1]; }).slice(0, n); }

  function stats(all, year) {
    var msgs = year ? all.filter(function (m) { return m.t.getFullYear() === year; }) : all;
    var S = { count: msgs.length, people: {}, days: {}, hours: new Array(24).fill(0), weekdays: new Array(7).fill(0),
      emojis: {}, words: {}, media: 0, deleted: 0, laughs: 0, first: msgs[0] && msgs[0].t, last: msgs.length && msgs[msgs.length - 1].t };
    function P(w) { return S.people[w] || (S.people[w] = { name: w, msgs: 0, words: 0, night: 0, emojis: 0, laughs: 0, starts: 0, replies: [], longest: "" }); }
    var prev = null;
    msgs.forEach(function (m) {
      var p = P(m.who); p.msgs++;
      var k = dayKey(m.t); S.days[k] = (S.days[k] || 0) + 1;
      S.hours[m.t.getHours()]++; S.weekdays[m.t.getDay()]++;
      if (m.t.getHours() < 5) p.night++;
      if (m.media) S.media++; else if (m.deleted) S.deleted++;
      else {
        var ws = m.text.toLowerCase().replace(/https?:\/\/\S+/g, " ").split(/[^\p{L}\p{N}']+/u).filter(Boolean);
        p.words += ws.length;
        ws.forEach(function (w) { w = w.replace(/'/g, ""); if (w.length >= 4 && !STOPSET[w] && !/^\d+$/.test(w) && !/^(a?ha(ha)+h?|hehe+|lo+l+|lmao+|rofl)$/.test(w)) S.words[w] = (S.words[w] || 0) + 1; });
        var em = m.text.match(EMOJI) || [];
        em.forEach(function (e) { S.emojis[e] = (S.emojis[e] || 0) + 1; }); p.emojis += em.length;
        var lg = (m.text.match(LAUGH) || []).length; p.laughs += lg; S.laughs += lg;
        if (m.text.length > p.longest.length) p.longest = m.text;
      }
      if (prev) {
        var gap = (m.t - prev.t) / 60000;
        if (gap >= 360) p.starts++;
        else if (prev.who !== m.who) p.replies.push(gap);
      } else p.starts++;
      prev = m;
    });
    var dk = Object.keys(S.days).sort(), best = 0, run = 0, last = null;
    dk.forEach(function (k) { var t = new Date(k + "T12:00:00"); run = last && Math.round((t - last) / 864e5) === 1 ? run + 1 : 1; if (run > best) best = run; last = t; });
    S.streak = best; S.activeDays = dk.length;
    S.busiestDay = top(S.days, 1)[0] || null;
    S.busiestHour = S.hours.indexOf(Math.max.apply(null, S.hours));
    S.busiestWeekday = S.weekdays.indexOf(Math.max.apply(null, S.weekdays));
    S.topEmojis = top(S.emojis, 5); S.topWords = top(S.words, 8);
    S.ranked = Object.keys(S.people).map(function (k) { var p = S.people[k]; p.replyMin = median(p.replies); return p; }).sort(function (a, b) { return b.msgs - a.msgs; });
    S.titles = titles(S.ranked);
    return S;
  }

  // One pickle title per person, each title used once, best match first.
  var TITLES = [
    { key: "msgs", name: "The Brine Machine", why: function (p) { return p.msgs + " messages. Never stops."; } },
    { key: "night", name: "Midnight Gherkin", why: function (p) { return p.night + " messages between midnight and 5 AM."; } },
    { key: "fast", name: "Quick Dill", why: function (p) { return "Usually replies in " + fmtMin(p.replyMin) + "."; } },
    { key: "starts", name: "The Starter Pickle", why: function (p) { return "Kicked off " + p.starts + " conversations."; } },
    { key: "emoji", name: "Emoji Relish", why: function (p) { return p.emojis + " emojis sprinkled in."; } },
    { key: "laugh", name: "Giggle Jar", why: function (p) { return p.laughs + " laughs typed out."; } },
    { key: "wordy", name: "Essay Cucumber", why: function (p) { return "About " + Math.round(p.words / Math.max(1, p.msgs)) + " words a message."; } },
  ];
  function scoreFor(key, p, all) {
    var tot = function (f) { return all.reduce(function (s, q) { return s + f(q); }, 0) || 1; };
    if (key === "msgs") return p.msgs / tot(function (q) { return q.msgs; });
    if (key === "night") return p.night < 3 ? 0 : p.night / tot(function (q) { return q.night; });
    if (key === "fast") return p.replyMin == null || p.replies.length < 5 ? 0 : 1 / (1 + p.replyMin) / tot(function (q) { return q.replyMin == null || q.replies.length < 5 ? 0 : 1 / (1 + q.replyMin); });
    if (key === "starts") return p.starts < 2 ? 0 : p.starts / tot(function (q) { return q.starts; });
    if (key === "emoji") return p.emojis < 3 ? 0 : (p.emojis / p.msgs) / tot(function (q) { return q.emojis / Math.max(1, q.msgs); });
    if (key === "laugh") return p.laughs < 3 ? 0 : p.laughs / tot(function (q) { return q.laughs; });
    if (key === "wordy") return (p.words / Math.max(1, p.msgs)) / tot(function (q) { return q.words / Math.max(1, q.msgs); });
    return 0;
  }
  // One pickle title per person, each title used once. The big three (most messages, night owl,
  // fastest reply) go to the same people the story screens name, then the rest by best fit.
  var RAW = {
    msgs: function (p) { return p.msgs; },
    night: function (p) { return p.night >= 3 ? p.night : -1; },
    fast: function (p) { return p.replyMin != null && p.replies.length >= 5 ? -p.replyMin : -Infinity; },
  };
  function titles(people) {
    var ppl = people.slice(0, 8), out = {}, used = {};
    ["msgs", "night", "fast"].forEach(function (key) {
      var best = null;
      ppl.forEach(function (p) { var v = RAW[key](p); if (v !== -Infinity && v >= (key === "fast" ? -Infinity : 0) && (!best || v > RAW[key](best))) best = p; });
      if (best && !out[best.name] && (key !== "night" || best.night >= 3)) { var t = TITLES.filter(function (x) { return x.key === key; })[0]; out[best.name] = { name: t.name, why: t.why(best) }; used[key] = 1; }
    });
    var pairs = [];
    ppl.forEach(function (p) { if (!out[p.name]) TITLES.forEach(function (t) { if (!used[t.key]) pairs.push({ p: p, t: t, s: scoreFor(t.key, p, ppl) }); }); });
    pairs.sort(function (a, b) { return b.s - a.s; });
    pairs.forEach(function (x) { if (x.s > 0 && !out[x.p.name] && !used[x.t.key]) { out[x.p.name] = { name: x.t.name, why: x.t.why(x.p) }; used[x.t.key] = 1; } });
    ppl.forEach(function (p) { if (!out[p.name]) out[p.name] = { name: "Pickle in Waiting", why: p.msgs + " messages, quietly crunchy." }; });
    return out;
  }
  function fmtMin(m) { if (m == null) return "–"; if (m < 1) return "under a minute"; if (m < 60) return Math.round(m) + " min"; return (m / 60).toFixed(1) + " hours"; }

  // Tiny zip reader: finds the chat .txt inside a WhatsApp export zip.
  function readZip(buf) {
    var dv = new DataView(buf), u8 = new Uint8Array(buf), eocd = -1;
    for (var i = u8.length - 22; i >= Math.max(0, u8.length - 70000); i--) if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
    if (eocd < 0) return Promise.reject(new Error("not a zip"));
    var n = dv.getUint16(eocd + 10, true), off = dv.getUint32(eocd + 16, true), best = null;
    for (var k = 0; k < n; k++) {
      if (dv.getUint32(off, true) !== 0x02014b50) break;
      var method = dv.getUint16(off + 10, true), csize = dv.getUint32(off + 20, true), nlen = dv.getUint16(off + 28, true),
        elen = dv.getUint16(off + 30, true), clen = dv.getUint16(off + 32, true), lho = dv.getUint32(off + 42, true);
      var name = new TextDecoder().decode(u8.subarray(off + 46, off + 46 + nlen));
      if (/\.txt$/i.test(name) && !/__MACOSX/.test(name) && (!best || /chat/i.test(name))) best = { method: method, csize: csize, lho: lho };
      off += 46 + nlen + elen + clen;
    }
    if (!best) return Promise.reject(new Error("no chat text in zip"));
    var start = best.lho + 30 + dv.getUint16(best.lho + 26, true) + dv.getUint16(best.lho + 28, true), data = u8.subarray(start, start + best.csize);
    if (best.method === 0) return Promise.resolve(new TextDecoder().decode(data));
    if (best.method !== 8 || typeof DecompressionStream === "undefined") return Promise.reject(new Error("can't unzip here"));
    var ds = new Blob([data]).stream().pipeThrough(new DecompressionStream("deflate-raw"));
    return new Response(ds).text();
  }

  root.YapParse = { parse: parse, stats: stats, readZip: readZip, fmtMin: fmtMin, dayKey: dayKey };
  if (typeof module !== "undefined") module.exports = root.YapParse;
})(typeof window !== "undefined" ? window : globalThis);
