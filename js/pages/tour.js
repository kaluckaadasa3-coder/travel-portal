import { loadDestinations } from '../modules/data.js';
import { initCommon } from '../modules/common.js';
import { favButton, renderCard } from '../modules/cards.js';
import { openModal } from '../modules/modal.js';
import { el, cityImage, CHARS, BUDGETS, MONTHS, MONTHS_IN, rating, temp, days, avgRating, mean, NO_DATA } from '../modules/format.js';

initCommon();
const $ = (id) => document.getElementById(id);
const dests = await loadDestinations({ loader: $('loader'), errorBox: $('error') });
const id = new URLSearchParams(location.search).get('id');
const d = dests && dests.find((x) => x.id === id);

if (dests && !d) {
  $('error').textContent = 'Направление не найдено. Вернитесь в каталог и выберите город из списка.';
  $('error').hidden = false;
}
if (d) {
  document.title = `${d.nameRu} — оценки, климат, рекомендации | Портал подбора направлений`;
  $('title').textContent = d.nameRu;
  $('lead').textContent = d.short || NO_DATA;
  $('facts').replaceChildren(...[
    `Страна: ${d.countryRu}`, `Регион: ${d.regionRu}`, `Бюджет: ${BUDGETS[d.budget]}`, `Рекомендуемая продолжительность: ${days(d)}`
  ].map((t) => el('li', { text: t })));
  const media = $('hero-media');
  const btn = el('button', { class: 'button button--small', type: 'button', text: 'Смотреть фото' });
  btn.addEventListener('click', () => openModal({ title: `Фото: ${d.nameRu}`, content: cityImage(d, 'hero__photo'), trigger: btn }));
  const heroImg = cityImage(d, 'hero__photo'); heroImg.loading = 'eager';
  media.replaceChildren(heroImg, btn);

  const scales = $('scales');
  for (const [k, label] of Object.entries(CHARS)) {
    const v = d.ratings[k];
    const row = el('div', { class: 'scale', role: 'img', 'aria-label': `${label}: ${rating(v)} из 5` });
    row.append(el('span', { text: label }));
    const fill = el('span', { class: 'scale__fill' });
    fill.style.width = `${v === null ? 0 : (v / 5) * 100}%`;
    row.append(el('span', { class: 'scale__track' }, fill), el('span', { class: 'scale__value', text: v === null ? '—' : `${rating(v)}/5` }));
    scales.append(row);
  }

  // Климат: график и вывод, составленный по реальным числам направления.
  const t = d.temps;
  const hi = t.indexOf(Math.max(...t)), lo = t.indexOf(Math.min(...t));
  const comfy = t.map((v, i) => [v, i]).filter(([v]) => v >= 18 && v <= 27).map(([, i]) => MONTHS[i]);
  const comfyText = comfy.length
    ? `Комфортные 18–27 °C ожидаются в месяцы: ${comfy.join(', ')}.`
    : 'Комфортных 18–27 °C в наборе нет ни в один месяц, поэтому выбирайте период, ближе всего к вашему комфорту, и учитывайте перепад температур.';
  $('chart-caption').textContent =
    `Для направления «${d.nameRu}» самый тёплый месяц — ${MONTHS[hi]} со средней температурой ${temp(t[hi])}, а самый прохладный — ${MONTHS[lo]} с ${temp(t[lo])}. ` +
    `Разница между ними составляет ${(t[hi] - t[lo]).toFixed(1).replace('.', ',')} °C, поэтому ${t[hi] - t[lo] > 12 ? 'сезон сильно влияет на впечатления от поездки' : 'погода в течение года меняется умеренно'}. ` +
    `Для прогулок и купания ориентируйтесь на самые тёплые месяцы. ` +
    comfyText;
  if (window.Chart) {
    new window.Chart($('chart'), {
      type: 'line',
      data: { labels: MONTHS.map((m) => m.slice(0, 3)), datasets: [{ label: 'Средняя температура, °C', data: t, borderColor: '#0B4F6C', backgroundColor: 'rgba(1,186,239,.25)', fill: true, tension: .3, pointRadius: 4 }] },
      options: { responsive: true, maintainAspectRatio: false, scales: { y: { title: { display: true, text: '°C' } } } }
    });
  } else {
    $('chart').replaceWith(el('p', { class: 'notice notice--error', text: 'Библиотека графиков не загрузилась. Температуры по месяцам: ' + t.map((v, i) => `${MONTHS[i]} ${temp(v)}`).join('; ') }));
  }

  // Пояснение по шаблону + выводы по данным направления.
  const top = Object.entries(d.ratings).filter(([, v]) => v !== null).sort((a, b) => b[1] - a[1]);
  const bestK = top[0] ? CHARS[top[0][0]] : NO_DATA;
  const bestV = top[0] ? rating(top[0][1]) : NO_DATA;
  const secondK = top[1] ? CHARS[top[1][0]] : NO_DATA;
  const secondV = top[1] ? rating(top[1][1]) : NO_DATA;
  const worst = top.length ? top[top.length - 1] : null;
  $('about-text').textContent =
    `${d.nameRu} (${d.countryRu}) относится к региону «${d.regionRu}». В учебном наборе направление получило среднюю оценку ${rating(avgRating(d) === null ? null : Number(avgRating(d).toFixed(1)))} из 5, ` +
    `а лучше всего оценены характеристики «${bestK}» (${bestV}) и «${secondK}» (${secondV}). ` +
    `Уровень бюджета обозначен как «${BUDGETS[d.budget] ? BUDGETS[d.budget].toLowerCase() : NO_DATA}», а рекомендуемая продолжительность поездки — ${days(d)} ` +
    `Эти числа — справочные характеристики направления, а не цены и условия предложения: на портале нет туроператоров, дат вылета и наличия мест. ` +
    `Шкала от 0 до 5 отражает общее впечатление, поэтому оценки могут быть субъективными и подходят для сравнения городов между собой, но не для планирования бюджета. Перед поездкой проверьте на официальных сайтах визовые требования, безопасность и актуальные цены: портал таких сведений не приводит.`;
  const concl = $('conclusions');
  concl.replaceChildren(
    el('li', { text: `Сильная сторона: ${bestK.toLowerCase()} (${bestV} из 5).` }),
    el('li', { text: `Самая слабая оценка: ${worst ? CHARS[worst[0]].toLowerCase() : NO_DATA} (${worst ? rating(worst[1]) : NO_DATA} из 5).` }),
    el('li', { text: `Средняя температура июля — ${temp(t[6])}, января — ${temp(t[0])}; в ${MONTHS_IN[hi]} здесь теплее всего.` })
  );

  // Похожие направления: ближайшие по оценкам (евклидово расстояние).
  const dist = (a, b) => Math.sqrt(Object.keys(CHARS).reduce((s, k) => s + ((a.ratings[k] ?? 0) - (b.ratings[k] ?? 0)) ** 2, 0));
  const similar = dests.filter((x) => x.id !== d.id).sort((a, b) => dist(d, a) - dist(d, b)).slice(0, 3);
  $('similar').replaceChildren(...similar.map((x) => renderCard(x)));
  $('actions').prepend(favButton(d));
  $('book-link').href = `booking.html?id=${encodeURIComponent(d.id)}`;
}
