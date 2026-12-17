"""Подготовка данных для портала.

Исходный набор: Kaggle «Worldwide Travel Cities (Ratings and Climate)», автор furkanima.
Скрипт читает исходный CSV, очищает его и сохраняет data/destinations.json и data/regions.json.

Запуск (локально или в Google Colab):
    python scripts/prepare_data.py path/to/Worldwide-Travel-Cities-Dataset.csv --limit 150

Шаги подготовки (каждый шаг печатается в консоль):
 1. Чтение CSV и проверка наличия нужных столбцов.
 2. Удаление дублей и строк без названия, страны, координат или температур.
 3. Разбор столбца avg_temp_monthly (строка со словарём) в список из 12 средних температур, °C.
 4. Приведение оценок характеристик к числам 0-5, пропуски -> None («нет данных»).
 5. Оценка уровня бюджета -> число 1-3 (по ориентировочной стоимости поездки),
    рекомендуемая продолжительность -> диапазон дней.
 6. Русские названия стран/городов/регионов по словарю (если перевода нет, остаётся оригинал).
 7. Отбор --limit направлений (по сумме оценок), чтобы файл не превышал 1-2 МБ.
 8. Учебные цены перелёта и проживания (в наборе цен нет!) — детерминированно по региону и бюджету.
 9. Краткое описание на русском (поле short) собирается из данных самого направления.
10. Агрегаты по регионам и типам отдыха -> regions.json.
"""
import argparse, ast, json, math, random, re, sys, unicodedata
from pathlib import Path

from dicts import CITY_RU, COUNTRY_RU, REGION_RU

# Девять характеристик направления из набора Kaggle (каждая от 0 до 5).
RATING_KEYS = ["culture", "adventure", "nature", "beaches", "nightlife",
               "cuisine", "wellness", "urban", "seclusion"]
# Столбец budget_level в исходном наборе задан неровно (почти всегда одно значение),
# поэтому уровень бюджета 1-3 мы оцениваем сами — по ориентировочной стоимости поездки:
# перелёт + дневные расходы × средняя рекомендуемая продолжительность.
DAILY_BASE = 200                        # ориентировочные расходы на день (проживание, питание, активности), €
BUDGET_LOW, BUDGET_HIGH = 1300, 1800    # пороги оценочной стоимости поездки, €
DURATION = {"weekend": (2, 3), "short trip": (3, 5), "one week": (6, 8), "long trip": (9, 14), "week": (6, 8)}
FLIGHT_BASE = {"Europe": 150, "Asia": 650, "Africa": 420, "North America": 600, "South America": 750,
               "Oceania": 900, "Middle East": 350, "Central America": 650, "Caribbean": 650}
HOTEL_BY_BUDGET = {1: 45, 2: 95, 3: 190}
ACTIVITY_BY_BUDGET = {1: 60, 2: 120, 3: 250}

# Реальные фотографии направлений (источник — Wikimedia Commons, лицензии CC0, CC BY и CC BY-SA;
# авторы и ссылки — в CREDITS.md). Открытый набор Kaggle фото не содержит.
# Файлы лежат в images/ с именами dest-<id>-480.webp и dest-<id>-960.webp (подключаются через srcset).
# Идентификаторы направлений, для которых в репозитории лежат фотографии (images/dest-<id>-480/960.webp).
# Список зашит в скрипт, чтобы запуск в Google Colab, где папки images/ нет, не терял поле photo.
# Если рядом есть папка images/, найденные в ней файлы тоже учитываются.
PHOTO_IDS = {
    "barcelona-spain", "cape-town-south-africa", "crete-greece", "dubai-united-arab-emirates",
    "florianopolis-brazil", "honolulu-united-states", "rio-de-janeiro-brazil", "san-diego-united-states",
    "sydney-australia", "tahiti-french-polynesia", "vancouver-canada", "zanzibar-tanzania",
}
IMAGES_DIR = Path(__file__).resolve().parent.parent / "images"
if IMAGES_DIR.is_dir():
    PHOTO_IDS |= {m.group(1) for p in IMAGES_DIR.glob("dest-*-960.webp")
                  if (m := re.match(r"dest-(.+)-960\.webp$", p.name))}
