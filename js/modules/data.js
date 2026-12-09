// Загрузка JSON через fetch() с индикатором загрузки и сообщением об ошибке.
const cache = new Map();

export async function loadJSON(url, { loader, errorBox } = {}) {
  if (loader) loader.hidden = false;
  if (errorBox) errorBox.hidden = true;
  try {
    if (!cache.has(url)) {
      const resp = await fetch(url);
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      cache.set(url, await resp.json());
    }
    return cache.get(url);
  } catch (err) {
    if (errorBox) {
      errorBox.textContent = 'Не удалось загрузить данные. Проверьте соединение с интернетом, обновите страницу и попробуйте снова. Если ошибка повторяется, зайдите позже.';
      errorBox.hidden = false;
    }
    console.error(err);
    return null;
  } finally {
    if (loader) loader.hidden = true;
  }
}

export const loadDestinations = (ui) => loadJSON('data/destinations.json', ui);
export const loadRegions = (ui) => loadJSON('data/regions.json', ui);
