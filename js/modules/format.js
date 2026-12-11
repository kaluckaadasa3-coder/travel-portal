export const CHARS = {
  culture: 'Культура', adventure: 'Приключения', nature: 'Природа', beaches: 'Пляжи',
  nightlife: 'Ночная жизнь', cuisine: 'Кухня', wellness: 'Оздоровление', urban: 'Городская среда', seclusion: 'Уединение'
};
export const BUDGETS = { 1: 'Бюджетный', 2: 'Средний', 3: 'Высокий' };
export const MONTHS = ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'];
export const MONTHS_IN = ['январе', 'феврале', 'марте', 'апреле', 'мае', 'июне', 'июле', 'августе', 'сентябре', 'октябре', 'ноябре', 'декабре'];
export const NO_DATA = 'нет данных';

export const rating = (v) => (v === null || v === undefined ? NO_DATA : String(v).replace('.', ','));
export const temp = (v) => (v === null || v === undefined ? NO_DATA : `${String(v).replace('.', ',')} °C`);
export const money = (v) => `${Math.round(v).toLocaleString('ru-RU')} €`;
export const days = (d) => `${d.daysMin}–${d.daysMax} дн.`;

export function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === 'class') node.className = v;
    else if (k === 'text') node.textContent = v;
    else if (k.startsWith('on')) node.addEventListener(k.slice(2), v);
    else node.setAttribute(k, v);
  }
  for (const c of children) if (c) node.append(c);
  return node;
}

// Тип иллюстрации-заглушки по самой высокой оценке направления.
export function imageKind(d) {
  const r = d.ratings;
  const best = Object.entries(r).filter(([, v]) => v !== null).sort((a, b) => b[1] - a[1])[0];
  if (!best) return 'city';
  return { beaches: 'beach', nature: 'nature', culture: 'culture' }[best[0]] || 'city';
}

export function cityImage(d, cls = 'card__media') {
  const kind = imageKind(d);
  const img = el('img', {
    class: cls, loading: 'lazy', width: 480, height: 320,
    alt: d.photo ? `Фотография: ${d.nameRu}` : `Обобщённая иллюстрация для направления ${d.nameRu}`
  });
  if (d.photo) {
    const base = d.photo.replace(/-960\.webp$/, '');
    img.setAttribute('src', `${base}-960.webp`);
    img.setAttribute('srcset', `${base}-480.webp 480w, ${base}-960.webp 960w`);
  } else {
    img.setAttribute('src', `images/placeholder-${kind}-480.webp`);
    img.setAttribute('srcset', `images/placeholder-${kind}-480.webp 480w, images/placeholder-${kind}-960.webp 960w`);
  }
  img.setAttribute('sizes', '(min-width:1280px) 360px, (min-width:768px) 45vw, 100vw');
  // Плавное появление фотографии после загрузки (см. card__media.css).
  img.addEventListener('load', () => img.classList.add('is-loaded'));
  img.addEventListener('error', () => img.classList.add('is-loaded'));
  if (img.complete) img.classList.add('is-loaded');
  return img;
}

export const mean = (arr) => { const v = arr.filter((x) => x !== null && x !== undefined); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };
export const avgRating = (d) => mean(Object.values(d.ratings));
