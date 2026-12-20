
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from "recharts";

const POLLUTANT_COLORS = {
  CO: "#0d9488",
  "PM2.5": "#2563eb",
  PM10: "#d97706",
  NO2: "#8b5cf6",
  SO2: "#dc2626",
  O3: "#059669",
};

function prepareChartData(pollutants, selectedPollutants) {
  const timeline = new Map();

  selectedPollutants.forEach((name) => {
    const readings = pollutants[name]?.readings || [];

    readings.forEach(([timestamp, value]) => {
      if (!timeline.has(timestamp)) {
        timeline.set(timestamp, { timestamp });
      }

      timeline.get(timestamp)[name] = value;
    });
  });

  return [...timeline.values()].sort((a, b) =>
    a.timestamp.localeCompare(b.timestamp)
  );
}

function StationTrendCharts({ stationData }) {
  if (!stationData?.pollutants) return null;

  const pollutants = stationData.pollutants;

  const chartGroups = [
  {
    title: "Particulate Matter Trends",
    description: "PM2.5 and PM10 historical observations",
    names: ["PM2.5", "PM10"],
  },
  {
    title: "Carbon Monoxide (CO) Trend",
    description: "Historical CO observations",
    names: ["CO"],
  },
  {
    title: "Other Gas Pollutant Trends",
    description: "NO2, SO2 and O3 historical observations",
    names: ["NO2", "SO2", "O3"],
  },
];

  return (
    <section className="station-trends">
      <div className="station-trends-header">
        <span>HISTORICAL ANALYTICS</span>
        <h2>Pollutant Trends</h2>
        <p>
          Hourly observations recorded at Chinchpada station.
          Missing observations are left blank.
        </p>
      </div>

      {chartGroups.map((group) => {
        const chartData = prepareChartData(
          pollutants,
          group.names
        );

        return (
          <div className="station-chart-card" key={group.title}>
            <h3>{group.title}</h3>
            <p>{group.description}</p>

            <div className="station-chart">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart
                  data={chartData}
                  margin={{
                    top: 15,
                    right: 20,
                    left: 10,
                    bottom: 10,
                  }}
                >
                  <CartesianGrid strokeDasharray="3 3" />

                  <XAxis
                    dataKey="timestamp"
                    tickFormatter={(value) =>
                      value.slice(11, 16)
                    }
                    minTickGap={25}
                  />

                  <YAxis />

                  <Tooltip
                    labelFormatter={(value) =>
                      String(value).replace("T", " ")
                    }
                    formatter={(value, name) => [
                      value ?? "No observation",
                      `${name} (µg/m³)`,
                    ]}
                  />

                  <Legend />

                  {group.names.map((name) => (
                    <Line
                      key={name}
                      type="monotone"
                      dataKey={name}
                      name={name}
                      stroke={POLLUTANT_COLORS[name]}
                      strokeWidth={2.5}
                      dot={{ r: 2 }}
                      connectNulls={false}
                      isAnimationActive={false}
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        );
      })}

      <p className="station-chart-note">
        Historical observations only. Different pollutants have
        different reporting coverage. These charts do not represent
        live conditions or official AQI.
      </p>
    </section>
  );
}

export default StationTrendCharts;
