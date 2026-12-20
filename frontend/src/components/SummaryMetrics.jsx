import { Activity, Clock, Database, MapPin, Radio } from "lucide-react";

export default function SummaryMetrics({
  locations,
  dataMode,
  apiSource,
  loading,
}) {
  if (loading) {
    return (
      <section className="metrics" aria-label="Summary metrics loading">
        {[1, 2, 3, 4, 5].map((idx) => (
          <div className="metric skeleton-card" key={idx}>
            <div className="skeleton-line short" />
            <div className="skeleton-line tall" />
            <div className="skeleton-line medium" />
          </div>
        ))}
      </section>
    );
  }

  const totalLocations = locations.length;
  const avgAqi =
    totalLocations > 0
      ? Math.round(
          locations.reduce((sum, l) => sum + (Number(l.aqi) || 0), 0) /
            totalLocations
        )
      : "—";

  const freshCount = locations.filter(
    (l) => l.ageMinutes != null && l.ageMinutes <= 30
  ).length;

  const uniqueStations = new Set(
    locations.map((l) => l.station).filter(Boolean)
  ).size;

  const isLive = dataMode === "live";

  return (
    <section className="metrics" aria-label="Summary metrics">
      <div className="metric">
        <div className="metric-top">
          <span className="metric-label">LOCATIONS</span>
          <MapPin size={15} className="metric-icon" />
        </div>
        <strong>{String(totalLocations).padStart(2, "0")}</strong>
        <small>Grounds being compared</small>
      </div>

      <div className="metric">
        <div className="metric-top">
          <span className="metric-label">AVERAGE AQI</span>
          <Activity size={15} className="metric-icon" />
        </div>
        <strong>{avgAqi}</strong>
        <small>
          {isLive ? "Includes live + demo grounds" : "Across demo observations"}
        </small>
      </div>

      <div className="metric">
        <div className="metric-top">
          <span className="metric-label">FRESH OBSERVATIONS</span>
          <Clock size={15} className="metric-icon" />
        </div>
        <strong>
          {String(freshCount).padStart(2, "0")}{" "}
          <span className="metric-muted">
            / {String(totalLocations).padStart(2, "0")}
          </span>
        </strong>
        <small>Observed within 30 minutes</small>
      </div>

      <div className="metric">
        <div className="metric-top">
          <span className="metric-label">MONITORING STATIONS</span>
          <Radio size={15} className="metric-icon" />
        </div>
        <strong>{String(uniqueStations).padStart(2, "0")}</strong>
        <small>Referenced station sources</small>
      </div>

      <div className="metric">
        <div className="metric-top">
          <span className="metric-label">DATA SOURCE</span>
          <Database size={15} className="metric-icon" />
        </div>
        <strong className={isLive ? "metric-live" : "metric-demo"}>
          {isLive ? "LIVE" : "DEMO"}
        </strong>
        <small>
          {isLive
            ? apiSource === "dynamodb"
              ? "Connected to DynamoDB"
              : "Connected to CPCB API"
            : "CPCB observations unavailable"}
        </small>
      </div>
    </section>
  );
}
