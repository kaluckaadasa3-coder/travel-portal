# Портал подбора направлений для путешествий (учебный проект)

> Это учебный демонстрационный портал. Туры, цены и бронирование в нём не предоставляются, заявки не отправляются и не сохраняются.

**Сайт (GitHub Pages):** https://kaluckaadasa3-coder.github.io/travel-portal/
**Ноутбук Google Colab с очисткой данных:** https://colab.research.google.com/drive/1dIAVak0i8Do9qbbrlaVrSNyOuqDL3zOA?usp=sharing
**Набор данных:** [Worldwide Travel Cities (Ratings and Climate)](https://www.kaggle.com/datasets/furkanima/worldwide-travel-cities-ratings-and-climate), автор furkanima, Kaggle. Лицензия набора: MIT. Дата последнего обновления на Kaggle: 10 января 2025 года, номер версии не указан.

## Цель
Многостраничный статический сайт, где пользователь задаёт предпочтения (пляж, культура, природа, кухня, бюджет, месяц), получает список направлений с процентом совпадения, смотрит карточки, оценки и климат, добавляет города в избранное и заполняет демо-заявку.

## Скриншоты
![Главная страница](images/screenshots/01-index.png)
![Подбор по предпочтениям](images/screenshots/02-match.png)
![Каталог направлений](images/screenshots/03-catalog.png)
![Карточка направления](images/screenshots/04-tour.png)
![Карта направлений](images/screenshots/05-map.png)

## Стек
HTML5, CSS (CSS-переменные, Nested БЭМ, mobile-first, без фреймворков), JavaScript (ES-модули, fetch, localStorage), Chart.js 4.4.1 (графики), Leaflet 1.9.4 (карта), Python + pandas (подготовка данных).

## Страницы
`index.html`, `match.html` (подбор), `tours.html` (каталог), `tour.html?id=` (карточка), `map.html`, `booking.html?id=` (демо-заявка), `favorites.html`, `about.html` (О данных, схема Schema.org Dataset).

## Структура репозитория
```
*.html            страницы в корне
style.css         общий файл, подключает все блоки через @import
blocks/<блок>/    <блок>.css, elements/<блок>__<элемент>.css, modifiers/<блок>--<модификатор>.css
js/modules/       data, format, favorites, modal, match, cards, common
js/pages/         скрипт каждой страницы
data/             destinations.json, regions.json
images/           WebP-изображения: фото 12 направлений (srcset 480/960), иллюстрации Magnific (пляж, город, старый город, природа), hero 800/1600 и иконки
scripts/          prepare_data.py, dicts.py, prepare_data_colab.ipynb
```

## Подготовка данных
1. Скачайте CSV с Kaggle (в репозиторий он не кладётся, он больше 10 МБ).
2. Запустите `python scripts/prepare_data.py путь/к/файлу.csv --limit 551` (локально или в Google Colab). Готовый ноутбук для Colab — `scripts/prepare_data_colab.ipynb`.
3. Шаги, которые выполняет скрипт: чтение и проверка столбцов; удаление дублей и пустых строк; разбор климата по месяцам в 12 чисел; приведение оценок к числам 0–5 (пропуск = `null`, на сайте «нет данных»); оценка уровня бюджета в 1–3 по ориентировочной стоимости поездки (перелёт + дневные расходы × продолжительность; столбец `budget_level` в наборе задан неровно и не используется) и продолжительность в диапазон дней; русские названия по словарю; отбор лучших направлений (файл до 1–2 МБ); учебные цены перелёта и проживания (в наборе цен нет); агрегаты по регионам и типам отдыха.
4. Результат: `data/destinations.json`, `data/regions.json`. В репозитории лежат данные, очищенные из набора Kaggle: 551 направление, 167 стран, 7 регионов, девять характеристик. Реальные фотографии оставлены у 12 направлений (см. `CREDITS.md`), для остальных на сайте выводится оформленная иллюстрация-заглушка. Флаг `isSample` в `regions.json` равен `false`, поэтому предупреждение о заглушках на странице «О данных» скрыто.
5. Проверьте, что названия столбцов в вашем CSV совпадают с теми, что ждёт скрипт (список печатается на шаге 1). Русские названия стран и городов хранятся в `scripts/dicts.py` — дополняйте этот словарь при необходимости.

## Формулы
Совпадение (%) = 100 − средняя разница между желаемым уровнем и оценкой города, приведённая к шкале 0–5.
Стоимость (учебная) = (перелёт + проживание за ночь × число ночей) × число человек + активности.

## Запуск локально
Нужен локальный сервер (fetch не работает с file://): `python -m http.server 8000`, затем http://localhost:8000.

## Лицензии и источники
Код: MIT (LICENSE). Данные: Kaggle, furkanima (лицензия MIT). Карта: © участники OpenStreetMap. Иллюстрации: [Magnific](https://www.magnific.com/), Designed by Magnific (подробности в разделе «Источники изображений» ниже). Фотографии направлений: Wikimedia Commons (лицензии CC0, CC BY и CC BY-SA), полный список авторов и ссылок — на странице [about.html#credits](about.html#credits).

## Источники изображений

Иллюстрации на портале взяты с сайта [Magnific](https://www.magnific.com/) по бесплатной лицензии с обязательным указанием авторства. Файлы изменены: обрезаны, уменьшены и преобразованы в WebP. Исходные файлы в репозитории не распространяются.

| Файл | Ресурс | Автор | Источник |
|---|---|---|---|
| `hero-800/1600.webp` | Hand drawn flat design mountain landscape | magnific | [страница ресурса](https://www.magnific.com/ru/free-vector/hand-drawn-flat-design-mountain-landscape_20008382.htm) |
| `placeholder-beach-480/960.webp` | Hand drawn tropical background | pikisuperstar | [страница ресурса](https://www.magnific.com/ru/free-vector/hand-drawn-tropical-background_27261776.htm) |
| `placeholder-city-480/960.webp` | Urban city background video conferencing | magnific | [страница ресурса](https://www.magnific.com/ru/free-vector/urban-city-background-video-conferencing_9901856.htm) |
| `placeholder-culture-480/960.webp` | Flat design church building illustration | magnific | [страница ресурса](https://www.magnific.com/ru/free-vector/flat-design-church-building-illustration_28629682.htm) |
| `placeholder-nature-480/960.webp` | Beautiful spring landscape background | magnific | [страница ресурса](https://www.magnific.com/ru/free-vector/beautiful-spring-landscape-background_12428404.htm) |

Designed by [Magnific](https://www.magnific.com/).
