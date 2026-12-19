import { useState } from "react";
import { AlertTriangle, Award, CheckCircle2, Clock, Info } from "lucide-react";
import {
  calculateEvidenceScore,
  getAqiColor,
  getFreshnessStatus,
} from "../utils/airQuality";

const PRACTICE_WINDOWS = [
  {
    id: "morning",
    label: "Morning Nets (6:30–8:30 AM)",
    smogNote:
      "Winter morning temperature inversions often trap PM2.5 and PM10 near pitch level. Verify a fresh (<30 min), nearby station reading before starting high-intensity bowling or fielding.",
    badge: "Higher Inversion Risk",
    tone: "amber",
  },
  {
    id: "afternoon",
    label: "Afternoon Session (3:00–5:00 PM)",
    smogNote:
      "Daytime warming typically improves vertical air mixing compared to early morning, though ground-level ozone can peak. Prefer grounds backed by recent, nearby station evidence.",
    badge: "Better Mixing Window",
    tone: "emerald",
  },
  {
    id: "evening",
    label: "Evening Practice (5:30–7:30 PM)",
    smogNote:
      "As temperatures drop after sunset, winter smog and traffic particulates can re-accumulate. Check how recently the nearest station reported before extending nets.",
    badge: "Watch Freshness",
    tone: "amber",
  },
];

export default function SmartRecommendation({ locations, onSelectGround }) {
  const [selectedWindow, setSelectedWindow] = useState("afternoon");

  if (!locations || locations.length === 0) return null;

  const aqiSorted = [...locations].sort((a, b) => a.aqi - b.aqi);
  const evidenceSorted = [...locations].sort(
    (a, b) => calculateEvidenceScore(b) - calculateEvidenceScore(a)
  );

  const bestAqi = aqiSorted[0];
  const strongestEvidence = evidenceSorted[0];
  const bestAqiEvidence = calculateEvidenceScore(bestAqi);
  const strongestEvidenceScore = calculateEvidenceScore(strongestEvidence);
  const sameWinner = bestAqi.id === strongestEvidence.id;

  const freshness = getFreshnessStatus(strongestEvidence.ageMinutes);
  const activeWindow =
    PRACTICE_WINDOWS.find((w) => w.id === selectedWindow) || PRACTICE_WINDOWS[1];

  return (
    <section
      className="recommendation-section"
      aria-label="Practice ground and window advisor"
    >
      <div className="panel recommendation-panel">
        <div className="rec-header">
          <div>
            <div className="eyebrow">
              <span /> CAPTAIN&apos;S PRACTICE ADVISOR
            </div>
            <h2>Ground Comparability &amp; Practice Window</h2>
            <p>
              One ground may have a station next door while another only has a
              distant reading from hours ago. Weigh both AQI and evidence
              freshness before calling practice.
            </p>
          </div>
          <span className="prototype-badge">
            <Info size={13} /> Prototype Evidence Metric
          </span>
        </div>

        {/* Practice Time Window Selector */}
        <div className="window-advisor">
          <div className="window-advisor-top">
            <span className="window-title">
              <Clock size={15} /> Target Practice Window:
            </span>
            <div className="window-pills" role="tablist" aria-label="Practice windows">
              {PRACTICE_WINDOWS.map((win) => (
                <button
                  key={win.id}
                  type="button"
                  role="tab"
                  aria-selected={selectedWindow === win.id}
                  className={`window-pill ${
                    selectedWindow === win.id ? "active" : ""
                  }`}
                  onClick={() => setSelectedWindow(win.id)}
                >
                  {win.label}
                </button>
              ))}
            </div>
          </div>
          <div className="window-guidance">
            <span className={`window-badge tone-${activeWindow.tone}`}>
              {activeWindow.badge}
            </span>
            <p>{activeWindow.smogNote}</p>
          </div>
        </div>

        <div className="rec-grid">
          <div className="rec-card rec-card-evidence">
            <div className="rec-card-top">
              <span className="rec-tag rec-tag-emerald">
                <Award size={14} /> Most Reliable Station Evidence (#1)
              </span>
              {strongestEvidence.isDemo && <span className="demo-chip">DEMO</span>}
            </div>

            <div className="rec-main">
              <div>
                <h3>{strongestEvidence.name}</h3>
                <p className="rec-sub">
                  {strongestEvidence.station || "Reference station"}
                </p>
              </div>
              <button
                type="button"
                className="btn-link"
                onClick={() => onSelectGround(strongestEvidence.id)}
              >
                Inspect on map →
              </button>
            </div>

            <div className="rec-stats">
              <div>
                <span>Displayed AQI</span>
                <strong style={{ color: getAqiColor(strongestEvidence.aqi) }}>
                  {strongestEvidence.aqi}
                </strong>
              </div>
              <div>
                <span>Evidence Score</span>
                <strong>{strongestEvidenceScore}/100</strong>
              </div>
              <div>
                <span>Last Reported</span>
                <strong>
                  {freshness.label} ({strongestEvidence.updated})
                </strong>
              </div>
              <div>
                <span>Station Distance</span>
                <strong>{strongestEvidence.distance} km</strong>
              </div>
            </div>

            <p className="rec-why">
              <CheckCircle2 size={14} className="inline-icon-emerald" />
              <span>
                Best-supported comparison: station is only{" "}
                <strong>{strongestEvidence.distance} km</strong> away, reported{" "}
                <strong>{strongestEvidence.updated}</strong>, with{" "}
                <strong>{strongestEvidence.completeness}%</strong> pollutant
                completeness.
              </span>
            </p>
          </div>

          <div className="rec-card rec-card-aqi">
            <div className="rec-card-top">
              <span className="rec-tag rec-tag-teal">
                Lowest Displayed AQI (#1)
              </span>
              {bestAqi.isDemo && <span className="demo-chip">DEMO</span>}
            </div>

            <div className="rec-main">
              <div>
                <h3>{bestAqi.name}</h3>
                <p className="rec-sub">
                  {bestAqi.station || "Reference station"}
                </p>
              </div>
              <button
                type="button"
                className="btn-link"
                onClick={() => onSelectGround(bestAqi.id)}
              >
                Inspect on map →
              </button>
            </div>

            <div className="rec-stats">
              <div>
                <span>Displayed AQI</span>
                <strong style={{ color: getAqiColor(bestAqi.aqi) }}>
                  {bestAqi.aqi}
                </strong>
              </div>
              <div>
                <span>Evidence Score</span>
                <strong>{bestAqiEvidence}/100</strong>
              </div>
              <div>
                <span>Last Reported</span>
                <strong>{bestAqi.updated}</strong>
              </div>
              <div>
                <span>Station Distance</span>
                <strong>{bestAqi.distance} km</strong>
              </div>
            </div>

            <p className="rec-why">
              <AlertTriangle size={14} className="inline-icon-amber" />
              <span>
                {sameWinner
                  ? "Also holds the lowest displayed AQI among compared grounds."
                  : `Caution: shows the lowest AQI (${bestAqi.aqi}), but its reading is ${bestAqi.updated} from ${bestAqi.distance} km away (evidence ${bestAqiEvidence}/100). A distant, stale reading may miss local winter smog at the pitch.`}
              </span>
            </p>
          </div>
        </div>

        <div className="safety-disclaimer">
          <Info size={15} />
          <span>
            <strong>Important:</strong> A low displayed AQI or high prototype
            evidence score does <strong>not</strong> certify that a ground is
            safe for strenuous practice. Combine station freshness with visible
            haze, wind, and player health needs.
          </span>
        </div>
      </div>
    </section>
  );
}
