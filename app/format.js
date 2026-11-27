// Small formatting helpers shared by the views. No network, no dates from
// anywhere but the deal data itself.

export const escape = (s) =>
  String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export const usd = (n) => `$${Number(n).toLocaleString('en-US')}`;

export const percentOff = (d) => Math.round((1 - d.price / d.was) * 100);

export const saved = (d) => d.was - d.price;

// "27 Nov 2026, 06:45 UTC" — short, honest, and the same everywhere.
export const checkedAt = (iso) => {
  const t = new Date(iso);
  const day = t.getUTCDate();
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const hh = String(t.getUTCHours()).padStart(2, '0');
  const mm = String(t.getUTCMinutes()).padStart(2, '0');
  return `${day} ${months[t.getUTCMonth()]} ${t.getUTCFullYear()}, ${hh}:${mm} UTC`;
};

// Verdict labels and the weight each carries in the "best deal first" sort.
export const VERDICTS = {
  low: { label: 'TRUE LOW', cls: 'v-low', weight: 4, why: 'Lowest price ever, according to the source that listed it.' },
  great: { label: 'GREAT PRICE', cls: 'v-great', weight: 3, why: 'A big cut at or near the lowest price seen for it.' },
  solid: { label: 'SOLID DEAL', cls: 'v-solid', weight: 2, why: 'A real discount, with no claim that it is the lowest ever.' },
  routine: { label: 'ROUTINE SALE', cls: 'v-routine', weight: 1, why: 'A small cut, or a price that was lower before.' },
};

export const verdictOf = (d) => VERDICTS[d.verdict] ?? VERDICTS.solid;

// Deal score: verdict first, then how deep the cut is. A true low at 30%
// off still beats a routine sale at 60% off.
export const dealScore = (d) => verdictOf(d).weight * 100 + percentOff(d);
