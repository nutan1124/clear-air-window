import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Info } from "lucide-react";
import { POLLUTANT_META } from "../data/demoLocations";

export default function PollutantAnalysis({ selectedLocation, validation }) {
  if (!selectedLocation) return null;

  const pollutants = selectedLocation.pollutants;
  const missingSet = new Set(validation?.missing_pollutants || []);

  const chartData = pollutants
    ? POLLUTANT_META.map((meta) => ({
        name: meta.label,
        value: pollutants[meta.key] ?? 0,
        unit: meta.unit,
        available: pollutants[meta.key] != null,
      })).filter((d) => d.available)
    : [];

  return (
    <section className="pollutant-section" aria-label="Detailed pollutant analysis">
      <div className="panel">
        <div className="section-title">
          <div>
            <div className="eyebrow">
              <span /> POLLUTANT OBSERVATIONS
            </div>
            <h2>Detailed pollutant breakdown — {selectedLocation.name}</h2>
            <p>
              Individual concentration readings reported by{" "}
              <strong>{selectedLocation.station || "the reference station"}</strong>.
            </p>
          </div>
          <span
            className={`mode-badge ${
              selectedLocation.isDemo ? "badge-demo" : "badge-live"
            }`}
          >
            {selectedLocation.isDemo ? "DEMO VALUES" : "LIVE VALUES"}
          </span>
        </div>

        {!pollutants ? (
          <div className="empty-state">
            <Info size={20} />
            <div>
              <strong>Pollutant breakdown unavailable for {selectedLocation.name}</strong>
              <p>
                This illustrative ground does not include per-pollutant concentrations.
                Select <strong>Gaondevi Ground</strong> to inspect all seven CPCB
                pollutant channels.
              </p>
            </div>
          </div>
        ) : (
          <>
            <div className="pollutant-cards-grid">
              {POLLUTANT_META.map((meta) => {
                const value = pollutants[meta.key];
                const isMissing = value == null || (!selectedLocation.isDemo && missingSet.has(meta.apiKey));

                return (
                  <article className="pollutant-card" key={meta.key}>
                    <div className="pollutant-card-head">
                      <span className="pollutant-symbol">{meta.label}</span>
                      <span className="pollutant-unit">{meta.unit}</span>
                    </div>
                    <strong className="pollutant-value">
                      {isMissing ? "N/A" : value}
                    </strong>
                    <div className="pollutant-fullname">{meta.fullName}</div>
                    <p className="pollutant-desc">{meta.description}</p>
                    <span className="pollutant-avg">{meta.averaging}</span>
                  </article>
                );
              })}
            </div>

            {chartData.length > 0 && (
              <div className="chart-box pollutant-chart-box">
                <div className="chart-header">
                  <div>
                    <h3>Pollutant concentration profile</h3>
                    <p>
                      Displayed in reported units (µg/m³ for particulates/gases,
                      mg/m³ for CO).
                    </p>
                  </div>
                  {selectedLocation.isDemo && <span className="demo-chip">DEMO</span>}
                </div>
                <div className="chart-container">
                  <ResponsiveContainer width="100%" height={260}>
                    <BarChart
                      data={chartData}
                      margin={{ top: 12, right: 16, left: 0, bottom: 4 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                      <XAxis dataKey="name" tick={{ fill: "var(--text-muted)", fontSize: 12 }} />
                      <YAxis tick={{ fill: "var(--text-muted)", fontSize: 12 }} />
                      <Tooltip
                        formatter={(val, _name, props) => [
                          `${val} ${props.payload.unit}`,
                          "Concentration",
                        ]}
                        contentStyle={{
                          background: "var(--surface)",
                          border: "1px solid var(--border)",
                          borderRadius: "12px",
                          color: "var(--text)",
                        }}
                      />
                      <Bar dataKey="value" radius={[8, 8, 0, 0]} maxBarSize={48}>
                        {chartData.map((entry, idx) => (
                          <Cell
                            key={entry.name}
                            fill={idx % 2 === 0 ? "#047857" : "#0F766E"}
                          />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            )}
          </>
        )}

        <div className="method-note">
          <Info size={16} />
          <p>
            <strong>Averaging &amp; unit notice:</strong> Raw pollutant concentrations are
            not official CPCB AQI values. Official AQI calculation requires verified
            units and 8-hour or 24-hour averaging periods per CPCB methodology.
          </p>
        </div>
      </div>
    </section>
  );
}
