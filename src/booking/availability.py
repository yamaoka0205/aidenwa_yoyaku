"""Check availability for a tenant/date/time/party size."""

from __future__ import annotations

from dataclasses import asdict, dataclass, field
from datetime import datetime
from typing import Any

from booking.db import BookingStore
from booking.party import required_capacity
from booking.policy import (
    max_starts_per_30_min,
    min_duration_min,
    short_stay_enabled,
    walk_in_reserve_tables,
)
from booking.seating import SeatPlan, load_bookings, pacing_ok, plan_seating
from booking.timeutil import (
    dow_key,
    end_time,
    format_hhmm,
    is_aligned,
    local_now,
    parse_date,
    parse_hhmm,
)


@dataclass
class AvailabilityResult:
    status: str
    tenantId: str
    date: str | None = None
    startTime: str | None = None
    endTime: str | None = None
    partySize: int | None = None
    tableId: str | None = None
    capacity: int | None = None
    candidateTableIds: list[str] | None = None
    reason: str | None = None
    standardDurationMin: int | None = None
    durationMin: int | None = None
    reassigned: list[dict[str, Any]] | None = None
    plan: SeatPlan | None = field(default=None, repr=False, compare=False)

    def to_dict(self) -> dict[str, Any]:
        data = asdict(self)
        data.pop("plan", None)
        return {k: v for k, v in data.items() if v is not None}


def _staff_source(source: str | None) -> bool:
    return (source or "ai_phone") == "manual"


