# 🌿 Clear Air Window

### Know the air. Compare locations. Plan with confidence.

Clear Air Window is an environmental intelligence platform designed to help schools, colleges, sports teams and outdoor activity organizers make more informed decisions about outdoor locations using air-quality observations and monitoring-station data.

Instead of displaying AQI alone, Clear Air Window considers observation freshness, monitoring-station distance and data completeness to explain how reliable the available evidence is.

## 🎯 Problem Statement

People planning outdoor activities often rely on a single AQI value without knowing:
- How recently the air-quality observation was updated.
- How far the monitoring station is from their chosen location.
- Whether all required pollutant observations are available.
- How much confidence they should place in a location comparison.

## 💡 Our Solution

Clear Air Window combines air-quality observations, geographical information and evidence-based comparison to help users understand environmental conditions around outdoor locations.

## ✨ Key Features

- **Interactive Map:** Explore outdoor grounds and air-quality monitoring stations.
- **Pollutant Monitoring:** Display PM2.5, PM10, NO₂, SO₂, CO, NH₃ and O₃ observations.
- **Evidence Reliability:** Evaluate observation freshness, station distance and data completeness.
- **Location Comparison:** Compare air-quality observations across multiple grounds.
- **Station Distance:** Visualize the relationship between a ground and its monitoring station.
- **Route Visualization:** Display the mapped route between selected locations.
- **Explainable Insights:** Understand why evidence for a location is stronger or weaker.

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| React | Frontend development |
| Vite | Development server and build tool |
| JavaScript | Application logic |
| Leaflet | Interactive maps |
| React Leaflet | React map components |
| OpenStreetMap | Map data |
| Python | Planned backend development |
| AWS Lambda | Planned serverless backend |
| Amazon DynamoDB | Planned data storage |
| Amazon EventBridge | Planned scheduled data ingestion |
| AWS Amplify | Planned frontend hosting |

## 📊 Data Source

The project uses air-quality observations from the Government of India's data.gov.in platform.

Dataset: Real-time Air Quality Index from Various Locations  
Publisher: Central Pollution Control Board (CPCB)

Dataset API resource ID: `3b01bcb8-0b14-4abf-b6f2-c1bfd384ba69`

The pollutant observations are not themselves AQI values. Official pollutant-specific CPCB methodology is required before calculating AQI.

## 🚀 Getting Started

### Prerequisites

- Node.js
- npm
- Git

### Installation

Clone the repository:

```bash
git clone https://github.com/nutan1124/clear-air-window.git
```

Navigate to the frontend:

```bash
cd clear-air-window/frontend
```

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open the local URL displayed in your terminal, usually:

```text
http://localhost:5173/
```

## 🏗️ Project Structure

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
├── .gitignore
└── README.md
```

## ☁️ AWS Architecture — Planned

The intended cloud architecture includes:

- AWS Lambda for backend APIs and data processing.
- Amazon DynamoDB for storing observations.
- Amazon EventBridge for scheduled data ingestion.
- AWS Amplify for frontend hosting.

These AWS integrations are planned and are not yet implemented in the current prototype.

## ⚠️ Current Project Status

The project is under active development.

Currently implemented:
- React dashboard.
- Interactive map.
- Ground and monitoring-station markers.
- Pollutant observation display.
- Prototype evidence reliability scoring.
- Route visualization.

Still in development:
- Automated CPCB data ingestion.
- Official AQI calculation.
- AWS backend integration.
- Persistent observation storage.
- Production deployment.

Some displayed values are prototype or test data. They should not be interpreted as current environmental measurements or health and safety advice.

## 👥 Team

Built by a two-member student team for Winter Hacks 2026.

## 🎯 Vision

Our vision is to make environmental information more understandable and actionable by helping communities compare outdoor locations using transparent data and explainable evidence.

---

**Clear Air Window — Better outdoor decisions start with better air-quality evidence.**
