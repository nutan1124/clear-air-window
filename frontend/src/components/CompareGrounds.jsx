import { useMemo, useState } from "react";
import {
  ArrowUpDown,
  Check,
  Download,
  Printer,
  Search,
  Share2,
  Sparkles,
} from "lucide-react";
import {
  buildShareSummary,
  calculateEvidenceScore,
  explainComparison,
  exportComparisonCsv,
  getAqiColor,
  getFreshnessStatus,
} from "../utils/airQuality";

export default function CompareGrounds({
  locations,
  selectedId,
  onSelect,
  region,
  dataMode,
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [areaFilter, setAreaFilter] = useState("ALL");
  const [sortBy, setSortBy] = useState("evidence"); // "aqi" | "evidence"
  const [sortDir, setSortDir] = useState("desc"); // "asc" | "desc"
  const [compareAId, setCompareAId] = useState(locations[0]?.id ?? 1);
  const [compareBId, setCompareBId] = useState(locations[1]?.id ?? 2);
  const [copied, setCopied] = useState(false);

  const areas = useMemo(() => {
    const unique = new Set(locations.map((l) => l.area).filter(Boolean));
    return ["ALL", ...Array.from(unique)];
  }, [locations]);

  const filteredAndSorted = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = locations.filter((loc) => {
      const matchesName =
        !q ||
        loc.name.toLowerCase().includes(q) ||
        (loc.station && loc.station.toLowerCase().includes(q));
      const matchesArea = areaFilter === "ALL" || loc.area === areaFilter;
      return matchesName && matchesArea;
    });

    return [...filtered].sort((a, b) => {
      const valA = sortBy === "aqi" ? a.aqi : calculateEvidenceScore(a);
      const valB = sortBy === "aqi" ? b.aqi : calculateEvidenceScore(b);
      return sortDir === "asc" ? valA - valB : valB - valA;
    });
  }, [locations, searchQuery, areaFilter, sortBy, sortDir]);

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(field);
      setSortDir(field === "aqi" ? "asc" : "desc");
    }
  };

  const handleShare = async () => {
    const summary = buildShareSummary(
      locations,
      region,
      dataMode === "live"
    );
    try {
      if (navigator.share) {
        await navigator.share({
          title: "Clear Air Window — Ground Comparison",
          text: summary,
        });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(summary);
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      }
    } catch {
      // User cancelled share or clipboard blocked
    }
  };

  const groundA = locations.find((l) => l.id === Number(compareAId)) || locations[0];
  const groundB = locations.find((l) => l.id === Number(compareBId)) || locations[1];

  return (
    <section className="comparison-section" id="comparison" aria-label="Compare outdoor grounds">
      <div className="panel">
        <div className="section-title">
          <div>
            <div className="eyebrow">
              <span /> SIDE-BY-SIDE ANALYSIS
            </div>
            <h2>Compare outdoor grounds</h2>
            <p>
              Filter, sort, and select a ground to update the map and evidence
              details.
            </p>
          </div>

          <div className="action-toolbar no-print">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => exportComparisonCsv(filteredAndSorted)}
            >
              <Download size={14} />
              <span>Export CSV</span>
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => window.print()}
            >
              <Printer size={14} />
              <span>Print / PDF</span>
            </button>
            <button
              type="button"
              className="btn-primary"
              onClick={handleShare}
            >
              {copied ? <Check size={14} /> : <Share2 size={14} />}
              <span>{copied ? "Copied!" : "Share Summary"}</span>
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="filter-bar no-print">
          <div className="search-input-wrap">
            <Search size={15} className="search-icon" />
            <input
              type="search"
              placeholder="Filter by ground or station name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Filter grounds by name"
            />
          </div>

          <div className="filter-controls">
            <select
              value={areaFilter}
              onChange={(e) => setAreaFilter(e.target.value)}
              aria-label="Filter by area"
            >
              {areas.map((area) => (
                <option key={area} value={area}>
                  {area === "ALL" ? "All Areas" : area}
                </option>
              ))}
            </select>

            <button
              type="button"
              className={`sort-btn ${sortBy === "aqi" ? "active" : ""}`}
              onClick={() => handleSort("aqi")}
            >
              <ArrowUpDown size={13} />
              <span>
                Sort AQI {sortBy === "aqi" ? (sortDir === "asc" ? "↑" : "↓") : ""}
              </span>
            </button>

            <button
              type="button"
              className={`sort-btn ${sortBy === "evidence" ? "active" : ""}`}
              onClick={() => handleSort("evidence")}
            >
              <ArrowUpDown size={13} />
              <span>
                Sort Evidence{" "}
                {sortBy === "evidence" ? (sortDir === "asc" ? "↑" : "↓") : ""}
              </span>
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="comparison-table-wrap">
          {filteredAndSorted.length === 0 ? (
            <div className="empty-state">
              <Search size={18} />
              <div>
                <strong>No grounds match your filter</strong>
                <p>Try clearing the search query or selecting &ldquo;All Areas&rdquo;.</p>
              </div>
            </div>
          ) : (
            <div className="comparison-table" role="table" aria-label="Grounds comparison table">
              <div className="table-head" role="row">
                <span role="columnheader">GROUND</span>
                <span role="columnheader">DISPLAYED AQI</span>
                <span role="columnheader">OBSERVATION AGE</span>
                <span role="columnheader">STATION DISTANCE</span>
                <span role="columnheader">COMPLETENESS</span>
                <span role="columnheader">EVIDENCE SCORE</span>
              </div>

              {filteredAndSorted.map((loc) => {
                const score = calculateEvidenceScore(loc);
                const freshness = getFreshnessStatus(loc.ageMinutes);
                const isSelected = selectedId === loc.id;

                return (
                  <button
                    type="button"
                    role="row"
                    key={loc.id}
                    className={`table-row ${isSelected ? "row-selected" : ""}`}
                    onClick={() => onSelect(loc.id)}
                  >
                    <span className="table-location" role="cell">
                      <span
                        className="location-marker"
                        style={{ background: getAqiColor(loc.aqi) }}
                      />
                      <div>
                        <strong>{loc.name}</strong>
                        <small>
                          {loc.area} · {loc.isDemo ? "DEMO" : "LIVE"}
                        </small>
                      </div>
                    </span>

                    <span
                      className="table-aqi"
                      role="cell"
                      style={{ color: getAqiColor(loc.aqi) }}
                    >
                      {loc.aqi}
                    </span>

                    <span role="cell">
                      <span className={`freshness-pill tone-${freshness.tone}`}>
                        {freshness.label} · {loc.updated}
                      </span>
                    </span>

                    <span role="cell">{loc.distance} km</span>

                    <span role="cell">{loc.completeness}%</span>

                    <span role="cell" className="table-score">
                      <strong>{score}/100</strong>
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Smart Comparison */}
        {locations.length >= 2 && (
          <div className="smart-compare-box">
            <div className="smart-compare-head">
              <div className="smart-compare-title">
                <Sparkles size={16} className="inline-icon-emerald" />
                <h3>Smart Comparison</h3>
              </div>

              <div className="smart-selects no-print">
                <select
                  value={compareAId}
                  onChange={(e) => setCompareAId(Number(e.target.value))}
                  aria-label="First ground to compare"
                >
                  {locations.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.name}
                    </option>
                  ))}
                </select>
                <span>vs</span>
                <select
                  value={compareBId}
                  onChange={(e) => setCompareBId(Number(e.target.value))}
                  aria-label="Second ground to compare"
                >
                  {locations.map((l) => (
                    <option key={l.id} value={l.id}>
                      {l.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <p>{explainComparison(groundA, groundB)}</p>
          </div>
        )}
      </div>
    </section>
  );
}
