
import os
import subprocess
from dotenv import load_dotenv

load_dotenv()

api_key = os.getenv("DATA_GOV_API_KEY")

if not api_key:
    raise ValueError("API key missing from .env")

url = (
    "https://api.data.gov.in/resource/"
    "3b01bcb8-0b14-4abf-b6f2-c1bfd384ba69"
    f"?api-key={api_key}"
    "&format=json"
    "&limit=10"
    "&filters%5Bstate%5D=Maharashtra"
    "&filters%5Bcity%5D=Ambernath"
)

result = subprocess.run(
    ["curl.exe", "-sS", "--max-time", "30", url],
    capture_output=True,
    text=True
)

print("Exit code:", result.returncode)

if result.returncode == 0:
    print(result.stdout[:3000])
else:
    print("Error:", result.stderr)
