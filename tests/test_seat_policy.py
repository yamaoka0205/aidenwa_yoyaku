"""Seat-guarantee availability: fit, walk-in reserve, pacing, short stay, reassignment."""

from __future__ import annotations

import sys
from datetime import datetime
from pathlib import Path
from zoneinfo import ZoneInfo

from boto3.dynamodb.types import TypeDeserializer

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "src"))

from booking.availability import check_availability  # noqa: E402
from booking.confirm import confirm_reservation  # noqa: E402
from booking.party import required_capacity  # noqa: E402

DATE = "2026-12-25"  # Friday
NOW = datetime(2026, 12, 25, 12, 0, tzinfo=ZoneInfo("Asia/Tokyo"))
DESER = TypeDeserializer()


def _plain(value):
    return {k: DESER.deserialize(v) for k, v in value.items()}


class FakeClient:
    def __init__(self, store: "FakeStore"):
        self.store = store

    def transact_write_items(self, TransactItems):
        snapshot = dict(self.store.items)
        try:
            for action in TransactItems:
                if "Put" in action:
                    item = _plain(action["Put"]["Item"])
                    key = (item["PK"], item["SK"])
                    if key in snapshot and "attribute_not_exists" in action["Put"].get("ConditionExpression", ""):
                        raise _cancel()
                    snapshot[key] = item
                elif "Delete" in action:
                    key_item = _plain(action["Delete"]["Key"])
                    key = (key_item["PK"], key_item["SK"])
                    current = snapshot.get(key)
                    expected = _plain(action["Delete"].get("ExpressionAttributeValues") or {}).get(":rid")
                    if not current or current.get("reservationId") != expected:
                        raise _cancel()
                    snapshot.pop(key, None)
                elif "Update" in action:
                    key_item = _plain(action["Update"]["Key"])
                    key = (key_item["PK"], key_item["SK"])
                    current = snapshot.get(key)
                    values = _plain(action["Update"]["ExpressionAttributeValues"])
                    if (
                        not current
                        or current.get("reservationId") != values[":rid"]
                        or current.get("tableId") != values[":old"]
                    ):
                        raise _cancel()
                    updated = dict(current)
                    updated["tableId"] = values[":new"]
                    updated["updatedAt"] = values[":now"]
                    snapshot[key] = updated
        except Exception:
            raise
        self.store.items = snapshot


def _cancel():
    from botocore.exceptions import ClientError

    return ClientError(
        {"Error": {"Code": "TransactionCanceledException", "Message": "conflict"}},
        "TransactWriteItems",
    )


class FakeStore:
    table_name = "BookingApp"

    def __init__(self, *, tables, reservations=None, profile=None):
        self.profile = {
            "status": "active",
            "standardDurationMin": 90,
            "reservationSlotMin": 15,
            "timezone": "Asia/Tokyo",
            "walkInReserveTables": 0,
            "maxStartsPer30Min": 0,
            "shortStayEnabled": False,
            "minDurationMin": 45,
        }
        if profile:
            self.profile.update(profile)
        self.tables = tables
        self.reservations = reservations or []
        self.items: dict[tuple[str, str], dict] = {}
        self.client = FakeClient(self)
        for reservation in self.reservations:
            self._index_reservation(reservation)

    def _index_reservation(self, reservation: dict) -> None:
        start_key = reservation["startTime"].replace(":", "")
        sk = reservation.get("SK") or (
            f"RES#DATE#{reservation['date']}#START#{start_key}#RESID#{reservation['reservationId']}"
        )
        reservation["SK"] = sk
        reservation["PK"] = "TENANT#t_demo_001"
        self.items[("TENANT#t_demo_001", sk)] = reservation
        duration = _duration(reservation["startTime"], reservation["endTime"])
        for offset in range(0, duration, 15):
            minute = _minutes(reservation["startTime"]) + offset
            time_key = f"{minute // 60:02d}{minute % 60:02d}"
            slot_sk = f"SLOT#TABLE#{reservation['tableId']}#DATE#{reservation['date']}#TIME#{time_key}"
            self.items[("TENANT#t_demo_001", slot_sk)] = {
                "PK": "TENANT#t_demo_001",
                "SK": slot_sk,
                "reservationId": reservation["reservationId"],
                "tableId": reservation["tableId"],
            }

    def get_profile(self, tenant_id: str):
        return self.profile if tenant_id == "t_demo_001" else None

    def get_hours(self, tenant_id: str, dow: str):
        if dow != "fri":
            return None
        return {
            "openTime": "11:00",
            "closeTime": "22:00",
            "lastStartTime": "20:30",
            "isClosed": False,
        }

    def list_tables(self, tenant_id: str):
        return list(self.tables)

    def list_reservations_for_date(self, tenant_id: str, date_s: str):
        rows = []
        for item in self.items.values():
            if str(item.get("SK", "")).startswith(f"RES#DATE#{date_s}"):
                rows.append(item)
        if not rows:
            return [r for r in self.reservations if r.get("date") == date_s]
        return rows


def _minutes(hhmm: str) -> int:
    hour, minute = hhmm.split(":")
    return int(hour) * 60 + int(minute)


def _duration(start: str, end: str) -> int:
    return _minutes(end) - _minutes(start)


def _table(table_id: str, capacity: int, order: int, ai: bool = True) -> dict:
    return {
        "tableId": table_id,
        "label": table_id,
        "capacity": capacity,
        "aiBookable": ai,
        "active": True,
        "sortOrder": order,
    }


def _res(rid: str, table_id: str, start: str, end: str, party: int) -> dict:
    return {
        "reservationId": rid,
        "date": DATE,
        "startTime": start,
        "endTime": end,
        "partySize": party,
        "tableId": table_id,
        "status": "confirmed",
        "customerName": rid,
    }


