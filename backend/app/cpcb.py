import os
import requests
from dotenv import load_dotenv

load_dotenv()

RESOURCE_ID = "3b01bcb8-0b14-4abf-b6f2-c1bfd384ba69"
BASE_URL = f"https://api.data.gov.in/resource/{RESOURCE_ID}"

HEADERS = {
    "User-Agent": "Mozilla/5.0",
    "Accept": "application/json",
}


def get_air_quality(city="Ambernath", state="Maharashtra"):
    api_key = os.getenv("DATA_GOV_API_KEY")
    if not api_key:
        raise ValueError("DATA_GOV_API_KEY is missing")

    params = {
        "api-key": api_key,
        "format": "json",
        "limit": 100,
        "filters[state]": state,
        "filters[city]": city,
    }

    try:
        response = requests.get(
            BASE_URL,
            params=params,
            headers=HEADERS,
            timeout=(5, 15),
        )
        response.raise_for_status()
        return response.json()

    except requests.Timeout as e:
        print("CPCB API TIMEOUT:", type(e).__name__)
        raise RuntimeError("CPCB API request timed out") from None

    except requests.HTTPError as e:
        status = e.response.status_code if e.response is not None else "unknown"
        print("CPCB API HTTP ERROR:", status)
        raise RuntimeError(f"CPCB API returned HTTP {status}") from None

    except ValueError:
        print("CPCB API ERROR: Invalid JSON response")
        raise RuntimeError("Invalid JSON received from CPCB API") from None

    except requests.RequestException as e:
        print("CPCB API REQUEST ERROR:", type(e).__name__)
        raise RuntimeError(f"CPCB API request failed ({type(e).__name__})") from None
