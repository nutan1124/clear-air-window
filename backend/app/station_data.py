
import json
from pathlib import Path

DATA_FILE = (
    Path(__file__).resolve().parent.parent
    / "data"
    / "chinchpada_observations.json"
)


def get_chinchpada_observations():
    """Load historical OpenAQ observations for Chinchpada."""

    if not DATA_FILE.exists():
        raise FileNotFoundError(
            f"Station data file not found: {DATA_FILE}"
        )

    with DATA_FILE.open("r", encoding="utf-8") as file:
        data = json.load(file)

    return data
