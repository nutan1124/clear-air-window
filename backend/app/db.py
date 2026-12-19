import math
import os
from datetime import datetime, timezone
from decimal import Decimal
import boto3
from boto3.dynamodb.conditions import Key


def _get_table(table_name=None):
    name = table_name or os.getenv("OBSERVATIONS_TABLE")
    if not name:
        raise ValueError("OBSERVATIONS_TABLE is not configured")
    region = os.getenv("AWS_REGION", "ap-south-1")
    return boto3.resource("dynamodb", region_name=region).Table(name)


def to_dynamodb(value):
    if isinstance(value, bool) or value is None:
        return value
    if isinstance(value, float):
        if math.isnan(value) or math.isinf(value):
            return None
        return Decimal(str(value))
    if isinstance(value, dict):
        return {k: to_dynamodb(v) for k, v in value.items()}
    if isinstance(value, list):
        return [to_dynamodb(v) for v in value]
    return value


def from_dynamodb(value):
    if isinstance(value, Decimal):
        return int(value) if value % 1 == 0 else float(value)
    if isinstance(value, dict):
        return {k: from_dynamodb(v) for k, v in value.items()}
    if isinstance(value, list):
        return [from_dynamodb(v) for v in value]
    return value


def make_pk(state, city):
    return f"CITY#{state.strip().lower()}#{city.strip().lower()}"


def save_snapshot(city, state, records, validation, total_records=None, source="cpcb_data_gov_in", ingested_at=None, table_name=None):
    timestamp = ingested_at or datetime.now(timezone.utc).isoformat()
    pk = make_pk(state, city)
    sk = f"SNAPSHOT#{timestamp}"
    item = {
        "PK": pk,
        "SK": sk,
        "city": city,
        "state": state,
        "ingested_at": timestamp,
        "source": source,
        "total_records": total_records if total_records is not None else len(records),
        "records": records,
        "validation": validation,
    }
    _get_table(table_name).put_item(Item=to_dynamodb(item))
    return {"PK": pk, "SK": sk, "ingested_at": timestamp}


def get_latest_snapshot(city="Ambernath", state="Maharashtra", table_name=None):
    response = _get_table(table_name).query(
        KeyConditionExpression=Key("PK").eq(make_pk(state, city)),
        ScanIndexForward=False,
        Limit=1,
    )
    items = response.get("Items", [])
    return from_dynamodb(items[0]) if items else None


def get_history(city="Ambernath", state="Maharashtra", limit=10, table_name=None):
    response = _get_table(table_name).query(
        KeyConditionExpression=Key("PK").eq(make_pk(state, city)),
        ScanIndexForward=False,
        Limit=max(1, min(limit, 50)),
    )
    return [from_dynamodb(item) for item in response.get("Items", [])]
