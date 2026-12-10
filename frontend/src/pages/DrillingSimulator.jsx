import React, { useState, useEffect } from "react";
import {
  Play,
  Pause,
  RotateCcw,
  AlertTriangle,
  Activity,
  CheckCircle2,
  Layers,
  BookOpen
} from "lucide-react";
import { useWellStore } from "../store/useWellStore";
import { useTranslation } from "../i18n/translations";
import { BASE_URL } from "../api/client";

export default function DrillingSimulator() {
  const { setActiveTab, activeWellId } = useWellStore();
  const { t } = useTranslation();
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState(5.0);
  const [currentMd, setCurrentMd] = useState(2268.0);
  const [telemetry, setTelemetry] = useState({
    bit_depth_md: 2268.0,
    rop: 17.5,
    wob: 14.2,
    rpm: 120,
    torque: 18.4,
    spp: 2415,
    flow_in: 2400,
    flow_out: 2368,
    pit_vol: 82.5,
    ecd: 1.33
  });
  const [activeAlert, setActiveAlert] = useState(null);
  const [actionFeedback, setActionFeedback] = useState(null);

  const triggerLookAheadAlert = (depth) => {
    if (depth >= 2268.0 && depth <= 2315.0) {
      const lead = Math.max(0, Math.round(2310.0 - depth));
      return {
        alert_id: "ALT-SIM-2310",
        level: "CRITICAL",
        severity: "CRITICAL",
        type: "LOSS",
        formation: "Tipam Sandstone",
        target_hazard_zone: "2,300m – 2,345m MD",
        lead_distance_m: lead,
        time_to_reach_hrs: Math.max(0.1, Math.round((lead / 16.0) * 10) / 10),
        why: "Flow-out deficit (-32 LPM) and ECD climbing to 1.33 sg as bit approaches depleted fractured sand stringer.",
        supporting_evidence: "Offsets DIK-04 (2,310m) and DIK-02 (2,295m) suffered total mud losses averaging 38 m³ in this horizon.",
        suggested_action: "Spot 25–30 ppb coarse LCM pill (nut-plug + mica) and reduce pump rate by 10% to keep ECD < 1.28 sg.",
        recommended_action: "Spot 25–30 ppb coarse LCM pill (nut-plug + mica) and keep ECD < 1.28 sg.",
        historical_solution: "WCR-DIK-04 (p.14): 35 m³ coarse nut-plug pill sealed losses; drilling resumed safely at 1.28 sg ECD."
      };
    }
    return null;
  };

  const advanceSimulationStep = (prevMd) => {
    const stepIncrement = speed >= 25 ? 2.5 : speed >= 10 ? 1.5 : 1.0;
    const nextMd = Math.round((prevMd + stepIncrement) * 10) / 10;
    const inLossZone = nextMd >= 2280.0;
    const jitter = (Math.random() - 0.5) * 5;

    setTelemetry({
      bit_depth_md: nextMd,
      flow_in: Math.round(2400 + jitter),
      flow_out: inLossZone ? Math.round(2140 + jitter) : Math.round(2368 + jitter),
      ecd: inLossZone ? 1.34 : 1.33,
      rop: inLossZone ? 6.2 : 14.5,
      torque: Math.round((18.4 + (Math.random() - 0.5) * 0.8) * 10) / 10,
      spp: Math.round(2410 + (Math.random() - 0.5) * 20),
      pit_vol: inLossZone ? 68.0 : 82.5,
      pit_gain_loss: inLossZone ? -14.5 : 0.0
    });

    const alert = triggerLookAheadAlert(nextMd);
    setActiveAlert(alert);
    return nextMd;
  };

  useEffect(() => {
    async function fetchState() {
      try {
        const res = await fetch(`${BASE_URL}/simulator/state`);
        if (res.ok) {
          const data = await res.json();
          setCurrentMd(data.current_depth_md);
          if (data.telemetry) setTelemetry((prev) => ({ ...prev, ...data.telemetry }));
          if (data.active_alert) setActiveAlert(data.active_alert);
          return;
        }
      } catch (err) {}
      setActiveAlert(triggerLookAheadAlert(2268.0));
    }
    fetchState();
  }, []);

  useEffect(() => {
    let interval = null;
    if (isPlaying) {
      interval = setInterval(async () => {
        let synced = false;
        try {
          const res = await fetch(`${BASE_URL}/simulator/step`, { method: "POST" });
          if (res.ok) {
            const data = await res.json();
            setCurrentMd(data.current_depth_md);
            if (data.telemetry) setTelemetry((prev) => ({ ...prev, ...data.telemetry }));
            if (data.active_alert) setActiveAlert(data.active_alert);
            if (data.current_depth_md >= 2320.0) setIsPlaying(false);
            synced = true;
          }
        } catch (err) {}

        if (!synced) {
          setCurrentMd((prev) => {
            const next = advanceSimulationStep(prev);
            if (next >= 2320.0) setIsPlaying(false);
            return next;
          });
        }
      }, Math.max(180, Math.round(600 / Math.max(1, speed / 5))));
    }
    return () => clearInterval(interval);
  }, [isPlaying, speed]);

  const handlePlayPause = async () => {
    if (isPlaying) {
      try {
        await fetch(`${BASE_URL}/simulator/pause`, { method: "POST" });
      } catch (e) {}
      setIsPlaying(false);
    } else {
      try {
        await fetch(`${BASE_URL}/simulator/play`, { method: "POST" });
      } catch (e) {}
      setIsPlaying(true);
    }
  };

  const handleReset = async () => {
    try {
      const res = await fetch(`${BASE_URL}/simulator/reset`, { method: "POST" });
      if (res.ok) {
        const data = await res.json();
        setCurrentMd(data.current_depth_md);
        if (data.telemetry) setTelemetry((prev) => ({ ...prev, ...data.telemetry }));
        setActiveAlert(data.active_alert || triggerLookAheadAlert(data.current_depth_md));
        setIsPlaying(false);
        setActionFeedback(null);
        return;
      }
    } catch (e) {}

    setCurrentMd(2268.0);
    setTelemetry({
      bit_depth_md: 2268.0,
      flow_in: 2400,
      flow_out: 2368,
      ecd: 1.33,
      rop: 17.5,
      torque: 18.4,
      spp: 2415,
      pit_vol: 82.5,
      pit_gain_loss: 0.0
    });
    setActiveAlert(triggerLookAheadAlert(2268.0));
    setIsPlaying(false);
    setActionFeedback(null);
  };

  const handleStep = async () => {
    try {
      const res = await fetch(`${BASE_URL}/simulator/step`, { method: "POST" });
      if (res.ok) {
        const data = await res.json();
        setCurrentMd(data.current_depth_md);
        if (data.telemetry) setTelemetry((prev) => ({ ...prev, ...data.telemetry }));
        if (data.active_alert) setActiveAlert(data.active_alert);
        return;
      }
    } catch (e) {}

    setCurrentMd((prev) => advanceSimulationStep(prev));
  };

  const handleRecordFeedback = (actionText) => {
    setActionFeedback(actionText);
    if (activeAlert) {
      try {
        fetch(`${BASE_URL}/simulator/alerts/${activeAlert.alert_id}/feedback`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ useful: true, action_taken: actionText })
        });
      } catch (e) {}
    }
  };

  const flowDeficit = Math.max(0, telemetry.flow_in - telemetry.flow_out);

  return (
    <div className="flex-1 flex flex-col h-full overflow-y-auto bg-canvas p-6 lg:p-8 space-y-6 text-ink">
      {/* Header & Replay Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 p-5 rounded-xl bg-surface border border-line">
        <div>
          <h1 className="text-lg font-bold text-ink flex items-center gap-2.5">
            <Activity className="w-5 h-5 text-copper shrink-0" />
            <span>Drilling Replay Simulator • {activeWellId}</span>
          </h1>
          <p className="text-xs text-ink-muted mt-1">
            Streams real-time WITSML rig telemetry into Tipam Sandstone to verify look-ahead warning lead distance.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 bg-subtle p-1.5 rounded-lg border border-line">
          <button
            onClick={handlePlayPause}
            className={
              "px-4 py-2 rounded-md text-xs font-semibold transition-colors flex items-center gap-1.5 cursor-pointer " +
              (isPlaying
                ? "bg-crimson hover:opacity-90 text-white"
                : "bg-pine hover:opacity-90 text-white")
            }
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isPlaying ? t("pauseStream") : t("startStream")}</span>
          </button>

          <button
            onClick={handleStep}
            disabled={isPlaying}
            className="px-3 py-2 rounded-md bg-surface hover:bg-canvas disabled:opacity-50 text-ink text-xs font-semibold border border-line cursor-pointer"
            title="Step +1m"
          >
            {t("step1m")}
          </button>

          <button
            onClick={handleReset}
            className="p-2 rounded-md bg-surface hover:bg-canvas text-ink-muted hover:text-ink border border-line cursor-pointer"
            title="Reset simulator"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

          <div className="h-5 w-px bg-line-strong mx-0.5" />

          {[1, 5, 10, 25].map((s) => (
            <button
              key={s}
              onClick={() => setSpeed(s)}
              className={
                "px-2.5 py-1.5 rounded-md text-xs font-mono font-semibold transition-colors cursor-pointer " +
                (speed === s
                  ? "bg-copper text-white"
                  : "text-ink-muted hover:text-ink")
              }
            >
              {s}x
            </button>
          ))}
        </div>
      </div>

      {/* Key Depth & Lead-Time Readouts */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-xl bg-surface border border-line space-y-1">
          <span className="text-[11px] text-ink-muted font-semibold uppercase tracking-wider">Bit Depth (MD)</span>
          <p className="text-2xl font-bold text-copper font-mono tabular-nums">{currentMd.toFixed(1)} m</p>
          <span className="text-[11px] text-ink-faint font-mono">Hazard @ 2,310.0 m</span>
        </div>

        <div className="p-5 rounded-xl bg-surface border border-line space-y-1">
          <span className="text-[11px] text-ink-muted font-semibold uppercase tracking-wider">Look-Ahead Cushion</span>
          <p className="text-2xl font-bold text-ink font-mono tabular-nums">
            {activeAlert ? `${activeAlert.lead_distance_m} m` : "Clear"}
          </p>
          <span className="text-[11px] text-pine-text font-medium">Distance ahead of bit</span>
        </div>

        <div className="p-5 rounded-xl bg-surface border border-line space-y-1">
          <span className="text-[11px] text-ink-muted font-semibold uppercase tracking-wider">Reaction Window</span>
          <p className="text-2xl font-bold text-teal-text font-mono tabular-nums">
            {activeAlert ? `${(activeAlert.lead_distance_m / 16.0).toFixed(1)} hrs` : "Normal"}
          </p>
          <span className="text-[11px] text-ink-faint font-mono">@ 16 m/hr avg ROP</span>
        </div>

        <div className="p-5 rounded-xl bg-surface border border-line space-y-1">
          <span className="text-[11px] text-ink-muted font-semibold uppercase tracking-wider">NPT Cost Averted</span>
          <p className="text-2xl font-bold text-pine-text font-mono tabular-nums">$12,400</p>
          <span className="text-[11px] text-ink-faint font-mono">8.5 hrs NPT saved</span>
        </div>
      </div>

      {/* Look-Ahead Warning Panel */}
      {activeAlert ? (
        <div className="p-6 rounded-xl bg-surface border border-line border-l-4 border-l-crimson space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
            <div className="space-y-3 max-w-3xl">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="px-2.5 py-0.5 rounded text-[11px] font-bold bg-crimson text-white uppercase tracking-wider">
                  {activeAlert.level || activeAlert.severity || "CRITICAL"} WARNING
                </span>
                <span className="text-xs text-crimson-text font-mono font-semibold bg-crimson-soft px-2.5 py-0.5 rounded border border-crimson-line">
                  {activeAlert.lead_distance_m}m ahead of bit
                </span>
                <span className="text-xs text-teal-text font-mono font-semibold bg-teal-soft px-2.5 py-0.5 rounded border border-teal-line">
                  {(activeAlert.lead_distance_m / 16.0).toFixed(1)} hrs lead time
                </span>
              </div>

              <h2 className="text-lg font-bold text-ink flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-crimson shrink-0" />
                <span>
                  Imminent Mud Loss in {activeAlert.formation} ({activeAlert.target_hazard_zone || "2,300m–2,345m"})
                </span>
              </h2>

              <p className="text-xs text-ink leading-relaxed">
                <strong>Telemetry Driver:</strong> {activeAlert.why || activeAlert.evidence}
              </p>
              <p className="text-xs text-ink-muted">
                <strong>Offset Evidence:</strong> {activeAlert.supporting_evidence || activeAlert.evidence}
              </p>

              <div className="p-4 rounded-lg bg-subtle/60 border border-line text-xs text-ink space-y-1.5">
                <div className="font-semibold text-teal-text flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <BookOpen className="w-4 h-4 text-teal" />
                    <span>{t("reviewMitigations")}</span>
                  </span>
                  <span className="text-[11px] font-mono bg-pine-soft text-pine-text px-2 py-0.5 rounded border border-pine-line">
                    Confidence: 94%
                  </span>
                </div>
                <p className="font-semibold text-ink">
                  {activeAlert.suggested_action || activeAlert.recommended_action}
                </p>
                <p className="text-[11px] text-ink-muted font-mono">
                  {activeAlert.historical_solution || activeAlert.evidence}
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-2.5 shrink-0">
              <button
                onClick={() => handleRecordFeedback("Pumped 30 ppb LCM Pill & Cut MW to 1.28 sg")}
                className="px-4 py-2.5 rounded-lg bg-pine hover:opacity-90 text-white text-xs font-semibold transition-opacity flex items-center justify-center gap-2 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>{t("applyMitigation")}</span>
              </button>

              <button
                onClick={() => setActiveTab("curtain")}
                className="px-4 py-2.5 rounded-lg bg-surface hover:bg-subtle text-ink border border-line text-xs font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <Layers className="w-4 h-4 text-copper" />
                <span>{t("inspectCurtain")}</span>
              </button>

              <button
                onClick={() => handleRecordFeedback("Marked as Useful")}
                className="px-4 py-2 rounded-lg bg-subtle hover:bg-line text-ink-muted hover:text-ink text-xs font-medium text-center cursor-pointer"
              >
                {t("markUseful")}
              </button>
            </div>
          </div>

          {actionFeedback && (
            <div className="p-3 rounded-lg bg-pine-soft border border-pine-line text-pine-text text-xs font-mono flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Logged to Drilling Ledger: "{actionFeedback}"</span>
            </div>
          )}
        </div>
      ) : (
        <div className="p-6 rounded-xl bg-surface border border-line text-center text-ink-muted text-xs space-y-1">
          <p className="font-bold text-ink text-sm">Hole Clean • No Active Hazards in Look-Ahead Window</p>
          <p>Advance bit depth toward 2,300m Tipam Sandstone horizon to observe look-ahead warning.</p>
        </div>
      )}

      {/* Live Rig Sensor Telemetry Strip */}
      <div className="p-5 rounded-xl bg-surface border border-line space-y-4">
        <span className="text-xs font-bold text-ink uppercase tracking-wider flex items-center gap-2">
          <Activity className="w-4 h-4 text-copper" />
          <span>Live Rig Telemetry (1s Interval)</span>
        </span>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 font-mono text-center">
          <div className="p-3.5 rounded-lg bg-canvas border border-line">
            <span className="text-[11px] text-ink-muted block font-sans">Flow In</span>
            <p className="text-base font-bold text-ink mt-1 tabular-nums">{telemetry.flow_in} LPM</p>
          </div>

          <div
            className={
              "p-3.5 rounded-lg border " +
              (flowDeficit > 20 ? "bg-crimson-soft border-crimson-line" : "bg-canvas border-line")
            }
          >
            <span className="text-[11px] text-ink-muted block font-sans">Flow Out</span>
            <p className={`text-base font-bold mt-1 tabular-nums ${flowDeficit > 20 ? "text-crimson-text" : "text-ink"}`}>
              {telemetry.flow_out} LPM
            </p>
            {flowDeficit > 0 && (
              <span className="text-[10px] text-crimson-text font-semibold block mt-0.5">
                -{flowDeficit.toFixed(0)} LPM deficit
              </span>
            )}
          </div>

          <div className="p-3.5 rounded-lg bg-canvas border border-line">
            <span className="text-[11px] text-ink-muted block font-sans">Pit Volume</span>
            <p className="text-base font-bold text-copper mt-1 tabular-nums">
              {(telemetry.pit_vol ?? 82.5).toFixed(1)} m³
            </p>
          </div>

          <div
            className={
              "p-3.5 rounded-lg border " +
              (telemetry.ecd > 1.32 ? "bg-crimson-soft border-crimson-line" : "bg-canvas border-line")
            }
          >
            <span className="text-[11px] text-ink-muted block font-sans">ECD</span>
            <p className={`text-base font-bold mt-1 tabular-nums ${telemetry.ecd > 1.32 ? "text-crimson-text" : "text-ink"}`}>
              {telemetry.ecd} sg
            </p>
            {telemetry.ecd > 1.3 && (
              <span className="text-[10px] text-crimson-text font-semibold block mt-0.5">Above 1.30 limit</span>
            )}
          </div>

          <div className="p-3.5 rounded-lg bg-canvas border border-line">
            <span className="text-[11px] text-ink-muted block font-sans">ROP</span>
            <p className="text-base font-bold text-ink mt-1 tabular-nums">{telemetry.rop} m/hr</p>
          </div>

          <div className="p-3.5 rounded-lg bg-canvas border border-line">
            <span className="text-[11px] text-ink-muted block font-sans">Torque</span>
            <p className="text-base font-bold text-ink mt-1 tabular-nums">{telemetry.torque} kN.m</p>
          </div>
        </div>
      </div>
    </div>
  );
}
