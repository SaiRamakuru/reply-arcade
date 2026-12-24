module.exports = () => g => {
  const R = g.R; let n = 0;
  while (!R.over && n++ < 9) { const k = R.sol(), p = g.$(`#tr [data-c="${k}"]`); if (p) { g.click(p); g.click(g.$(`#sl [data-c="${k}"]`)); } else { g.click(g.$(`#sl [data-c="${k}"]`)); g.advance(1200); } }
};
