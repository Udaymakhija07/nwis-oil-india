import React, { useState, useEffect } from "react";
import {
  Layers,
  AlertTriangle,
  ShieldAlert,
  Info,
  Flame
} from "lucide-react";
import { useWellStore } from "../store/useWellStore";
import { fetchCurtainData } from "../api/client";

export default function OffsetCurtain() {
  const { activeWellId, theme } = useWellStore();
  const [curtainData, setCurtainData] = useState(null);
  const [selectedOffsets, setSelectedOffsets] = useState(["DIK-04", "DIK-02", "DIK-07"]);
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [loading, setLoading] = useState(true);

  const availableOffsets = ["DIK-04", "DIK-02", "DIK-07", "DIK-09", "DIK-11", "DIK-01"];

  useEffect(() => {
    async function loadCurtain() {
      setLoading(true);
      const data = await fetchCurtainData(activeWellId, selectedOffsets);
      if (data) {
        setCurtainData(data);
      }
      setLoading(false);
    }
    loadCurtain();
  }, [activeWellId, selectedOffsets]);

  const toggleOffset = (id) => {
    if (selectedOffsets.includes(id)) {
      if (selectedOffsets.length > 1) {
        setSelectedOffsets(selectedOffsets.filter((o) => o !== id));
      }
    } else {
      if (selectedOffsets.length < 4) {
        setSelectedOffsets([...selectedOffsets, id]);
      }
    }
  };

  // Authentic lithostratigraphic shading (Light & Dark adaptive)
  const isDark = theme === "dark";
  const formationColors = isDark
    ? {
        Alluvium: "#171B20",
        "Dhekiajuli Sandstone": "#231E18",
        "Girujan Clay": "#1B2026",
        "Tipam Sandstone": "#2B2114",
        "Surma Group": "#181D22",
        "Barail Coal-Shale": "#27181B",
        "Kopili Shale": "#162124",
        "Jaintia Limestone": "#152524"
      }
    : {
        Alluvium: "#F7F5F0",
        "Dhekiajuli Sandstone": "#EFE4D2",
        "Girujan Clay": "#E6E3DC",
        "Tipam Sandstone": "#F4DFBA",
        "Surma Group": "#EAEAE6",
        "Barail Coal-Shale": "#EBD7D5",
        "Kopili Shale": "#DCE6E7",
        "Jaintia Limestone": "#D8EAE8"
      };

  const totalDepth = 4000;
  const depthToPercent = (md) => Math.min(100, Math.max(0, (md / totalDepth) * 100));

  const currentBitMd = 2268.0;
  const bitPosPercent = depthToPercent(currentBitMd);

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-canvas text-ink">
      {/* Header & Offset Well Selector */}
      <div className="min-h-14 py-2.5 border-b border-line bg-surface px-6 flex flex-wrap items-center justify-between gap-3 z-10 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-teal-soft border border-teal-line flex items-center justify-center text-teal shrink-0">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <span className="font-bold text-sm text-ink tracking-tight block">
              Offset Curtain • Stratigraphic Depth Alignment
            </span>
            <span className="text-xs text-ink-muted">
              Target Well: <strong className="text-copper font-mono">{activeWellId}</strong> • Active Bit @{" "}
              <span className="font-mono font-semibold text-ink">{currentBitMd}m MD</span>
            </span>
          </div>
        </div>

        <div className="flex items-center flex-wrap gap-1.5">
          <span className="text-xs text-ink-muted font-medium mr-1">Compare Offsets:</span>
          {availableOffsets.map((id) => {
            const active = selectedOffsets.includes(id);
            return (
              <button
                key={id}
                onClick={() => toggleOffset(id)}
                className={
                  "px-2.5 py-1 rounded-md text-xs font-mono font-semibold transition-colors border cursor-pointer " +
                  (active
                    ? "bg-copper-soft text-copper-text border-copper-line"
                    : "bg-subtle/60 text-ink-muted border-line hover:text-ink")
                }
              >
                {id}
              </button>
            );
          })}
        </div>
      </div>

      {/* Multi-Track Stratigraphic Curtain */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Depth Scale Ruler */}
        <div className="w-20 border-r border-line bg-surface flex flex-col text-[11px] font-mono text-ink-faint select-none py-2 shrink-0">
          <div className="text-center font-bold text-ink-muted pb-2 border-b border-line uppercase tracking-wider text-[10px] px-2">
            MD (m)
          </div>
          <div className="flex-1 relative">
            {[0, 500, 1000, 1500, 2000, 2500, 3000, 3500, 4000].map((depth) => (
              <div
                key={depth}
                className="absolute w-full text-right pr-2.5 -translate-y-1/2 flex items-center justify-end gap-1.5"
                style={{ top: `${(depth / totalDepth) * 100}%` }}
              >
                <span className="font-medium text-ink-muted tabular-nums">{depth}</span>
                <span className="w-1.5 h-px bg-line-strong" />
              </div>
            ))}
          </div>
        </div>

        {/* Tracks Container */}
        <div className="flex-1 flex overflow-x-auto relative bg-canvas">
          {/* Active Bit Depth Horizontal Line */}
          <div
            className="absolute left-0 right-0 z-30 pointer-events-none transition-all duration-300"
            style={{ top: `${bitPosPercent}%` }}
          >
            <div className="relative flex items-center">
              <div className="w-full h-[2px] bg-crimson" />
              <span className="absolute right-4 -translate-y-1/2 px-2.5 py-1 rounded-md bg-crimson text-white font-bold text-[11px] font-mono uppercase tracking-wider flex items-center gap-1.5 shadow-sm">
                <Flame className="w-3.5 h-3.5" />
                Bit: {currentBitMd}m MD
              </span>
            </div>
          </div>

          {/* Left Offset Track */}
          {curtainData?.offset_tracks?.slice(0, 1).map((track) => (
            <WellTrack
              key={track.well_id}
              track={track}
              formationColors={formationColors}
              depthToPercent={depthToPercent}
              onSelectEvent={setSelectedEvent}
            />
          ))}

          {/* Hazard Density Ribbon */}
          <div className="w-12 border-r border-line bg-surface relative flex flex-col items-center select-none shrink-0">
            <div className="text-[10px] font-bold text-ink-muted py-2.5 border-b border-line uppercase tracking-wider w-full text-center">
              Risk
            </div>
            <div className="flex-1 w-full relative">
              {curtainData?.density_ribbon?.map((r, i) => {
                const topP = depthToPercent(r.depth_from);
                const heightP = depthToPercent(r.depth_to) - topP;
                let bg = "transparent";
                if (r.risk_level === "CRITICAL") bg = "var(--status-crimson)";
                else if (r.risk_level === "WARNING") bg = "var(--status-ochre)";
                else if (r.risk_level === "WATCH") bg = "var(--accent-teal)";

                return (
                  <div
                    key={i}
                    className="absolute w-full opacity-75 hover:opacity-100 transition-opacity"
                    style={{ top: `${topP}%`, height: `${heightP}%`, backgroundColor: bg }}
                    title={`Depth: ${r.depth_from}-${r.depth_to}m | Risk: ${r.risk_level} (${r.hazards.join(", ")})`}
                  />
                );
              })}
            </div>
          </div>

          {/* Center Track: Active Target Well */}
          <div className="flex-1 min-w-[280px] border-r-2 border-copper bg-surface flex flex-col relative select-none">
            <div className="px-3.5 py-2.5 border-b border-copper-line bg-copper-soft flex items-center justify-between text-xs">
              <span className="font-bold text-copper-text font-mono flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-copper" />
                TARGET WELL: {activeWellId}
              </span>
              <span className="text-[10px] text-copper-text font-mono font-semibold uppercase">
                Active Borehole
              </span>
            </div>

            <div className="flex-1 relative">
              {curtainData?.active_well?.tops?.map((top) => {
                const topP = depthToPercent(top.top_md);
                const botP = depthToPercent(top.bottom_md || top.top_md + 400);
                const heightP = Math.max(2, botP - topP);
                const isCurrent =
                  currentBitMd >= top.top_md && currentBitMd <= (top.bottom_md || top.top_md + 400);

                return (
                  <div
                    key={top.id || top.formation}
                    className="absolute w-full border-b border-line px-3 py-1.5 flex justify-between items-start transition-colors"
                    style={{
                      top: `${topP}%`,
                      height: `${heightP}%`,
                      backgroundColor: formationColors[top.formation] || "var(--bg-surface)",
                      borderLeft: isCurrent ? "4px solid var(--accent-copper)" : "none"
                    }}
                  >
                    <span className="text-xs font-semibold text-ink">{top.formation}</span>
                    <span className="text-[10px] font-mono font-medium text-ink-muted tabular-nums">
                      {top.top_md}m
                    </span>
                  </div>
                );
              })}

              {/* Projected Hazard Zone Band */}
              <div
                className="absolute left-2 right-2 border border-dashed border-crimson bg-crimson-soft/85 rounded-lg flex items-center justify-center px-3 py-2 z-20 pointer-events-none"
                style={{
                  top: `${bitPosPercent}%`,
                  minHeight: `${Math.max(5.5, depthToPercent(2345) - bitPosPercent)}%`
                }}
              >
                <div className="text-center space-y-0.5">
                  <div className="flex items-center justify-center gap-1.5 text-crimson-text font-bold text-xs">
                    <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                    <span>Projected Mud Loss Window (2,300m–2,345m)</span>
                  </div>
                  <p className="text-[11px] text-ink-muted">
                    Tipam Sandstone • 4 offsets recorded severe losses
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Offset Tracks */}
          {curtainData?.offset_tracks?.slice(1).map((track) => (
            <WellTrack
              key={track.well_id}
              track={track}
              formationColors={formationColors}
              depthToPercent={depthToPercent}
              onSelectEvent={setSelectedEvent}
            />
          ))}
        </div>
      </div>

      {/* Bottom Engineering Benchmark Bar */}
      <div className="min-h-16 border-t border-line bg-surface px-6 py-3 shrink-0 flex flex-wrap items-center justify-between gap-4 text-xs">
        <div className="space-y-0.5">
          <div className="font-semibold text-ink flex items-center gap-2">
            <Info className="w-4 h-4 text-teal" />
            <span>Offset Program Benchmark ({selectedOffsets.length} wells aligned)</span>
          </div>
          <p className="text-xs text-ink-muted">
            Best Performance: <strong className="text-pine-text font-mono">DIK-04</strong> (5.5 hrs/1000m NPT via 25 ppb LCM pill pre-treatment).
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="px-3.5 py-2 rounded-lg bg-subtle/70 border border-line text-xs font-mono">
            <span className="text-ink-muted text-[10px] block font-sans">Mud Weight Window</span>
            <div className="text-copper font-bold">1.28 – 1.30 sg (Tipam)</div>
          </div>
          <div className="px-3.5 py-2 rounded-lg bg-subtle/70 border border-line text-xs font-mono">
            <span className="text-ink-muted text-[10px] block font-sans">Intermediate Casing</span>
            <div className="text-ink font-bold">9-5/8" @ 2,680m MD</div>
          </div>
        </div>
      </div>

      {/* Incident Detail Modal */}
      {selectedEvent && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-xl bg-surface border border-line-strong shadow-2xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <span className="font-bold text-sm text-ink flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-crimson" />
                Historical Event • Offset {selectedEvent.source_well_id}
              </span>
              <button
                onClick={() => setSelectedEvent(null)}
                className="text-ink-muted hover:text-ink text-xs font-bold px-2 py-1 rounded bg-subtle cursor-pointer"
              >
                ✕
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <div className="flex justify-between text-ink-muted text-[11px] font-mono bg-subtle/70 p-2.5 rounded-lg border border-line">
                <span>
                  Original: <strong className="text-ink">{selectedEvent.source_md_from}–{selectedEvent.source_md_to}m</strong>
                </span>
                <span>
                  Projected: <strong className="text-copper">{selectedEvent.projected_md_from}–{selectedEvent.projected_md_to}m</strong>
                </span>
              </div>
              <p className="text-ink text-xs leading-relaxed">{selectedEvent.cause}</p>
              <div className="p-3 rounded-lg bg-pine-soft border border-pine-line text-pine-text text-xs">
                <strong>Mitigation Applied:</strong> {selectedEvent.mitigation}
              </div>
              <div className="flex justify-between items-center text-[11px] text-ink-muted font-mono pt-1">
                <span>Source: {selectedEvent.source_doc_id} (p.{selectedEvent.page})</span>
                <span className="text-crimson-text font-bold">NPT: {selectedEvent.npt_hours} hrs</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function WellTrack({ track, formationColors, depthToPercent, onSelectEvent }) {
  return (
    <div className="flex-1 min-w-[220px] border-r border-line bg-surface flex flex-col relative select-none">
      <div className="px-3 py-2.5 border-b border-line bg-subtle/50 flex items-center justify-between text-xs">
        <span className="font-bold text-ink font-mono">{track.well_id}</span>
        <span className="text-[11px] text-ink-muted font-mono">{track.td_md}m TD</span>
      </div>

      <div className="flex-1 relative">
        {track.tops?.map((top) => {
          const topP = depthToPercent(top.top_md);
          const botP = depthToPercent(top.bottom_md || top.top_md + 400);
          const heightP = Math.max(2, botP - topP);

          return (
            <div
              key={top.id || top.formation}
              className="absolute w-full border-b border-line/70 px-3 py-1 flex justify-between items-start"
              style={{
                top: `${topP}%`,
                height: `${heightP}%`,
                backgroundColor: formationColors[top.formation] || "var(--bg-surface)"
              }}
            >
              <span className="text-[10px] font-medium text-ink truncate max-w-[130px]">
                {top.formation}
              </span>
              <span className="text-[9px] font-mono text-ink-muted tabular-nums">{top.top_md}m</span>
            </div>
          );
        })}

        {track.events?.map((ev) => {
          const topP = depthToPercent(ev.source_md_from);

          return (
            <div
              key={ev.event_id}
              onClick={() => onSelectEvent(ev)}
              className="absolute left-2 right-2 -translate-y-1/2 cursor-pointer z-20 group"
              style={{ top: `${topP}%` }}
            >
              <div
                className={
                  "px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold flex items-center justify-between shadow-sm transition-transform group-hover:scale-[1.03] " +
                  (ev.type === "LOSS"
                    ? "bg-crimson-soft text-crimson-text border-crimson-line"
                    : ev.type === "KICK"
                    ? "bg-ochre-soft text-ochre-text border-ochre-line"
                    : "bg-teal-soft text-teal-text border-teal-line")
                }
              >
                <span className="font-mono">{ev.type}</span>
                <span className="text-[10px] font-mono tabular-nums">{ev.source_md_from}m</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
