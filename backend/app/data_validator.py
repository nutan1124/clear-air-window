
REQUIRED_POLLUTANTS = [
    "PM2.5", "PM10", "NO2", "SO2", "CO", "OZONE", "NH3"
]


def validate_air_quality(records):

    if not isinstance(records, list) or not records:
        return {
            "has_usable_readings": False,
            "complete": False,
            "aqi_eligible": False,
            "message": "No pollutant records received",
            "readings": {},
            "missing_pollutants": REQUIRED_POLLUTANTS,
            "issues": ["Empty or invalid records"]
        }

    readings = {}
    issues = []

    for record in records:
        pollutant = record.get("pollutant_id")
        raw_value = record.get("avg_value")

        if pollutant not in REQUIRED_POLLUTANTS:
            issues.append(f"Unsupported pollutant: {pollutant}")
            continue

        if raw_value in (None, "", "NA", "na"):
            issues.append(f"{pollutant}: Missing average value")
            continue

        try:
            value = float(raw_value)

            if value < 0:
                issues.append(f"{pollutant}: Negative value")
                continue

            readings[pollutant] = value

        except (ValueError, TypeError):
            issues.append(f"{pollutant}: Invalid numeric value")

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

    if len(timestamps) > 1:
        issues.append("Pollutant records have different timestamps")

    if len(timestamps) == 0:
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
        "issues": issues,
        "observation_timestamp": (
            next(iter(timestamps)) if len(timestamps) == 1 else None
        ),
        "record_count": len(records)
    }