def test_party_minimum_capacity():
    assert required_capacity(2) == 2
    assert required_capacity(4) == 4
    assert required_capacity(6) == 6
    assert required_capacity(7) is None


def test_two_guests_prefer_two_top():
    store = FakeStore(tables=[_table("T4-01", 4, 1), _table("T2-01", 2, 2)])
    result = check_availability(
        store,
        tenant_id="t_demo_001",
        date_s=DATE,
        start_time_s="18:00",
        party_size=2,
        source="manual",
        now=NOW,
    )
    assert result.status == "available"
    assert result.tableId == "T2-01"


def test_legacy_walk_in_tables_become_reserve_count():
    tables = [_table("T4-01", 4, 1, True), _table("T4-02", 4, 2, False)]
    store = FakeStore(
        tables=tables,
        reservations=[_res("r1", "T4-01", "18:00", "19:30", 2)],
        profile={"walkInReserveTables": None},
    )
    store.profile.pop("walkInReserveTables")
    phone = check_availability(
        store,
        tenant_id="t_demo_001",
        date_s=DATE,
        start_time_s="18:00",
        party_size=2,
        source="ai_phone",
        now=NOW,
    )
    staff = check_availability(
        store,
        tenant_id="t_demo_001",
        date_s=DATE,
        start_time_s="18:00",
        party_size=2,
        source="manual",
        now=NOW,
    )
    assert phone.status == "full"
    assert staff.status == "available"
    assert staff.tableId == "T4-02"


def test_pacing_limit_applies_to_phone_only():
    store = FakeStore(
        tables=[_table("T4-01", 4, 1), _table("T4-02", 4, 2)],
        reservations=[_res("r1", "T4-01", "18:00", "19:30", 2)],
        profile={"maxStartsPer30Min": 1},
    )
    phone = check_availability(
        store,
        tenant_id="t_demo_001",
        date_s=DATE,
        start_time_s="18:15",
        party_size=2,
        source="ai_phone",
        now=NOW,
    )
    staff = check_availability(
        store,
        tenant_id="t_demo_001",
        date_s=DATE,
        start_time_s="18:15",
        party_size=2,
        source="manual",
        now=NOW,
    )
    assert phone.status == "full"
    assert phone.reason == "pacing_limit"
    assert staff.status == "available"


def test_short_stay_is_offered_only_when_enabled():
    tables = [_table("T4-01", 4, 1)]
    reservations = [_res("r1", "T4-01", "19:00", "20:30", 2)]
    disabled = FakeStore(tables=tables, reservations=reservations, profile={"shortStayEnabled": False})
    enabled = FakeStore(
        tables=tables,
        reservations=reservations,
        profile={"shortStayEnabled": True, "minDurationMin": 45},
    )
    blocked = check_availability(
        disabled,
        tenant_id="t_demo_001",
        date_s=DATE,
        start_time_s="18:00",
        party_size=2,
        source="manual",
        now=NOW,
    )
    offered = check_availability(
        enabled,
        tenant_id="t_demo_001",
        date_s=DATE,
        start_time_s="18:00",
        party_size=2,
        source="manual",
        now=NOW,
    )
    assert blocked.status == "full"
    assert offered.status == "short_stay_available"
    assert offered.durationMin == 60
    assert offered.endTime == "19:00"


def test_reassignment_frees_a_table_without_changing_times():
    store = FakeStore(
        tables=[_table("T4-A", 4, 1), _table("T4-B", 4, 2)],
        reservations=[
            _res("early", "T4-A", "17:30", "19:00", 2),
            _res("late", "T4-B", "19:00", "20:30", 2),
        ],
    )
    result = check_availability(
        store,
        tenant_id="t_demo_001",
        date_s=DATE,
        start_time_s="18:00",
        party_size=2,
        source="manual",
        now=NOW,
    )
    assert result.status == "available"
    assert result.tableId == "T4-A"
    assert result.reassigned == [
        {
            "reservationId": "early",
            "fromTableId": "T4-A",
            "toTableId": "T4-B",
            "startTime": "17:30",
            "endTime": "19:00",
        }
    ]

    confirmed = confirm_reservation(
        store,
        tenant_id="t_demo_001",
        date_s=DATE,
        start_time_s="18:00",
        party_size=2,
        customer_name="スズキ",
        source="manual",
    )
    assert confirmed.status == "confirmed"
    moved = next(
        item
        for item in store.items.values()
        if item.get("reservationId") == "early" and str(item.get("SK", "")).startswith("RES#")
    )
    assert moved["tableId"] == "T4-B"
    assert moved["startTime"] == "17:30"
    assert ("TENANT#t_demo_001", "SLOT#TABLE#T4-B#DATE#2026-12-25#TIME#1730") in store.items
    assert ("TENANT#t_demo_001", "SLOT#TABLE#T4-A#DATE#2026-12-25#TIME#1730") not in store.items


def test_started_reservation_is_not_moved():
    store = FakeStore(
        tables=[_table("T4-A", 4, 1), _table("T4-B", 4, 2)],
        reservations=[
            _res("early", "T4-A", "17:30", "19:00", 2),
            _res("late", "T4-B", "19:00", "20:30", 2),
        ],
    )
    result = check_availability(
        store,
        tenant_id="t_demo_001",
        date_s=DATE,
        start_time_s="18:00",
        party_size=2,
        source="manual",
        now=datetime(2026, 12, 25, 19, 0, tzinfo=ZoneInfo("Asia/Tokyo")),
    )
    assert result.status == "full"
