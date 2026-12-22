#!/usr/bin/env python3
"""Seed one demo tenant into BookingApp.

Creates:
  - PROFILE + INBOUND# (same transaction, condition attribute_not_exists)
  - HOURS#mon..sun
  - TABLE# (4人用6卓 + 6人用2卓。電話予約は当日客用に2卓分を残す)

Usage:
  python3 scripts/seed_demo_store.py
  TRANSFER_PHONE_NUMBER=+8190... python3 scripts/seed_demo_store.py
  python3 scripts/seed_demo_store.py --endpoint-url http://localhost:8000
"""

from __future__ import annotations

import argparse
import os
import sys
from datetime import datetime, timezone

import boto3
from botocore.exceptions import ClientError


TABLE_NAME = "BookingApp"
TENANT_ID = "t_demo_001"
# Same default as booking.inbound: WebRTC calls (no dialed number) resolve here.
# +81 followed by 0 is not a valid Japanese number, so it cannot hit a real person.
INBOUND_ID = os.environ.get("DEMO_INBOUND_NUMBER", "+810000000001")
STORE_NAME = "デモ食堂さくら"
TIMEZONE = "Asia/Tokyo"
STANDARD_DURATION_MIN = 120
RESERVATION_SLOT_MIN = 15

# Demo hours: open 11:00-22:00, closed Sunday.
HOURS = {
    "mon": {"openTime": "11:00", "closeTime": "22:00", "isClosed": False},
    "tue": {"openTime": "11:00", "closeTime": "22:00", "isClosed": False},
    "wed": {"openTime": "11:00", "closeTime": "22:00", "isClosed": False},
    "thu": {"openTime": "11:00", "closeTime": "22:00", "isClosed": False},
    "fri": {"openTime": "11:00", "closeTime": "22:00", "isClosed": False},
    "sat": {"openTime": "11:00", "closeTime": "22:00", "isClosed": False},
    "sun": {"openTime": "11:00", "closeTime": "22:00", "isClosed": True},
}

# AI bookable first, then walk-in only.
TABLES = [
    {"tableId": "T4-01", "capacity": 4, "label": "4人用A", "aiBookable": True, "sortOrder": 1},
    {"tableId": "T4-02", "capacity": 4, "label": "4人用B", "aiBookable": True, "sortOrder": 2},
    {"tableId": "T4-03", "capacity": 4, "label": "4人用C", "aiBookable": True, "sortOrder": 3},
    {"tableId": "T4-04", "capacity": 4, "label": "4人用D", "aiBookable": True, "sortOrder": 4},
    {"tableId": "T6-01", "capacity": 6, "label": "6人用A", "aiBookable": True, "sortOrder": 5},
    {"tableId": "T6-02", "capacity": 6, "label": "6人用B", "aiBookable": True, "sortOrder": 6},
    {"tableId": "T4-05", "capacity": 4, "label": "4人用E", "aiBookable": True, "sortOrder": 7},
    {"tableId": "T4-06", "capacity": 4, "label": "4人用F", "aiBookable": True, "sortOrder": 8},
]