PHOTOS = {i: f"images/dest-{i}-960.webp" for i in sorted(PHOTO_IDS)}


# Подписи для краткого описания направления (поле short).
RATING_RU = {"culture": "культура", "adventure": "приключения", "nature": "природа", "beaches": "пляжи",
             "nightlife": "ночная жизнь", "cuisine": "кухня", "wellness": "оздоровление",
             "urban": "городская среда", "seclusion": "уединение"}
BUDGET_RU = {1: "бюджетный", 2: "средний", 3: "высокий"}


def fmt_temp(v):
    """27.3 -> «27,3», 33.0 -> «33»."""
    s = f"{v:.1f}"
    return (s[:-2] if s.endswith(".0") else s).replace(".", ",")


def short_ru(d):
    """Краткое описание на русском по данным направления.
    Две самые высокие оценки; при равенстве порядок задаёт список RATING_KEYS."""
    rated = [k for k in RATING_KEYS if d["ratings"].get(k) is not None]
    top = sorted(rated, key=lambda k: -d["ratings"][k])[:2]
    strong = f"Сильнее всего здесь выражены {RATING_RU[top[0]]} и {RATING_RU[top[1]]}; " if len(top) == 2 else ""
    return (f"{d['nameRu']} ({d['countryRu']}) — направление в регионе «{d['regionRu']}». {strong}"
            f"средняя температура июля — {fmt_temp(d['temps'][6])} °C, января — {fmt_temp(d['temps'][0])} °C. "
            f"Уровень бюджета: {BUDGET_RU[d['budget']]}.")


def log(step, msg):
    print(f"[шаг {step}] {msg}")


def slugify(s):
    """Идентификатор из латиницы: «Florianópolis» -> florianopolis (диакритика убирается, а не режет слово)."""
    s = "".join(c for c in unicodedata.normalize("NFKD", s) if not unicodedata.combining(c))
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")


def parse_temps(raw):
    """avg_temp_monthly: строка со словарём вида {'1': {'avg': 14, ...}, ...} -> список из 12 чисел."""
    try:
        d = ast.literal_eval(raw) if isinstance(raw, str) else raw
        out = []
        for m in range(1, 13):
            v = d.get(str(m)) or d.get(m)
            out.append(round(float(v["avg"] if isinstance(v, dict) else v), 1))
        return out
    except Exception:
        return None


def num(v):
    try:
        f = float(v)
        return None if math.isnan(f) else round(f, 1)
    except (TypeError, ValueError):
        return None


def parse_duration(raw):
    if not isinstance(raw, str):
        return (3, 5)
    try:
        items = ast.literal_eval(raw)
    except Exception:
        items = [raw]
    ranges = [DURATION[i.strip().lower()] for i in items if isinstance(i, str) and i.strip().lower() in DURATION]
    if not ranges:
        return (3, 5)
    return (min(r[0] for r in ranges), max(r[1] for r in ranges))


def build_regions(dests, is_sample):
    regions = {}
    for d in dests:
        r = regions.setdefault(d["region"], {"region": d["region"], "regionRu": d["regionRu"], "count": 0,
                                              "countries": set(), "sums": {k: [] for k in RATING_KEYS}})
        r["count"] += 1
        r["countries"].add(d["country"])
        for k in RATING_KEYS:
            if d["ratings"].get(k) is not None:
                r["sums"][k].append(d["ratings"][k])
    by_region = []
    for r in sorted(regions.values(), key=lambda x: -x["count"]):
        by_region.append({"region": r["region"], "regionRu": r["regionRu"], "count": r["count"],
                          "countries": len(r["countries"]),
                          "avg": {k: (round(sum(v) / len(v), 2) if v else None) for k, v in r["sums"].items()}})
    allr = [v for d in dests for v in d["ratings"].values() if v is not None]
    by_type = {}
    for k in RATING_KEYS:
        top = sorted([d for d in dests if d["ratings"].get(k) is not None], key=lambda d: -d["ratings"][k])[:3]
        by_type[k] = [d["id"] for d in top]
    by_season = {}
    for name, months in {"winter": [11, 0, 1], "spring": [2, 3, 4], "summer": [5, 6, 7], "autumn": [8, 9, 10]}.items():
        by_season[name] = round(sum(d["temps"][m] for d in dests for m in months) / (3 * len(dests)), 1)
    return {"isSample": is_sample,
            "totals": {"destinations": len(dests), "countries": len({d["country"] for d in dests}),
                       "regions": len(regions), "avgRating": round(sum(allr) / len(allr), 2)},
            "byRegion": by_region, "topByType": by_type, "avgTempBySeason": by_season}


