import { DEMO_LOCATIONS } from "../data/demoLocations";

export function getAqiColor(aqi) {
  if (aqi == null) return "#64748b";
  if (aqi <= 50) return "#059669"; // Good
  if (aqi <= 100) return "#d97706"; // Moderate / Satisfactory
  if (aqi <= 150) return "#ea580c"; // Poor
  if (aqi <= 200) return "#dc2626"; // Very Poor
  if (aqi <= 300) return "#7c3aed"; // Severe
  return "#7f1d1d";
}

export function getAqiCategory(aqi) {
  if (aqi == null) return "Unavailable";
  if (aqi <= 50) return "Good";
  if (aqi <= 100) return "Satisfactory";
  if (aqi <= 200) return "Moderate";
  if (aqi <= 300) return "Poor";
  if (aqi <= 400) return "Very Poor";
  return "Severe";
}

export function calculateFreshness(ageMinutes) {
  if (ageMinutes == null) return 20;
  if (ageMinutes <= 30) return 100;
  if (ageMinutes <= 60) return 80;
  if (ageMinutes <= 180) return 50;
  return 20;
}

export function getFreshnessStatus(ageMinutes) {
  if (ageMinutes == null) return { label: "Unknown", tone: "stale" };
  if (ageMinutes <= 30) return { label: "Recent", tone: "recent" };
  if (ageMinutes <= 120) return { label: "Aging", tone: "aging" };
  return { label: "Stale", tone: "stale" };
}

export function calculateDistanceScore(distanceKm) {
  if (distanceKm == null) return 20;
  if (distanceKm <= 1) return 100;
  if (distanceKm <= 3) return 80;
  if (distanceKm <= 5) return 60;
  if (distanceKm <= 10) return 40;
  return 20;
}

export function calculateEvidenceScore(location) {
  const freshness = calculateFreshness(location.ageMinutes);
  const distance = calculateDistanceScore(location.distance);
  const completeness = location.completeness ?? 0;

  return Math.round(freshness * 0.4 + distance * 0.35 + completeness * 0.25);
}

export function generateEvidenceInsight(location) {
  const issues = [];

  if (location.ageMinutes > 60) {
    issues.push(`the observation was last updated ${location.updated}`);
  }
  if (location.distance > 5) {
    issues.push(`the monitoring station is ${location.distance} km away`);
  }
  if ((location.completeness ?? 0) < 90) {
    issues.push(`data completeness is ${location.completeness}%`);
  }

  if (issues.length === 0) {
    return "Evidence is strong: the observation is recent, the monitoring station is nearby, and pollutant completeness is high.";
  }

  return `Evidence is weaker because ${issues.join(" and ")}. Consider these limitations when comparing this ground.`;
}

export function explainComparison(groundA, groundB) {
  if (!groundA || !groundB || groundA.id === groundB.id) {
    return "Select two different grounds to compare their AQI readings and evidence quality.";
  }

  const scoreA = calculateEvidenceScore(groundA);
  const scoreB = calculateEvidenceScore(groundB);
  const lowerAqi = groundA.aqi <= groundB.aqi ? groundA : groundB;
  const higherAqi = groundA.aqi <= groundB.aqi ? groundB : groundA;
  const strongerEvidence = scoreA >= scoreB ? groundA : groundB;
  const weakerEvidence = scoreA >= scoreB ? groundB : groundA;

  const aqiDiff = Math.abs((groundA.aqi ?? 0) - (groundB.aqi ?? 0));
  const scoreDiff = Math.abs(scoreA - scoreB);

  if (lowerAqi.id === strongerEvidence.id) {
    return `${lowerAqi.name} leads on both displayed AQI (${lowerAqi.aqi} vs ${higherAqi.aqi}, a ${aqiDiff}-point difference) and prototype evidence score (${Math.max(scoreA, scoreB)}/100 vs ${Math.min(scoreA, scoreB)}/100).`;
  }

  return `${lowerAqi.name} shows a lower AQI (${lowerAqi.aqi} vs ${higherAqi.aqi}), but ${strongerEvidence.name} has stronger evidence (${Math.max(scoreA, scoreB)}/100 vs ${Math.min(scoreA, scoreB)}/100, +${scoreDiff} pts) because ${weakerEvidence.name}'s reading is ${weakerEvidence.updated} at ${weakerEvidence.distance} km station distance (${weakerEvidence.completeness}% completeness).`;
}

export function parseCpcbTimestampAgeMinutes(timestampStr) {
  if (!timestampStr) return null;
  // Format: "DD-MM-YYYY HH:MM:SS"
  const match = /^(\d{2})-(\d{2})-(\d{4})\s+(\d{2}):(\d{2}):(\d{2})$/.exec(
    timestampStr.trim()
  );
  if (!match) return null;
  const [, dd, mm, yyyy, hh, min, ss] = match;
  const parsed = new Date(
    Number(yyyy),
    Number(mm) - 1,
    Number(dd),
    Number(hh),
    Number(min),
    Number(ss)
  );
  if (Number.isNaN(parsed.getTime())) return null;
  const diffMin = Math.max(0, Math.round((Date.now() - parsed.getTime()) / 60000));
  return diffMin;
}

