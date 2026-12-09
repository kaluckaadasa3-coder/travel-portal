import { loadDestinations } from '../modules/data.js';
import { initCommon } from '../modules/common.js';
import { renderCard } from '../modules/cards.js';
import { recommend, WEATHER, matchPercent } from '../modules/match.js';
import { openModal } from '../modules/modal.js';
import { el, CHARS, MONTHS, NO_DATA } from '../modules/format.js';

initCommon();
const $ = (id) => document.getElementById(id);
const dests = await loadDestinations({ loader: $('loader'), errorBox: $('error') });
const steps = [...document.querySelectorAll('.form__step')];
let cur = 0;
let last = null;

function show(i) {
  cur = i;
  steps.forEach((s, k) => { s.hidden = k !== i; });
  $('step-label').textContent = `Вопрос ${i + 1} из ${steps.length}`;
  $('prev').hidden = i === 0;
  $('next').hidden = i === steps.length - 1;
  $('submit').hidden = i !== steps.length - 1;
}
$('prev').addEventListener('click', () => show(Math.max(0, cur - 1)));
$('next').addEventListener('click', () => show(Math.min(steps.length - 1, cur + 1)));
show(0);

// Ползунки характеристик
const chars = $('chars');
for (const [k, label] of Object.entries(CHARS)) {
  const on = ['beaches', 'culture', 'nature', 'cuisine'].includes(k);
  const wrap = el('div', { class: 'form__field' });
  const check = el('label', { class: 'form__check' });
  const cb = el('input', { type: 'checkbox', id: `use-${k}`, name: `use-${k}` }); cb.checked = on;
  check.append(cb, ` ${label}`);
  const range = el('input', { type: 'range', min: 0, max: 5, step: 1, value: 4, id: `lvl-${k}`, class: 'form__input', 'aria-label': `Желаемый уровень: ${label}` });
  const out = el('output', { for: `lvl-${k}`, text: 'Желаемый уровень: 4 из 5' });
  range.addEventListener('input', () => { out.textContent = `Желаемый уровень: ${range.value} из 5`; });
  wrap.append(check, range, out);
  chars.append(wrap);
}
MONTHS.forEach((m, i) => $('month').append(new Option(m[0].toUpperCase() + m.slice(1), String(i))));
for (const [k, w] of Object.entries(WEATHER)) $('weather').append(new Option(w.label, k));

function prefs() {
  const wanted = {};
  for (const k of Object.keys(CHARS)) if ($(`use-${k}`).checked) wanted[k] = Number($(`lvl-${k}`).value);
  return { wanted, budget: Number($('budget').value) || 0, month: $('month').value === '' ? null : Number($('month').value), weather: $('weather').value };
}

$('match-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const p = prefs();
  const res = $('results'), msg = $('results-msg');
  if (!dests) return;
  if (!Object.keys(p.wanted).length) { msg.textContent = 'Отметьте хотя бы одну характеристику.'; res.replaceChildren(); return; }
  last = { p, list: recommend(dests, p) };
  msg.textContent = last.list.length ? `Подходящих направлений: ${last.list.length}. Лучшее совпадение — ${last.list[0].d.nameRu} (${last.list[0].pct}%).` : 'По таким условиям ничего не найдено. Смягчите бюджет или погоду.';
  res.replaceChildren(...last.list.map(({ d, pct }) => renderCard(d, { pct })));
  $('results-box').scrollIntoView({ behavior: 'smooth' });
});

// Модальное окно с формулой и примером расчёта на первом результате.
$('formula-btn').addEventListener('click', (e) => {
  const box = el('div');
  box.append(el('p', { text: 'Совпадение (%) = 100 − средняя разница между желаемым уровнем и оценкой города, приведённая к шкале 0–5. Учитываются только отмеченные характеристики; оценки «нет данных» пропускаются.' }));
  if (last && last.list.length) {
    const { d, pct } = last.list[0];
    const rows = Object.entries(last.p.wanted).filter(([k]) => d.ratings[k] !== null);
    const diffs = rows.map(([k, lv]) => Math.abs(lv - d.ratings[k]));
    box.append(el('p', { text: `Пример для направления «${d.nameRu}»:` }));
    const ul = el('ul');
    rows.forEach(([k, lv], i) => ul.append(el('li', { text: `${CHARS[k]}: желаемый ${lv}, оценка ${d.ratings[k]}, разница ${diffs[i]}` })));
    box.append(ul, el('p', { text: `Средняя разница ${(diffs.reduce((a, b) => a + b, 0) / diffs.length).toFixed(2).replace('.', ',')} из 5, поэтому совпадение = 100 − ${(diffs.reduce((a, b) => a + b, 0) / diffs.length / 5 * 100).toFixed(0)} = ${pct}%.` }));
  } else box.append(el('p', { text: 'Пример: желаемый уровень 4, оценка города 3 — разница 1; при одной характеристике совпадение = 100 − 1/5·100 = 80%.' }));
  openModal({ title: 'Как считается совпадение', content: box, trigger: e.currentTarget });
});
