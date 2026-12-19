import argparse
import os
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))

from app.cpcb import get_air_quality
from app.data_validator import validate_air_quality
from app.db import save_snapshot


def main():
    parser = argparse.ArgumentParser(description="Fetch live CPCB data and store in DynamoDB.")
    parser.add_argument("--city", default="Ambernath")
    parser.add_argument("--state", default="Maharashtra")
    parser.add_argument("--table", default=os.getenv("OBSERVATIONS_TABLE", "clear-air-observations"))
    args = parser.parse_args()

    print(f"Fetching live CPCB data for {args.city}, {args.state}...")
    data = get_air_quality(city=args.city, state=args.state)
    records = data.get("records", [])
    if not records:
        raise RuntimeError(
            "No CPCB records received. Empty snapshot will not be saved."
    )
    validation = validate_air_quality(records)

    meta = save_snapshot(
        city=args.city,
        state=args.state,
        records=records,
        validation=validation,
        total_records=data.get("total"),
        table_name=args.table,
    )

    print("Saved snapshot to DynamoDB:")
    print(f"  Table    : {args.table}")
    print(f"  Records  : {len(records)}")
    print(f"  Usable   : {validation.get('has_usable_readings')}")
    print(f"  Complete : {validation.get('complete')}")
    print(f"  Observed : {validation.get('observation_timestamp')}")
    print(f"  Ingested : {meta['ingested_at']}")


if __name__ == "__main__":
    main()
