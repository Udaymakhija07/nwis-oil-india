import React, { useState, useEffect } from "react";
import {
  Activity,
  AlertTriangle,
  Layers,
  MapPin,
  Clock,
  ShieldCheck,
  ArrowRight,
  ChevronRight,
  MessageSquareText,
  PlayCircle,
  Radar,
  FileCheck2,
  BookOpen
} from "lucide-react";
import { fetchEventStats, fetchNearbyOffsets } from "../api/client";
import { useWellStore } from "../store/useWellStore";
import { useTranslation } from "../i18n/translations";

export default function Dashboard() {
  const { setActiveTab, activeWellId } = useWellStore();
  const { t } = useTranslation();
  const [stats, setStats] = useState(null);
  const [offsetsCount, setOffsetsCount] = useState(6);

  useEffect(() => {
    async function load() {
      const s = await fetchEventStats();
      setStats(s);
      const o = await fetchNearbyOffsets(activeWellId, 10);
      setOffsetsCount(o.count || 6);
    }
    load();
  }, [activeWellId]);

  const quickTools = [
    {
      id: "map",
      title: t("nav_map"),
      desc: t("dash_mod_map_desc"),
      icon: MapPin,
      accent: "text-copper bg-copper-soft border-copper-line"
    },
    {
      id: "curtain",
      title: t("nav_curtain"),
      desc: t("dash_mod_curtain_desc"),
      icon: Layers,
      accent: "text-teal bg-teal-soft border-teal-line"
    },
    {
      id: "copilot",
      title: t("nav_copilot"),
      desc: t("dash_mod_copilot_desc"),
      icon: MessageSquareText,
      accent: "text-pine-text bg-pine-soft border-pine-line"
    },
    {
      id: "simulator",
      title: t("nav_simulator"),
      desc: "Replay live WITSML rig telemetry and verify ahead-of-bit alert reaction windows.",
      icon: PlayCircle,
      accent: "text-ochre-text bg-ochre-soft border-ochre-line"
    },
    {
      id: "radar",
      title: t("nav_radar"),
      desc: "Inspect formation-level mud loss, kick, and stuck pipe probabilities with factor weights.",
      icon: Radar,
      accent: "text-crimson-text bg-crimson-soft border-crimson-line"
    },
    {
      id: "brief",
      title: t("nav_brief"),
      desc: "Generate a print-ready Pre-Spud Offset Hazard Brief (PSHB) with casing & mud windows.",
      icon: FileCheck2,
      accent: "text-teal bg-teal-soft border-teal-line"
    }
  ];

  return (
    <div className="flex-1 flex flex-col h-full overflow-y-auto bg-canvas p-6 lg:p-8 space-y-6 text-ink">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-4 border-b border-line">
        <div>
          <h1 className="text-xl lg:text-2xl font-bold text-ink tracking-tight">
            {t("dash_title")}
          </h1>
          <p className="text-xs sm:text-sm text-ink-muted mt-0.5">
            {t("dash_subtitle")}
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-surface border border-line text-xs font-medium text-ink">
            <span className="text-ink-muted">Active Rig:</span>
            <span className="font-mono font-bold text-copper">{activeWellId}</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-pine-soft border border-pine-line text-pine-text text-xs font-semibold">
            <span className="w-2 h-2 rounded-full bg-pine" />
            <span>{t("dash_live_feed")}</span>
          </div>
        </div>
      </div>

      {/* KPI Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-xl bg-surface border border-line space-y-2">
          <div className="flex items-center justify-between text-ink-muted text-[11px] font-semibold uppercase tracking-wider">
            <span>{t("dash_kpi_wells")}</span>
            <MapPin className="w-4 h-4 text-copper" />
          </div>
          <p className="text-2xl font-bold text-ink tabular-nums font-mono">{t("dash_kpi_wells_val")}</p>
          <p className="text-xs text-ink-muted">{t("dash_kpi_wells_sub")}</p>
        </div>

        <div className="p-5 rounded-xl bg-surface border border-line space-y-2">
          <div className="flex items-center justify-between text-ink-muted text-[11px] font-semibold uppercase tracking-wider">
            <span>{t("dash_kpi_npt")}</span>
            <Clock className="w-4 h-4 text-crimson" />
          </div>
          <p className="text-2xl font-bold text-ink tabular-nums font-mono">
            {stats ? stats.total_npt_hours : 1248}{" "}
            <span className="text-sm font-semibold text-ink-muted">{t("dash_kpi_npt_unit")}</span>
          </p>
          <p className="text-xs text-ink-muted">{t("dash_kpi_npt_sub")}</p>
        </div>

        <div className="p-5 rounded-xl bg-surface border border-line space-y-2">
          <div className="flex items-center justify-between text-ink-muted text-[11px] font-semibold uppercase tracking-wider">
            <span>{t("dash_kpi_cost")}</span>
            <Activity className="w-4 h-4 text-pine" />
          </div>
          <p className="text-2xl font-bold text-pine-text tabular-nums font-mono">$420,000</p>
          <p className="text-xs text-ink-muted">{t("dash_kpi_cost_sub")}</p>
        </div>

        <div className="p-5 rounded-xl bg-surface border border-line space-y-2">
          <div className="flex items-center justify-between text-ink-muted text-[11px] font-semibold uppercase tracking-wider">
            <span>{t("dash_kpi_doc_ai")}</span>
            <ShieldCheck className="w-4 h-4 text-teal" />
          </div>
          <p className="text-2xl font-bold text-teal-text tabular-nums font-mono">1.000 F1</p>
          <p className="text-xs text-ink-muted">{t("dash_kpi_doc_ai_sub")}</p>
        </div>
      </div>

      {/* Primary Look-Ahead Hazard Advisory */}
      <div className="rounded-xl bg-surface border border-line border-l-4 border-l-crimson p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-6">
          <div className="space-y-3 max-w-3xl">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="px-2.5 py-1 rounded-md text-[11px] font-bold bg-crimson-soft text-crimson-text border border-crimson-line uppercase tracking-wide">
                {t("dash_lookahead_badge")}
              </span>
              <span className="text-xs text-ink-muted font-mono tabular-nums">
                {t("dash_lookahead_sub")}
              </span>
            </div>

            <h2 className="text-lg font-bold text-ink flex items-center gap-2.5">
              <AlertTriangle className="w-5 h-5 text-crimson shrink-0" />
              <span>{t("dash_hazard_title")}</span>
            </h2>

            <p className="text-sm text-ink-muted leading-relaxed">
              <strong className="text-ink font-semibold">{t("dash_evidence_prefix")} </strong>
              <strong className="text-ink font-semibold">{t("dash_offset_count").replace("{count}", offsetsCount)}</strong>{" "}
              {t("dash_evidence_text")}
            </p>

            {/* Verified Remedial Action */}
            <div className="p-4 rounded-lg bg-subtle/60 border border-line space-y-2 text-xs">
              <div className="text-teal-text font-semibold flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-teal shrink-0" />
                <span>{t("dash_rag_remedial_title")}</span>
              </div>
              <ul className="space-y-1 text-ink pl-5 list-disc leading-relaxed">
                <li>{t("dash_remedial_1")}</li>
                <li>{t("dash_remedial_2")}</li>
              </ul>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5 shrink-0">
            <button
              onClick={() => setActiveTab("curtain")}
              className="px-4 py-2.5 rounded-lg bg-copper hover:bg-copper-hover text-white text-xs font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>{t("dash_btn_inspect_curtain")}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              onClick={() => setActiveTab("simulator")}
              className="px-4 py-2.5 rounded-lg bg-subtle hover:bg-line text-ink border border-line text-xs font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>{t("dash_btn_launch_replay")}</span>
              <ChevronRight className="w-4 h-4 text-ink-muted" />
            </button>
          </div>
        </div>
      </div>

      {/* Quick Access Workflows */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-ink-muted">
            {t("dash_modules_header")}
          </h3>
          <span className="text-[11px] font-mono text-ink-faint">Click any workflow to open</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {quickTools.map((tool) => {
            const Icon = tool.icon;
            return (
              <button
                key={tool.id}
                onClick={() => setActiveTab(tool.id)}
                className="text-left p-5 rounded-xl bg-surface border border-line hover:border-copper-line transition-colors cursor-pointer group space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5 font-semibold text-sm text-ink">
                    <div className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${tool.accent}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <span>{tool.title}</span>
                  </div>
                  <ArrowRight className="w-4 h-4 text-ink-faint group-hover:text-copper group-hover:translate-x-0.5 transition-all" />
                </div>
                <p className="text-xs text-ink-muted leading-relaxed">
                  {tool.desc}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
