"""Choose a table, reassigning not-yet-started reservations when that frees a seat."""

from __future__ import annotations

from dataclasses import dataclass, field
from datetime import datetime, time
from typing import Any
from zoneinfo import ZoneInfo

from booking.party import table_fits
from booking.timeutil import format_hhmm, minutes_between, parse_date, parse_hhmm


MAX_MOVES = 4


@dataclass
class SeatMove:
    reservation_id: str
    from_table_id: str
    to_table_id: str
    start_time: str
    end_time: str
    party_size: int
    sk: str

    def to_dict(self) -> dict[str, Any]:
        return {
            "reservationId": self.reservation_id,
            "fromTableId": self.from_table_id,
            "toTableId": self.to_table_id,
            "startTime": self.start_time,
            "endTime": self.end_time,
        }


@dataclass
class SeatPlan:
    table_id: str
    capacity: int
    moves: list[SeatMove] = field(default_factory=list)
    candidate_table_ids: list[str] = field(default_factory=list)


def _minutes(value: time | str) -> int:
    t = parse_hhmm(value) if isinstance(value, str) else value
    return t.hour * 60 + t.minute


def _overlaps(start_a: int, end_a: int, start_b: int, end_b: int) -> bool:
    return start_a < end_b and start_b < end_a


def _reservation_sk(item: dict, date_s: str) -> str:
    sk = str(item.get("SK") or "")
    if sk:
        return sk
    start_key = str(item.get("startTime") or "").replace(":", "")
    return f"RES#DATE#{date_s}#START#{start_key}#RESID#{item.get('reservationId')}"


def load_bookings(items: list[dict], date_s: str) -> list[dict]:
    bookings: list[dict] = []
    for item in items:
        if item.get("status") == "cancelled":
            continue
        table_id = item.get("tableId")
        if not table_id or not item.get("startTime") or not item.get("endTime"):
            continue
        bookings.append(
            {
                "reservationId": str(item.get("reservationId") or ""),
                "tableId": str(table_id),
                "start": _minutes(str(item["startTime"])),
                "end": _minutes(str(item["endTime"])),
                "startTime": str(item["startTime"]),
                "endTime": str(item["endTime"]),
                "partySize": int(item.get("partySize") or 0),
                "sk": _reservation_sk(item, date_s),
            }
        )
    return bookings


def is_movable(booking: dict, date_s: str, tz_name: str, now: datetime) -> bool:
    day = parse_date(date_s)
    start = parse_hhmm(booking["startTime"])
    start_at = datetime(day.year, day.month, day.day, start.hour, start.minute, tzinfo=ZoneInfo(tz_name))
    if now.tzinfo is None:
        now = now.replace(tzinfo=ZoneInfo(tz_name))
    return start_at > now.astimezone(ZoneInfo(tz_name))


def _table_sort_key(table: dict) -> tuple[int, int, str]:
    return (int(table.get("capacity") or 0), int(table.get("sortOrder") or 0), str(table.get("tableId") or ""))


def fitting_tables(tables: list[dict], party_size: int) -> list[dict]:
    fitted = [t for t in tables if t.get("active", True) and table_fits(int(t.get("capacity") or 0), party_size)]
    fitted.sort(key=_table_sort_key)
    return fitted


def _assigned_table(booking: dict, assignment: dict[str, str]) -> str:
    return assignment.get(booking["reservationId"], booking["tableId"])


def _table_free(
    table_id: str,
    start: int,
    end: int,
    bookings: list[dict],
    assignment: dict[str, str],
    ignore_ids: set[str] | None = None,
) -> bool:
    ignore_ids = ignore_ids or set()
    for booking in bookings:
        if booking["reservationId"] in ignore_ids:
            continue
        if _assigned_table(booking, assignment) != table_id:
            continue
        if _overlaps(start, end, booking["start"], booking["end"]):
            return False
    return True


def occupied_table_count(
    bookings: list[dict],
    assignment: dict[str, str],
    slot_start: int,
    slot_end: int,
    extra_table_id: str | None = None,
    extra_start: int | None = None,
    extra_end: int | None = None,
) -> int:
    occupied: set[str] = set()
    for booking in bookings:
        if _overlaps(slot_start, slot_end, booking["start"], booking["end"]):
            occupied.add(_assigned_table(booking, assignment))
    if (
        extra_table_id
        and extra_start is not None
        and extra_end is not None
        and _overlaps(slot_start, slot_end, extra_start, extra_end)
    ):
        occupied.add(extra_table_id)
    return len(occupied)


def walk_in_ok(
    bookings: list[dict],
    assignment: dict[str, str],
    *,
    table_id: str,
    start: int,
    end: int,
    slot_min: int,
    active_count: int,
    reserve: int,
) -> bool:
    limit = active_count - reserve
    if limit < 1:
        return False
    cursor = start
    while cursor < end:
        if (
            occupied_table_count(
                bookings,
                assignment,
                cursor,
                min(cursor + slot_min, end),
                extra_table_id=table_id,
                extra_start=start,
                extra_end=end,
            )
            > limit
        ):
            return False
        cursor += slot_min
    return True


