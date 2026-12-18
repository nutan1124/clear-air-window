from app.data_validator import validate_air_quality

sample_records = [
    {"pollutant_id": "PM2.5", "avg_value": "85", "last_update": "19-12-2026 00:00:00"},
    {"pollutant_id": "PM10", "avg_value": "146", "last_update": "19-12-2026 00:00:00"},
    {"pollutant_id": "NO2", "avg_value": "7", "last_update": "19-12-2026 00:00:00"},
    {"pollutant_id": "SO2", "avg_value": "27", "last_update": "19-12-2026 00:00:00"},
    {"pollutant_id": "CO", "avg_value": "86", "last_update": "19-12-2026 00:00:00"},
    {"pollutant_id": "OZONE", "avg_value": "35", "last_update": "19-12-2026 00:00:00"},
    {"pollutant_id": "NH3", "avg_value": "1", "last_update": "19-12-2026 00:00:00"}
]

result = validate_air_quality(sample_records)

print("Validation Result:")
print(result)

print("\nTesting missing pollutant data...")

incomplete_records = [
    {
        "pollutant_id": "PM2.5",
        "avg_value": "85",
        "last_update": "19-12-2026 00:00:00"
    },
    {
        "pollutant_id": "PM10",
        "avg_value": "NA",
        "last_update": "19-12-2026 00:00:00"
    }
]

result = validate_air_quality(incomplete_records)

print(result)