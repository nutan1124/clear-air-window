
from fastapi import FastAPI, HTTPException
from app.cpcb import get_air_quality

app = FastAPI(
    title="Clear Air Window API",
    description="Environmental intelligence and air quality monitoring API",
    version="1.0.0"
)

@app.get("/")
def home():
    return {
        "project": "Clear Air Window",
        "status": "running",
        "message": "Environmental intelligence API is working!"
    }

@app.get("/health")
def health():
    return {"status": "healthy"}

@app.get("/api/air-quality")
def air_quality():
    try:
        data = get_air_quality()
        return {
            "status": "success",
            "city": "Ambernath",
            "state": "Maharashtra",
            "total_records": data.get("total"),
            "records": data.get("records", [])
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
