// Controls and their book settings. Ranges only; words live in en.js.
const range = (key, min, max, step, book) => ({ key, min, max, step, book });
const pick = (key, options, book) => ({ key, options, book });
const flag = (key, book) => ({ key, flag: true, book });
const CONTROLS = {
  mix: [range("tap", 4, 30, 1, 16), range("soft", 0, 3, 1, 0), range("target", 1, 20, 1, 2), range("volume", 10, 100, 5, 50)],
  ph: [range("from", 5, 8, 0.1, 7), range("to", 5, 8, 0.1, 6), range("days", 1, 14, 1, 1)],
  cycle: [range("day", 0, 84, 1, 10), range("load", 0.3, 3, 0.1, 1), range("change", 0, 50, 5, 0), range("temp", 8, 30, 1, 25), range("ph", 5.5, 8.5, 0.1, 7.5), range("hours", 2, 24, 1, 24)],
  food: [pick("species", ["angelfish", "krib", "tigerBarb", "corydoras", "neon", "dwarfGourami", "discus"], "angelfish"), range("day", 0, 21, 0.5, 6), range("first", 0, 14, 0.5, 4), range("gap", 1, 5, 0.5, 2), range("bottles", 1, 6, 1, 4), range("temp", 15, 25, 1, 20)],
  dose: [range("length", 30, 100, 5, 60), range("width", 20, 40, 1, 30), range("depth", 10, 38, 1, 30), range("per10", 1, 10, 1, 5), range("change", 0, 75, 5, 0)],
  eggs: [pick("species", ["danio", "dwarfGourami", "paradisefish"], "danio"), range("depth", 5, 30, 1, 10), flag("marbles", true), flag("cover", true), pick("air", ["gentle", "strong"], "gentle")],
  broods: [pick("species", ["guppy", "platy", "swordtail", "blackMolly"], "guppy"), range("day", 0, 210, 1, 0), range("temp", 20, 26, 0.5, 25), range("brood", 10, 200, 5, 40), range("broods", 1, 5, 1, 5), range("perTank", 15, 20, 1, 15)],
  season: [pick("species", ["goldfish", "bitterling", "pumpkinseed"], "goldfish"), range("day", 0, 365, 1, 20), range("low", 2, 18, 1, 4), range("high", 12, 26, 1, 22), flag("mussel", true)],
};
const bookState = (id) => Object.fromEntries(CONTROLS[id].map((c) => [c.key, c.book]));
const MODELS = { mix: mixModel, ph: phModel, cycle: cycleModel, food: foodModel, dose: doseModel, eggs: eggModel, broods: broodModel, season: seasonModel };
// Combinations the page keeps physically possible.
const tidy = { season: (s) => (s.high < s.low ? { ...s, high: s.low } : s), broods: (s) => { const l = LIVE[s.species]; return { ...s, temp: clampN(s.temp, ...l.t), brood: clampN(s.brood, ...l.brood) }; } };
