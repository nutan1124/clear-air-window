import os
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from app.cpcb import get_air_quality
from app.data_validator import validate_air_quality
from app.db import get_history, get_latest_snapshot
from app.station_data import get_chinchpada_observations

app = FastAPI(
    title="Clear Air Window API",
    description="Environmental intelligence and air quality monitoring API",
    version="1.0.0",
)

allowed_origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "https://clear-air-window-4wjzea.amplify.app",
]

frontend_origin = os.getenv("FRONTEND_ORIGIN")
if frontend_origin:
    allowed_origins.append(frontend_origin.strip())

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=False,
    allow_methods=["GET", "OPTIONS"],
    allow_headers=["*"],
)


@app.get("/")
def home():
    return {
        "project": "Clear Air Window",
        "status": "running",
        "message": "Environmental intelligence API is working!",
    }


@app.get("/health")
def health():
    return {"status": "healthy"}


@app.get("/debug/routes")
def debug_routes():
    return [
        {
            "path": route.path,
            "name": route.name,
        }
        for route in app.routes
    ]


@app.get("/api/air-quality")
def air_quality(
    city: str = Query(default="Ambernath"),
    state: str = Query(default="Maharashtra"),
):
    try:
        if os.getenv("OBSERVATIONS_TABLE"):
            snapshot = get_latest_snapshot(city=city, state=state)
            if not snapshot:
                raise HTTPException(
                    status_code=503,
                    detail="No observations stored in DynamoDB yet. Run ingestion first.",
                )

            return {
                "status": "success",
                "source": "dynamodb",
                "city": snapshot.get("city", city),
                "state": snapshot.get("state", state),
                "ingested_at": snapshot.get("ingested_at"),
                "total_records": snapshot.get("total_records"),
                "validation": snapshot.get("validation"),
                "records": snapshot.get("records", []),
            }

        data = get_air_quality(city=city, state=state)
        records = data.get("records", [])
        validation = validate_air_quality(records)

        return {
            "status": "success",
            "source": "cpcb_live",
            "city": city,
            "state": state,
            "total_records": data.get("total"),
            "validation": validation,
            "records": records,
        }

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail=str(e),
        )


@app.get("/api/air-quality/history")
def air_quality_history(
    city: str = Query(default="Ambernath"),
    state: str = Query(default="Maharashtra"),
    limit: int = Query(default=10, ge=1, le=50),
):
    if not os.getenv("OBSERVATIONS_TABLE"):
        raise HTTPException(
            status_code=503,
            detail="Historical storage requires OBSERVATIONS_TABLE to be configured.",
        )

    try:
        items = get_history(city=city, state=state, limit=limit)
        summaries = [
            {
                "ingested_at": item.get("ingested_at"),
                "total_records": item.get("total_records"),
                "source": item.get("source"),
                "validation": item.get("validation"),
            }
            for item in items
        ]
        return {
            "status": "success",
            "city": city,
            "state": state,
            "count": len(summaries),
            "snapshots": summaries,
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/stations/chinchpada/history")
def chinchpada_history():
    try:
        data = get_chinchpada_observations()

        return {
            "status": "success",
            "source": "OpenAQ",
            "data_status": "historical",
            "station": data["station"],
            "metadata": data["metadata"],
            "pollutants": data["pollutants"],
        }

    except FileNotFoundError as e:
        raise HTTPException(status_code=404, detail=str(e))

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))