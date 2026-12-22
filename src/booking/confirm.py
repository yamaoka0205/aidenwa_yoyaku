"""Confirm a reservation with TransactWriteItems (RES + SLOT)."""

from __future__ import annotations

from dataclasses import asdict, dataclass
from datetime import datetime
from typing import Any
from zoneinfo import ZoneInfo

from botocore.exceptions import ClientError

from booking.availability import AvailabilityResult, check_availability
from booking.db import BookingStore, to_attr_map
from booking.ids import new_reservation_id
from booking.seating import SeatMove, duration_minutes
from booking.timeutil import (
    end_time,
    format_hhmm,
    format_hhmm_key,
    parse_date,
    parse_hhmm,
    slot_starts,
)


@dataclass
class ConfirmResult:
    status: str
    tenantId: str
    reservationId: str | None = None
    date: str | None = None
    startTime: str | None = None
    endTime: str | None = None
    partySize: int | None = None
    tableId: str | None = None
    capacity: int | None = None
    customerName: str | None = None
    customerPhone: str | None = None
    source: str | None = None
    reason: str | None = None
    standardDurationMin: int | None = None
    durationMin: int | None = None
    reassigned: list[dict[str, Any]] | None = None

    def to_dict(self) -> dict[str, Any]:
        return {k: v for k, v in asdict(self).items() if v is not None}


def _local_iso(date_s: str, time_s: str, tz_name: str) -> str:
    day = parse_date(date_s)
    t = parse_hhmm(time_s)
    dt = datetime(
        day.year,
        day.month,
        day.day,
        t.hour,
        t.minute,
        tzinfo=ZoneInfo(tz_name),
    )
    return dt.isoformat()


def _from_availability(av: AvailabilityResult, **extra: Any) -> ConfirmResult:
    return ConfirmResult(
        status=av.status,
        tenantId=av.tenantId,
        date=av.date,
        startTime=av.startTime,
        endTime=av.endTime,
        partySize=av.partySize,
        tableId=av.tableId,
        capacity=av.capacity,
        reason=av.reason,
        standardDurationMin=av.standardDurationMin,
        durationMin=av.durationMin,
        reassigned=av.reassigned,
        **extra,
    )


def _slot_item(
    tenant_id: str,
    table_id: str,
    date_s: str,
    slot_t,
    reservation_id: str,
) -> dict[str, Any]:
    time_key = format_hhmm_key(slot_t)
    return {
        "PK": f"TENANT#{tenant_id}",
        "SK": f"SLOT#TABLE#{table_id}#DATE#{date_s}#TIME#{time_key}",
        "entityType": "SLOT",
        "tenantId": tenant_id,
        "tableId": table_id,
        "date": date_s,
        "slotStart": format_hhmm(slot_t),
        "reservationId": reservation_id,
        "status": "confirmed",
    }


def _move_items(
    store: BookingStore,
    *,
    tenant_id: str,
    date_s: str,
    slot_min: int,
    move: SeatMove,
    now: str,
) -> list[dict[str, Any]]:
    items: list[dict[str, Any]] = []
    items.append(
        {
            "Update": {
                "TableName": store.table_name,
                "Key": to_attr_map({"PK": f"TENANT#{tenant_id}", "SK": move.sk}),
                "UpdateExpression": "SET tableId = :new, updatedAt = :now",
                "ConditionExpression": "reservationId = :rid AND tableId = :old",
                "ExpressionAttributeValues": to_attr_map(
                    {
                        ":new": move.to_table_id,
                        ":now": now,
                        ":rid": move.reservation_id,
                        ":old": move.from_table_id,
                    }
                ),
            }
        }
    )
    duration = duration_minutes(move.start_time, move.end_time)
    start = parse_hhmm(move.start_time)
    for slot_t in slot_starts(start, duration, slot_min):
        time_key = format_hhmm_key(slot_t)
        old_sk = f"SLOT#TABLE#{move.from_table_id}#DATE#{date_s}#TIME#{time_key}"
        items.append(
            {
                "Delete": {
                    "TableName": store.table_name,
                    "Key": to_attr_map({"PK": f"TENANT#{tenant_id}", "SK": old_sk}),
                    "ConditionExpression": "reservationId = :rid",
                    "ExpressionAttributeValues": to_attr_map({":rid": move.reservation_id}),
                }
            }
        )
        items.append(
            {
                "Put": {
                    "TableName": store.table_name,
                    "Item": to_attr_map(
                        _slot_item(tenant_id, move.to_table_id, date_s, slot_t, move.reservation_id)
                    ),
                    "ConditionExpression": "attribute_not_exists(PK) AND attribute_not_exists(SK)",
                }
            }
        )
    return items


