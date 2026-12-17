
import { useState, useEffect } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
  useMap
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "./App.css";

// Illustrative data only. Replace with verified API observations later.
const locations = [

    {
  id: 1,
  name: "Gaondevi Ground",
  shortName: "Ground A",
  position: [19.2026406, 73.1898971],
  aqi: 95,
  updated: "Demo data",
  ageMinutes: 10,
  distance: 1.79,
  completeness: 100,
    station: "Chinchpada, Ambernath - MPCB",
  stationPosition: [19.215784, 73.199781],
  lastUpdated: "17-12-2026 15:00:00",
  pollutants: {
    PM25: 121,
    PM10: 166,
    NO2: 6,
    SO2: 27,
    CO: 38,
    NH3: 2,
    OZONE: 75
  },
  
  },
  {
    id: 2,
    name: "Central Cricket Ground",
    shortName: "Ground B",
    position: [19.09, 72.89],
    aqi: 72,
    updated: "3 hours ago",
    ageMinutes: 180,
    distance: 8,
    completeness: 80,
  },
  {
    id: 3,
    name: "College Practice Ground",
    shortName: "Ground C",
    position: [19.065, 72.86],
    aqi: 88,
    updated: "20 min ago",
    ageMinutes: 20,
    distance: 1,
    completeness: 100,
  },
];

function getAqiColor(aqi) {
  if (aqi <= 50) return "#16a34a";
  if (aqi <= 100) return "#d49b20";
  if (aqi <= 150) return "#ea7b27";
  if (aqi <= 200) return "#dc4545";
  if (aqi <= 300) return "#8b5cf6";
  return "#7f1d1d";
}


function calculateFreshness(ageMinutes) {
  if (ageMinutes <= 30) return 100;
  if (ageMinutes <= 60) return 80;
  if (ageMinutes <= 180) return 50;
  return 20;
}

function calculateDistance(distanceKm) {
  if (distanceKm <= 1) return 100;
  if (distanceKm <= 3) return 80;
  if (distanceKm <= 5) return 60;
  if (distanceKm <= 10) return 40;
  return 20;
}

function calculateReliability(location) {
  const freshness = calculateFreshness(location.ageMinutes);
  const distance = calculateDistance(location.distance);

  return Math.round(
    freshness * 0.40 +
    distance * 0.35 +
    location.completeness * 0.25
  );
}

function generateEvidenceInsight(location) {
  const issues = [];

  if (location.ageMinutes > 60) {
  issues.push(
    `the observation was last updated ${location.updated}`
  );
}

if (location.distance > 5) {
  issues.push(
    `the monitoring station is ${location.distance} km away`
  );
}

  if (location.completeness < 90) {
    issues.push(
      `data completeness is ${location.completeness}%`
    );
  }

  if (issues.length === 0) {
    return "Evidence is strong: the observation is recent, the monitoring station is nearby, and data completeness is high.";
  }

  return `Evidence is weaker because ${issues.join(" and ")}. Consider these limitations when comparing this ground.`;
}



function createMarkerIcon(aqi, selected) {
  const color = getAqiColor(aqi);

  return L.divIcon({
    className: "custom-marker",
    html: `
      <div class="marker-pin ${selected ? "selected" : ""}"
           style="--marker-color:${color}">
        <span>${aqi}</span>
      </div>
    `,
    iconSize: [42, 48],
    iconAnchor: [21, 42],
    popupAnchor: [0, -40],
  });
}

function MapFocus({ location }) {
  const map = useMap();

  if (location) {
    map.flyTo(location.position, 14, { duration: 0.8 });
  }

  return null;
  
}


