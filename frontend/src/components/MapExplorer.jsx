import { useEffect, useState } from "react";
import {
  Circle,
  MapContainer,
  Marker,
  Polyline,
  Popup,
  TileLayer,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import {
  Crosshair,
  Info,
  Layers,
  Minus,
  Plus,
  Radio,
  ShieldAlert,
} from "lucide-react";
import {
  calculateEvidenceScore,
  generateEvidenceInsight,
  getAqiCategory,
  getAqiColor,
  getFreshnessStatus,
} from "../utils/airQuality";

function createMarkerIcon(aqi, selected) {
  const color = getAqiColor(aqi);
  return L.divIcon({
    className: "custom-marker",
    html: `
      <div class="marker-pin ${selected ? "selected" : ""}" style="--marker-color:${color}">
        <span>${aqi}</span>
      </div>
    `,
    iconSize: [42, 48],
    iconAnchor: [21, 42],
    popupAnchor: [0, -40],
  });
}

function createStationIcon() {
  return L.divIcon({
    className: "",
    html: `
      <div style="
        width: 18px;
        height: 18px;
        background: #0F766E;
        border: 3px solid #ffffff;
        border-radius: 50%;
        box-shadow: 0 2px 8px rgba(15, 23, 42, 0.35);
      "></div>
    `,
    iconSize: [18, 18],
    iconAnchor: [9, 9],
  });
}

function MapFocus({ location, resetTrigger }) {
  const map = useMap();

  useEffect(() => {
    if (location?.position) {
      map.flyTo(location.position, 14, { duration: 0.7 });
    }
  }, [location?.id, location?.position, resetTrigger, map]);

  return null;
}

function MapZoomControls({ onReset }) {
  const map = useMap();

  return (
    <div className="map-custom-controls" aria-label="Map zoom controls">
      <button
        type="button"
        className="map-ctrl-btn"
        onClick={() => map.zoomIn()}
        title="Zoom in"
        aria-label="Zoom in"
      >
        <Plus size={15} />
      </button>
      <button
        type="button"
        className="map-ctrl-btn"
        onClick={() => map.zoomOut()}
        title="Zoom out"
        aria-label="Zoom out"
      >
        <Minus size={15} />
      </button>
      <button
        type="button"
        className="map-ctrl-btn"
        onClick={onReset}
        title="Center on selected ground"
        aria-label="Center on selected ground"
      >
        <Crosshair size={15} />
      </button>
    </div>
  );
}

function WalkingRoute({ location }) {
  const [route, setRoute] = useState(null);
  const [routeError, setRouteError] = useState("");

  useEffect(() => {
    if (!location?.stationPosition || !location?.position) {
      return;
    }

    let cancelled = false;
    const [groundLat, groundLng] = location.position;
    const [stationLat, stationLng] = location.stationPosition;

    const url =
      `https://routing.openstreetmap.de/routed-foot/route/v1/driving/` +
      `${groundLng},${groundLat};${stationLng},${stationLat}` +
      `?overview=full&geometries=geojson`;

    fetch(url)
      .then((response) => response.json())
      .then((data) => {
        if (cancelled) return;
        if (data.code !== "Ok" || !data.routes?.length) {
          throw new Error("No walking route found");
        }
        setRoute(data.routes[0]);
        setRouteError("");
      })
      .catch(() => {
        if (cancelled) return;
        setRouteError("Walking route unavailable.");
        setRoute(null);
      });

    return () => {
      cancelled = true;
    };
  }, [location?.id, location?.position, location?.stationPosition]);

  if (!location?.stationPosition || routeError || !route) return null;

  const routePositions = route.geometry.coordinates.map(([lng, lat]) => [
    lat,
    lng,
  ]);

  return (
    <Polyline
      positions={routePositions}
      pathOptions={{
        color: "#047857",
        weight: 5,
        opacity: 0.85,
      }}
      eventHandlers={{
        click: (event) => {
          L.popup()
            .setLatLng(event.latlng)
            .setContent(
              `Walking route to station: ${(route.distance / 1000).toFixed(2)} km`
            )
            .openOn(event.target._map);
        },
      }}
    />
  );
}

const LAYER_OPTIONS = [
  { id: "all", label: "All Layers" },
  { id: "grounds", label: "Ground Locations" },
  { id: "stations", label: "Monitoring Stations" },
  { id: "aqi", label: "AQI Overview" },
];

export default function MapExplorer({
  locations,
  selectedLocation,
  onSelect,
  darkMode,
}) {
  const [activeLayer, setActiveLayer] = useState("all");
  const [resetTrigger, setResetTrigger] = useState(0);

  if (!selectedLocation) return null;

  const evidenceScore = calculateEvidenceScore(selectedLocation);
  const freshness = getFreshnessStatus(selectedLocation.ageMinutes);
  const proximityPercent = Math.max(
    10,
    Math.min(100, Math.round(100 - (selectedLocation.distance / 12) * 100))
  );

  const showGrounds =
    activeLayer === "all" || activeLayer === "grounds" || activeLayer === "aqi";
  const showStations = activeLayer === "all" || activeLayer === "stations";
  const showAqiRings = activeLayer === "aqi" || activeLayer === "all";

  const tileUrl = darkMode
    ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
    : "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";

  return (
    <section className="map-layout" id="map-section" aria-label="Interactive geographical map">
      <div className="panel map-panel">
        <div className="panel-header">
          <div>
            <div className="eyebrow">
              <span /> GEOGRAPHIC EXPLORER
            </div>
            <h2>Air quality around your grounds</h2>
            <p>
              Select a ground marker to inspect station distance, route, and
              observation evidence.
            </p>
          </div>

          <div className="map-header-right">
            <span className="map-count">
              {String(locations.length).padStart(2, "0")} LOCATIONS
            </span>
          </div>
        </div>

        <div className="map-layer-bar" role="tablist" aria-label="Map layer controls">
          <span className="layer-label">
            <Layers size={14} /> Layers:
          </span>
          {LAYER_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              role="tab"
              aria-selected={activeLayer === opt.id}
              className={`layer-pill ${activeLayer === opt.id ? "active" : ""}`}
              onClick={() => setActiveLayer(opt.id)}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="map-wrapper">
          <MapContainer
            center={selectedLocation.position}
            zoom={13}
            zoomControl={false}
            scrollWheelZoom={true}
            className="leaflet-map"
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url={tileUrl}
            />

            <MapZoomControls onReset={() => setResetTrigger((n) => n + 1)} />
            <MapFocus location={selectedLocation} resetTrigger={resetTrigger} />

            {showAqiRings &&
              locations.map((loc) => (
                <Circle
                  key={`ring-${loc.id}`}
                  center={loc.position}
                  radius={activeLayer === "aqi" ? 550 : 280}
                  pathOptions={{
                    color: getAqiColor(loc.aqi),
                    fillColor: getAqiColor(loc.aqi),
                    fillOpacity: selectedLocation.id === loc.id ? 0.22 : 0.1,
                    weight: selectedLocation.id === loc.id ? 2 : 1,
                  }}
                />
              ))}

            {showGrounds &&
              locations.map((loc) => (
                <Marker
                  key={loc.id}
                  position={loc.position}
                  icon={createMarkerIcon(loc.aqi, selectedLocation.id === loc.id)}
                  eventHandlers={{
                    click: () => onSelect(loc.id),
                  }}
                >
                  <Popup>
                    <div className="map-popup">
                      <strong>{loc.name}</strong>
                      <span>
                        {loc.isDemo ? "Demo AQI" : "Displayed AQI"}:{" "}
                        <b>{loc.aqi}</b> ({getAqiCategory(loc.aqi)})
                      </span>
                      <span>Station distance: {loc.distance} km</span>
                      <span>Updated: {loc.updated}</span>
                      <span>Evidence score: {calculateEvidenceScore(loc)}/100</span>
                    </div>
                  </Popup>
                </Marker>
              ))}

            {showStations &&
              locations
                .filter((loc) => loc.stationPosition)
                .map((loc) => (
                  <Marker
                    key={`station-${loc.id}`}
                    position={loc.stationPosition}
                    icon={createStationIcon()}
                  >
                    <Popup>
                      <div className="map-popup">
                        <strong>{loc.station}</strong>
                        <span>Monitoring station</span>
                        <span>Last updated: {loc.lastUpdated}</span>
                        <span>Distance to {loc.name}: {loc.distance} km</span>
                      </div>
                    </Popup>
                  </Marker>
                ))}

            {activeLayer === "all" && selectedLocation.stationPosition && (
              <>
                <Polyline
                  positions={[
                    selectedLocation.position,
                    selectedLocation.stationPosition,
                  ]}
                  pathOptions={{
                    color: "#0F766E",
                    weight: 3,
                    dashArray: "6 8",
                  }}
                />
                <WalkingRoute location={selectedLocation} />
              </>
            )}
          </MapContainer>
        </div>

        <div className="map-legend">
          <span>
            <i style={{ background: "#059669" }} /> Good (0–50)
          </span>
          <span>
            <i style={{ background: "#d97706" }} /> Satisfactory (51–100)
          </span>
          <span>
            <i style={{ background: "#ea580c" }} /> Moderate (101–200)
          </span>
          <span>
            <i style={{ background: "#dc2626" }} /> Poor (201–300)
          </span>
          <span>
            <i style={{ background: "#0F766E", border: "2px solid #fff" }} />{" "}
            Monitoring Station
          </span>
          <span className="map-credit">© OpenStreetMap contributors</span>
        </div>
      </div>

      {/* Selected location & Evidence Quality panel */}
      <aside className="panel detail-panel" aria-label="Selected ground evidence">
        <div className="detail-top-row">
          <div className="eyebrow">
            <span /> SELECTED LOCATION
          </div>
          <span
            className={`mode-badge ${
              selectedLocation.isDemo ? "badge-demo" : "badge-live"
            }`}
          >
            {selectedLocation.isDemo ? "DEMO DATA" : "LIVE OBSERVATION"}
          </span>
        </div>

        <h2>{selectedLocation.name}</h2>
        <p className="detail-station-name">
          <Radio size={13} />{" "}
          {selectedLocation.station || "No fixed station mapped"}
        </p>

        <div className="aqi-display">
          <div>
            <span className="aqi-label">DISPLAYED AQI</span>
            <strong style={{ color: getAqiColor(selectedLocation.aqi) }}>
              {selectedLocation.aqi}
            </strong>
            <span className="aqi-category">
              {getAqiCategory(selectedLocation.aqi)}
            </span>
          </div>

          <div
            className="aqi-indicator"
            style={{ background: getAqiColor(selectedLocation.aqi) }}
            aria-hidden="true"
          />
        </div>

        <div className="detail-divider" />

        {/* Dedicated Evidence Quality Analysis */}
        <div className="reliability-box">
          <div className="reliability-heading">
            <div>
              <h3>Evidence Quality Score</h3>
              <span className="prototype-sublabel">
                Illustrative prototype metric
              </span>
            </div>
            <strong>{evidenceScore}/100</strong>
          </div>

          <div className="score-track" aria-label={`Evidence score ${evidenceScore} out of 100`}>
            <div
              className="score-fill"
              style={{ width: `${evidenceScore}%` }}
            />
          </div>

          <div className="insight-box">
            <h4>Why this score?</h4>
            <p>{generateEvidenceInsight(selectedLocation)}</p>
          </div>

          <div className="evidence-metrics-list">
            <div className="evidence-row">
              <span>Observation freshness</span>
              <span className={`freshness-pill tone-${freshness.tone}`}>
                {freshness.label} · {selectedLocation.updated}
              </span>
            </div>

            <div className="evidence-row">
              <span>Station distance</span>
              <strong>{selectedLocation.distance} km</strong>
            </div>

            <div className="proximity-bar-wrap" title="Station proximity indicator">
              <div className="proximity-track">
                <div
                  className="proximity-fill"
                  style={{ width: `${proximityPercent}%` }}
                />
              </div>
              <small>
                {selectedLocation.distance <= 2
                  ? "Close proximity"
                  : selectedLocation.distance <= 5
                    ? "Moderate distance"
                    : "Distant station"}
              </small>
            </div>

            <div className="evidence-row">
              <span>Data completeness</span>
              <strong>{selectedLocation.completeness}%</strong>
            </div>
          </div>

          <div className="prototype-warning">
            <ShieldAlert size={14} />
            <span>
              Prototype score only — not a scientifically validated confidence
              or health safety rating.
            </span>
          </div>
        </div>

        <div className="data-note">
          <Info size={15} />
          <div>
            <strong>Evidence matters.</strong>
            <p>
              An AQI value alone does not establish how reliable a location
              comparison is. Weigh reading age, station distance, and
              completeness together.
            </p>
          </div>
        </div>
      </aside>
    </section>
  );
}
