"""Call history (CALL#) for the store admin UI."""

from __future__ import annotations

from datetime import datetime, timezone
from typing import Any

from boto3.dynamodb.conditions import Key

from booking.db import BookingStore


def _utc_now_iso() -> str:
    return datetime.now(timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")


def put_call(
    store: BookingStore,
    *,
    tenant_id: str,
    call_id: str,
    channel: str = "webrtc",
    result: str = "reserved",
    started_at: str | None = None,
    ended_at: str | None = None,
    duration_sec: int | None = None,
    caller_number: str | None = None,
    called_number: str | None = None,
    reservation_id: str | None = None,
    transferred: bool = False,
    summary: str = "",
) -> dict[str, Any]:
    started = started_at or _utc_now_iso()
    ended = ended_at or started
    item: dict[str, Any] = {
        "PK": f"TENANT#{tenant_id}",
        "SK": f"CALL#START#{started}#CALLID#{call_id}",
        "entityType": "CALL",
        "tenantId": tenant_id,
        "callId": call_id,
        "channel": channel,
        "direction": "inbound",
        "startedAt": started,
        "endedAt": ended,
        "transferred": transferred,
        "result": result,
        "GSI1PK": f"CALLID#{call_id}",
        "GSI1SK": f"TENANT#{tenant_id}",
    }
    if duration_sec is not None:
        item["durationSec"] = int(duration_sec)
    if caller_number:
        item["callerNumber"] = caller_number
    if called_number:
        item["calledNumber"] = called_number
    if reservation_id:
        item["reservationId"] = reservation_id
    if summary:
        item["summary"] = summary
    store.put_item(item)
    return item


def list_calls(
    store: BookingStore,
    *,
    tenant_id: str,
    limit: int = 50,
) -> dict[str, Any]:
    profile = store.get_profile(tenant_id)
    if not profile:
        return {"status": "not_found", "tenantId": tenant_id, "reason": "tenant_not_found"}

    items: list[dict] = []
    kwargs: dict[str, Any] = {
        "KeyConditionExpression": Key("PK").eq(f"TENANT#{tenant_id}")
        & Key("SK").begins_with("CALL#START#"),
        "ScanIndexForward": False,
        "Limit": max(1, min(int(limit), 100)),
    }
    while True:
        resp = store.table.query(**kwargs)
        items.extend(resp.get("Items", []))
        if len(items) >= limit or not resp.get("LastEvaluatedKey"):
            break
        kwargs["ExclusiveStartKey"] = resp["LastEvaluatedKey"]
        kwargs["Limit"] = limit - len(items)

    calls = [_public_call(i) for i in items[:limit]]
    return {
        "status": "ok",
        "tenantId": tenant_id,
        "count": len(calls),
        "calls": calls,
    }


def _public_call(item: dict) -> dict[str, Any]:
    return {
        "callId": item.get("callId", ""),
        "channel": item.get("channel", ""),
        "direction": item.get("direction", "inbound"),
        "startedAt": item.get("startedAt", ""),
        "endedAt": item.get("endedAt", ""),
        "durationSec": int(item.get("durationSec") or 0),
        "callerNumber": item.get("callerNumber") or "",
        "calledNumber": item.get("calledNumber") or "",
        "result": item.get("result", ""),
        "transferred": bool(item.get("transferred")),
        "reservationId": item.get("reservationId") or "",
        "summary": item.get("summary") or "",
    }