function App() {

function WalkingRoute({ location }) {
  const [route, setRoute] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!location?.stationPosition) return;

    const [groundLat, groundLng] = location.position;
    const [stationLat, stationLng] = location.stationPosition;

    const url =
      `https://routing.openstreetmap.de/routed-foot/route/v1/driving/` +
      `${groundLng},${groundLat};${stationLng},${stationLat}` +
      `?overview=full&geometries=geojson`;

    fetch(url)
      .then(response => response.json())
      .then(data => {
        if (data.code !== "Ok" || !data.routes?.length) {
          throw new Error("No walking route found");
        }

        setRoute(data.routes[0]);
        setError("");
      })
      .catch(() => {
        setError("Walking route unavailable. Please try again.");
        setRoute(null);
      });
  }, [location]);

  if (error) return <p>{error}</p>;
  if (!route) return null;

  const routePositions = route.geometry.coordinates.map(
    ([lng, lat]) => [lat, lng]
  );

  return (
  <>
    <Polyline
      positions={routePositions}
      pathOptions={{
        color: "#16a34a",
        weight: 7
      }}
      eventHandlers={{
        click: (event) => {
          L.popup()
            .setLatLng(event.latlng)
            .setContent(
              `Shortest distance: ${(route.distance / 1000).toFixed(2)} km`
            )
            .openOn(event.target._map);
        }
      }}
    />
  </>
);
}

  const [selected, setSelected] = useState(1);

  const selectedLocation = locations.find(
    (location) => location.id === selected
  );

  const reliabilityScore = calculateReliability(selectedLocation);

  // Rank grounds by lowest AQI
  const aqiRanking = [...locations].sort(
    (a, b) => a.aqi - b.aqi
  );

  // Rank grounds by highest evidence reliability
  const reliabilityRanking = [...locations].sort(
    (a, b) =>
      calculateReliability(b) - calculateReliability(a)
  );

  // Comparison insights
  const bestAqiGround = aqiRanking[0];

  const lowestEvidenceGround = [...locations].sort(
    (a, b) => calculateReliability(a) - calculateReliability(b)
  )[0];

  return (

    <div className="app">
      {/* Navigation */}
      <header className="navbar">
        <a href="#" className="brand">
          <div className="brand-logo">CW</div>
          <div>
            <span className="brand-name">clear air window</span>
            <span className="brand-caption">ENVIRONMENTAL INTELLIGENCE</span>
          </div>
        </a>

        <nav className="nav-links">
          <a className="nav-active" href="#overview">Overview</a>
          <a href="#map-section">Explore map</a>
          <a href="#comparison">Compare grounds</a>
        </nav>

        <div className="header-status">
          <span className="status-dot" />
          DEMO MODE
        </div>
      </header>

      <main className="container" id="overview">
        {/* Introduction */}
        <section className="hero">
          <div>
            <div className="eyebrow">
              <span /> CAMPUS & OUTDOOR INTELLIGENCE
            </div>

            <h1>
              Make your next
              <br />
              outdoor decision <span>informed.</span>
            </h1>

            <p className="hero-description">
              Understand the air around your grounds. Compare monitoring
              stations, evaluate data reliability and make informed
              outdoor activity decisions.
            </p>
          </div>

          <div className="hero-location">
            <span className="location-icon">⌖</span>
            <div>
              <strong>Mumbai Region</strong>
              <small>Illustrative demo locations</small>
            </div>
          </div>
        </section>

        {/* Summary */}
        <section className="metrics">
          <div className="metric">
            <span className="metric-label">LOCATIONS</span>
            <strong>03</strong>
            <small>Grounds being compared</small>
          </div>

          <div className="metric">
            <span className="metric-label">AVERAGE AQI</span>
            <strong>85</strong>
            <small>Across demo observations</small>
          </div>

          <div className="metric">
            <span className="metric-label">FRESH READINGS</span>
            <strong>02 <span className="metric-muted">/ 03</span></strong>
            <small>Observed within 30 minutes</small>
          </div>

          <div className="metric">
            <span className="metric-label">DATA SOURCE</span>
            <strong className="metric-demo">DEMO</strong>
            <small>Live API not connected</small>
          </div>
        </section>

        {/* Map and selected location */}
        <section className="map-layout" id="map-section">
          <div className="panel map-panel">
            <div className="panel-header">
              <div>
                <div className="eyebrow">GEOGRAPHIC EXPLORER</div>
                <h2>Air quality around you</h2>
                <p>Select a location to inspect its available evidence.</p>
              </div>

              <span className="map-count">03 LOCATIONS</span>
            </div>

            <div className="map-wrapper">
              <MapContainer
                center={[19.209, 73.195]}
                zoom={13}
                scrollWheelZoom={true}
                className="leaflet-map"
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                {locations.map((location) => (
                  <Marker
                    key={location.id}
                    position={location.position}
                    icon={createMarkerIcon(
                      location.aqi,
                      selected === location.id
                    )}
                    eventHandlers={{
                      click: () => setSelected(location.id),
                    }}
                  >
                    <Popup>
                      <strong>{location.name}</strong>
                      <br />
                      Demo AQI: {location.aqi}
                      <br />
                      Station distance: {location.distance} km
                      <br />
                      Updated: {location.updated}
                    </Popup>
                  </Marker>
                ))}
                {selectedLocation.stationPosition && (
  <Marker
    position={selectedLocation.stationPosition}
    icon={L.divIcon({
      className: "",
      html: `
        <div style="
          width: 18px;
          height: 18px;
          background: #2563eb;
          border: 3px solid white;
          border-radius: 50%;
          box-shadow: 0 2px 8px rgba(0,0,0,0.35);
        "></div>
      `,
      iconSize: [18, 18],
      iconAnchor: [9, 9],
    })}
  >
      <Popup>
        <strong>{selectedLocation.station}</strong>
        <br />
        Monitoring station
        <br />
        Last updated: {selectedLocation.lastUpdated}
      </Popup>
    </Marker>
  )}
                <WalkingRoute location={selectedLocation} />
                <MapFocus location={selectedLocation} />
                
                {selectedLocation.stationPosition && (
  <Polyline
    positions={[
      selectedLocation.position,
      selectedLocation.stationPosition
    ]}
    pathOptions={{
      color: "#2563eb",
      weight: 3,
      dashArray: "6 8"
    }}
  />
)}

<MapFocus location={selectedLocation} />
              </MapContainer>
            </div>

            <div className="map-legend">
              <span><i className="legend-green" /> Good</span>
              <span><i className="legend-yellow" /> Moderate</span>
              <span><i className="legend-orange" /> Poor</span>
              <span className="map-credit">© OpenStreetMap contributors</span>
            </div>
          </div>

          {/* Selected location */}
          <aside className="panel detail-panel">
            <div className="eyebrow">SELECTED LOCATION</div>

            <h2>{selectedLocation.name}</h2>

            <div className="aqi-display">
              <div>
                <span className="aqi-label">AIR QUALITY INDEX</span>
                <strong style={{ color: getAqiColor(selectedLocation.aqi) }}>
                  {selectedLocation.aqi}
                </strong>
                <span className="aqi-category">
                  {selectedLocation.category}
                </span>
              </div>

              <div
                className="aqi-indicator"
                style={{
                  background: getAqiColor(selectedLocation.aqi),
                }}
              />
            </div>

            <div className="detail-divider" />

            <div className="evidence-title">
              <h3>Observation evidence</h3>
              <span>DEMO</span>
            </div>
            <div className="pollutant-grid">
  {selectedLocation.pollutants && (
    <>
      <div className="pollutant-item">
        <span>PM2.5</span>
        <strong>{selectedLocation.pollutants.PM25} µg/m³</strong>
      </div>

      <div className="pollutant-item">
        <span>PM10</span>
        <strong>{selectedLocation.pollutants.PM10} µg/m³</strong>
      </div>

      <div className="pollutant-item">
        <span>NO₂</span>
        <strong>{selectedLocation.pollutants.NO2} µg/m³</strong>
      </div>

      <div className="pollutant-item">
        <span>SO₂</span>
        <strong>{selectedLocation.pollutants.SO2} µg/m³</strong>
      </div>

      <div className="pollutant-item">
        <span>CO</span>
        <strong>{selectedLocation.pollutants.CO} mg/m³</strong>
      </div>

      <div className="pollutant-item">
        <span>NH₃</span>
        <strong>{selectedLocation.pollutants.NH3} µg/m³</strong>
      </div>

      <div className="pollutant-item">
        <span>O₃</span>
        <strong>{selectedLocation.pollutants.OZONE} µg/m³</strong>
      </div>
    </>
  )}
</div>

            <div className="reliability-box">
              <div className="reliability-heading">
                <h3>Evidence reliability</h3>
                <strong>{reliabilityScore}/100</strong>
              </div>

              <div className="insight-box">
                <h3>Why this score?</h3>
                <p>{generateEvidenceInsight(selectedLocation)}</p>
              </div>


              <div className="score-track">
                <div
                  className="score-fill"
                  style={{ width: `${reliabilityScore}%` }}
                />
              </div>

              <p>
                Based on observation freshness, station distance
                and data completeness.
              </p>
            </div>


            <div className="evidence-row">
              <span>Last observation</span>
              <strong>{selectedLocation.updated}</strong>
            </div>

            <div className="evidence-row">
              <span>Station distance</span>
              <strong>{selectedLocation.distance} km</strong>
            </div>

            <div className="evidence-row">
              <span>Data completeness</span>
              <strong>{selectedLocation.completeness}%</strong>
            </div>

            <div className="evidence-row">
              <span>Evidence freshness</span>
              <strong>
                {selectedLocation.updated === "3 hours ago"
                  ? "Stale"
                  : "Recent"}
              </strong>
            </div>

            <div className="data-note">
              <strong>Evidence matters.</strong>
              <p>
                An AQI value alone does not establish how reliable a
                location comparison is. Consider reading age, station
                distance and data completeness together.
              </p>
            </div>
          </aside>
        </section>

        
{/* Comparison */}
<section className="comparison-section" id="comparison">
  <div className="section-title">
    <div>
      <div className="eyebrow">SIDE-BY-SIDE ANALYSIS</div>
      <h2>Compare outdoor locations</h2>
      <p>Choose a ground to inspect its monitoring evidence.</p>
    </div>
    <span className="comparison-count">03 GROUNDS</span>
  </div>

  {/* Comparison table */}
  <div className="comparison-table">
    <div className="table-head">
      <span>LOCATION</span>
      <span>AQI</span>
      <span>OBSERVATION AGE</span>
      <span>STATION DISTANCE</span>
      <span>COMPLETENESS</span>
    </div>

    {locations.map((location) => (
      <button
        type="button"
        className={`table-row ${
          selected === location.id ? "row-selected" : ""
        }`}
        key={location.id}
        onClick={() => setSelected(location.id)}
      >
        <span className="table-location">
          <span className="location-marker" />
          <strong>{location.shortName}</strong>
        </span>

        <span
          className="table-aqi"
          style={{ color: getAqiColor(location.aqi) }}
        >
          {location.aqi}
        </span>

        <span>{location.updated}</span>
        <span>{location.distance} km</span>
        <span>{location.completeness}%</span>
      </button>
    ))}
  </div>


{/* Ground rankings */}
<section className="ranking-section">
  <div className="eyebrow">LOCATION ANALYSIS</div>
  <h2>Ground rankings</h2>
  <p>
    Compare air-quality readings separately from evidence reliability.
  </p>

  <div className="ranking-grid">

    {/* AQI ranking */}
    <div className="ranking-card">
      <h3>Best AQI reading</h3>
      <p>Lower AQI ranks higher.</p>

      {aqiRanking.map((location) => {
        const rank =
          locations.filter((item) => item.aqi < location.aqi).length + 1;

        return (
          <div className="ranking-row" key={location.id}>
            <span>{rank}. {location.name}</span>
            <strong>{location.aqi}</strong>
          </div>
        );
      })}
    </div>

    {/* Evidence ranking */}
    <div className="ranking-card">
      <h3>Strongest evidence</h3>
      <p>Higher evidence reliability ranks higher.</p>

      {reliabilityRanking.map((location) => {
        const score = calculateReliability(location);

        const rank =
          locations.filter(
            (item) => calculateReliability(item) > score
          ).length + 1;

        return (
          <div className="ranking-row" key={location.id}>
            <span>{rank}. {location.name}</span>
            <strong>{score}/100</strong>
          </div>
        );
      })}
    </div>

  </div>

  {/* Comparison insight */}
  <div className="comparison-insight">
    <h3>Comparison insight</h3>
      <p>
      <strong>{bestAqiGround.name}</strong> has the lowest AQI
      ({bestAqiGround.aqi}), but its evidence reliability is only
      {calculateReliability(bestAqiGround)}/100.
      Its observation is older and its monitoring station is farther away.
      Verify the reading before relying on this comparison.
    </p>
  </div>
</section>


  <div className="method-note">
    <span>i</span>
    <p>
      Demo observations are illustrative and are not live
      measurements, forecasts or health advice. Evidence
      completeness is not a validated reliability score.
    </p>
  </div>
</section>


        <footer className="footer">
          <div className="footer-brand">CLEAR AIR WINDOW</div>
          <span>Know the air. Compare locations. Plan with confidence.</span>
          <span>Built for smarter outdoor planning.</span>
        </footer>
      </main>
    </div>
  );
}

export default App;
