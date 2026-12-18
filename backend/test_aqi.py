from app.aqi_calculator import calculate_aqi

sample_data = {
    "PM2.5": 85,
    "PM10": 146,
    "NO2": 7,
    "SO2": 27,
    "OZONE": 35,
    "NH3": 1,
    
}

result = calculate_aqi(sample_data)

print("AQI Result:")
print(result)