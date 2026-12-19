import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { CalendarClock, DatabaseZap } from "lucide-react";

export default function HistoricalTrends({ historyData, historyError, loading }) {
  const snapshots = historyData?.snapshots || [];

  const chartData = [...snapshots]
    .reverse()
    .map((snap) => {
      const missingCount = snap.validation?.missing_pollutants?.length ?? 0;
      const completeness = Math.max(0, Math.round(((7 - missingCount) / 7) * 100));
      const ts = snap.ingested_at ? snap.ingested_at.slice(5, 16).replace("T", " ") : "";
      return {
        time: ts,
        records: snap.total_records ?? 0,
        completeness,
        usable: snap.validation?.has_usable_readings ? "Yes" : "No",
      };
    });

  return (
    <section className="history-section" aria-label="Historical trends">
      <div className="panel">
        <div className="section-title">
          <div>
            <div className="eyebrow">
              <span /> HISTORICAL TRENDS
            </div>
            <h2>Snapshot &amp; observation history</h2>
            <p>
              Tracks stored CPCB ingestion snapshots and validation completeness over time.
            </p>
          </div>
          <span className="mode-badge badge-neutral">
            {snapshots.length > 0 ? `${snapshots.length} SNAPSHOTS` : "NO STORED HISTORY"}
          </span>
        </div>

        {loading ? (
          <div className="empty-state">
            <CalendarClock size={20} />
            <div>
              <strong>Checking historical snapshots...</strong>
              <p>Querying /api/air-quality/history for stored observations.</p>
            </div>
          </div>
        ) : snapshots.length === 0 ? (
          <div className="empty-state">
            <DatabaseZap size={20} />
            <div>
              <strong>Historical trend data unavailable</strong>
              <p>
                {historyError ||
                  "No stored snapshots were returned. Historical AQI and pollutant trends require DynamoDB snapshot storage (OBSERVATIONS_TABLE) to be configured and populated."}
              </p>
            </div>
          </div>
        ) : (
          <div className="chart-container">
            <ResponsiveContainer width="100%" height={240}>
              <AreaChart data={chartData} margin={{ top: 10, right: 16, left: -10, bottom: 4 }}>
                <defs>
                  <linearGradient id="histFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#047857" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#047857" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis dataKey="time" tick={{ fill: "var(--text-muted)", fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fill: "var(--text-muted)", fontSize: 12 }} />
                <Tooltip
                  contentStyle={{
                    background: "var(--surface)",
                    border: "1px solid var(--border)",
                    borderRadius: "12px",
                    color: "var(--text)",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="completeness"
                  name="Completeness (%)"
                  stroke="#047857"
                  strokeWidth={2}
                  fill="url(#histFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </section>
  );
}
