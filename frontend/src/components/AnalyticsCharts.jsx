import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  calculateEvidenceScore,
  calculateFreshness,
  getAqiColor,
} from "../utils/airQuality";

export default function AnalyticsCharts({ locations, dataMode }) {
  if (!locations || locations.length === 0) return null;

  const hasDemo = locations.some((l) => l.isDemo);

  const chartData = locations.map((loc) => ({
    name: loc.name,
    shortName: loc.shortName,
    aqi: loc.aqi,
    evidence: calculateEvidenceScore(loc),
    freshnessScore: calculateFreshness(loc.ageMinutes),
    ageMinutes: loc.ageMinutes,
    isDemo: loc.isDemo,
  }));

  const aqiRanking = [...locations].sort((a, b) => a.aqi - b.aqi);
  const evidenceRanking = [...locations].sort(
    (a, b) => calculateEvidenceScore(b) - calculateEvidenceScore(a)
  );

  return (
    <section className="analytics-section" id="analytics" aria-label="Ground comparison analytics">
      <div className="section-title">
        <div>
          <div className="eyebrow">
            <span /> VISUAL ANALYTICS
          </div>
          <h2>Ground comparison &amp; evidence charts</h2>
          <p>
            Side-by-side comparison of displayed AQI, prototype evidence scores,
            and observation freshness.
          </p>
        </div>
        {hasDemo && (
          <span className="mode-badge badge-demo">
            {dataMode === "live" ? "INCLUDES DEMO GROUNDS" : "DEMO DATA"}
          </span>
        )}
      </div>

      <div className="charts-grid">
        {/* 1. AQI Comparison */}
        <div className="panel chart-card">
          <div className="chart-header">
            <div>
              <h3>Displayed AQI Comparison</h3>
              <p>Lower AQI indicates cleaner air reading.</p>
            </div>
            {hasDemo && <span className="demo-chip">DEMO</span>}
          </div>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={chartData} margin={{ top: 10, right: 12, left: -10, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="name" tick={{ fill: "var(--text-muted)", fontSize: 11 }} />
                <YAxis tick={{ fill: "var(--text-muted)", fontSize: 12 }} />
                <Tooltip
                  formatter={(value) => [value, "Displayed AQI"]}
                  labelFormatter={(_label, payload) => payload?.[0]?.payload?.name || ""}
                  contentStyle={{
                    background: "var(--surface)",
                    border: "1px solid var(--border)",
                    borderRadius: "12px",
                    color: "var(--text)",
                  }}
                />
                <Bar dataKey="aqi" name="Displayed AQI" radius={[8, 8, 0, 0]} maxBarSize={52}>
                  {chartData.map((entry) => (
                    <Cell key={entry.name} fill={getAqiColor(entry.aqi)} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 2. Evidence Score Comparison */}
        <div className="panel chart-card">
          <div className="chart-header">
            <div>
              <h3>Evidence Score Comparison</h3>
              <p>Prototype score (/100) from freshness, distance &amp; completeness.</p>
            </div>
            {hasDemo && <span className="demo-chip">PROTOTYPE</span>}
          </div>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={chartData} margin={{ top: 10, right: 12, left: -10, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="name" tick={{ fill: "var(--text-muted)", fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fill: "var(--text-muted)", fontSize: 12 }} />
                <Tooltip
                  formatter={(value) => [`${value}/100`, "Evidence Score"]}
                  labelFormatter={(_label, payload) => payload?.[0]?.payload?.name || ""}
                  contentStyle={{
                    background: "var(--surface)",
                    border: "1px solid var(--border)",
                    borderRadius: "12px",
                    color: "var(--text)",
                  }}
                />
                <Bar
                  dataKey="evidence"
                  name="Evidence Score"
                  fill="#047857"
                  radius={[8, 8, 0, 0]}
                  maxBarSize={52}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 3. Observation Freshness Comparison */}
        <div className="panel chart-card">
          <div className="chart-header">
            <div>
              <h3>Observation Freshness</h3>
              <p>Freshness score (100 = ≤30 min) vs. age in minutes.</p>
            </div>
            {hasDemo && <span className="demo-chip">DEMO</span>}
          </div>
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={chartData} margin={{ top: 10, right: 12, left: -10, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="name" tick={{ fill: "var(--text-muted)", fontSize: 11 }} />
                <YAxis tick={{ fill: "var(--text-muted)", fontSize: 12 }} />
                <Tooltip
                  labelFormatter={(_label, payload) => payload?.[0]?.payload?.name || ""}
                  contentStyle={{
                    background: "var(--surface)",
                    border: "1px solid var(--border)",
                    borderRadius: "12px",
                    color: "var(--text)",
                  }}
                />
                <Legend wrapperStyle={{ fontSize: "12px" }} />
                <Bar
                  dataKey="freshnessScore"
                  name="Freshness Score"
                  fill="#0F766E"
                  radius={[8, 8, 0, 0]}
                  maxBarSize={36}
                />
                <Bar
                  dataKey="ageMinutes"
                  name="Age (minutes)"
                  fill="#94A3B8"
                  radius={[8, 8, 0, 0]}
                  maxBarSize={36}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 4. Ground Ranking Visualization */}
        <div className="panel chart-card">
          <div className="chart-header">
            <div>
              <h3>Ground Ranking Visualization</h3>
              <p>AQI rank (lower better) vs. Evidence rank (higher better).</p>
            </div>
          </div>

          <div className="ranking-dual">
            <div className="ranking-col">
              <h4>By Displayed AQI</h4>
              {aqiRanking.map((loc, idx) => (
                <div className="ranking-row" key={`aqi-${loc.id}`}>
                  <span className="rank-name">
                    <span className="rank-num">{idx + 1}</span>
                    {loc.name}
                  </span>
                  <strong style={{ color: getAqiColor(loc.aqi) }}>
                    {loc.aqi}
                  </strong>
                </div>
              ))}
            </div>

            <div className="ranking-col">
              <h4>By Evidence Score</h4>
              {evidenceRanking.map((loc, idx) => {
                const score = calculateEvidenceScore(loc);
                return (
                  <div className="ranking-row" key={`ev-${loc.id}`}>
                    <span className="rank-name">
                      <span className="rank-num rank-num-emerald">{idx + 1}</span>
                      {loc.name}
                    </span>
                    <strong>{score}/100</strong>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
