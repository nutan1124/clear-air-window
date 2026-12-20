
function StationHistory({ stationData, stationError, loading }) {
  if (loading) {
    return (
      <section className="station-history">
        <p>Loading Chinchpada historical observations...</p>
      </section>
    );
  }

  if (stationError || !stationData) {
    return (
      <section className="station-history">
        <h2>Chinchpada Station History</h2>
        <p>{stationError || "Historical data unavailable."}</p>
      </section>
    );
  }

  const pollutants = stationData.pollutants || {};

  return (
    <section className="station-history" id="station-history">
      <div className="station-history-heading">
        <div>
          <span className="station-eyebrow">OPENAQ · HISTORICAL DATA</span>
          <h2>{stationData.station.name}</h2>
          <p>
            Historical observations from{" "}
            {stationData.metadata.collection_period.start.replace("T", " ")}
            {" "}to{" "}
            {stationData.metadata.collection_period.end.replace("T", " ")}
          </p>
        </div>
        <span className="station-status">Historical data</span>
      </div>

      <div className="station-pollutant-grid">
        {Object.entries(pollutants).map(([name, pollutant]) => {
          const readings = pollutant.readings || [];
          const latest = readings[readings.length - 1];

          return (
            <article className="station-pollutant-card" key={name}>
              <span className="station-pollutant-name">{name}</span>

              <strong>
                {latest ? latest[1] : "—"}
              </strong>

              <span>{pollutant.unit}</span>

              <small>
                {readings.length} observations
              </small>

              {latest && (
                <small>
                  Last recorded: {latest[0].replace("T", " ")}
                </small>
              )}
            </article>
          );
        })}
      </div>

      <p className="station-history-note">
        These are historical observations, not live measurements.
        Timezone and averaging-period metadata have not yet been verified.
        Values are not presented as official AQI.
      </p>
    </section>
  );
}

export default StationHistory;
