import { CHARS } from './format.js';

// Совпадение (%) = 100 − средняя разница между желаемым уровнем и оценкой города, приведённая к шкале 0–5.
// Учитываются только отмеченные пользователем характеристики; оценки «нет данных» пропускаются.
export function matchPercent(d, wanted) {
  const diffs = [];
  for (const [key, level] of Object.entries(wanted)) {
    const v = d.ratings[key];
    if (v === null || v === undefined) continue;
    diffs.push(Math.abs(level - v) / 5);
  }
  if (!diffs.length) return null;
  const avg = diffs.reduce((a, b) => a + b, 0) / diffs.length;
  return Math.round((1 - avg) * 100);
}

export const WEATHER = {
  any: { label: 'Любая', test: () => true },
  cool: { label: 'Прохладная (до 15 °C)', test: (t) => t < 15 },
  warm: { label: 'Тёплая (15–25 °C)', test: (t) => t >= 15 && t <= 25 },
  hot: { label: 'Жаркая (выше 25 °C)', test: (t) => t > 25 }
};

export function recommend(dests, prefs) {
  return dests
    .filter((d) => (prefs.budget ? d.budget <= prefs.budget : true))
    .filter((d) => (prefs.month === null ? true : WEATHER[prefs.weather].test(d.temps[prefs.month])))
    .map((d) => ({ d, pct: matchPercent(d, prefs.wanted) }))
    .filter((x) => x.pct !== null)
    .sort((a, b) => b.pct - a.pct || a.d.nameRu.localeCompare(b.d.nameRu, 'ru'));
}

export function explainExample(d, wanted) {
  const rows = Object.entries(wanted).filter(([k]) => d.ratings[k] !== null).map(([k, level]) => {
    const diff = Math.abs(level - d.ratings[k]);
    return { name: CHARS[k], level, score: d.ratings[k], diff };
  });
  return rows;
}
