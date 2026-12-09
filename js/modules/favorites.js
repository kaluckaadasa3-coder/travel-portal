// Избранное: до 10 направлений в localStorage.
const KEY = 'travel-portal:favorites';
export const MAX_FAV = 10;

function read() {
  try { const v = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(v) ? v : []; } catch { return []; }
}
function write(list) {
  try { localStorage.setItem(KEY, JSON.stringify(list)); } catch { /* хранилище недоступно */ }
}
export const getFavorites = () => read();
export const isFavorite = (id) => read().includes(id);

export function toggleFavorite(id) {
  const list = read();
  const i = list.indexOf(id);
  if (i >= 0) { list.splice(i, 1); write(list); updateCounter(); return { ok: true, added: false }; }
  if (list.length >= MAX_FAV) return { ok: false, added: false, reason: `В избранном может быть не больше ${MAX_FAV} направлений.` };
  list.push(id); write(list); updateCounter();
  return { ok: true, added: true };
}

let initialized = false;
export function updateCounter() {
  const n = read().length;
  document.querySelectorAll('[data-fav-count]').forEach((node) => {
    const changed = node.textContent !== String(n);
    node.textContent = String(n);
    if (initialized && changed) {
      node.classList.remove('header__fav--pop');
      void node.offsetWidth; // перезапуск анимации при повторном изменении
      node.classList.add('header__fav--pop');
    }
  });
  initialized = true;
}
