import { AlertCircle, CheckCircle2, Database, Globe, Info } from "lucide-react";

export default function DataTransparency({
  dataMode,
  apiSource,
  apiError,
  lastUpdated,
  validation,
  totalRecords,
}) {
  const isLive = dataMode === "live";

  return (
    <section className="transparency-section" id="about" aria-label="Data source and transparency">
      <div className="transparency-grid">
        {/* Source & API Status */}
        <div className="panel">
          <div className="eyebrow">
            <span /> DATA SOURCE &amp; TRANSPARENCY
          </div>
          <h2>CPCB &amp; API Pipeline Status</h2>
          <p className="panel-sub">
            Clear Air Window surfaces data provenance and validation checks
            alongside every reading.
          </p>

          <div className="status-list">
            <div className="status-row">
              <span>Dataset Publisher</span>
              <strong>CPCB via data.gov.in</strong>
            </div>
            <div className="status-row">
              <span>Resource ID</span>
              <code>3b01bcb8-0b14-4abf-b6f2-c1bfd384ba69</code>
            </div>
            <div className="status-row">
              <span>API Connection</span>
              <strong className={isLive ? "text-emerald" : "text-amber"}>
                {isLive ? (
                  <>
                    <CheckCircle2 size={14} /> Connected ({apiSource})
                  </>
                ) : (
                  <>
                    <AlertCircle size={14} /> Unavailable (Demo Fallback)
                  </>
                )}
              </strong>
            </div>
            <div className="status-row">
              <span>Last Sync Attempt</span>
              <strong>{lastUpdated || "Not yet synced"}</strong>
            </div>
            <div className="status-row">
              <span>Records Returned</span>
              <strong>{totalRecords ?? 0}</strong>
            </div>
            <div className="status-row">
              <span>Validation Status</span>
              <strong>
                {validation
                  ? validation.complete
                    ? "Complete (7/7 pollutants)"
                    : `Partial (${validation.missing_pollutants?.length || 0} missing)`
                  : "Illustrative demo mode"}
              </strong>
            </div>
          </div>

          {apiError && (
            <div className="api-alert">
              <AlertCircle size={16} />
              <div>
                <strong>Live backend unavailable</strong>
                <p>{apiError} Displaying illustrative demo data instead.</p>
              </div>
            </div>
          )}
        </div>

        {/* About & Methodology */}
        <div className="panel">
          <div className="eyebrow">
            <span /> ABOUT CLEAR AIR WINDOW
          </div>
          <h2>Built for transparent outdoor planning</h2>
          <p className="about-copy">
            Clear Air Window helps college students, cricket teams, sports
            captains, coaches, and outdoor activity organizers compare grounds
            using available air-quality observations and monitoring-station
            evidence.
          </p>

          <div className="about-pillars">
            <div className="pillar-item">
              <Globe size={16} />
              <div>
                <strong>Spatial Context</strong>
                <p>
                  Maps grounds alongside the nearest CPCB/MPCB monitoring station
                  and walking/straight-line distance.
                </p>
              </div>
            </div>
            <div className="pillar-item">
              <Database size={16} />
              <div>
                <strong>Evidence-First Scoring</strong>
                <p>
                  Combines observation age, station distance, and pollutant
                  completeness into an illustrative prototype score.
                </p>
              </div>
            </div>
            <div className="pillar-item">
              <Info size={16} />
              <div>
                <strong>Honest Limitations</strong>
                <p>
                  Demo values are illustrative and are not live measurements,
                  forecasts, or medical/safety advice.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
