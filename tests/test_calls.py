"""Call history put / list."""

from __future__ import annotations

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "src"))

from booking.calls import list_calls, put_call


class FakeTable:
    def __init__(self):
        self.items: dict[tuple[str, str], dict] = {}

    def put_item(self, Item=None, **kwargs):
        item = Item or kwargs.get("Item")
        self.items[(item["PK"], item["SK"])] = dict(item)

    def get_item(self, Key):
        item = self.items.get((Key["PK"], Key["SK"]))
        return {"Item": item} if item else {}

    def query(self, **kwargs):
        pk = None
        sk_prefix = None
        kce = kwargs.get("KeyConditionExpression")
        # FakeStore path uses BookingStore.table.query with boto conditions;
        # for unit test we filter by PK / SK prefix manually via kwargs helper.
        items = list(self.items.values())
        if "KeyConditionExpression" in kwargs and hasattr(kce, "get_expression"):
            pass
        pk_filter = kwargs.get("_pk")
        sk_begins = kwargs.get("_sk_begins")
        if pk_filter is not None:
            items = [i for i in items if i["PK"] == pk_filter]
        if sk_begins is not None:
            items = [i for i in items if str(i["SK"]).startswith(sk_begins)]
        # boto Key condition isn't evaluated here — see FakeStore.query override
        return {"Items": items}


class FakeStore:
    def __init__(self):
        self.table = FakeTable()
        self._profile: dict | None = None

    def put_item(self, item: dict) -> None:
        self.table.put_item(Item=item)

    def get_profile(self, tenant_id: str):
        return self.table.items.get((f"TENANT#{tenant_id}", "PROFILE"))


def _patch_query(store: FakeStore):
    def query(**kwargs):
        items = [
            v
            for (p, s), v in store.table.items.items()
            if p.startswith("TENANT#") and s.startswith("CALL#START#")
        ]
        # newest first
        items.sort(key=lambda i: i.get("startedAt", ""), reverse=True)
        limit = kwargs.get("Limit", 50)
        return {"Items": items[:limit]}

    store.table.query = query  # type: ignore[method-assign]


def test_put_and_list_calls():
    store = FakeStore()
    store.put_item(
        {
            "PK": "TENANT#t_demo",
            "SK": "PROFILE",
            "entityType": "TENANT_PROFILE",
            "tenantId": "t_demo",
            "name": "デモ店",
        }
    )
    _patch_query(store)
    put_call(
        store,
        tenant_id="t_demo",
        call_id="c_1",
        channel="webrtc",
        result="reserved",
        started_at="2026-03-01T10:00:00Z",
        reservation_id="r_1",
        summary="山田 / 2名",
    )
    put_call(
        store,
        tenant_id="t_demo",
        call_id="c_2",
        channel="pstn",
        result="transferred",
        started_at="2026-03-02T11:00:00Z",
        summary="転送",
    )
    listed = list_calls(store, tenant_id="t_demo", limit=10)
    assert listed["status"] == "ok"
    assert listed["count"] == 2
    assert listed["calls"][0]["callId"] == "c_2"
    assert listed["calls"][1]["summary"] == "山田 / 2名"
