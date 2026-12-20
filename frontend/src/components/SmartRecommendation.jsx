
import { useState } from "react";
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Clock,
  Info,
} from "lucide-react";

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
      "Winter morning temperature inversions can trap particulate matter near ground level. Check recent local observations before practice.",
    badge: "Higher Inversion Risk",
    tone: "amber",
  },
  {
    id: "afternoon",
    label: "Afternoon Session (3:00–5:00 PM)",
    smogNote:
      "Daytime warming can improve vertical air mixing, although ground-level ozone may increase. Check recent nearby station evidence.",
    badge: "Better Mixing Window",
    tone: "emerald",
  },
  {
    id: "evening",
    label: "Evening Practice (5:30–7:30 PM)",
    smogNote:
      "As temperatures drop, particulates can accumulate again. Check the latest available local station observations.",
    badge: "Watch Freshness",
    tone: "amber",
  },
];

export default function SmartRecommendation({
  locations,
  onSelectGround,
}) {
  const [selectedWindow, setSelectedWindow] = useState("afternoon");

  if (!locations || locations.length === 0) return null;

  // Only include locations inside the target Ambernath region.
  const localLocations = locations.filter((location) => {
    const area = (location.area || "").toLowerCase();

    return (
      area.includes("ambernath") &&
      !area.includes("outside target region")
    );
  });

  // Never recommend an outside-region demo location.
  const candidates = localLocations;

  const activeWindow =
    PRACTICE_WINDOWS.find((w) => w.id === selectedWindow) ||
    PRACTICE_WINDOWS[1];

  const strongestEvidence = candidates.length
    ? [...candidates].sort(
        (a, b) => calculateEvidenceScore(b) - calculateEvidenceScore(a)
      )[0]
    : null;

  const bestAqi = candidates.length
    ? [...candidates].sort((a, b) => a.aqi - b.aqi)[0]
    : null;

  const strongestEvidenceScore = strongestEvidence
    ? calculateEvidenceScore(strongestEvidence)
    : null;

  const bestAqiEvidence = bestAqi
    ? calculateEvidenceScore(bestAqi)
    : null;

  const sameWinner =
    strongestEvidence && bestAqi
      ? strongestEvidence.id === bestAqi.id
      : false;

  const freshness = strongestEvidence
    ? getFreshnessStatus(strongestEvidence.ageMinutes)
    : null;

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
              Compare station freshness, distance and displayed AQI
              using locations inside the selected target region.
            </p>
          </div>

          <span className="prototype-badge">
            <Info size={13} /> Prototype Evidence Metric
          </span>
        </div>

        <div className="window-advisor">
          <div className="window-advisor-top">
            <span className="window-title">
              <Clock size={15} /> Target Practice Window:
            </span>

            <div
              className="window-pills"
              role="tablist"
              aria-label="Practice windows"
            >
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

        {candidates.length === 0 ? (
          <div className="api-alert">
            <Info size={17} />
            <div>
              <strong>No verified Ambernath ground comparison available</strong>
              <p>
                Add verified local ground locations and supporting
                observations to enable regional recommendations.
                Outside-region demo locations are excluded.
              </p>
            </div>
          </div>
        ) : (
          <>
            {candidates.length === 1 && (
              <div className="api-alert">
                <Info size={16} />
                <div>
                  <strong>Limited local comparison</strong>
                  <p>
                    Only one Ambernath location is currently available.
                    Other demo locations outside the target region are excluded.
                  </p>
                </div>
              </div>
            )}

            <div className="rec-grid">

              {/* Strongest evidence */}
              <div className="rec-card rec-card-evidence">
                <div className="rec-card-top">
                  <span className="rec-tag rec-tag-emerald">
                    <Award size={14} />
                    Strongest Local Evidence
                  </span>

                  {strongestEvidence.isDemo && (
                    <span className="demo-chip">DEMO</span>
                  )}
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
                    onClick={() =>
                      onSelectGround(strongestEvidence.id)
                    }
                  >
                    Inspect on map →
                  </button>
                </div>

                <div className="rec-stats">
                  <div>
                    <span>Displayed AQI</span>
                    <strong
                      style={{
                        color: getAqiColor(strongestEvidence.aqi),
                      }}
                    >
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
                  <CheckCircle2
                    size={14}
                    className="inline-icon-emerald"
                  />
                  <span>
                    Highest illustrative evidence score among the
                    available Ambernath locations. Station distance:
                    <strong> {strongestEvidence.distance} km</strong>.
                  </span>
                </p>
              </div>

              {/* Lowest displayed AQI */}
              <div className="rec-card rec-card-aqi">
                <div className="rec-card-top">
                  <span className="rec-tag rec-tag-teal">
                    Lowest Displayed AQI
                  </span>

                  {bestAqi.isDemo && (
                    <span className="demo-chip">DEMO</span>
                  )}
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
                    <strong
                      style={{ color: getAqiColor(bestAqi.aqi) }}
                    >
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
                  <AlertTriangle
                    size={14}
                    className="inline-icon-amber"
                  />
                  <span>
                    {sameWinner
                      ? "This location also has the strongest local evidence."
                      : `Lowest displayed AQI among the local candidates. Evidence score: ${bestAqiEvidence}/100.`}
                  </span>
                </p>
              </div>
            </div>
          </>
        )}

        <div className="safety-disclaimer">
          <Info size={15} />
          <span>
            <strong>Important:</strong> A low displayed AQI or high
            prototype evidence score does not certify that a ground
            is safe for strenuous practice. Demo values are illustrative,
            not verified live conditions or health advice.
          </span>
        </div>

      </div>
    </section>
  );
}
