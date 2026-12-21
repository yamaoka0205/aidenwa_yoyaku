"""Store booking policy with defaults for older profiles."""

from __future__ import annotations

from typing import Any


DEFAULT_MIN_DURATION_MIN = 45
ALLOWED_MIN_DURATIONS = {30, 45, 60}


def active_tables(tables: list[dict]) -> list[dict]:
    return [t for t in tables if t.get("active", True)]


def walk_in_reserve_tables(profile: dict, tables: list[dict]) -> int:
    active = active_tables(tables)
    if profile.get("walkInReserveTables") is not None and profile.get("walkInReserveTables") != "":
        reserve = int(profile["walkInReserveTables"])
    else:
        # Older stores marked walk-in tables with aiBookable=false.
        reserve = sum(1 for t in active if not t.get("aiBookable"))
    if reserve < 0:
        return 0
    return min(reserve, len(active))


def max_starts_per_30_min(profile: dict) -> int:
    raw = profile.get("maxStartsPer30Min")
    if raw is None or raw == "":
        return 0
    value = int(raw)
    return max(0, value)


def short_stay_enabled(profile: dict) -> bool:
    return bool(profile.get("shortStayEnabled", False))


def min_duration_min(profile: dict, standard_duration: int, slot_min: int) -> int:
    raw = profile.get("minDurationMin")
    value = int(raw) if raw not in (None, "") else DEFAULT_MIN_DURATION_MIN
    if slot_min > 0 and value % slot_min != 0:
        value = max(slot_min, (value // slot_min) * slot_min)
    if value >= standard_duration:
        value = max(slot_min, standard_duration - slot_min)
    return max(slot_min, value)


def public_policy(profile: dict, tables: list[dict]) -> dict[str, Any]:
    duration = int(profile.get("standardDurationMin", 120))
    slot_min = int(profile.get("reservationSlotMin", 15))
    return {
        "walkInReserveTables": walk_in_reserve_tables(profile, tables),
        "maxStartsPer30Min": max_starts_per_30_min(profile),
        "shortStayEnabled": short_stay_enabled(profile),
        "minDurationMin": min_duration_min(profile, duration, slot_min),
    }
