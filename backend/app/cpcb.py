
import os
import json
import subprocess
from dotenv import load_dotenv

load_dotenv()

API_KEY = os.getenv("DATA_GOV_API_KEY")

RESOURCE_ID = "3b01bcb8-0b14-4abf-b6f2-c1bfd384ba69"

BASE_URL = (
    f"https://api.data.gov.in/resource/{RESOURCE_ID}"
)


def get_air_quality(city="Ambernath", state="Maharashtra"):

    if not API_KEY:
        raise ValueError("DATA_GOV_API_KEY is missing from .env")

    params = (
        f"?api-key={API_KEY}"
        f"&format=json"
        f"&limit=100"
        f"&filters%5Bstate%5D={state}"
        f"&filters%5Bcity%5D={city}"
    )

    url = BASE_URL + params

    result = subprocess.run(
        [
            "curl.exe",
            "-sS",
            "--fail",
            "--max-time", "30",
            url
        ],
        capture_output=True,
        text=True,
        timeout=35
    )

    if result.returncode != 0:
        raise RuntimeError(
            f"CPCB API request failed: {result.stderr}"
        )

    try:
        return json.loads(result.stdout)
    except json.JSONDecodeError:
        raise RuntimeError("Invalid JSON received from CPCB API")
