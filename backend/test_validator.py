
from datetime import datetime, timedelta

from app.data_validator import validate_air_quality


def make_record(pollutant, value, timestamp=None):
    return {
        "pollutant_id": pollutant,
        "avg_value": value,
        "last_update": timestamp or datetime.now().strftime("%d-%m-%Y %H:%M:%S")
    }


# Test 1: Complete valid data
print("\nTEST 1: Complete valid data")

records = [
    make_record("PM2.5", "85"),
    make_record("PM10", "146"),
    make_record("NO2", "7"),
    make_record("SO2", "27"),
    make_record("CO", "86"),
    make_record("OZONE", "35"),
    make_record("NH3", "1")
]

result = validate_air_quality(records)
assert result["complete"] is True
assert result["has_usable_readings"] is True
print("PASSED")


# Test 2: Missing pollutant
print("\nTEST 2: Missing pollutant")

records = [
    make_record("PM2.5", "85"),
    make_record("PM10", "NA")
]

result = validate_air_quality(records)
assert result["complete"] is False
assert "PM10" in result["missing_pollutants"]
print("PASSED")


# Test 3: Negative value
print("\nTEST 3: Negative value")

records = [make_record("PM2.5", "-10")]

result = validate_air_quality(records)
assert result["has_usable_readings"] is False
assert any(flag["status"] == "invalid" for flag in result["anomaly_flags"])
print("PASSED")


# Test 4: Invalid numeric value
print("\nTEST 4: Invalid numeric value")

records = [make_record("PM2.5", "abc")]

result = validate_air_quality(records)
assert result["has_usable_readings"] is False
assert any(flag["status"] == "invalid" for flag in result["anomaly_flags"])
print("PASSED")


# Test 5: Stale timestamp
print("\nTEST 5: Stale timestamp")

old_timestamp = (
    datetime.now() - timedelta(hours=5)
).strftime("%d-%m-%Y %H:%M:%S")

records = [make_record("PM2.5", "85", old_timestamp)]

result = validate_air_quality(records)
assert any(flag["status"] == "stale" for flag in result["anomaly_flags"])
print("PASSED")


# Test 6: Future timestamp
print("\nTEST 6: Future timestamp")

future_timestamp = (
    datetime.now() + timedelta(hours=2)
).strftime("%d-%m-%Y %H:%M:%S")

records = [make_record("PM2.5", "85", future_timestamp)]

result = validate_air_quality(records)
assert any(flag["status"] == "future_timestamp" for flag in result["anomaly_flags"])
print("PASSED")


# Test 7: Different timestamps
print("\nTEST 7: Different timestamps")

records = [
    make_record("PM2.5", "85", "19-12-2026 10:00:00"),
    make_record("PM10", "146", "19-12-2026 11:00:00")
]

result = validate_air_quality(records)
assert any(flag["status"] == "timestamp_mismatch" for flag in result["anomaly_flags"])
print("PASSED")


print("\nAll 7 validation tests completed successfully!")