export function formatAgeLabel(ageMinutes) {
  if (ageMinutes == null) return "Unknown";
  if (ageMinutes < 1) return "Just now";
  if (ageMinutes < 60) return `${ageMinutes} min ago`;
  const hrs = Math.round(ageMinutes / 60);
  return `${hrs} ${hrs === 1 ? "hour" : "hours"} ago`;
}

// Compute a display AQI from CPCB pollutant readings if backend didn't attach one.
// Clearly marked as derived/illustrative unless official CPCB AQI is provided.
function estimateDisplayIndexFromReadings(readings) {
  if (!readings || Object.keys(readings).length === 0) return null;
  const candidates = [];
  if (readings["PM2.5"] != null) candidates.push(readings["PM2.5"]);
  if (readings["PM10"] != null) candidates.push(readings["PM10"]);
  if (readings["NO2"] != null) candidates.push(readings["NO2"]);
  if (readings["OZONE"] != null) candidates.push(readings["OZONE"]);
  if (candidates.length === 0) return null;
  return Math.round(Math.max(...candidates));
}

export function mapApiResponseToLocations(apiData) {
  if (!apiData || !Array.isArray(apiData.records) || apiData.records.length === 0) {
    return DEMO_LOCATIONS;
  }

  const validation = apiData.validation || {};
  const readings = validation.readings || {};
  const firstRecord = apiData.records[0] || {};
  const lastUpdate = firstRecord.last_update || validation.observation_timestamp || null;
  const ageMinutes = parseCpcbTimestampAgeMinutes(lastUpdate) ?? 15;
  const missingCount = Array.isArray(validation.missing_pollutants)
    ? validation.missing_pollutants.length
    : 0;
  const completeness = Math.max(0, Math.round(((7 - missingCount) / 7) * 100));

  const lat = parseFloat(firstRecord.latitude);
  const lng = parseFloat(firstRecord.longitude);
  const hasStationCoords = !Number.isNaN(lat) && !Number.isNaN(lng);

  const pollutants = {
    PM25: readings["PM2.5"] ?? null,
    PM10: readings["PM10"] ?? null,
    NO2: readings["NO2"] ?? null,
    SO2: readings["SO2"] ?? null,
    CO: readings["CO"] ?? null,
    NH3: readings["NH3"] ?? null,
    OZONE: readings["OZONE"] ?? null,
  };

  const liveDisplayAqi =
    estimateDisplayIndexFromReadings(readings) ?? DEMO_LOCATIONS[0].aqi;

  // Update the Ambernath ground with live CPCB station observations,
  // while keeping other illustrative demo grounds clearly marked as isDemo: true.
  return DEMO_LOCATIONS.map((loc) => {
    if (loc.id === 1) {
      return {
        ...loc,
        aqi: liveDisplayAqi,
        updated: formatAgeLabel(ageMinutes),
        ageMinutes,
        completeness,
        station: firstRecord.station || loc.station,
        stationPosition: hasStationCoords ? [lat, lng] : loc.stationPosition,
        lastUpdated: lastUpdate || loc.lastUpdated,
        isDemo: false,
        pollutants,
      };
    }
    return loc;
  });
}

export function exportComparisonCsv(locations) {
  const headers = [
    "Ground Name",
    "Area",
    "Data Mode",
    "Displayed AQI",
    "AQI Category",
    "Observation Age",
    "Freshness Status",
    "Station Distance (km)",
    "Completeness (%)",
    "Evidence Score (/100)",
    "Monitoring Station",
  ];

  const rows = locations.map((loc) => [
    `"${loc.name}"`,
    `"${loc.area || ""}"`,
    loc.isDemo ? "DEMO" : "LIVE",
    loc.aqi,
    getAqiCategory(loc.aqi),
    `"${loc.updated}"`,
    getFreshnessStatus(loc.ageMinutes).label,
    loc.distance,
    loc.completeness,
    calculateEvidenceScore(loc),
    `"${loc.station || "N/A"}"`,
  ]);

  const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `clear-air-window-comparison-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function buildShareSummary(locations, region, isLive) {
  const sortedByEvidence = [...locations].sort(
    (a, b) => calculateEvidenceScore(b) - calculateEvidenceScore(a)
  );
  const sortedByAqi = [...locations].sort((a, b) => a.aqi - b.aqi);

  const lines = [
    `Clear Air Window — ${region} (${isLive ? "LIVE + DEMO" : "DEMO MODE"})`,
    `Best Displayed AQI: ${sortedByAqi[0]?.name} (AQI ${sortedByAqi[0]?.aqi})`,
    `Strongest Evidence: ${sortedByEvidence[0]?.name} (${calculateEvidenceScore(sortedByEvidence[0])}/100)`,
    "",
    ...locations.map(
      (l) =>
        `• ${l.name}: AQI ${l.aqi} | Evidence ${calculateEvidenceScore(l)}/100 | Updated ${l.updated} | Station ${l.distance} km | ${l.completeness}% complete`
    ),
    "",
    "Note: Evidence score is an illustrative prototype metric, not health or safety advice.",
  ];
  return lines.join("\n");
}
