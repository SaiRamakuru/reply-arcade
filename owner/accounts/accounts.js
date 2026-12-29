/* Owner page: who the signed-in player accounts are. Uses the site's own login (points.js) and one database call.
   The lock is in the database, not here: pa_owner_accounts() gives an empty list to anyone but the owner.
   Nothing on this page is saved, cached, exported or sent anywhere. */
(function () {
  "use strict";
  var PP = window.PicklePoints;
  var API = "https://qkvxzcrpgxivuvzptwzq.supabase.co/", KEY = "sb_publishable_FcDEuF1AOC5HgzFGrEUmdA_giruVnns";   // public key, same as points.js
  var $ = function (id) { return document.getElementById(id); };
  var run = 0;   // only the newest load may draw

  function view(o) {   // o: { count, msg, retry, login, out }
    $("rows").textContent = ""; $("list").hidden = true;
    $("count").textContent = o.count || ""; $("count").hidden = !o.count;
    $("msg").textContent = o.msg || ""; $("msg").hidden = !o.msg;
    $("retry").hidden = !o.retry; $("login").hidden = !o.login; $("out").hidden = !o.out;
    note("");
  }
  function note(t, bad) { $("note").textContent = t; $("note").className = bad ? "note err" : "note"; }
  function day(v) {
    var d = v ? new Date(v) : null;
    if (!d || isNaN(d)) return "Never";
    var f = { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" };
    if (d.getFullYear() !== new Date().getFullYear()) f.year = "numeric";
    return d.toLocaleString("en-US", f);
  }
  function draw(rows) {
    view({ count: rows.length + (rows.length === 1 ? " account" : " accounts"), out: true });
    rows.forEach(function (r) {
      var tr = document.createElement("tr");
      [[r.email || "No email"], [day(r.joined_at), "Joined"], [day(r.last_sign_in_at), "Last sign-in"]].forEach(function (c) {
        var td = document.createElement("td"); td.textContent = c[0]; if (c[1]) td.setAttribute("data-k", c[1]); tr.appendChild(td);
      });
      $("rows").appendChild(tr);
    });
    $("list").hidden = false;
  }
  // Off the live site there is no login, so the layout shows made-up rows.
  function sample() {
    draw([{ email: "gherkin.gus@example.com", joined_at: "2026-12-20T18:05:00Z", last_sign_in_at: "2026-12-28T02:14:00Z" },
      { email: "a.very.long.pickle.name.for.checking.the.layout@example.com", joined_at: "2026-11-29T11:40:00Z", last_sign_in_at: null }]);
    note("Preview: these accounts are made up. The real list only loads on pickle-arcade.com.");
    $("out").hidden = true;
  }
  function askLogin(why) { view({ login: true }); if (why) note(why, true); }

  function load(first) {
    var id = ++run;
    if (!PP) return view({ msg: "Couldn't load accounts.", retry: true });
    if (!PP.live) return sample();
    view({ count: "Loading…" });
    PP.authToken().then(function (t) {
      if (id !== run) return;
      if (!t) return askLogin(first && PP.loginNote() ? "That login link didn't work. Send a new one." : "");
      return fetch(API + "rest/v1/rpc/pa_owner_accounts", { method: "POST", cache: "no-store", credentials: "omit",
        headers: { apikey: KEY, Authorization: "Bearer " + t, "Content-Type": "application/json" }, body: "{}" })
        .then(function (r) {
          if (r.status === 401) { if (id === run) askLogin("Your login ran out. Log in again."); return; }
          if (!r.ok) throw 0;
          return r.json().then(function (rows) {
            if (id !== run) return;
            if (!Array.isArray(rows)) throw 0;
            if (rows.length) draw(rows); else view({ msg: "This page is for the site owner only.", out: true });
          });
        });
    }).catch(function () { if (id === run) view({ msg: "Couldn't load accounts.", retry: true, out: true }); });
  }

  // Same login email as the rest of the site, but this form never opens a new account, and never says whether one exists.
  $("login").onsubmit = function (e) {
    e.preventDefault();
    var email = $("email").value.trim().toLowerCase(), b = $("send");
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return note("Check your email address.", true);
    b.disabled = true; note("");
    fetch(API + "auth/v1/otp?redirect_to=" + encodeURIComponent(location.origin + location.pathname), { method: "POST", credentials: "omit",
      headers: { apikey: KEY, "Content-Type": "application/json" }, body: JSON.stringify({ email: email, create_user: false }) })
      .then(function (r) {
        b.disabled = false;
        if (r.status === 429) return note("Too many login emails right now. Try again in a little while.", true);
        if (r.status >= 500) return note("That didn't go through. Try again in a minute.", true);
        note("If that email has an account, a login link is on its way. Open it in this browser.");
      }, function () { b.disabled = false; note("That didn't go through. Check your connection.", true); });
  };
  $("retry").onclick = function () { if (PP) load(); else location.reload(); };
  $("out").onclick = function () { run++; PP.signOut().then(function () { askLogin(); }); };
  // Leaving the page clears the list, so Back can't bring it up after a sign-out.
  addEventListener("pagehide", function () { run++; view({ count: "Loading…" }); });
  addEventListener("pageshow", function (e) { if (e.persisted) load(); });
  load(true);
})();