def confirm_reservation(
    store: BookingStore,
    *,
    tenant_id: str,
    date_s: str,
    start_time_s: str,
    party_size: int,
    customer_name: str,
    customer_phone: str | None = None,
    source: str = "manual",
    call_id: str | None = None,
    preferred_table_id: str | None = None,
    duration_min: int | None = None,
) -> ConfirmResult:
    if not customer_name or not str(customer_name).strip():
        return ConfirmResult(
            status="invalid_request",
            tenantId=tenant_id,
            reason="customer_name_required",
        )

    av = check_availability(
        store,
        tenant_id=tenant_id,
        date_s=date_s,
        start_time_s=start_time_s,
        party_size=party_size,
        duration_min=duration_min,
        source=source,
        preferred_table_id=preferred_table_id,
    )
    if av.status == "short_stay_available" and duration_min is None:
        return _from_availability(av)
    if av.status != "available" or av.plan is None:
        return _from_availability(av)

    profile = store.get_profile(tenant_id)
    assert profile is not None
    duration = int(av.durationMin or profile["standardDurationMin"])
    slot_min = int(profile["reservationSlotMin"])
    tz_name = profile.get("timezone") or "Asia/Tokyo"

    start = parse_hhmm(start_time_s)
    end = end_time(start, duration)
    end_s = format_hhmm(end)
    needed = slot_starts(start, duration, slot_min)
    start_key = format_hhmm_key(start)
    now = datetime.now(ZoneInfo("UTC")).replace(microsecond=0).isoformat().replace(
        "+00:00", "Z"
    )

    table_id = av.plan.table_id
    reservation_id = new_reservation_id()
    res_sk = f"RES#DATE#{date_s}#START#{start_key}#RESID#{reservation_id}"
    reservation = {
        "PK": f"TENANT#{tenant_id}",
        "SK": res_sk,
        "entityType": "RESERVATION",
        "tenantId": tenant_id,
        "reservationId": reservation_id,
        "date": date_s,
        "startTime": start_time_s,
        "endTime": end_s,
        "startAt": _local_iso(date_s, start_time_s, tz_name),
        "endAt": _local_iso(date_s, end_s, tz_name),
        "partySize": party_size,
        "customerName": customer_name.strip(),
        "tableId": table_id,
        "status": "confirmed",
        "source": source,
        "createdAt": now,
        "updatedAt": now,
        "GSI1PK": f"RESID#{reservation_id}",
        "GSI1SK": f"TENANT#{tenant_id}",
    }
    if customer_phone:
        reservation["customerPhone"] = customer_phone
    if call_id:
        reservation["callId"] = call_id

    transact_items: list[dict[str, Any]] = [
        {
            "Put": {
                "TableName": store.table_name,
                "Item": to_attr_map(reservation),
                "ConditionExpression": "attribute_not_exists(PK) AND attribute_not_exists(SK)",
            }
        }
    ]
    for move in av.plan.moves:
        transact_items.extend(
            _move_items(
                store,
                tenant_id=tenant_id,
                date_s=date_s,
                slot_min=slot_min,
                move=move,
                now=now,
            )
        )
    for slot_t in needed:
        transact_items.append(
            {
                "Put": {
                    "TableName": store.table_name,
                    "Item": to_attr_map(_slot_item(tenant_id, table_id, date_s, slot_t, reservation_id)),
                    "ConditionExpression": "attribute_not_exists(PK) AND attribute_not_exists(SK)",
                }
            }
        )

    if len(transact_items) > 100:
        return ConfirmResult(
            status="full",
            tenantId=tenant_id,
            date=date_s,
            startTime=start_time_s,
            endTime=end_s,
            partySize=party_size,
            reason="reassignment_too_large",
            standardDurationMin=int(profile["standardDurationMin"]),
            durationMin=duration,
        )

    try:
        store.client.transact_write_items(TransactItems=transact_items)
    except ClientError as exc:
        if exc.response["Error"]["Code"] != "TransactionCanceledException":
            raise
        return ConfirmResult(
            status="full",
            tenantId=tenant_id,
            date=date_s,
            startTime=start_time_s,
            endTime=end_s,
            partySize=party_size,
            capacity=av.capacity,
            reason="transaction_conflict",
            standardDurationMin=int(profile["standardDurationMin"]),
            durationMin=duration,
        )

    if call_id:
        from booking.calls import put_call

        put_call(
            store,
            tenant_id=tenant_id,
            call_id=str(call_id),
            channel="webrtc" if source == "ai_phone" else "pstn",
            result="reserved",
            reservation_id=reservation_id,
            summary=f"{customer_name.strip()} / {party_size}名 / {date_s} {start_time_s}",
        )
    return ConfirmResult(
        status="confirmed",
        tenantId=tenant_id,
        reservationId=reservation_id,
        date=date_s,
        startTime=start_time_s,
        endTime=end_s,
        partySize=party_size,
        tableId=table_id,
        capacity=av.capacity,
        customerName=customer_name.strip(),
        customerPhone=customer_phone,
        source=source,
        standardDurationMin=int(profile["standardDurationMin"]),
        durationMin=duration,
        reassigned=[move.to_dict() for move in av.plan.moves] or None,
    )
