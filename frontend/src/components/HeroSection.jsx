import { MapPin, RefreshCw, ShieldCheck } from "lucide-react";

export default function HeroSection({
  region,
  dataMode,
  apiSource,
  loading,
  onRefresh,
  lastUpdated,
}) {
  const isLive = dataMode === "live";

  return (
    <section className="hero" aria-labelledby="hero-heading">
      <div className="hero-content">
        <div className="eyebrow">
          <span />
          <span>CAMPUS CRICKET · WINTER SMOG PLANNER</span>
        </div>

        <h1 id="hero-heading">
          Pick the right ground &amp; window for <span>practice.</span>
        </h1>

        <p className="hero-description">
          Built for campus cricket captains during winter smog: compare nearby
          air-quality readings, check when each station last reported, and see
          why a close, fresh station beats a distant hours-old reading.
        </p>

        <div className="hero-meta-row">
          <div className="hero-pill">
            <MapPin size={15} className="pill-icon" />
            <div>
              <small>SELECTED REGION</small>
              <strong>{region}</strong>
            </div>
          </div>

          <div className="hero-pill">
            <ShieldCheck size={15} className="pill-icon" />
            <div>
              <small>DATA MODE</small>
              <strong>
                {isLive
                  ? apiSource === "dynamodb"
                    ? "Live (DynamoDB)"
                    : "Live (CPCB API)"
                  : "Demo (Illustrative)"}
              </strong>
            </div>
          </div>

          <button
            type="button"
            className="btn-secondary refresh-btn"
            onClick={onRefresh}
            disabled={loading}
          >
            <RefreshCw size={14} className={loading ? "spin" : ""} />
            <span>{loading ? "Syncing..." : "Refresh Data"}</span>
          </button>
        </div>

        {lastUpdated && (
          <p className="hero-timestamp">
            Last sync: {lastUpdated} · &ldquo;Know the air. Compare locations. Plan with confidence.&rdquo;
          </p>
        )}
      </div>

      <div className="hero-visual" aria-hidden="true">
        <svg
          viewBox="0 0 320 240"
          className="hero-svg"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <circle
            cx="160"
            cy="120"
            r="96"
            className="svg-ring svg-ring-1"
            stroke="currentColor"
            strokeWidth="1"
            strokeDasharray="4 6"
          />
          <circle
            cx="160"
            cy="120"
            r="68"
            className="svg-ring svg-ring-2"
            stroke="currentColor"
            strokeWidth="1.2"
          />
          <circle
            cx="160"
            cy="120"
            r="40"
            className="svg-ring svg-ring-3"
            stroke="currentColor"
            strokeWidth="1.5"
          />
          <path
            d="M72 128C104 112 132 142 166 122C194 106 222 114 252 100"
            stroke="#047857"
            strokeWidth="2.5"
            strokeLinecap="round"
            className="svg-wave"
          />
          <path
            d="M84 148C118 134 144 160 176 142C202 128 226 134 246 122"
            stroke="#0F766E"
            strokeWidth="2"
            strokeLinecap="round"
            strokeOpacity="0.65"
          />
          <circle cx="160" cy="120" r="8" fill="#047857" />
          <circle cx="160" cy="120" r="15" fill="#047857" fillOpacity="0.16" />
          <circle cx="216" cy="86" r="5" fill="#0F766E" />
          <circle cx="104" cy="150" r="4.5" fill="#10B981" />
        </svg>
      </div>
    </section>
  );
}