def pacing_ok(bookings: list[dict], start: int, cap: int) -> bool:
    if cap <= 0:
        return True
    bucket = start // 30
    count = sum(1 for booking in bookings if booking["start"] // 30 == bucket)
    return count < cap


def _relocate_blockers(
    blockers: list[dict],
    target_table_id: str,
    tables: list[dict],
    bookings: list[dict],
) -> dict[str, str] | None:
    assignment: dict[str, str] = {}

    def place(index: int) -> bool:
        if index >= len(blockers):
            return True
        blocker = blockers[index]
        for table in fitting_tables(tables, blocker["partySize"]):
            dest = str(table["tableId"])
            if dest == target_table_id:
                continue
            if not _table_free(dest, blocker["start"], blocker["end"], bookings, assignment):
                continue
            assignment[blocker["reservationId"]] = dest
            if place(index + 1):
                return True
            assignment.pop(blocker["reservationId"], None)
        return False

    if place(0):
        return assignment
    return None


def plan_seating(
    *,
    tables: list[dict],
    bookings: list[dict],
    party_size: int,
    start: time,
    end: time,
    slot_min: int,
    date_s: str,
    tz_name: str,
    now: datetime,
    preferred_table_id: str | None = None,
    enforce_walk_in: bool = False,
    walk_in_reserve: int = 0,
) -> SeatPlan | None:
    start_m = _minutes(start)
    end_m = _minutes(end)
    active = [t for t in tables if t.get("active", True)]
    candidates = fitting_tables(active, party_size)
    if not candidates:
        return None

    by_id = {str(t["tableId"]): t for t in active}
    ordered_ids = [str(t["tableId"]) for t in candidates]
    if preferred_table_id and preferred_table_id in by_id and table_fits(
        int(by_id[preferred_table_id].get("capacity") or 0), party_size
    ):
        ordered_ids = [preferred_table_id] + [tid for tid in ordered_ids if tid != preferred_table_id]

    def try_table(table_id: str, move_budget: int) -> SeatPlan | None:
        blockers = [
            booking
            for booking in bookings
            if booking["tableId"] == table_id and _overlaps(start_m, end_m, booking["start"], booking["end"])
        ]
        if any(not is_movable(booking, date_s, tz_name, now) for booking in blockers):
            return None
        if len(blockers) > move_budget:
            return None
        assignment: dict[str, str] = {}
        if blockers:
            relocated = _relocate_blockers(blockers, table_id, active, bookings)
            if relocated is None:
                return None
            assignment = relocated
        if not _table_free(table_id, start_m, end_m, bookings, assignment):
            return None
        if enforce_walk_in and not walk_in_ok(
            bookings,
            assignment,
            table_id=table_id,
            start=start_m,
            end=end_m,
            slot_min=slot_min,
            active_count=len(active),
            reserve=walk_in_reserve,
        ):
            return None
        moves = [
            SeatMove(
                reservation_id=blocker["reservationId"],
                from_table_id=blocker["tableId"],
                to_table_id=assignment[blocker["reservationId"]],
                start_time=blocker["startTime"],
                end_time=blocker["endTime"],
                party_size=blocker["partySize"],
                sk=blocker["sk"],
            )
            for blocker in blockers
        ]
        table = by_id[table_id]
        return SeatPlan(
            table_id=table_id,
            capacity=int(table.get("capacity") or 0),
            moves=moves,
            candidate_table_ids=[table_id],
        )

    search_ids = ordered_ids
    if preferred_table_id and preferred_table_id in ordered_ids:
        for budget in range(0, MAX_MOVES + 1):
            plan = try_table(preferred_table_id, budget)
            if plan:
                plan.candidate_table_ids = [preferred_table_id]
                return plan
        search_ids = [tid for tid in ordered_ids if tid != preferred_table_id]

    best: SeatPlan | None = None
    zero_move_ids: list[str] = []
    for budget in range(0, MAX_MOVES + 1):
        found: list[SeatPlan] = []
        for table_id in search_ids:
            plan = try_table(table_id, budget)
            if plan and len(plan.moves) <= budget:
                found.append(plan)
                if budget == 0:
                    zero_move_ids.append(table_id)
        if found:
            found.sort(key=lambda p: (len(p.moves), _table_sort_key(by_id[p.table_id])))
            best = found[0]
            best.candidate_table_ids = zero_move_ids or [best.table_id]
            return best
    return best


def duration_minutes(start_s: str, end_s: str) -> int:
    return minutes_between(parse_hhmm(start_s), parse_hhmm(end_s))


def slot_time_keys(start_s: str, end_s: str, slot_min: int) -> list[str]:
    start = parse_hhmm(start_s)
    duration = duration_minutes(start_s, end_s)
    from booking.timeutil import slot_starts, format_hhmm_key

    return [format_hhmm_key(slot) for slot in slot_starts(start, duration, slot_min)]


def format_end(start: time, duration_min: int) -> str:
    from booking.timeutil import end_time

    return format_hhmm(end_time(start, duration_min))
