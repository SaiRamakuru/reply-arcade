module.exports = () => g => {
  let n = 0; while (!g.R.over && n++ < 14) { const s = g.R.sol(); g.click(g.$(s.l ? `.kcq-l[data-l="${s.l}"]` : s.n ? ".kcq-n" : `.kcq-z[data-z="${s.z}"]`)); }
};
