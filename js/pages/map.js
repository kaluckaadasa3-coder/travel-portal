import { loadDestinations } from '../modules/data.js';
import { initCommon } from '../modules/common.js';
import { favButton } from '../modules/cards.js';
import { el, CHARS, BUDGETS, days, rating, avgRating, NO_DATA } from '../modules/format.js';

initCommon();
const $ = (id) => document.getElementById(id);
const dests = await loadDestinations({ loader: $('loader'), errorBox: $('error') });
const COLORS = ['#0B4F6C', '#F28F3B', '#00A6A6', '#1E4E8C', '#FF7A59', '#6A4C93', '#3A7D44', '#8D6E63'];

if (dests) {
  const regions = [...new Map(dests.map((d) => [d.region, d.regionRu])).entries()];
  const color = (r) => COLORS[regions.findIndex(([k]) => k === r) % COLORS.length];
  const legend = $('legend');
  regions.forEach(([k, label]) => {
    const li = el('li'); const dot = el('span', { class: 'map__dot' }); dot.style.background = color(k);
    li.append(dot, document.createTextNode(label)); legend.append(li);
  });

  function select(d) {
    const p = $('panel');
    p.replaceChildren(
      el('h3', { text: d.nameRu }),
      el('p', { class: 'card__meta', text: `${d.countryRu} · ${d.regionRu}` }),
      el('p', { text: d.short || NO_DATA }),
      el('p', { text: `Бюджет: ${BUDGETS[d.budget]}. Рекомендуемая продолжительность: ${days(d)}. Средняя оценка: ${avgRating(d) === null ? NO_DATA : avgRating(d).toFixed(1).replace('.', ',')} из 5.` })
    );
    const ul = el('ul');
    Object.entries(d.ratings).forEach(([k, v]) => ul.append(el('li', { text: `${CHARS[k]}: ${rating(v)}` })));
    const acts = el('div', { class: 'card__actions' }, el('a', { class: 'button button--small button--primary', href: `tour.html?id=${encodeURIComponent(d.id)}`, text: 'Карточка' }), favButton(d));
    p.append(ul, acts);
    $('panel-live').textContent = `Выбрано направление: ${d.nameRu}`;
  }

  const picker = $('city-picker');
  [...dests].sort((a, b) => a.nameRu.localeCompare(b.nameRu, 'ru'))
    .forEach((d) => picker.append(el('option', { value: d.id, text: `${d.nameRu} (${d.countryRu})` })));

  let mapObj = null;
  function jump(d) {
    select(d);
    picker.value = d.id;
    if (mapObj) mapObj.panTo([d.lat, d.lng]);
  }
  picker.addEventListener('change', () => {
    const d = dests.find((x) => x.id === picker.value);
    if (d) jump(d);
  });

  if (window.L) {
    mapObj = window.L.map('map', { worldCopyJump: true }).setView([30, 10], 2);
    window.L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 18, attribution: '© участники OpenStreetMap' }).addTo(mapObj);
    dests.forEach((d) => {
      const m = window.L.circleMarker([d.lat, d.lng], { radius: 9, color: '#fff', weight: 2, fillColor: color(d.region), fillOpacity: .95 }).addTo(mapObj);
      m.bindTooltip(d.nameRu);
      m.on('click', () => jump(d));
    });
  } else {
    $('map').replaceWith(el('p', { class: 'notice notice--error', text: 'Карта не загрузилась (нужна библиотека Leaflet). Воспользуйтесь списком направлений ниже или каталогом.' }));
  }
  jump(dests[0]);
}
