const W = { s: "striped", b: "big", h: "hat" };
module.exports = () => g => {
  g.R.sol.forEach((r, k) => {
    const at = f => g.$(`.rw [data-k="${k}"][data-f="${f}"]`), txt = f => at(f).textContent;
    if (at("to") && !txt("to").includes(r.to === "L" ? "left" : "right")) g.click(at("to"));
    for (let n = 0; n < 9 && (txt("a") !== W[r.a] || (r.j && txt("b") !== W[r.b])); n++) { if (txt("a") !== W[r.a]) g.click(at("a")); else g.click(at("b")); }
    if (r.j && txt("j") !== r.j) g.click(at("j"));
    for (const f of ["na", "nb"]) if (at(f) && (at(f).getAttribute("aria-pressed") === "true") !== !!r[f]) g.click(at(f));
  });
  g.press("Run"); g.advance(16000);
};
