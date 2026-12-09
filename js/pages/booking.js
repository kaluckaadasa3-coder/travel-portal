import { loadDestinations } from '../modules/data.js';
import { initCommon } from '../modules/common.js';
import { openModal } from '../modules/modal.js';
import { el, money, days, BUDGETS } from '../modules/format.js';

initCommon();
const $ = (id) => document.getElementById(id);
const DRAFT = 'travel-portal:booking-draft';
const dests = await loadDestinations({ loader: $('loader'), errorBox: $('error') });

if (dests) {
  const sel = $('destination');
  dests.slice().sort((a, b) => a.nameRu.localeCompare(b.nameRu, 'ru')).forEach((d) => sel.append(new Option(`${d.nameRu}, ${d.countryRu}`, d.id)));
  const qid = new URLSearchParams(location.search).get('id');
  if (qid && dests.some((d) => d.id === qid)) sel.value = qid;
  else if (qid) { $('error').textContent = 'Направление из ссылки не найдено. Выберите город из списка.'; $('error').hidden = false; }

  const fields = ['name', 'email', 'date-from', 'date-to', 'people'];
  const read = () => { try { return JSON.parse(localStorage.getItem(DRAFT)) || {}; } catch { return {}; } };
  const draft = read();
  fields.forEach((f) => { if (draft[f]) $(f).value = draft[f]; });
  if (!qid && draft.destination && dests.some((d) => d.id === draft.destination)) sel.value = draft.destination;

  const today = new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  $('date-from').min = today;

  const current = () => dests.find((d) => d.id === sel.value);
  const nights = () => {
    const a = new Date($('date-from').value), b = new Date($('date-to').value);
    const n = Math.round((b - a) / 86400000);
    return Number.isFinite(n) && n > 0 ? n : 0;
  };

  function summary() {
    const d = current(); if (!d) return;
    $('dest-title').textContent = d.nameRu;
    const n = nights(), p = Math.max(1, Number($('people').value) || 1);
    const total = (d.flight + d.hotelNight * n) * p + d.activities;
    const rows = [
      ['Направление', `${d.nameRu}, ${d.countryRu}`], ['Рекомендуемая продолжительность', days(d)], ['Уровень бюджета', BUDGETS[d.budget]],
      ['Ночей', n ? String(n) : '—'], ['Путешественников', String(p)],
      ['Перелёт (учебное значение, на человека)', money(d.flight)], ['Проживание за ночь (учебное значение)', money(d.hotelNight)], ['Активности (учебное значение)', money(d.activities)]
    ];
    const dl = el('dl');
    rows.forEach(([k, v]) => dl.append(el('dt', { text: k }), el('dd', { text: v })));
    $('summary').replaceChildren(dl);
    $('total').textContent = n ? `${money(total)} — учебная оценка, не цена` : 'Укажите даты, чтобы увидеть учебный расчёт';
    $('book-note').textContent = n && n < d.daysMin ? `Вы выбрали ${n} ноч., а рекомендуется ${days(d)}.` : '';
  }
  const save = () => {
    const o = { destination: sel.value }; fields.filter((f) => f !== 'email').forEach((f) => { o[f] = $(f).value; });
    try { localStorage.setItem(DRAFT, JSON.stringify(o)); } catch { /* ignore */ }
  };
  $('booking-form').addEventListener('input', () => { summary(); save(); });
  summary();

  const err = (id, msg) => { $(`${id}-err`).textContent = msg; $(id).classList.toggle('form__input--invalid', !!msg); $(id).setAttribute('aria-invalid', String(!!msg)); return !msg; };
  $('booking-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const name = $('name').value.trim(), email = $('email').value.trim(), from = $('date-from').value, to = $('date-to').value, ppl = Number($('people').value);
    const checks = [
      err('name', name.length < 2 ? 'Введите имя (не короче 2 символов).' : ''),
      err('email', !email ? 'Введите электронную почту.' : !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) ? 'Проверьте формат почты, например name@example.com.' : ''),
      err('date-from', !from ? 'Укажите дату начала поездки.' : from < today ? 'Дата не может быть в прошлом.' : ''),
      err('date-to', !to ? 'Укажите дату окончания поездки.' : from && to <= from ? 'Дата окончания должна быть позже даты начала.' : ''),
      err('people', !Number.isInteger(ppl) || ppl < 1 || ppl > 10 ? 'Укажите число путешественников от 1 до 10.' : '')
    ];
    if (checks.includes(false)) { const bad = document.querySelector('[aria-invalid="true"]'); if (bad) bad.focus(); return; }
    const btn = $('submit');
    openModal({ title: 'Заявка не отправлена: это демо', trigger: btn, content: el('p', { text: `Демо: данные не отправлены и не сохранены. Так выглядело бы подтверждение заявки на направление «${current().nameRu}» (${nights()} ноч., ${ppl} чел.). Реальное бронирование и оплата на портале не предусмотрены.` }) });
    try { localStorage.removeItem(DRAFT); } catch { /* ignore */ }
  });
}
