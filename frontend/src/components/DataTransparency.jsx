
import {
  AlertCircle,
  CheckCircle2,
  Database,
  Globe,
  Info,
  Clock,
} from "lucide-react";

export default function DataTransparency({
  dataMode,
  apiSource,
  apiError,
  lastUpdated,
  validation,
  totalRecords,
  stationData,
  stationError,
  stationLoading,
}) {
  const isLive = dataMode === "live";
const hasSuccessfulResponse =
  String(apiSource || "").toLowerCase().includes("dynamodb");

const cpcbConnected =
  hasSuccessfulResponse || (dataMode !== "error" && !apiError);

const hasRecords = Number(totalRecords || 0) > 0;
  const openaqLoaded = Boolean(stationData?.pollutants);

  return (
    <section
      className="transparency-section"
      id="about"
      aria-label="Data source and transparency"
    >
      <div className="transparency-grid">

        {/* Data Source Status */}
        <div className="panel">
          <div className="eyebrow">
            <span /> DATA SOURCE &amp; TRANSPARENCY
          </div>

          <h2>Environmental Data Pipeline Status</h2>

          <p className="panel-sub">
            Clear Air Window distinguishes live API availability,
            historical observations and illustrative demo data.
          </p>

          {/* CPCB */}
          <div className="source-status-card">
            <h3>
              <Database size={17} /> CPCB / data.gov.in
            </h3>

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
  <span>API Status</span>
  <strong className={cpcbConnected ? "text-emerald" : "text-amber"}>
    {cpcbConnected ? (
      <>
        <CheckCircle2 size={14} />
        {hasRecords
          ? "Connected — records available"
          : "Connected — no CPCB records"}
      </>
    ) : (
      <>
        <AlertCircle size={14} />
        Connection error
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
                    : "No validation data"}
                </strong>
              </div>
            </div>

            {apiError && !cpcbConnected && (
              <div className="api-alert">
                <AlertCircle size={16} />
                <div>
                  <strong>CPCB API unavailable</strong>
                  <p>{apiError} Illustrative demo data is displayed instead.</p>
                </div>
              </div>
            )}
          </div>

          {/* OpenAQ */}
          <div className="source-status-card">
            <h3>
              <Globe size={17} /> OpenAQ — Chinchpada Station
            </h3>

            <div className="status-list">
              <div className="status-row">
                <span>Monitoring Station</span>
                <strong>Chinchpada, Ambernath (MPCB)</strong>
              </div>

              <div className="status-row">
                <span>OpenAQ Location ID</span>
                <strong>6266794</strong>
              </div>

              <div className="status-row">
                <span>Connection Status</span>
                <strong className={
                  stationLoading
                    ? ""
                    : openaqLoaded
                      ? "text-emerald"
                      : "text-amber"
                }>
                  {stationLoading ? (
                    <>
                      <Clock size={14} /> Loading...
                    </>
                  ) : openaqLoaded ? (
                    <>
                      <CheckCircle2 size={14} /> Historical data loaded
                    </>
                  ) : (
                    <>
                      <AlertCircle size={14} /> Unavailable
                    </>
                  )}
                </strong>
              </div>

              <div className="status-row">
                <span>Data Type</span>
                <strong>Historical observations</strong>
              </div>

              <div className="status-row">
                <span>Pollutants Available</span>
                <strong>
                  {openaqLoaded
                    ? Object.keys(stationData.pollutants).length
                    : "—"}
                </strong>
              </div>

              <div className="status-row">
                <span>Official AQI Eligible</span>
                <strong>No — metadata verification pending</strong>
              </div>
            </div>

            {stationError && (
              <div className="api-alert">
                <AlertCircle size={16} />
                <div>
                  <strong>OpenAQ historical data unavailable</strong>
                  <p>{stationError}</p>
                </div>
              </div>
            )}

            {openaqLoaded && (
              <p className="panel-sub">
                Historical observations are displayed for analysis.
                They are not a continuous live feed.
              </p>
            )}
          </div>

          <div className="api-alert">
            <Info size={16} />
            <div>
              <strong>Data interpretation</strong>
              <p>
                CPCB demo fallback values and OpenAQ historical observations
                are separate datasets. Historical pollutant readings are
                not represented as official AQI.
              </p>
            </div>
          </div>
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
                  Maps grounds alongside the nearest CPCB/MPCB monitoring
                  station and walking/straight-line distance.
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
                  Demo values are illustrative. Historical observations
                  are not live measurements, forecasts, or medical/safety advice.
                </p>
              </div>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
}