def flight_price(region, rnd):
    return int(round(FLIGHT_BASE.get(region, 500) * rnd.uniform(.85, 1.2), -1))


def budget_level(flight, dmin, dmax):
    """Уровень бюджета 1-3 по оценочной стоимости поездки (перелёт + дневные расходы × дни)."""
    cost = flight + DAILY_BASE * (dmin + dmax) / 2
    if cost < BUDGET_LOW:
        return 1
    if cost <= BUDGET_HIGH:
        return 2
    return 3


def edu_prices(budget, rnd):
    hotel = round(HOTEL_BY_BUDGET[budget] * rnd.uniform(.85, 1.2), -1)
    act = round(ACTIVITY_BY_BUDGET[budget] * rnd.uniform(.8, 1.3), -1)
    return int(hotel), int(act)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("csv")
    ap.add_argument("--limit", type=int, default=150)
    ap.add_argument("--out", default="data")
    a = ap.parse_args()
    import pandas as pd
    df = pd.read_csv(a.csv)
    log(1, f"прочитано {len(df)} строк, столбцы: {list(df.columns)}")
    df.columns = [c.strip().lower() for c in df.columns]
    need = ["city", "country", "region", "latitude", "longitude", "avg_temp_monthly"]
    miss = [c for c in need if c not in df.columns]
    if miss:
        sys.exit(f"В CSV нет столбцов: {miss}. Проверьте названия и поправьте словарь в скрипте.")
    n0 = len(df)
    df = df.drop_duplicates(subset=["city", "country"]).dropna(subset=["city", "country", "latitude", "longitude"])
    log(2, f"после удаления дублей и пустых строк: {len(df)} (было {n0})")
    rnd = random.Random(42)
    dests = []
    for _, row in df.iterrows():
        temps = parse_temps(row["avg_temp_monthly"])
        if not temps:
            continue
        ratings = {k: num(row.get(k)) for k in RATING_KEYS}
        if all(v is None for v in ratings.values()):
            continue
        dmin, dmax = parse_duration(row.get("ideal_durations"))
        flight = flight_price(row["region"], rnd)
        budget = budget_level(flight, dmin, dmax)
        hotel, act = edu_prices(budget, rnd)
        did = slugify(f'{row["city"]}-{row["country"]}')
        dests.append({"id": did, "name": row["city"],
                      "nameRu": CITY_RU.get(row["city"], row["city"]), "country": row["country"],
                      "countryRu": COUNTRY_RU.get(row["country"], row["country"]), "region": row["region"],
                      "regionRu": REGION_RU.get(row["region"], row["region"]),
                      "lat": round(float(row["latitude"]), 3), "lng": round(float(row["longitude"]), 3),
                      "ratings": ratings, "budget": budget, "daysMin": dmin, "daysMax": dmax, "temps": temps,
                      "flight": flight, "hotelNight": hotel, "activities": act,
                      "short": "", "photo": PHOTOS.get(did)})
        dests[-1]["short"] = short_ru(dests[-1])
    log(3, f"разобраны температуры и оценки, осталось {len(dests)} направлений")
    log(8, "учебные цены и краткие описания на русском добавлены")
    dests.sort(key=lambda d: -sum(v or 0 for v in d["ratings"].values()))
    dests = dests[:a.limit]
    log(7, f"оставлено {len(dests)} направлений")
    out = Path(a.out)
    out.mkdir(exist_ok=True)
    (out / "destinations.json").write_text(json.dumps(dests, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    (out / "regions.json").write_text(json.dumps(build_regions(dests, False), ensure_ascii=False, indent=1), encoding="utf-8")
    log(9, "файлы data/destinations.json и data/regions.json сохранены")


if __name__ == "__main__":
    main()
