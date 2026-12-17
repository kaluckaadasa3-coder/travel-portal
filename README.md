# Портал подбора направлений для путешествий

Учебный проект: многостраничный сайт без сервера и фреймворков, который подбирает направления для поездки по предпочтениям пользователя. Пользователь выбирает, что для него важно (пляж, культура, природа, кухня), задаёт бюджет и месяц и получает список городов с процентом совпадения. Дальше можно открыть карточку города, посмотреть климат по месяцам, сохранить город в избранное и заполнить демо-заявку.

> [!NOTE]
> Это учебный демонстрационный портал. Туры, цены и бронирование в нём не предоставляются, заявки не отправляются и не сохраняются.

- **Сайт:** <https://kaluckaadasa3-coder.github.io/travel-portal/>
- **Ноутбук Google Colab с очисткой данных:** [открыть ноутбук](https://colab.research.google.com/drive/1dIAVak0i8Do9qbbrlaVrSNyOuqDL3zOA)
- **Набор данных:** [Worldwide Travel Cities (Ratings and Climate)](https://www.kaggle.com/datasets/furkanima/worldwide-travel-cities-ratings-and-climate), автор furkanima, Kaggle, лицензия MIT, последнее обновление 10 января 2025 года
- **Материалы к курсовой работе:** [прототипы страниц](docs/prototypes), [скриншоты аналогов](images/analogs), [интеллект-карта проекта](images/mindmap/mind-map.png)

## Портал в цифрах

| Страниц | Направлений | Стран | Регионов | Характеристик |
|:---:|:---:|:---:|:---:|:---:|
| 8 | 551 | 167 | 7 | 9 |

## Скриншоты

Нажмите на картинку, чтобы открыть страницу целиком.

<table>
  <tr>
    <td align="center"><a href="images/screenshots/01-index.jpg"><img src="images/screenshots/01-index-preview.jpg" alt="Главная страница" width="300"></a><br>Главная</td>
    <td align="center"><a href="images/screenshots/02-match.jpg"><img src="images/screenshots/02-match-preview.jpg" alt="Подбор по предпочтениям" width="300"></a><br>Подбор по предпочтениям</td>
    <td align="center"><a href="images/screenshots/03-catalog.jpg"><img src="images/screenshots/03-catalog-preview.jpg" alt="Каталог направлений" width="300"></a><br>Каталог</td>
  </tr>
  <tr>
    <td align="center"><a href="images/screenshots/04-booking.jpg"><img src="images/screenshots/04-booking-preview.jpg" alt="Демо-заявка" width="300"></a><br>Демо-заявка</td>
    <td align="center"><a href="images/screenshots/05-map.jpg"><img src="images/screenshots/05-map-preview.jpg" alt="Карта направлений" width="300"></a><br>Карта</td>
    <td></td>
  </tr>
</table>

## Страницы

| Файл | Что на странице |
|---|---|
| `index.html` | главная: показатели портала, лучшие города по типам отдыха |
| `match.html` | подбор: анкета из четырёх вопросов и список с процентом совпадения |
| `tours.html` | каталог: поиск, фильтры, сортировка, пагинация |
| `tour.html?id=` | карточка направления: оценки, график температуры, похожие города |
| `map.html` | все направления на карте |
| `booking.html?id=` | демо-заявка с проверкой формы и учебным расчётом стоимости |
| `favorites.html` | избранное (до 10 городов) и сравнение |
| `about.html` | о данных: источник, подготовка, ограничения, глоссарий |

## Технологии

| Задача | Средство |
|---|---|
| Разметка | HTML5 |
| Стили | CSS: переменные, Grid, Flexbox, Nested БЭМ, mobile-first, без фреймворков |
| Логика | JavaScript: ES-модули, `fetch()`, `localStorage` |
| Графики | Chart.js 4.4.1 |
| Карта | Leaflet 1.9.4, OpenStreetMap |
| Подготовка данных | Python, pandas, Google Colab |
| Публикация | Git, GitHub, GitHub Pages |

## Структура репозитория

```
*.html            страницы в корне
style.css         общий файл, подключает все блоки через @import
blocks/<блок>/    <блок>.css, elements/<блок>__<элемент>.css, modifiers/<блок>--<модификатор>.css
js/modules/       data, format, favorites, modal, match, cards, common
js/pages/         скрипт каждой страницы
data/             destinations.json, regions.json
images/           WebP: фото 12 направлений (480/960), иллюстрации, hero, иконки;
                  screenshots/ для README, analogs/ и mindmap/ для курсовой
docs/prototypes/  прототипы страниц (320, 768 и 1280 px)
scripts/          prepare_data.py, check_data.py, dicts.py, prepare_data_colab.ipynb, serve.ps1
```

## Запуск локально

Нужен локальный сервер, потому что `fetch()` не работает со страниц, открытых как файлы:

```
python -m http.server 8000
```

Затем откройте <http://localhost:8000>. В Windows без Python можно запустить `scripts/serve.ps1`.

## Подготовка данных

Исходный CSV с Kaggle весит больше 10 МБ, поэтому в репозиторий он не входит. Готовые файлы `data/destinations.json` и `data/regions.json` получены так:

1. Скачайте CSV с Kaggle.
2. Запустите `python scripts/prepare_data.py путь/к/файлу.csv --limit 551` на своём компьютере или откройте ноутбук в Google Colab: в первом шаге загрузите CSV, во втором файлы `dicts.py` и `prepare_data.py`.
3. Проверьте результат командой `python scripts/check_data.py`. Она должна сообщить, что расхождений нет.

Что делает скрипт:

- читает CSV и проверяет, что в нём есть нужные столбцы;
- удаляет дубли и строки без названия, страны, координат или климата;
- разбирает температуры по месяцам в 12 чисел;
- приводит оценки к числам от 0 до 5, пропуск остаётся значением `null` и показывается на сайте как «нет данных»;
- считает уровень бюджета от 1 до 3 по ориентировочной стоимости поездки (перелёт плюс дневные расходы, умноженные на продолжительность), потому что столбец `budget_level` в наборе заполнен неровно;
- переводит продолжительность поездки из слов в диапазон дней;
- добавляет русские названия по словарю `scripts/dicts.py`, этот словарь можно дополнять;
- оставляет 551 направление с наибольшей суммой оценок, чтобы файл не вырос больше 1–2 МБ;
- добавляет учебные цены перелёта, проживания и активностей, потому что в наборе цен нет, и краткое описание на русском;
- считает агрегаты по регионам и типам отдыха.

Реальные фотографии есть у 12 направлений (авторы указаны в `CREDITS.md`), у остальных на сайте показывается иллюстрация-заглушка.

## Формулы

```
Совпадение, % = 100 − средняя разница между желаемым уровнем и оценкой города,
                приведённая к шкале 0–5

Стоимость (учебная) = (перелёт + проживание за ночь × число ночей) × число человек + активности
```

## Лицензии и источники

- **Код:** MIT, файл [LICENSE](LICENSE).
- **Данные:** Kaggle, furkanima, лицензия MIT.
- **Карта:** © участники OpenStreetMap.
- **Фотографии направлений:** Wikimedia Commons (лицензии CC0, CC BY и CC BY-SA), полный список авторов и ссылок на странице [about.html#credits](about.html#credits) и в [CREDITS.md](CREDITS.md).
- **Иллюстрации:** [Magnific](https://www.magnific.com/), Designed by Magnific.

### Источники изображений

Иллюстрации на портале взяты с сайта [Magnific](https://www.magnific.com/) по бесплатной лицензии с обязательным указанием авторства. Файлы изменены: обрезаны, уменьшены и преобразованы в WebP. Исходные файлы в репозитории не распространяются.

| Файл | Ресурс | Автор | Источник |
|---|---|---|---|
| `hero-800/1600.webp` | Hand drawn flat design mountain landscape | magnific | [страница ресурса](https://www.magnific.com/ru/free-vector/hand-drawn-flat-design-mountain-landscape_20008382.htm) |
| `placeholder-beach-480/960.webp` | Hand drawn tropical background | pikisuperstar | [страница ресурса](https://www.magnific.com/ru/free-vector/hand-drawn-tropical-background_27261776.htm) |
| `placeholder-city-480/960.webp` | Urban city background video conferencing | magnific | [страница ресурса](https://www.magnific.com/ru/free-vector/urban-city-background-video-conferencing_9901856.htm) |
| `placeholder-culture-480/960.webp` | Flat design church building illustration | magnific | [страница ресурса](https://www.magnific.com/ru/free-vector/flat-design-church-building-illustration_28629682.htm) |
| `placeholder-nature-480/960.webp` | Beautiful spring landscape background | magnific | [страница ресурса](https://www.magnific.com/ru/free-vector/beautiful-spring-landscape-background_12428404.htm) |
