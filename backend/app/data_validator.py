
from datetime import datetime

REQUIRED_POLLUTANTS = [
    "PM2.5", "PM10", "NO2", "SO2", "CO", "OZONE", "NH3"
]

MAX_AGE_HOURS = 3


def validate_air_quality(records):

    if not isinstance(records, list) or not records:
        return {
            "has_usable_readings": False,
            "complete": False,
            "aqi_eligible": False,
            "message": "No pollutant records received",
            "readings": {},
            "missing_pollutants": REQUIRED_POLLUTANTS,
            "anomaly_flags": [],
            "issues": ["Empty or invalid records"]
        }

    readings = {}
    issues = []
    anomaly_flags = []

    for record in records:
        pollutant = record.get("pollutant_id")
        raw_value = record.get("avg_value")

        if pollutant not in REQUIRED_POLLUTANTS:
            issues.append(f"Unsupported pollutant: {pollutant}")
            continue

        if raw_value in (None, "", "NA", "na"):
            issues.append(f"{pollutant}: Missing average value")
            anomaly_flags.append({
                "pollutant": pollutant,
                "status": "missing",
                "reason": "Average value unavailable"
            })
            continue

        try:
            value = float(raw_value)

            if value < 0:
                issues.append(f"{pollutant}: Negative value")
                anomaly_flags.append({
                    "pollutant": pollutant,
                    "status": "invalid",
                    "reason": "Negative reading"
                })
                continue

            readings[pollutant] = value

        except (ValueError, TypeError):
            issues.append(f"{pollutant}: Invalid numeric value")
            anomaly_flags.append({
                "pollutant": pollutant,
                "status": "invalid",
                "reason": "Non-numeric reading"
            })

    missing = [
        pollutant
        for pollutant in REQUIRED_POLLUTANTS
        if pollutant not in readings
    ]

    timestamps = {
        record.get("last_update")
        for record in records
        if record.get("last_update")
    }

    observation_timestamp = None

    if len(timestamps) > 1:
        issues.append("Pollutant records have different timestamps")
        anomaly_flags.append({
            "status": "timestamp_mismatch",
            "reason": "Pollutant records have different timestamps"
        })

    elif len(timestamps) == 1:
        timestamp_text = next(iter(timestamps))

        try:
            observation_timestamp = datetime.strptime(
                timestamp_text, "%d-%m-%Y %H:%M:%S"
            )

            age_hours = (
                datetime.now() - observation_timestamp
            ).total_seconds() / 3600

            if age_hours < 0:
                issues.append("Observation timestamp is in the future")
                anomaly_flags.append({
                    "status": "future_timestamp",
                    "reason": "Observation timestamp is in the future"
                })

            elif age_hours > MAX_AGE_HOURS:
                issues.append("Observation data is stale")
                anomaly_flags.append({
                    "status": "stale",
                    "reason": f"Observation is {age_hours:.1f} hours old"
                })

        except ValueError:
            issues.append("Invalid observation timestamp format")
            anomaly_flags.append({
                "status": "invalid_timestamp",
                "reason": "Timestamp could not be parsed"
            })

    else:
        issues.append("Observation timestamp unavailable")

    complete = len(missing) == 0
    has_usable_readings = len(readings) > 0

    issues.append("Pollutant units require verification")
    issues.append("Averaging periods require verification")

    return {
        "has_usable_readings": has_usable_readings,
        "complete": complete,
        "aqi_eligible": False,
        "message": "Validation completed",
        "readings": readings,
        "missing_pollutants": missing,
        "anomaly_flags": anomaly_flags,
        "issues": issues,
        "observation_timestamp": (
            next(iter(timestamps)) if len(timestamps) == 1 else None
        ),
        "record_count": len(records)
    }
