# 🌿 Clear Air Window

### Know the air. Compare locations. Plan with confidence.

**Clear Air Window** is an environmental intelligence platform designed to help schools, colleges, sports teams, cricket captains and outdoor activity organizers make more informed decisions about outdoor locations using available air-quality observations and monitoring-station data.

Instead of displaying AQI alone, Clear Air Window considers observation freshness, monitoring-station distance and pollutant data completeness to explain the quality of available environmental evidence.

🌐 **Live Demo:** https://clear-air-window-4wjzea.amplify.app

💻 **GitHub:** https://github.com/nutan1124/clear-air-window

---

## 🎯 Problem Statement

People planning outdoor activities often rely on a single AQI value without knowing:

- How recently the air-quality observation was updated.
- How far the monitoring station is from their chosen location.
- Whether the required pollutant observations are available.
- How reliable the available evidence is for comparing different locations.

During winter, changing air-quality conditions and smog can make outdoor activity planning more difficult.

## 💡 Our Solution

Clear Air Window combines environmental observations, geographical information and explainable evidence-based comparisons in one interactive platform.

It helps users explore outdoor grounds, inspect nearby monitoring stations, compare available observations and understand the limitations of the underlying data.

## ✨ Key Features

- **Interactive Map:** Explore outdoor grounds and monitoring stations.
- **Pollutant Monitoring:** Display PM2.5, PM10, NO₂, SO₂, CO, NH₃ and O₃ observations.
- **Evidence Quality Scoring:** Evaluate observation freshness, station distance and data completeness using an illustrative prototype metric.
- **Location Comparison:** Compare available air-quality information across outdoor grounds.
- **Station Distance:** Understand the geographical relationship between grounds and monitoring stations.
- **Route Visualization:** Explore geographical routes between selected locations.
- **Historical Trends:** Visualize historical OpenAQ pollutant observations.
- **Practice Advisor:** Compare available evidence to support outdoor practice planning.
- **Data Transparency:** Distinguish CPCB data, historical observations and modelled fallback estimates.

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| React | Frontend development |
| Vite | Development and production builds |
| JavaScript | Application logic |
| Leaflet | Interactive mapping |
| React Leaflet | React map integration |
| OpenStreetMap | Map tiles and geographical data |
| Python | Backend development |
| FastAPI | Backend REST APIs |
| AWS Lambda | Serverless backend execution |
| Amazon API Gateway | API management and routing |
| Amazon DynamoDB | Observation snapshot storage |
| AWS Amplify | Frontend hosting and deployment |
| AWS CloudWatch | Backend logs and monitoring |
| AWS SAM | Serverless application deployment |
| AWS CLI | AWS resource management |

## 📊 Data Sources

Clear Air Window uses multiple environmental data sources.

### 1. CPCB through data.gov.in

- Publisher: Central Pollution Control Board (CPCB).
- Platform: Government of India's Open Government Data Platform.
- Resource ID: `3b01bcb8-0b14-4abf-b6f2-c1bfd384ba69`.

The backend includes an integration for retrieving available CPCB observations.

### 2. Open-Meteo

Open-Meteo is used as a fallback data source when CPCB records are unavailable.

Model-based estimates are distinguished from actual monitoring-station measurements.

### 3. OpenAQ Historical Observations

Historical pollutant observations from Chinchpada, Ambernath (MPCB) are included for trend analysis.

These observations are historical data, not a continuous live feed. Timezone, sensor and averaging-period metadata require verification before official AQI calculations.

**Data integrity:** Modelled estimates, historical observations and monitoring-station records must not be treated as interchangeable.

## 🏗️ AWS Architecture

Clear Air Window uses a serverless cloud architecture.

```text
                 USER
                   |
                   v
        AWS Amplify (React + Vite)
                   |
                   v
           Amazon API Gateway
                   |
                   v
          AWS Lambda (FastAPI)
                   |
             +-----+------+
             |            |
             v            v
       Amazon DynamoDB  Historical
       Observation      OpenAQ JSON
       Snapshots
             |
             v
       AWS CloudWatch
       Backend Logging
```

### How AWS is used

- **AWS Amplify:** Hosts the React frontend and provides public application access.
- **Amazon API Gateway:** Receives frontend API requests and routes them to the backend.
- **AWS Lambda:** Executes Python backend logic, API processing and data validation.
- **Amazon DynamoDB:** Stores environmental observation snapshots.
- **AWS CloudWatch:** Supports backend logging and monitoring.
- **AWS SAM:** Helps build and deploy the serverless backend infrastructure.

## 🚀 Getting Started

### Prerequisites

- Node.js
- npm
- Python 3.12+
- Git
- AWS CLI (for AWS deployment)
- AWS SAM CLI (for serverless deployment)

### 1. Clone the repository

```bash
git clone https://github.com/nutan1124/clear-air-window.git
cd clear-air-window
```

### 2. Run the frontend

```bash
cd frontend
npm install
npm run dev
```

Open:

```text
http://localhost:5173/
```

### 3. Run the backend

Open another terminal:

```bash
cd backend
python -m venv .venv
```

Activate the virtual environment on Windows:

```powershell
.\.venv\Scripts\Activate.ps1
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Configure your environment variables in `backend/.env`:

```env
DATA_GOV_API_KEY=your_data_gov_api_key
AWS_REGION=ap-south-1
OBSERVATIONS_TABLE=clear-air-observations
```

Do not commit `.env` or expose API credentials in GitHub.

Start the backend using the project's FastAPI entry point and configuration.

## 📁 Project Structure

```text
clear-air-window/
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── assets/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── index.css
│   │   └── main.jsx
│   ├── package.json
│   └── vite.config.js
│
├── backend/
│   ├── app/
│   │   ├── main.py
│   │   ├── cpcb.py
│   │   ├── db.py
│   │   ├── data_validator.py
│   │   └── station_data.py
│   ├── data/
│   │   └── chinchpada_observations.json
│   └── scripts/
│       └── ingest_cpcb.py
│
├── aws/
│   └── clear-air-window-lambda/
│       └── template.yaml
│
├── .gitignore
└── README.md
```

## ⚠️ Data Limitations

- Some displayed values may be illustrative or model-based fallback data.
- Historical OpenAQ observations are not live measurements.
- Pollutant concentrations are not automatically official AQI values.
- Official AQI calculation requires verified units and appropriate averaging periods according to CPCB methodology.
- The prototype evidence score is not a scientifically validated confidence score or health-safety rating.
- Clear Air Window does not certify that a location is safe for strenuous exercise.

## 👥 Team

Built by a two-member student team for **Winter Hacks 2026**.

## 🎯 Our Vision

Our vision is to make environmental information more accessible, understandable and actionable by helping communities compare outdoor locations using transparent data and explainable evidence.

---

**Clear Air Window — Better outdoor decisions start with better air-quality evidence.**
