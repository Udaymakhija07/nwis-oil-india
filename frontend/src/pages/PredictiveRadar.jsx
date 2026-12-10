import React, { useState } from "react";
import {
  Radar,
  AlertTriangle,
  ShieldAlert,
  Activity,
  BarChart2,
  Flame,
  Sliders,
  Cpu
} from "lucide-react";
import { useWellStore } from "../store/useWellStore";

export default function PredictiveRadar() {
  const { activeWellId } = useWellStore();
  const [activeFormationHorizon, setActiveFormationHorizon] = useState("TIPAM");

  const scenarios = {
    TIPAM: {
      depth: 2268.0,
      formation: "Tipam Sandstone",
      params: { flow_in: 2400, flow_out: 2368, ecd: 1.33, torque: 18.4, pit_vol: 82.5, spp: 2410 },
      predictions: {
        MUD_LOSS: {
          probability: 0.865,
          composite_score: 0.857,
          risk_level: "CRITICAL",
          shap_top_3: [
            { feature: "Offset Well Loss Density", impact: "+35% risk (4 offsets)" },
            { feature: "Flow Out Deficit (-32 L/min)", impact: "+25% early seepage" },
            { feature: "High ECD (1.33 sg)", impact: "+18% fracture pressure" }
          ],
          suggested_mitigation:
            "Pre-treat active system with 25–30 ppb coarse LCM pill. Lower flow rate by 10% to hold ECD < 1.30 sg."
        },
        STUCK_PIPE: {
          probability: 0.22,
          composite_score: 0.24,
          risk_level: "LOW",
          shap_top_3: [
            { feature: "Torque Residual CUSUM", impact: "Normal drag envelope" },
            { feature: "Offset Frequency", impact: "No tight hole logged" }
          ],
          suggested_mitigation: "Maintain steady rotary speed above 100 RPM."
        },
        KICK: {
          probability: 0.15,
          composite_score: 0.18,
          risk_level: "LOW",
          shap_top_3: [{ feature: "D-Exponent Pore Pressure", impact: "Normal hydrostatic trend" }],
          suggested_mitigation: "Standard flow checks during pipe connections."
        }
      }
    },
    BARAIL: {
      depth: 3150.0,
      formation: "Barail Coal-Shale",
      params: { flow_in: 2200, flow_out: 2245, ecd: 1.36, torque: 21.2, pit_vol: 84.8, spp: 2550 },
      predictions: {
        MUD_LOSS: {
          probability: 0.32,
          composite_score: 0.35,
          risk_level: "WATCH",
          shap_top_3: [
            { feature: "Moderate Permeability", impact: "+15% seepage" },
            { feature: "Offset Loss Logs", impact: "1 minor loss recorded" }
          ],
          suggested_mitigation: "Keep 15 ppb fine calcium carbonate in reserve."
        },
        STUCK_PIPE: {
          probability: 0.28,
          composite_score: 0.3,
          risk_level: "WATCH",
          shap_top_3: [
            { feature: "Coal Intercalations", impact: "+18% mechanical drag" },
            { feature: "Dogleg Stability", impact: "Within 2.4°/30m limit" }
          ],
          suggested_mitigation: "Perform wiper trip every 150m."
        },
        KICK: {
          probability: 0.794,
          composite_score: 0.812,
          risk_level: "CRITICAL",
          shap_top_3: [
            { feature: "High Gas Peak (140 units)", impact: "+45% gas influx" },
            { feature: "Pore Pressure Ramp (1.35 SG)", impact: "+28% overpressure" },
            { feature: "Flow Out Increase (+45 LPM)", impact: "+16% kick indicator" }
          ],
          suggested_mitigation:
            "Weight up active mud to 1.38 SG. Space out, shut down mud pumps, and perform immediate flow check."
        }
      }
    },
    KOPILI: {
      depth: 3650.0,
      formation: "Kopili Shale Transition",
      params: { flow_in: 2100, flow_out: 2095, ecd: 1.38, torque: 26.5, pit_vol: 82.0, spp: 2720 },
      predictions: {
        MUD_LOSS: {
          probability: 0.18,
          composite_score: 0.2,
          risk_level: "LOW",
          shap_top_3: [{ feature: "Low Permeability", impact: "Impermeable shale barrier" }],
          suggested_mitigation: "Standard drilling fluid monitoring."
        },
        STUCK_PIPE: {
          probability: 0.824,
          composite_score: 0.841,
          risk_level: "CRITICAL",
          shap_top_3: [
            { feature: "Smectite Reactive Clay Swelling", impact: "+40% tight hole" },
            { feature: "High Dogleg Severity (4.1°/30m)", impact: "+26% key-seating risk" },
            { feature: "Overbalance Drag Margin", impact: "+18% differential stick" }
          ],
          suggested_mitigation:
            "Add PHPA clay stabilizer to mud. Pump high-viscosity sweeps every 2 stands and limit static time < 2 min."
        },
        KICK: {
          probability: 0.12,
          composite_score: 0.15,
          risk_level: "LOW",
          shap_top_3: [{ feature: "Pore Pressure Envelope", impact: "Normal hydrostatic" }],
          suggested_mitigation: "Standard mud logging checks."
        }
      }
    }
  };

  const currentScenario = scenarios[activeFormationHorizon];
  const predictions = currentScenario.predictions;
  const currentParams = currentScenario.params;

  const hazardCards = [
    { key: "MUD_LOSS", title: "Mud Loss Risk", icon: AlertTriangle, data: predictions.MUD_LOSS },
    { key: "STUCK_PIPE", title: "Stuck Pipe Risk", icon: ShieldAlert, data: predictions.STUCK_PIPE },
    { key: "KICK", title: "Gas Kick / Overpressure", icon: Flame, data: predictions.KICK }
  ];

  return (
    <div className="flex-1 flex flex-col h-full overflow-y-auto bg-canvas p-6 lg:p-8 space-y-6 text-ink">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-line">
        <div>
          <h1 className="text-xl font-bold text-ink tracking-tight flex items-center gap-2.5">
            <Radar className="w-5 h-5 text-copper" />
            <span>Look-Ahead Risk Radar • {activeWellId}</span>
          </h1>
          <p className="text-xs text-ink-muted mt-1">
            Forecasts geohazards 100m ahead of bit with SHAP feature attribution and offset evidence.
          </p>
        </div>

        <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-surface border border-line text-ink text-xs font-mono">
          <Activity className="w-3.5 h-3.5 text-copper" />
          <span>
            Bit @ <strong>{currentScenario.depth}m MD</strong> ({currentScenario.formation})
          </span>
        </div>
      </div>

      {/* Horizon Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-surface border border-line">
        <span className="text-xs font-bold text-ink-muted uppercase tracking-wider flex items-center gap-1.5">
          <Sliders className="w-3.5 h-3.5 text-copper" />
          <span>Formation Horizon:</span>
        </span>

        <div className="flex items-center gap-2 flex-wrap">
          {[
            { id: "TIPAM", label: "1. Tipam Sandstone @ 2,268m (Mud Loss)", dot: "bg-crimson" },
            { id: "BARAIL", label: "2. Barail Coal-Shale @ 3,150m (Gas Kick)", dot: "bg-ochre" },
            { id: "KOPILI", label: "3. Kopili Transition @ 3,650m (Stuck Pipe)", dot: "bg-teal" }
          ].map((h) => {
            const active = activeFormationHorizon === h.id;
            return (
              <button
                key={h.id}
                onClick={() => setActiveFormationHorizon(h.id)}
                className={
                  "px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-2 cursor-pointer border " +
                  (active
                    ? "bg-copper-soft text-copper-text border-copper-line"
                    : "bg-subtle/60 text-ink-muted border-line hover:text-ink")
                }
              >
                <span className={`w-2 h-2 rounded-full ${h.dot}`} />
                <span>{h.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3 Hazard Forecast Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {hazardCards.map(({ key, title, icon: Icon, data }) => {
          const isCritical = data.risk_level === "CRITICAL";
          const isWatch = data.risk_level === "WATCH";

          const badgeClass = isCritical
            ? "bg-crimson text-white border-crimson"
            : isWatch
            ? "bg-ochre-soft text-ochre-text border-ochre-line"
            : "bg-teal-soft text-teal-text border-teal-line";

          const cardBorder = isCritical
            ? "border-line border-t-4 border-t-crimson"
            : isWatch
            ? "border-line border-t-4 border-t-ochre"
            : "border-line";

          const barColor = isCritical ? "bg-crimson" : isWatch ? "bg-ochre" : "bg-teal";

          return (
            <div key={key} className={`p-5 rounded-xl bg-surface border ${cardBorder} space-y-4 flex flex-col`}>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold border uppercase tracking-wider ${badgeClass}`}>
                    {data.risk_level}
                  </span>
                  <h2 className="text-base font-bold text-ink mt-2 flex items-center gap-2">
                    <Icon className={`w-4 h-4 ${isCritical ? "text-crimson" : isWatch ? "text-ochre" : "text-teal"}`} />
                    <span>{title}</span>
                  </h2>
                </div>
                <div className="text-right">
                  <span className={`text-2xl font-bold font-mono tabular-nums ${isCritical ? "text-crimson-text" : "text-ink"}`}>
                    {(data.composite_score * 100).toFixed(0)}%
                  </span>
                  <p className="text-[10px] text-ink-faint font-mono uppercase">Risk Index</p>
                </div>
              </div>

              {/* Probability Progress */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs text-ink-muted">
                  <span>Model Probability</span>
                  <span className="text-ink font-mono font-semibold tabular-nums">
                    {(data.probability * 100).toFixed(1)}%
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-subtle overflow-hidden">
                  <div className={`h-full rounded-full ${barColor}`} style={{ width: `${data.probability * 100}%` }} />
                </div>
              </div>

              {/* SHAP Attribution */}
              <div className="p-3.5 rounded-lg bg-canvas border border-line space-y-2 text-xs">
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-ink-muted uppercase tracking-wider">
                  <BarChart2 className="w-3.5 h-3.5 text-copper" />
                  <span>SHAP Attribution</span>
                </div>
                <div className="space-y-1.5 font-mono text-[11px]">
                  {data.shap_top_3.map((shap, si) => (
                    <div key={si} className="flex justify-between items-center gap-2 text-ink-muted">
                      <span className="truncate">{shap.feature}</span>
                      <span className={`font-semibold shrink-0 ${isCritical ? "text-crimson-text" : "text-pine-text"}`}>
                        {shap.impact}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recommended Action */}
              <div
                className={`mt-auto p-3 rounded-lg border text-xs space-y-1 ${
                  isCritical
                    ? "bg-crimson-soft border-crimson-line text-crimson-text"
                    : "bg-subtle/60 border-line text-ink-muted"
                }`}
              >
                <div className="font-bold flex items-center gap-1.5 text-[11px] uppercase tracking-wide">
                  <Cpu className="w-3.5 h-3.5" />
                  <span>{isCritical ? "Mitigation Required" : "Operational Status"}</span>
                </div>
                <p className={`text-xs leading-relaxed ${isCritical ? "text-ink" : "text-ink-muted"}`}>
                  {data.suggested_mitigation}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Live Precursor Sensor Strip */}
      <div className="p-5 rounded-xl bg-surface border border-line space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-ink uppercase tracking-wider flex items-center gap-2">
            <Activity className="w-4 h-4 text-copper" />
            <span>Precursor Sensor Snapshot ({currentScenario.formation})</span>
          </span>
          <span className="text-[11px] font-mono font-semibold text-pine-text bg-pine-soft px-2.5 py-0.5 rounded border border-pine-line">
            1s Interval
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 font-mono text-center">
          <div className="p-3.5 rounded-lg bg-canvas border border-line">
            <span className="text-[11px] text-ink-muted block font-sans">Flow In</span>
            <p className="text-base font-bold text-ink mt-1 tabular-nums">{currentParams.flow_in.toLocaleString()} LPM</p>
          </div>
          <div
            className={`p-3.5 rounded-lg border ${
              currentParams.flow_out < currentParams.flow_in
                ? "bg-crimson-soft border-crimson-line text-crimson-text"
                : currentParams.flow_out > currentParams.flow_in
                ? "bg-ochre-soft border-ochre-line text-ochre-text"
                : "bg-canvas border-line text-ink"
            }`}
          >
            <span className="text-[11px] block font-sans text-ink-muted">Flow Out</span>
            <p className="text-base font-bold mt-1 tabular-nums">{currentParams.flow_out.toLocaleString()} LPM</p>
            <span className="text-[10px] font-semibold block mt-0.5">
              {currentParams.flow_out - currentParams.flow_in < 0
                ? `${currentParams.flow_out - currentParams.flow_in} LPM deficit`
                : currentParams.flow_out - currentParams.flow_in > 0
                ? `+${currentParams.flow_out - currentParams.flow_in} LPM surge`
                : "Balanced"}
            </span>
          </div>
          <div className="p-3.5 rounded-lg bg-canvas border border-line">
            <span className="text-[11px] text-ink-muted block font-sans">Pit Volume</span>
            <p className="text-base font-bold text-copper mt-1 tabular-nums">{currentParams.pit_vol} m³</p>
          </div>
          <div
            className={`p-3.5 rounded-lg border ${
              currentParams.ecd > 1.35 ? "bg-crimson-soft border-crimson-line" : "bg-canvas border-line"
            }`}
          >
            <span className="text-[11px] text-ink-muted block font-sans">ECD</span>
            <p className="text-base font-bold text-ink mt-1 tabular-nums">{currentParams.ecd} sg</p>
          </div>
          <div
            className={`p-3.5 rounded-lg border ${
              currentParams.torque > 25 ? "bg-ochre-soft border-ochre-line" : "bg-canvas border-line"
            }`}
          >
            <span className="text-[11px] text-ink-muted block font-sans">Torque</span>
            <p className="text-base font-bold text-ink mt-1 tabular-nums">{currentParams.torque} kN.m</p>
          </div>
          <div className="p-3.5 rounded-lg bg-canvas border border-line">
            <span className="text-[11px] text-ink-muted block font-sans">SPP</span>
            <p className="text-base font-bold text-ink mt-1 tabular-nums">{currentParams.spp} psi</p>
          </div>
        </div>
      </div>
    </div>
  );
}