def utc_now_iso() -> str:
    return datetime.now(timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")


def last_start_time(close_time: str, duration_min: int) -> str:
    h, m = map(int, close_time.split(":"))
    total = h * 60 + m - duration_min
    if total < 0:
        raise ValueError(f"closeTime {close_time} is shorter than duration {duration_min}")
    return f"{total // 60:02d}:{total % 60:02d}"


def build_clients(endpoint_url: str | None, region: str):
    kwargs = {"region_name": region}
    if endpoint_url:
        kwargs["endpoint_url"] = endpoint_url
        kwargs["aws_access_key_id"] = "local"
        kwargs["aws_secret_access_key"] = "local"
    # Use low-level client for TransactWrite (resource.meta.client re-serializes).
    client = boto3.client("dynamodb", **kwargs)
    resource = boto3.resource("dynamodb", **kwargs)
    return client, resource


def _to_attr_map(item: dict) -> dict:
    """Convert plain Python types to DynamoDB AttributeValue map via TypeSerializer."""
    from boto3.dynamodb.types import TypeSerializer

    serializer = TypeSerializer()
    return {k: serializer.serialize(v) for k, v in item.items()}


def put_profile_and_inbound(client, table_name: str, transfer_phone: str | None, now: str) -> None:
    profile = {
        "PK": f"TENANT#{TENANT_ID}",
        "SK": "PROFILE",
        "entityType": "TENANT_PROFILE",
        "tenantId": TENANT_ID,
        "name": STORE_NAME,
        "status": "active",
        "inboundId": INBOUND_ID,
        "standardDurationMin": STANDARD_DURATION_MIN,
        "reservationSlotMin": RESERVATION_SLOT_MIN,
        "walkInReserveTables": 2,
        "maxStartsPer30Min": 0,
        "shortStayEnabled": True,
        "minDurationMin": 45,
        "timezone": TIMEZONE,
        "createdAt": now,
        "updatedAt": now,
    }
    if transfer_phone:
        profile["transferPhoneNumber"] = transfer_phone

    inbound = {
        "PK": f"INBOUND#{INBOUND_ID}",
        "SK": "TENANT",
        "entityType": "INBOUND_LOOKUP",
        "inboundId": INBOUND_ID,
        "tenantId": TENANT_ID,
        "createdAt": now,
    }

    try:
        client.transact_write_items(
            TransactItems=[
                {
                    "Put": {
                        "TableName": table_name,
                        "Item": _to_attr_map(profile),
                        "ConditionExpression": "attribute_not_exists(PK)",
                    }
                },
                {
                    "Put": {
                        "TableName": table_name,
                        "Item": _to_attr_map(inbound),
                        "ConditionExpression": "attribute_not_exists(PK)",
                    }
                },
            ]
        )
        print(f"Created PROFILE + INBOUND for {TENANT_ID}")
    except ClientError as exc:
        if exc.response["Error"]["Code"] != "TransactionCanceledException":
            raise
        reasons = exc.response.get("CancellationReasons", [])
        codes = [r.get("Code") for r in reasons]
        if not (codes and all(c in ("ConditionalCheckFailed", "None") for c in codes)):
            print(f"ERROR: PROFILE/INBOUND transaction canceled: {reasons}", file=sys.stderr)
            raise
        switch_inbound_if_needed(client, table_name, now)


def switch_inbound_if_needed(client, table_name: str, now: str) -> None:
    """Re-point an existing demo store to INBOUND_ID (old lookup deleted atomically)."""
    from boto3.dynamodb.types import TypeDeserializer

    resp = client.get_item(
        TableName=table_name,
        Key=_to_attr_map({"PK": f"TENANT#{TENANT_ID}", "SK": "PROFILE"}),
    )
    if "Item" not in resp:
        raise RuntimeError("INBOUND exists but PROFILE is missing; fix data manually")
    deser = TypeDeserializer()
    profile = {k: deser.deserialize(v) for k, v in resp["Item"].items()}
    current = profile.get("inboundId")
    if current == INBOUND_ID:
        print(f"PROFILE/INBOUND already exist for {TENANT_ID}; skipping")
        return

    new_inbound = {
        "PK": f"INBOUND#{INBOUND_ID}",
        "SK": "TENANT",
        "entityType": "INBOUND_LOOKUP",
        "inboundId": INBOUND_ID,
        "tenantId": TENANT_ID,
        "createdAt": now,
    }
    items = [
        {
            "Put": {
                "TableName": table_name,
                "Item": _to_attr_map(new_inbound),
                "ConditionExpression": "attribute_not_exists(PK)",
            }
        },
        {
            "Update": {
                "TableName": table_name,
                "Key": _to_attr_map({"PK": f"TENANT#{TENANT_ID}", "SK": "PROFILE"}),
                "UpdateExpression": "SET inboundId = :new, updatedAt = :now",
                "ExpressionAttributeValues": _to_attr_map({":new": INBOUND_ID, ":now": now}),
            }
        },
    ]
    if current:
        items.append(
            {
                "Delete": {
                    "TableName": table_name,
                    "Key": _to_attr_map({"PK": f"INBOUND#{current}", "SK": "TENANT"}),
                    "ConditionExpression": "tenantId = :tid",
                    "ExpressionAttributeValues": _to_attr_map({":tid": TENANT_ID}),
                }
            }
        )
    client.transact_write_items(TransactItems=items)
    print(f"Switched inboundId {current} -> {INBOUND_ID} for {TENANT_ID}")


def put_hours(table, now: str) -> None:
    with table.batch_writer() as batch:
        for dow, hours in HOURS.items():
            item = {
                "PK": f"TENANT#{TENANT_ID}",
                "SK": f"HOURS#{dow}",
                "entityType": "BUSINESS_HOURS",
                "tenantId": TENANT_ID,
                "dow": dow,
                "openTime": hours["openTime"],
                "closeTime": hours["closeTime"],
                "isClosed": hours["isClosed"],
                "updatedAt": now,
            }
            if not hours["isClosed"]:
                item["lastStartTime"] = last_start_time(
                    hours["closeTime"], STANDARD_DURATION_MIN
                )
            batch.put_item(Item=item)
    print(f"Upserted HOURS ({len(HOURS)} days)")


def put_tables(table, now: str) -> None:
    with table.batch_writer() as batch:
        for t in TABLES:
            batch.put_item(
                Item={
                    "PK": f"TENANT#{TENANT_ID}",
                    "SK": f"TABLE#{t['tableId']}",
                    "entityType": "TABLE",
                    "tenantId": TENANT_ID,
                    "tableId": t["tableId"],
                    "capacity": t["capacity"],
                    "label": t["label"],
                    "aiBookable": t["aiBookable"],
                    "active": True,
                    "sortOrder": t["sortOrder"],
                    "updatedAt": now,
                }
            )
    print(f"Upserted TABLE ({len(TABLES)} tables, walk-in reserve 2)")


FAQS = [
    {
        "faqId": "hours",
        "question": "営業時間は何時から何時までですか",
        "answer": "月曜から土曜の11時から22時まで営業しています。日曜は定休日です。最終のご予約開始は20時までです。",
        "tags": ["営業", "時間", "定休", "何時"],
    },
    {
        "faqId": "parking",
        "question": "駐車場はありますか",
        "answer": "近隣のコインパーキングをご利用ください。店舗専用駐車場はありません。",
        "tags": ["駐車", "パーキング", "車"],
    },
    {
        "faqId": "smoke",
        "question": "禁煙ですか",
        "answer": "店内は全面禁煙です。",
        "tags": ["禁煙", "喫煙", "タバコ"],
    },
    {
        "faqId": "kids",
        "question": "子ども連れでも大丈夫ですか",
        "answer": "お子様連れのご来店も歓迎です。ベビーカーでのご入店も可能です。",
        "tags": ["子供", "子ども", "お子様", "ベビー"],
    },
]


def put_faqs(table, now: str) -> None:
    with table.batch_writer() as batch:
        for faq in FAQS:
            batch.put_item(
                Item={
                    "PK": f"TENANT#{TENANT_ID}",
                    "SK": f"FAQ#{faq['faqId']}",
                    "entityType": "FAQ",
                    "tenantId": TENANT_ID,
                    "question": faq["question"],
                    "answer": faq["answer"],
                    "tags": faq["tags"],
                    "updatedAt": now,
                }
            )
    print(f"Upserted FAQ ({len(FAQS)})")


def summarize(table) -> None:
    from boto3.dynamodb.conditions import Key

    profile = table.get_item(Key={"PK": f"TENANT#{TENANT_ID}", "SK": "PROFILE"}).get(
        "Item"
    )
    inbound = table.get_item(
        Key={"PK": f"INBOUND#{INBOUND_ID}", "SK": "TENANT"}
    ).get("Item")
    hours = table.query(
        KeyConditionExpression=Key("PK").eq(f"TENANT#{TENANT_ID}")
        & Key("SK").begins_with("HOURS#")
    ).get("Items", [])
    tables = table.query(
        KeyConditionExpression=Key("PK").eq(f"TENANT#{TENANT_ID}")
        & Key("SK").begins_with("TABLE#")
    ).get("Items", [])
    faqs = table.query(
        KeyConditionExpression=Key("PK").eq(f"TENANT#{TENANT_ID}")
        & Key("SK").begins_with("FAQ#")
    ).get("Items", [])

    print("OK")
    print(f"  tenantId:   {TENANT_ID}")
    print(f"  name:       {profile.get('name') if profile else None}")
    print(f"  inboundId:  {inbound.get('inboundId') if inbound else None}")
    print(
        f"  transfer:   {'set' if profile and profile.get('transferPhoneNumber') else 'unset'}"
    )
    print(f"  hours:      {len(hours)}")
    print(f"  tables:     {len(tables)}")
    print(
        f"  aiBookable: {sum(1 for t in tables if t.get('aiBookable'))}"
    )
    print(f"  faqs:       {len(faqs)}")


def main() -> int:
    parser = argparse.ArgumentParser(description="Seed demo store into BookingApp")
    parser.add_argument("--table-name", default=TABLE_NAME)
    parser.add_argument("--endpoint-url", default=None)
    parser.add_argument(
        "--region",
        default=None,
        help="AWS region (default: AWS_DEFAULT_REGION or AWS_REGION)",
    )
    parser.add_argument(
        "--transfer-phone",
        default=os.environ.get("TRANSFER_PHONE_NUMBER"),
        help="Optional E.164 transfer number (or set TRANSFER_PHONE_NUMBER)",
    )
    args = parser.parse_args()

    region = (
        args.region
        or os.environ.get("AWS_DEFAULT_REGION")
        or os.environ.get("AWS_REGION")
    )
    if not region and not args.endpoint_url:
        print(
            "ERROR: set --region or AWS_DEFAULT_REGION / AWS_REGION",
            file=sys.stderr,
        )
        return 1

    client, resource = build_clients(args.endpoint_url, region or "local")
    table = resource.Table(args.table_name)
    now = utc_now_iso()

    target = (
        f"endpoint={args.endpoint_url}"
        if args.endpoint_url
        else f"region={region}"
    )
    print(f"Target: {target}")
    print(f"Table:  {args.table_name}")

    put_profile_and_inbound(client, args.table_name, args.transfer_phone, now)
    put_hours(table, now)
    put_tables(table, now)
    put_faqs(table, now)
    summarize(table)
    if not args.transfer_phone:
        print(
            "Note: transferPhoneNumber unset. "
            "Re-run with TRANSFER_PHONE_NUMBER=+81... to add it."
        )
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except ClientError as exc:
        print(f"ERROR: {exc}", file=sys.stderr)
        raise SystemExit(1)
