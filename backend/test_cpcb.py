
import os
import requests
from dotenv import load_dotenv

load_dotenv()

url = "https://api.data.gov.in/resource/3b01bcb8-0b14-4abf-b6f2-c1bfd384ba69"

params = {
    "api-key": os.getenv("DATA_GOV_API_KEY"),
    "format": "json",
    "limit": 10,
    "filters[state]": "Maharashtra",
    "filters[city]": "Ambernath"
}

try:
    print("Testing data.gov.in connection...")

    response = requests.get(
        url,
        params=params,
        timeout=(10, 30)
    )

    print("Status:", response.status_code)
    response.raise_for_status()

    data = response.json()

    print("Total records:", data.get("total"))
    print("Station:", data["records"][0]["station"])
    print("Connection successful!")

except requests.exceptions.RequestException as error:
    print("Connection error:", error)
