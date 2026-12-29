// Number formats shared by every language. Pass "," for a decimal comma.
export const fmt = (point) => {
  const f = (x, d) => (x < 0 && Number(x.toFixed(d)) !== 0 ? "−" : "") + Math.abs(x).toFixed(d).replace(".", point);
  return { f, n0: (x) => f(Math.round(x), 0), n1: (x) => f(x, 1), n2: (x) => f(x, 2),
    pow: (x) => { const e = Math.floor(x), m = 10 ** (x - e); return `${f(m, 1)} × 10<sup>${f(e, 0)}</sup>`; } };
};
