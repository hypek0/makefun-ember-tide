// Seeded randomness: every run is reproducible from its seed word.
export function hashSeed(text) {
  let h = 2166136261;
  for (const ch of String(text)) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
export function makeRng(seedText) {
  let s = hashSeed(seedText) || 1;
  const next = () => { // mulberry32
    s = (s + 0x6D2B79F5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    int: (lo, hi) => lo + Math.floor(next() * (hi - lo + 1)),
    pick: (arr) => arr[Math.floor(next() * arr.length)],
    chance: (p) => next() < p,
    shuffle(arr) {
      const a = [...arr];
      for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(next() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    },
  };
}
const WORDS = ['EMBER', 'TIDE', 'WICK', 'BRINE', 'LANTERN', 'GULL', 'ANCHOR', 'FOG', 'SALT', 'KEEPER', 'DROWNED', 'SIGNAL'];
export function randomSeedWord() {
  const a = WORDS[Math.floor(Math.random() * WORDS.length)];
  return `${a}-${Math.floor(Math.random() * 900 + 100)}`;
}
