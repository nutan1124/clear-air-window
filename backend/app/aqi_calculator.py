
"""
CPCB-style AQI sub-index calculator.

Input concentrations must already use the required averaging
period and units:
- PM10, PM2.5, NO2, SO2, O3, NH3: micrograms/m3
- CO: milligrams/m3

This module does not convert hourly readings into the
required 8-hour or 24-hour averages.
"""

BREAKPOINTS = {
    "PM10": [
        (0, 50, 0, 50),
        (50, 100, 50, 100),
        (100, 250, 100, 200),
        (250, 350, 200, 300),
        (350, 430, 300, 400),
        (430, float("inf"), 400, 500),
    ],
    "PM2.5": [
        (0, 30, 0, 50),
        (30, 60, 50, 100),
        (60, 90, 100, 200),
        (90, 120, 200, 300),
        (120, 250, 300, 400),
        (250, float("inf"), 400, 500),
    ],
    "NO2": [
        (0, 40, 0, 50),
        (40, 80, 50, 100),
        (80, 180, 100, 200),
        (180, 280, 200, 300),
        (280, 400, 300, 400),
        (400, float("inf"), 400, 500),
    ],
    "SO2": [
        (0, 40, 0, 50),
        (40, 80, 50, 100),
        (80, 380, 100, 200),
        (380, 800, 200, 300),
        (800, 1600, 300, 400),
        (1600, float("inf"), 400, 500),
    ],
    "NH3": [
        (0, 200, 0, 50),
        (200, 400, 50, 100),
        (400, 800, 100, 200),
        (800, 1200, 200, 300),
        (1200, 1800, 300, 400),
        (1800, float("inf"), 400, 500),
    ],
    "OZONE": [
        (0, 50, 0, 50),
        (50, 100, 50, 100),
        (100, 168, 100, 200),
        (168, 208, 200, 300),
        (208, 748, 300, 400),
        (748, float("inf"), 400, 500),
    ],
    "CO": [
        (0, 1.0, 0, 50),
        (1.0, 2.0, 50, 100),
        (2.0, 10.0, 100, 200),
        (10.0, 17.0, 200, 300),
        (17.0, 34.0, 300, 400),
        (34.0, float("inf"), 400, 500),
    ],
}


def calculate_sub_index(pollutant, concentration):
    """Calculate one pollutant's AQI sub-index."""

    if pollutant not in BREAKPOINTS:
        raise ValueError(f"Unsupported pollutant: {pollutant}")

    if concentration is None or concentration < 0:
        raise ValueError("Concentration must be non-negative")

    for bp_low, bp_high, i_low, i_high in BREAKPOINTS[pollutant]:
        if bp_low <= concentration <= bp_high:
            if bp_high == float("inf"):
                return 500

            index = (
                (i_high - i_low)
                / (bp_high - bp_low)
            ) * (concentration - bp_low) + i_low

            return round(index)

    raise ValueError("Unable to calculate sub-index")


def get_aqi_category(aqi):
    """Return CPCB AQI category."""

    if aqi <= 50:
        return "Good"
    elif aqi <= 100:
        return "Satisfactory"
    elif aqi <= 200:
        return "Moderately Polluted"
    elif aqi <= 300:
        return "Poor"
    elif aqi <= 400:
        return "Very Poor"
    else:
        return "Severe"


def calculate_aqi(concentrations):
    """
    Calculate the highest available pollutant sub-index.

    This is a calculation from supplied concentrations,
    not a validation that official averaging requirements
    have been satisfied.
    """

    sub_indices = {}

    for pollutant, concentration in concentrations.items():
        if concentration is None:
            continue

        sub_indices[pollutant] = calculate_sub_index(
            pollutant,
            float(concentration)
        )

    if not sub_indices:
        return {
            "aqi": None,
            "category": "Insufficient Data",
            "dominant_pollutant": None,
            "sub_indices": {}
        }

    dominant = max(sub_indices, key=sub_indices.get)
    aqi = sub_indices[dominant]

    return {
        "aqi": aqi,
        "category": get_aqi_category(aqi),
        "dominant_pollutant": dominant,
        "sub_indices": sub_indices
    }
