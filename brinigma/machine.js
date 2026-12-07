/* Brinigma: an Enigma I style rotor machine (rotors I, II, III and reflector B, rings at A).
   encode() returns the letter and every step of its trip, for the walkthrough. */
(function (root) {
  "use strict";
  var A = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  var ROTORS = [
    { name: "Dill", hist: "I", wire: "EKMFLGDQVZNTOWYHXUSPAIBRCJ", notch: "Q" },
    { name: "Brine", hist: "II", wire: "AJDKSIRUXBLHWTMCQGZNPYFVOE", notch: "E" },
    { name: "Crunch", hist: "III", wire: "BDFHJLCPRTXVZNYEIWGAKMUSQO", notch: "V" },
  ];
  var REFLECT = "YRUHQSLDPXNGOKMIEBFZCWVJAT";
  function idx(c) { return A.indexOf(c); }
  function Machine() { this.pos = [0, 0, 0]; this.plugs = {}; }
  Machine.prototype.setPos = function (s) { this.pos = s.split("").map(idx); };
  Machine.prototype.posText = function () { return this.pos.map(function (p) { return A[p]; }).join(""); };
  Machine.prototype.setPlugs = function (pairs) { var p = {}; pairs.forEach(function (x) { if (x[0] && x[1] && x[0] !== x[1]) { p[x[0]] = x[1]; p[x[1]] = x[0]; } }); this.plugs = p; };
  Machine.prototype.step = function () { // left, middle, right = pos[0], pos[1], pos[2]; double stepping
    var mid = this.pos[1] === idx(ROTORS[1].notch), right = this.pos[2] === idx(ROTORS[2].notch), moved = [false, false, true];
    if (mid) { this.pos[0] = (this.pos[0] + 1) % 26; this.pos[1] = (this.pos[1] + 1) % 26; moved[0] = moved[1] = true; }
    else if (right) { this.pos[1] = (this.pos[1] + 1) % 26; moved[1] = true; }
    this.pos[2] = (this.pos[2] + 1) % 26;
    return moved;
  };
  function through(r, p, c, back) {
    var i = (idx(c) + p) % 26, o = back ? r.wire.indexOf(A[i]) : idx(r.wire[i]);
    return A[(o - p + 26) % 26];
  }
  Machine.prototype.encode = function (ch) {
    var before = this.posText(), moved = this.step(), trail = [], c = ch, self = this;
    trail.push({ what: "Rotors click", detail: before + " → " + this.posText(), moved: moved });
    var plug = function (x, label) { var y = self.plugs[x] || x; trail.push({ what: label, from: x, to: y, note: y === x ? "no pickle pair, stays " + x : x + " is paired with " + y }); return y; };
    c = plug(c, "Plugboard in");
    [2, 1, 0].forEach(function (k) { var o = through(ROTORS[k], self.pos[k], c, false); trail.push({ what: ROTORS[k].name + " rotor", from: c, to: o, rotor: k }); c = o; });
    var rf = REFLECT[idx(c)]; trail.push({ what: "Reflector bounce", from: c, to: rf }); c = rf;
    [0, 1, 2].forEach(function (k) { var o = through(ROTORS[k], self.pos[k], c, true); trail.push({ what: ROTORS[k].name + " rotor, back", from: c, to: o, rotor: k }); c = o; });
    c = plug(c, "Plugboard out");
    trail.push({ what: "Lamp lights", to: c });
    return { out: c, trail: trail };
  };
  Machine.prototype.run = function (text) { var s = ""; for (var i = 0; i < text.length; i++) { var ch = text[i].toUpperCase(); s += A.indexOf(ch) >= 0 ? this.encode(ch).out : ""; } return s; };
  root.Brinigma = { Machine: Machine, ROTORS: ROTORS, A: A };
  if (typeof module !== "undefined") module.exports = root.Brinigma;
})(typeof window !== "undefined" ? window : globalThis);