def check_availability(
    store: BookingStore,
    *,
    tenant_id: str,
    date_s: str,
    start_time_s: str,
    party_size: int,
    duration_min: int | None = None,
    source: str = "ai_phone",
    preferred_table_id: str | None = None,
    now: datetime | None = None,
) -> AvailabilityResult:
    profile = store.get_profile(tenant_id)
    if not profile or profile.get("status") != "active":
        return AvailabilityResult(
            status="not_found",
            tenantId=tenant_id,
            reason="tenant_not_found_or_inactive",
        )

    standard_duration = int(profile["standardDurationMin"])
    slot_min = int(profile["reservationSlotMin"])
    tz_name = profile.get("timezone") or "Asia/Tokyo"
    tables = store.list_tables(tenant_id)

    try:
        day = parse_date(date_s)
        start = parse_hhmm(start_time_s)
    except ValueError:
        return AvailabilityResult(
            status="invalid_request",
            tenantId=tenant_id,
            reason="invalid_date_or_time",
        )

    if party_size < 1:
        return AvailabilityResult(
            status="invalid_request",
            tenantId=tenant_id,
            reason="invalid_party_size",
        )

    if required_capacity(party_size) is None:
        return AvailabilityResult(
            status="human_handoff",
            tenantId=tenant_id,
            date=date_s,
            startTime=start_time_s,
            partySize=party_size,
            reason="party_size_requires_human",
            standardDurationMin=standard_duration,
        )

    if not is_aligned(start, slot_min):
        return AvailabilityResult(
            status="invalid_slot",
            tenantId=tenant_id,
            date=date_s,
            startTime=start_time_s,
            partySize=party_size,
            reason=f"start_must_align_to_{slot_min}_min",
            standardDurationMin=standard_duration,
        )

    requested_duration = standard_duration if duration_min is None else int(duration_min)
    min_duration = min_duration_min(profile, standard_duration, slot_min)
    if requested_duration <= 0 or requested_duration % slot_min != 0:
        return AvailabilityResult(
            status="invalid_request",
            tenantId=tenant_id,
            date=date_s,
            startTime=start_time_s,
            partySize=party_size,
            reason="invalid_duration",
            standardDurationMin=standard_duration,
        )
    if requested_duration > standard_duration:
        return AvailabilityResult(
            status="invalid_request",
            tenantId=tenant_id,
            reason="duration_exceeds_standard",
            standardDurationMin=standard_duration,
        )
    if requested_duration < standard_duration:
        if not short_stay_enabled(profile) or requested_duration < min_duration:
            return AvailabilityResult(
                status="invalid_request",
                tenantId=tenant_id,
                date=date_s,
                startTime=start_time_s,
                partySize=party_size,
                reason="short_stay_not_allowed",
                standardDurationMin=standard_duration,
                durationMin=requested_duration,
            )

    hours = store.get_hours(tenant_id, dow_key(day))
    if not hours:
        return AvailabilityResult(
            status="closed",
            tenantId=tenant_id,
            date=date_s,
            startTime=start_time_s,
            partySize=party_size,
            reason="hours_not_configured",
            standardDurationMin=standard_duration,
        )
    if hours.get("isClosed"):
        return AvailabilityResult(
            status="closed",
            tenantId=tenant_id,
            date=date_s,
            startTime=start_time_s,
            partySize=party_size,
            reason="closed_day",
            standardDurationMin=standard_duration,
        )

    open_t = parse_hhmm(hours["openTime"])
    close_t = parse_hhmm(hours["closeTime"])
    last_start_s = hours.get("lastStartTime")
    if last_start_s:
        last_start = parse_hhmm(last_start_s)
    else:
        close_minutes = close_t.hour * 60 + close_t.minute
        last_minutes = close_minutes - standard_duration
        if last_minutes < 0:
            return AvailabilityResult(
                status="closed",
                tenantId=tenant_id,
                date=date_s,
                startTime=start_time_s,
                partySize=party_size,
                reason="invalid_hours_vs_duration",
                standardDurationMin=standard_duration,
            )
        last_start = parse_hhmm(f"{last_minutes // 60:02d}:{last_minutes % 60:02d}")

    end = end_time(start, requested_duration)
    if start < open_t or start > last_start:
        return AvailabilityResult(
            status="outside_hours",
            tenantId=tenant_id,
            date=date_s,
            startTime=start_time_s,
            endTime=format_hhmm(end),
            partySize=party_size,
            reason="outside_open_or_last_start",
            standardDurationMin=standard_duration,
            durationMin=requested_duration,
        )
    if end > close_t:
        return AvailabilityResult(
            status="outside_hours",
            tenantId=tenant_id,
            date=date_s,
            startTime=start_time_s,
            endTime=format_hhmm(end),
            partySize=party_size,
            reason="end_after_close",
            standardDurationMin=standard_duration,
            durationMin=requested_duration,
        )

    bookings = load_bookings(store.list_reservations_for_date(tenant_id, date_s), date_s)
    staff = _staff_source(source)
    start_minutes = start.hour * 60 + start.minute
    if not staff and not pacing_ok(bookings, start_minutes, max_starts_per_30_min(profile)):
        return AvailabilityResult(
            status="full",
            tenantId=tenant_id,
            date=date_s,
            startTime=start_time_s,
            endTime=format_hhmm(end_time(start, standard_duration)),
            partySize=party_size,
            candidateTableIds=[],
            reason="pacing_limit",
            standardDurationMin=standard_duration,
            durationMin=requested_duration,
        )

    clock = now or local_now(tz_name)
    reserve = walk_in_reserve_tables(profile, tables)

    def find_plan(duration: int) -> SeatPlan | None:
        return plan_seating(
            tables=tables,
            bookings=bookings,
            party_size=party_size,
            start=start,
            end=end_time(start, duration),
            slot_min=slot_min,
            date_s=date_s,
            tz_name=tz_name,
            now=clock,
            preferred_table_id=preferred_table_id,
            enforce_walk_in=not staff,
            walk_in_reserve=reserve,
        )

    plan = find_plan(requested_duration)
    if plan:
        return _available_result(
            tenant_id=tenant_id,
            date_s=date_s,
            start_time_s=start_time_s,
            start=start,
            party_size=party_size,
            duration=requested_duration,
            standard_duration=standard_duration,
            plan=plan,
            status="available",
        )

    if duration_min is None and short_stay_enabled(profile) and min_duration < standard_duration:
        offered = standard_duration - slot_min
        while offered >= min_duration:
            short_plan = find_plan(offered)
            if short_plan:
                return _available_result(
                    tenant_id=tenant_id,
                    date_s=date_s,
                    start_time_s=start_time_s,
                    start=start,
                    party_size=party_size,
                    duration=offered,
                    standard_duration=standard_duration,
                    plan=short_plan,
                    status="short_stay_available",
                    reason="short_stay_offer",
                )
            offered -= slot_min

    return AvailabilityResult(
        status="full",
        tenantId=tenant_id,
        date=date_s,
        startTime=start_time_s,
        endTime=format_hhmm(end_time(start, requested_duration)),
        partySize=party_size,
        candidateTableIds=[],
        reason="no_free_tables",
        standardDurationMin=standard_duration,
        durationMin=requested_duration,
    )


def _available_result(
    *,
    tenant_id: str,
    date_s: str,
    start_time_s: str,
    start,
    party_size: int,
    duration: int,
    standard_duration: int,
    plan: SeatPlan,
    status: str,
    reason: str | None = None,
) -> AvailabilityResult:
    return AvailabilityResult(
        status=status,
        tenantId=tenant_id,
        date=date_s,
        startTime=start_time_s,
        endTime=format_hhmm(end_time(start, duration)),
        partySize=party_size,
        tableId=plan.table_id,
        capacity=plan.capacity,
        candidateTableIds=plan.candidate_table_ids,
        reason=reason,
        standardDurationMin=standard_duration,
        durationMin=duration,
        reassigned=[move.to_dict() for move in plan.moves] or None,
        plan=plan,
    )
