"""Проверка data/destinations.json и data/regions.json на согласованность со скриптом prepare_data.py.

Запуск из корня проекта:  python scripts/check_data.py
Скрипт ничего не меняет и завершается с ошибкой, если находит расхождения.
"""
import json, sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import prepare_data as P

ROOT = Path(__file__).resolve().parent.parent
dests = json.loads((ROOT / "data" / "destinations.json").read_text(encoding="utf-8"))
regions = json.loads((ROOT / "data" / "regions.json").read_text(encoding="utf-8"))
errors = []


def bad(d, msg):
    errors.append(f"{d['id']}: {msg}")


ids = [d["id"] for d in dests]
if len(ids) != len(set(ids)):
    errors.append("идентификаторы направлений повторяются")
for d in dests:
    if len(d["temps"]) != 12:
        bad(d, "температур не 12")
    for k in P.RATING_KEYS:
        v = d["ratings"].get(k)
        if v is not None and not 0 <= v <= 5:
            bad(d, f"оценка {k} вне шкалы 0-5")
    if P.budget_level(d["flight"], d["daysMin"], d["daysMax"]) != d["budget"]:
        bad(d, "уровень бюджета не совпадает с формулой")
    lo, hi = P.HOTEL_BY_BUDGET[d["budget"]] * .85, P.HOTEL_BY_BUDGET[d["budget"]] * 1.2
    if not lo - 5 <= d["hotelNight"] <= hi + 5:
        bad(d, f"проживание {d['hotelNight']} вне диапазона для уровня {d['budget']}")
    lo, hi = P.ACTIVITY_BY_BUDGET[d["budget"]] * .8, P.ACTIVITY_BY_BUDGET[d["budget"]] * 1.3
    if not lo - 5 <= d["activities"] <= hi + 5:
        bad(d, f"активности {d['activities']} вне диапазона для уровня {d['budget']}")
    if d["short"] != P.short_ru(d):
        bad(d, "поле short не совпадает с шаблоном скрипта")
    if d["photo"] and not (ROOT / d["photo"]).exists():
        bad(d, f"нет файла {d['photo']}")
if regions["totals"]["destinations"] != len(dests):
    errors.append("число направлений в regions.json не совпадает с destinations.json")
size = (ROOT / "data" / "destinations.json").stat().st_size
if size > 3 * 1024 * 1024:
    errors.append(f"destinations.json весит {size} байт, больше 3 МБ")

print(f"Проверено направлений: {len(dests)}, найдено расхождений: {len(errors)}")
for e in errors[:20]:
    print(" -", e)
if len(errors) > 20:
    print(f" ... и ещё {len(errors) - 20}")
sys.exit(1 if errors else 0)
