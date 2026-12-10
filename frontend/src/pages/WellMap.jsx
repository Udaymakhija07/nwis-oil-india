import React, { useState, useEffect } from "react";
import {
  Compass,
  Layers,
  Sliders,
  ShieldAlert,
  FileText,
  RotateCcw,
  Filter,
  Target
} from "lucide-react";
import { fetchWells, fetchNearbyOffsets, fetchWellDetails } from "../api/client";
import { useWellStore } from "../store/useWellStore";
import { useTranslation } from "../i18n/translations";

export default function WellMap() {
  const { t } = useTranslation();
  const { activeWellId, setActiveWellId, radiusKm, setRadiusKm, selectedOffsetId, setSelectedOffsetId } = useWellStore();
  const [wells, setWells] = useState([]);
  const [offsets, setOffsets] = useState([]);
  const [selectedWellDetails, setSelectedWellDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showDirectional, setShowDirectional] = useState(true);
  const [inspectingQuote, setInspectingQuote] = useState(null);
  const [fieldView, setFieldView] = useState("ALL");
  const [hoveredWell, setHoveredWell] = useState(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      const allWellsRes = await fetchWells({ limit: 100 });
      setWells(allWellsRes.wells || []);

      const nearbyRes = await fetchNearbyOffsets(activeWellId, radiusKm, 0.35);
      setOffsets(nearbyRes.offsets || []);
      setLoading(false);
    }
    loadData();
  }, [activeWellId, radiusKm]);

  useEffect(() => {
    async function loadDetails() {
      const targetId = selectedOffsetId || activeWellId;
      if (targetId) {
        const details = await fetchWellDetails(targetId);
        setSelectedWellDetails(details);
      }
    }
    loadDetails();
  }, [selectedOffsetId, activeWellId]);

  const activeWell = wells.find((w) => w.well_id === activeWellId);

  const BOUNDS = {
    ALL: { minLat: 27.12, maxLat: 27.56, minLon: 94.84, maxLon: 95.40, name: "Upper Assam Basin (60 Wells)" },
    DIKOM: { minLat: 27.42, maxLat: 27.54, minLon: 95.04, maxLon: 95.21, name: "Dikom Block (25 Wells)" },
    NAHORKATIYA: { minLat: 27.23, maxLat: 27.35, minLon: 95.25, maxLon: 95.38, name: "Nahorkatiya Field (20 Wells)" },
    MORAN: { minLat: 27.14, maxLat: 27.26, minLon: 94.85, maxLon: 94.98, name: "Moran Field (15 Wells)" }
  };

  const currentBounds = BOUNDS[fieldView] || BOUNDS.ALL;

  const SVG_WIDTH = 1100;
  const SVG_HEIGHT = 700;
  const PADDING_X = 80;
  const PADDING_Y = 60;

  const projectToSvg = (lat, lon) => {
    const { minLat, maxLat, minLon, maxLon } = currentBounds;
    const x = PADDING_X + ((lon - minLon) / (maxLon - minLon)) * (SVG_WIDTH - 2 * PADDING_X);
    const y = SVG_HEIGHT - PADDING_Y - ((lat - minLat) / (maxLat - minLat)) * (SVG_HEIGHT - 2 * PADDING_Y);
    return { x, y };
  };

  const activePos = projectToSvg(
    activeWell?.latitude || 27.514024,
    activeWell?.longitude || 95.149027
  );

  const lonSpanKm = (currentBounds.maxLon - currentBounds.minLon) * 98.8;
  const pixelsPerKm = (SVG_WIDTH - 2 * PADDING_X) / Math.max(1, lonSpanKm);
  const radiusPixels = Math.max(20, radiusKm * pixelsPerKm);

  const wellsInRadius = offsets.length;
  const highMatchOffsets = offsets.filter((o) => (o.similarity_score || 0) >= 0.8).length;

  return (
    <div className="flex h-full w-full overflow-hidden bg-canvas text-ink">
      {/* Main Map Area */}
      <div className="flex-1 flex flex-col relative overflow-hidden">
        {/* Top Map Control Bar */}
        <div className="min-h-14 py-2 border-b border-line bg-surface px-4 flex flex-wrap items-center justify-between gap-3 z-20 shrink-0 select-none">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-copper-soft border border-copper-line flex items-center justify-center text-copper shrink-0">
              <Compass className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-xs text-ink tracking-tight">
                  {t("map_title")}
                </span>
                <span className="px-2 py-0.5 text-[10px] font-mono font-medium bg-teal-soft text-teal-text border border-teal-line rounded">
                  PostGIS 3.85ms
                </span>
              </div>
              <div className="text-[11px] text-ink-muted flex items-center gap-1.5 font-mono">
                <span>
                  {t("map_active_label")} <strong className="text-copper font-semibold">{activeWellId}</strong>
                </span>
                <span>•</span>
                <span>
                  {t("map_field_label")} <strong className="text-ink font-medium font-sans">{activeWell?.field || "Dikom"}</strong>
                </span>
              </div>
            </div>
          </div>

          {/* Field Focus Tabs */}
          <div className="flex items-center gap-1 bg-subtle p-1 rounded-lg border border-line text-xs">
            {[
              { id: "ALL", label: "All Basin" },
              { id: "DIKOM", label: "Dikom" },
              { id: "NAHORKATIYA", label: "Nahorkatiya" },
              { id: "MORAN", label: "Moran" }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setFieldView(tab.id)}
                className={
                  "px-2.5 py-1 rounded-md text-[11px] font-semibold transition-colors cursor-pointer " +
                  (fieldView === tab.id
                    ? "bg-surface text-ink border border-line shadow-sm"
                    : "text-ink-muted hover:text-ink")
                }
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Radius & 3D Trajectory Controls */}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-2 bg-subtle px-2.5 py-1 rounded-lg border border-line">
              <Sliders className="w-3.5 h-3.5 text-ink-faint" />
              <span className="text-[11px] text-ink-muted font-medium">Radius:</span>
              <input
                type="range"
                min="5"
                max="45"
                step="1"
                value={radiusKm}
                onChange={(e) => setRadiusKm(Number(e.target.value))}
                className="w-20 accent-[var(--accent-copper)] cursor-pointer h-1.5"
              />
              <span className="text-[11px] font-mono tabular-nums text-copper font-bold w-11">
                {radiusKm} km
              </span>
            </div>

            <button
              onClick={() => setShowDirectional(!showDirectional)}
              className={
                "px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors flex items-center gap-1.5 cursor-pointer " +
                (showDirectional
                  ? "bg-teal-soft text-teal-text border-teal-line"
                  : "bg-surface text-ink-muted border-line hover:text-ink")
              }
            >
              <RotateCcw className="w-3 h-3" />
              <span>3D {showDirectional ? "ON" : "OFF"}</span>
            </button>
          </div>
        </div>

        {/* Cartographic SVG Canvas */}
        <div className="flex-1 relative w-full h-full bg-canvas overflow-hidden select-none">
          <svg
            viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
            preserveAspectRatio="xMidYMid meet"
            className="w-full h-full"
          >
            <defs>
              <radialGradient id="radarPulseCopper" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="var(--accent-copper)" stopOpacity="0.16" />
                <stop offset="70%" stopColor="var(--accent-copper)" stopOpacity="0.05" />
                <stop offset="100%" stopColor="var(--accent-copper)" stopOpacity="0" />
              </radialGradient>

              <pattern id="cartoGridPattern" width="60" height="60" patternUnits="userSpaceOnUse">
                <path d="M 60 0 L 0 0 0 60" fill="none" stroke="var(--border-line)" strokeWidth="0.7" opacity="0.8" />
              </pattern>
            </defs>

            <rect width={SVG_WIDTH} height={SVG_HEIGHT} fill="url(#cartoGridPattern)" />

            {/* Lat / Lon Axis Ticks */}
            <g className="text-[10px] font-mono select-none" fill="var(--text-ink-faint)">
              <text x="20" y="60">{currentBounds.maxLat.toFixed(2)}° N</text>
              <text x="20" y={SVG_HEIGHT / 2}>{((currentBounds.minLat + currentBounds.maxLat) / 2).toFixed(2)}° N</text>
              <text x="20" y={SVG_HEIGHT - 30}>{currentBounds.minLat.toFixed(2)}° N</text>

              <text x={PADDING_X} y={SVG_HEIGHT - 14}>{currentBounds.minLon.toFixed(2)}° E</text>
              <text x={SVG_WIDTH / 2} y={SVG_HEIGHT - 14}>{((currentBounds.minLon + currentBounds.maxLon) / 2).toFixed(2)}° E</text>
              <text x={SVG_WIDTH - 110} y={SVG_HEIGHT - 14}>{currentBounds.maxLon.toFixed(2)}° E</text>
            </g>

            {/* Geological Block Outlines */}
            {fieldView === "ALL" && (
              <g>
                {/* Dikom Block */}
                <ellipse
                  cx="600"
                  cy="180"
                  rx="170"
                  ry="115"
                  fill="var(--accent-copper)"
                  fillOpacity="0.07"
                  stroke="var(--accent-copper)"
                  strokeWidth="1.2"
                  strokeDasharray="5 4"
                />
                <rect x="515" y="75" width="170" height="24" rx="5" fill="var(--bg-surface)" stroke="var(--accent-copper-line)" strokeWidth="1" />
                <text x="600" y="91" fill="var(--accent-copper-text)" fontSize="10" fontFamily="monospace" fontWeight="700" textAnchor="middle">
                  DIKOM BLOCK (25)
                </text>

                {/* Nahorkatiya Block */}
                <ellipse
                  cx="880"
                  cy="510"
                  rx="160"
                  ry="115"
                  fill="var(--accent-teal)"
                  fillOpacity="0.07"
                  stroke="var(--accent-teal)"
                  strokeWidth="1.2"
                  strokeDasharray="5 4"
                />
                <rect x="790" y="405" width="180" height="24" rx="5" fill="var(--bg-surface)" stroke="var(--accent-teal-line)" strokeWidth="1" />
                <text x="880" y="421" fill="var(--accent-teal-text)" fontSize="10" fontFamily="monospace" fontWeight="700" textAnchor="middle">
                  NAHORKATIYA (20)
                </text>

                {/* Moran Block */}
                <ellipse
                  cx="230"
                  cy="560"
                  rx="150"
                  ry="105"
                  fill="var(--status-pine)"
                  fillOpacity="0.07"
                  stroke="var(--status-pine)"
                  strokeWidth="1.2"
                  strokeDasharray="5 4"
                />
                <rect x="145" y="465" width="170" height="24" rx="5" fill="var(--bg-surface)" stroke="var(--status-pine-line)" strokeWidth="1" />
                <text x="230" y="481" fill="var(--status-pine-text)" fontSize="10" fontFamily="monospace" fontWeight="700" textAnchor="middle">
                  MORAN FIELD (15)
                </text>
              </g>
            )}

            {/* Spatial Search Radius */}
            {activePos.x > 0 && activePos.x < SVG_WIDTH && activePos.y > 0 && activePos.y < SVG_HEIGHT && (
              <g>
                <circle
                  cx={activePos.x}
                  cy={activePos.y}
                  r={radiusPixels}
                  fill="url(#radarPulseCopper)"
                  stroke="var(--accent-copper)"
                  strokeWidth="1.5"
                  strokeDasharray="6 4"
                />
                <rect
                  x={activePos.x + radiusPixels + 6}
                  y={activePos.y - 10}
                  width="104"
                  height="20"
                  rx="4"
                  fill="var(--bg-surface)"
                  stroke="var(--accent-copper-line)"
                  strokeWidth="1"
                />
                <text
                  x={activePos.x + radiusPixels + 12}
                  y={activePos.y + 3.5}
                  fill="var(--accent-copper-text)"
                  fontSize="10"
                  fontFamily="monospace"
                  fontWeight="700"
                >
                  {radiusKm} {t("map_search_radius")}
                </text>
              </g>
            )}

            {/* Well Markers */}
            {wells.map((w) => {
              const { x, y } = projectToSvg(w.latitude, w.longitude);
              if (x < 10 || x > SVG_WIDTH - 10 || y < 10 || y > SVG_HEIGHT - 10) return null;

              const isActive = w.well_id === activeWellId;
              const offsetInfo = offsets.find((o) => o.well_id === w.well_id);
              const isRelevant = offsetInfo !== undefined;
              const isSelected = (selectedOffsetId || activeWellId) === w.well_id;
              const isHovered = hoveredWell?.well_id === w.well_id;

              let markerColor = "var(--text-ink-faint)";
              let radius = fieldView === "ALL" ? 4.5 : 7;

              if (isActive) {
                markerColor = "var(--accent-copper)";
                radius = fieldView === "ALL" ? 8 : 10.5;
              } else if (isRelevant) {
                const s = offsetInfo.similarity_score || 0;
                if (s >= 0.8) markerColor = "var(--status-pine)";
                else if (s >= 0.6) markerColor = "var(--status-ochre)";
                else markerColor = "var(--accent-teal)";
                radius = fieldView === "ALL" ? 5.5 : 8;
              }

              const showLabel =
                fieldView !== "ALL" ||
                isActive ||
                isSelected ||
                isHovered ||
                (isRelevant && offsetInfo.similarity_score >= 0.82);

              return (
                <g
                  key={w.well_id}
                  className="cursor-pointer group"
                  onClick={() => setSelectedOffsetId(w.well_id)}
                  onMouseEnter={(e) => {
                    setHoveredWell({ ...w, offsetInfo });
                    const rect = e.currentTarget.getBoundingClientRect();
                    setTooltipPos({ x: rect.x + 18, y: rect.y - 36 });
                  }}
                  onMouseLeave={() => setHoveredWell(null)}
                >
                  {showDirectional && w.well_type === "DIRECTIONAL" && (
                    <line
                      x1={x}
                      y1={y}
                      x2={x + (fieldView === "ALL" ? 16 : 28)}
                      y2={y + (fieldView === "ALL" ? 12 : 20)}
                      stroke={markerColor}
                      strokeWidth={fieldView === "ALL" ? "1.6" : "2"}
                      strokeDasharray="3 2"
                      opacity="0.8"
                    />
                  )}

                  {isActive && (
                    <g pointerEvents="none">
                      <circle cx={x} cy={y} r="10" fill="none" stroke="var(--accent-copper)" strokeWidth="1.8" opacity="0.75">
                        <animate attributeName="r" from="10" to="22" dur="2.2s" repeatCount="indefinite" />
                        <animate attributeName="opacity" from="0.75" to="0" dur="2.2s" repeatCount="indefinite" />
                      </circle>
                    </g>
                  )}

                  {isSelected && (
                    <circle cx={x} cy={y} r={radius + 4} fill="none" stroke="var(--text-ink)" strokeWidth="2" />
                  )}

                  <circle
                    cx={x}
                    cy={y}
                    r={isHovered || isSelected ? radius + 1.5 : radius}
                    fill={markerColor}
                    stroke={isSelected ? "var(--text-ink)" : "var(--bg-surface)"}
                    strokeWidth={isSelected ? 2.5 : 1.8}
                    className="transition-all duration-150"
                  />

                  {showLabel && (
                    <g transform={`translate(${x + (fieldView === "ALL" ? 9 : 13)}, ${y + 3})`}>
                      <rect
                        x="-3"
                        y="-10"
                        width={isActive ? 60 : 50}
                        height="15"
                        rx="3"
                        fill="var(--bg-surface)"
                        stroke={isActive ? "var(--accent-copper)" : isSelected ? "var(--text-ink)" : "var(--border-line-strong)"}
                        strokeWidth="1"
                      />
                      <text
                        fill={isActive ? "var(--accent-copper-text)" : "var(--text-ink)"}
                        fontSize={isActive ? "9.5" : "8.5"}
                        fontFamily="monospace"
                        fontWeight={isActive || isSelected ? "700" : "600"}
                      >
                        {w.well_id}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}
          </svg>

          {/* Hover Tooltip */}
          {hoveredWell && (
            <div
              className="fixed pointer-events-none z-40 p-3.5 rounded-xl bg-surface border border-line-strong shadow-lg text-xs text-ink min-w-[215px]"
              style={{
                left: Math.min(window.innerWidth - 580, Math.max(80, tooltipPos.x)),
                top: Math.max(70, Math.min(window.innerHeight - 190, tooltipPos.y))
              }}
            >
              <div className="flex items-center justify-between border-b border-line pb-2 mb-2">
                <span className="font-bold text-ink font-mono text-sm">{hoveredWell.well_id}</span>
                <span className="text-[10px] px-2 py-0.5 rounded bg-subtle text-ink-muted font-medium">
                  {hoveredWell.field}
                </span>
              </div>
              <div className="space-y-1 font-mono text-[11px]">
                <div className="flex justify-between">
                  <span className="text-ink-muted">Profile:</span>
                  <span className="text-ink font-medium">{hoveredWell.well_type}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-ink-muted">TD:</span>
                  <span className="text-copper font-bold">{hoveredWell.td_md} m</span>
                </div>
                {hoveredWell.offsetInfo ? (
                  <>
                    <div className="flex justify-between pt-1 border-t border-line">
                      <span className="text-ink-muted">Similarity (S):</span>
                      <span className="font-bold text-pine-text">
                        {((hoveredWell.offsetInfo.similarity_score || 0) * 100).toFixed(1)}%
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-ink-muted">Distance:</span>
                      <span className="text-ink font-semibold">{hoveredWell.offsetInfo.distance_km?.toFixed(2)} km</span>
                    </div>
                  </>
                ) : (
                  <div className="text-[10px] text-ink-faint italic pt-1 border-t border-line">
                    Outside {radiusKm} km radius
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Bottom Map Legend & Summary Strip */}
          <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-3 pointer-events-none">
            <div className="px-3.5 py-2.5 rounded-xl bg-surface/95 backdrop-blur-sm border border-line text-xs space-y-1.5 shadow-sm pointer-events-auto">
              <div className="font-semibold text-ink flex items-center gap-1.5 text-[11px]">
                <Filter className="w-3.5 h-3.5 text-copper" />
                <span>Similarity Ranking (S)</span>
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px]">
                <span className="flex items-center gap-1.5 text-ink-muted">
                  <span className="w-2.5 h-2.5 rounded-full bg-pine" /> High (≥80%)
                </span>
                <span className="flex items-center gap-1.5 text-ink-muted">
                  <span className="w-2.5 h-2.5 rounded-full bg-ochre" /> Moderate (60–79%)
                </span>
                <span className="flex items-center gap-1.5 text-ink-muted">
                  <span className="w-2.5 h-2.5 rounded-full bg-teal" /> Low (35–59%)
                </span>
                <span className="flex items-center gap-1.5 text-ink-faint">
                  <span className="w-2.5 h-2.5 rounded-full bg-ink-faint" /> Outside
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3.5 bg-surface/95 backdrop-blur-sm border border-line px-4 py-2 rounded-xl shadow-sm text-[11px] font-mono pointer-events-auto">
              <span className="text-ink-muted">
                Wells: <strong className="text-ink">{wells.length || 60}</strong>
              </span>
              <span className="text-line-strong">|</span>
              <span className="text-ink-muted">
                In Radius: <strong className="text-copper">{wellsInRadius}</strong>
              </span>
              <span className="text-line-strong">|</span>
              <span className="text-ink-muted">
                High Match: <strong className="text-pine-text">{highMatchOffsets}</strong>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Right Well Dossier Drawer */}
      <div className="w-80 flex flex-col bg-surface border-l border-line overflow-y-auto shrink-0 select-text">
        <div className="p-4 border-b border-line flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <Layers className="w-4 h-4 text-copper shrink-0" />
            <h2 className="text-xs font-bold text-ink uppercase tracking-wider truncate">
              {selectedOffsetId && selectedOffsetId !== activeWellId ? "Offset Well Dossier" : "Active Well Dossier"}
            </h2>
          </div>
          <span className="px-2 py-0.5 rounded text-xs font-mono font-bold bg-copper-soft text-copper-text border border-copper-line shrink-0">
            {selectedWellDetails?.well?.well_id || activeWellId}
          </span>
        </div>

        {selectedWellDetails ? (
          <div className="p-4 space-y-5 text-xs">
            {/* Quick Action to promote offset to active target */}
            {selectedOffsetId && selectedOffsetId !== activeWellId && (
              <button
                onClick={() => setActiveWellId(selectedOffsetId)}
                className="w-full py-2 px-3 rounded-lg bg-copper-soft hover:bg-copper hover:text-white text-copper-text border border-copper-line text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Target className="w-3.5 h-3.5" />
                <span>Set {selectedOffsetId} as Active Target</span>
              </button>
            )}

            {/* Metadata Box */}
            <div className="p-3.5 rounded-lg bg-subtle/60 border border-line space-y-2 font-mono text-[11px]">
              <div className="flex justify-between gap-2">
                <span className="text-ink-muted">Well Name:</span>
                <span className="text-ink font-semibold text-right">{selectedWellDetails.well.name}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-ink-muted">Field / Basin:</span>
                <span className="text-ink font-medium">{selectedWellDetails.well.field} (Assam)</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-ink-muted">Profile:</span>
                <span className="text-teal-text font-semibold">{selectedWellDetails.well.well_type}</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-ink-muted">Target Depth:</span>
                <span className="text-copper font-bold">{selectedWellDetails.well.td_md} m MD</span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-ink-muted">Rig:</span>
                <span className="text-ink-muted">{selectedWellDetails.well.rig}</span>
              </div>
            </div>

            {/* Historical Events */}
            <div className="space-y-2.5">
              <div className="flex items-center gap-2 font-bold text-ink">
                <ShieldAlert className="w-4 h-4 text-crimson" />
                <span>Historical Incidents ({selectedWellDetails.events?.length || 0})</span>
              </div>

              {selectedWellDetails.events?.length > 0 ? (
                <div className="space-y-2.5">
                  {selectedWellDetails.events.map((ev) => (
                    <div
                      key={ev.event_id}
                      className="p-3.5 rounded-lg bg-canvas border border-line space-y-2"
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className={
                            "px-2 py-0.5 rounded text-[10px] font-bold font-mono border " +
                            (ev.type === "LOSS"
                              ? "bg-crimson-soft text-crimson-text border-crimson-line"
                              : ev.type === "KICK"
                              ? "bg-ochre-soft text-ochre-text border-ochre-line"
                              : "bg-teal-soft text-teal-text border-teal-line")
                          }
                        >
                          {ev.type}
                        </span>
                        <span className="text-[11px] font-mono text-ink-muted">
                          {ev.md_from}–{ev.md_to}m
                        </span>
                      </div>

                      <p className="text-xs text-ink leading-relaxed">{ev.cause}</p>

                      <div className="pt-2 border-t border-line flex items-center justify-between text-[11px]">
                        <span className="text-crimson-text font-mono font-bold">NPT: {ev.npt_h} hrs</span>
                        <button
                          onClick={() => setInspectingQuote(ev)}
                          className="text-copper hover:underline flex items-center gap-1 font-semibold cursor-pointer"
                        >
                          <FileText className="w-3.5 h-3.5" />
                          <span>WCR Quote</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-4 rounded-lg bg-subtle/50 border border-line text-center text-ink-muted text-xs">
                  Zero critical incidents recorded.
                </div>
              )}
            </div>

            {/* Formation Tops */}
            <div className="space-y-2">
              <span className="font-bold text-ink block">Formation Tops</span>
              <div className="max-h-56 overflow-y-auto rounded-lg border border-line bg-canvas">
                <table className="w-full text-[11px] text-left">
                  <thead className="bg-subtle text-ink-muted border-b border-line sticky top-0 font-semibold">
                    <tr>
                      <th className="p-2">Formation</th>
                      <th className="p-2">Top MD</th>
                      <th className="p-2">Regime</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line font-mono">
                    {selectedWellDetails.formation_tops?.map((top) => (
                      <tr key={top.id} className="hover:bg-subtle/50">
                        <td className="p-2 text-ink font-sans font-medium">{top.formation}</td>
                        <td className="p-2 text-copper font-semibold">{top.top_md}m</td>
                        <td className="p-2 text-ink-muted">{top.pressure_regime}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        ) : (
          <div className="p-8 text-center text-ink-muted text-xs">
            {loading ? "Loading well dossier..." : "Select a well on the map."}
          </div>
        )}
      </div>

      {/* WCR Quote Modal */}
      {inspectingQuote && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-xl bg-surface border border-line-strong shadow-2xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <div className="flex items-center gap-2 text-ink font-bold text-sm">
                <FileText className="w-4 h-4 text-copper" />
                <span>Verified WCR Source Excerpt</span>
              </div>
              <button
                onClick={() => setInspectingQuote(null)}
                className="text-ink-muted hover:text-ink text-xs font-bold px-2 py-1 rounded bg-subtle cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex items-center justify-between text-[11px] text-ink-muted font-mono bg-subtle/70 p-2.5 rounded-lg border border-line">
                <span>
                  Doc: <strong className="text-ink">{inspectingQuote.source_doc_id}</strong>
                </span>
                <span>
                  Page: <strong className="text-copper">{inspectingQuote.page}</strong>
                </span>
                <span>
                  Confidence: <strong className="text-pine-text">{(inspectingQuote.confidence * 100).toFixed(0)}%</strong>
                </span>
              </div>

              <div className="p-3.5 rounded-lg bg-canvas border border-line font-mono text-ink text-xs leading-relaxed italic">
                "{inspectingQuote.evidence_quote}"
              </div>

              <div className="p-3 rounded-lg bg-pine-soft border border-pine-line text-pine-text text-xs">
                <strong>Remedial Action:</strong> {inspectingQuote.mitigation}
              </div>
            </div>

            <div className="flex justify-end pt-1">
              <button
                onClick={() => setInspectingQuote(null)}
                className="px-4 py-2 rounded-lg bg-copper hover:bg-copper-hover text-white text-xs font-semibold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
