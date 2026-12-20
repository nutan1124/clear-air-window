import { useCallback, useEffect, useState } from "react";
import axios from "axios";
import "./App.css";
import { DEMO_LOCATIONS } from "./data/demoLocations";
import { mapApiResponseToLocations } from "./utils/airQuality";
import Navbar from "./components/Navbar";
import HeroSection from "./components/HeroSection";
import SummaryMetrics from "./components/SummaryMetrics";
import SmartRecommendation from "./components/SmartRecommendation";
import MapExplorer from "./components/MapExplorer";
import PollutantAnalysis from "./components/PollutantAnalysis";
import AnalyticsCharts from "./components/AnalyticsCharts";
import HistoricalTrends from "./components/HistoricalTrends";
import CompareGrounds from "./components/CompareGrounds";
import DataTransparency from "./components/DataTransparency";
import StationHistory from "./components/StationHistory";
import StationTrendCharts from "./components/StationTrendCharts";

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ||
  "https://1vj870umn0.execute-api.ap-south-1.amazonaws.com/Prod"
).replace(/\/$/, "");

const STATION_API_BASE_URL = (
  import.meta.env.VITE_STATION_API_BASE_URL ||
  "http://127.0.0.1:8000"
).replace(/\/$/, "");

function App() {
  const [locations, setLocations] = useState(DEMO_LOCATIONS);
  const [selectedId, setSelectedId] = useState(DEMO_LOCATIONS[0].id);
  const [dataMode, setDataMode] = useState("demo");
  const [apiSource, setApiSource] = useState(null);
  const [validation, setValidation] = useState(null);
  const [totalRecords, setTotalRecords] = useState(null);

  const [apiError, setApiError] = useState("");
  const [noLiveData, setNoLiveData] = useState(false);

  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState("");

  const [historyData, setHistoryData] = useState(null);
  const [historyError, setHistoryError] = useState("");
  const [historyLoading, setHistoryLoading] = useState(true);

  const [stationData, setStationData] = useState(null);
const [stationError, setStationError] = useState("");
const [stationLoading, setStationLoading] = useState(true);

  const [activeSection, setActiveSection] = useState("overview");
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute(
      "data-theme",
      darkMode ? "dark" : "light"
    );
  }, [darkMode]);

  useEffect(() => {
  const fetchStationData = async () => {
    try {
      setStationLoading(true);

      const response = await axios.get(
        `${STATION_API_BASE_URL}/api/stations/chinchpada/history`,
        { timeout: 8000 }
      );

      setStationData(response.data);
      setStationError("");
    } catch (error) {
      setStationData(null);
      setStationError(
        error?.response?.data?.detail ||
          "Unable to load Chinchpada historical observations."
      );
    } finally {
      setStationLoading(false);
    }
  };

  fetchStationData();
}, []);

  const runFetch = useCallback(async () => {
    const nowLabel = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });

    try {
      const response = await axios.get(`${API_BASE_URL}/api/air-quality`, {
        params: { city: "Ambernath", state: "Maharashtra" },
        timeout: 6000,
      });

      const data = response.data;
     if (
        data?.status === "success" &&
        Array.isArray(data.records) &&
        data.records.length > 0
      ) {
        setLocations(mapApiResponseToLocations(data));
        setDataMode("live");
        setApiSource(data.source || "cpcb_live");
        setValidation(data.validation || null);
        setTotalRecords(data.total_records ?? data.records.length);
        setNoLiveData(false);
      } else {
          setLocations(DEMO_LOCATIONS);
          setDataMode("demo");
          setApiSource(data?.source || "api_connected");
          setValidation(data?.validation || null);
          setTotalRecords(data?.total_records ?? 0);
          setNoLiveData(true);
        }
      setApiError("");
   } catch (err) {
  setLocations(DEMO_LOCATIONS);
  setDataMode("error");
  setNoLiveData(false);
  setApiSource(null);
  setValidation(null);
  setTotalRecords(null);

  const detail = err?.response?.data?.detail;

  setApiError(
    detail ||
      "Could not reach the FastAPI backend. Start the backend or configure VITE_API_BASE_URL."
  );
} finally {
  setLastUpdated(nowLabel);
  setLoading(false);
}

    try {
      const histResp = await axios.get(
        `${API_BASE_URL}/api/air-quality/history`,
        {
          params: { city: "Ambernath", state: "Maharashtra", limit: 10 },
          timeout: 5000,
        }
      );
      setHistoryData(histResp.data);
      setHistoryError("");
    } catch (err) {
      setHistoryData(null);
      const detail = err?.response?.data?.detail;
      setHistoryError(
        detail ||
          "Historical endpoint unavailable. Configure DynamoDB OBSERVATIONS_TABLE on the backend to enable snapshot history."
      );
    } finally {
      setHistoryLoading(false);
    }
  }, []);

  const fetchAirQualityData = useCallback(() => {
    setLoading(true);
    setHistoryLoading(true);
    runFetch();
  }, [runFetch]);

  useEffect(() => {
    const timer = setTimeout(() => {
      runFetch();
    }, 0);
    return () => clearTimeout(timer);
  }, [runFetch]);

  const selectedLocation =
    locations.find((loc) => loc.id === selectedId) || locations[0];

  const handleSelectGround = (id) => {
    setSelectedId(id);
  };

  return (
    <div className="app" id="overview">
      <Navbar
        dataMode={dataMode}
        apiSource={apiSource}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((prev) => !prev)}
        activeSection={activeSection}
        onNavigate={setActiveSection}
      />

      <main className="container">
       {!loading && (dataMode === "error" || noLiveData) && (
        <div className="top-banner no-print" role="status">
          <span>
            {noLiveData ? (
              <>
                <strong>Data Services Operational:</strong>{" "}
AWS backend is connected. Historical OpenAQ observations
from Chinchpada, Ambernath are available for analysis.
CPCB live records are currently unavailable; illustrative
ground comparisons are displayed separately.  </>
            ) : (
              <>
                <strong>Backend Connection Error:</strong> {apiError}
              </>
            )}
          </span>

          <button
            type="button"
            className="banner-retry-btn"
            onClick={fetchAirQualityData}
          >
            Retry Connection
          </button>
        </div>
      )}

        <HeroSection
          region="Ambernath, Maharashtra"
          dataMode={dataMode}
          apiSource={apiSource}
          loading={loading}
          onRefresh={fetchAirQualityData}
          lastUpdated={lastUpdated}
        />

        <SummaryMetrics
          locations={locations}
          dataMode={dataMode}
          apiSource={apiSource}
          loading={loading}
        />

        <SmartRecommendation
          locations={locations}
          onSelectGround={(id) => {
            handleSelectGround(id);
            document
              .getElementById("map-section")
              ?.scrollIntoView({ behavior: "smooth" });
          }}
        />

        <MapExplorer
          locations={locations}
          selectedLocation={selectedLocation}
          onSelect={handleSelectGround}
          darkMode={darkMode}
        />

        <PollutantAnalysis
          selectedLocation={selectedLocation}
          validation={validation}
        />

        <AnalyticsCharts locations={locations} dataMode={dataMode} />

        <HistoricalTrends
          historyData={historyData}
          historyError={historyError}
          loading={historyLoading}
        />

        <StationHistory
          stationData={stationData}
          stationError={stationError}
          loading={stationLoading}
        />
        <StationTrendCharts stationData={stationData} />

        <CompareGrounds
          locations={locations}
          selectedId={selectedLocation.id}
          onSelect={handleSelectGround}
          region="Ambernath, Maharashtra"
          dataMode={dataMode}
        />

       <DataTransparency
  dataMode={dataMode}
  apiSource={apiSource}
  apiError={apiError}
  lastUpdated={lastUpdated}
  validation={validation}
  totalRecords={totalRecords}
  stationData={stationData}
  stationError={stationError}
  stationLoading={stationLoading}
/>

        <footer className="footer">
          <div className="footer-brand">CLEAR AIR WINDOW</div>
          <span>Know the air. Compare locations. Plan with confidence.</span>
          <span>CPCB / data.gov.in · Prototype Environmental Intelligence</span>
        </footer>
      </main>
    </div>
  );
}

export default App;
