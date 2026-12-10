import React, { useState, useEffect } from "react";
import {
  Activity,
  MapPin,
  Layers,
  Radar,
  ShieldAlert,
  FileSearch,
  Database,
  MessageSquareText,
  PlayCircle,
  FileCheck2,
  PanelLeftClose,
  PanelLeft,
  Clock,
  Sun,
  Moon,
  Languages,
  Target
} from "lucide-react";
import { useWellStore } from "./store/useWellStore";
import { useTranslation } from "./i18n/translations";
import { fetchWells } from "./api/client";
import Dashboard from "./pages/Dashboard";
import WellMap from "./pages/WellMap";
import OffsetCurtain from "./pages/OffsetCurtain";
import PredictiveRadar from "./pages/PredictiveRadar";
import DrillingSimulator from "./pages/DrillingSimulator";
import Copilot from "./pages/Copilot";
import Events from "./pages/Events";
import ReviewQueue from "./pages/ReviewQueue";
import Catalogue from "./pages/Catalogue";
import OffsetBrief from "./pages/OffsetBrief";

export default function App() {
  const {
    activeTab,
    setActiveTab,
    activeWellId,
    setActiveWellId,
    theme,
    language,
    toggleTheme,
    toggleLanguage
  } = useWellStore();
  const { t } = useTranslation();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [sidebarWidth, setSidebarWidth] = useState(248);
  const [isDragging, setIsDragging] = useState(false);
  const [currentTime, setCurrentTime] = useState("");
  const [wellOptions, setWellOptions] = useState([
    { well_id: "DIK-14", field: "Dikom" },
    { well_id: "DIK-04", field: "Dikom" },
    { well_id: "DIK-02", field: "Dikom" },
    { well_id: "NHK-07", field: "Nahorkatiya" },
    { well_id: "MOR-02", field: "Moran" }
  ]);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString("en-IN", { timeZone: "Asia/Kolkata", hour12: false }) + " IST");
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    fetchWells({ limit: 60 })
      .then((res) => {
        if (res?.wells?.length) {
          setWellOptions(res.wells);
        }
      })
      .catch(() => {});
  }, []);

  const navGroups = [
    {
      title: t("group_operations"),
      items: [
        { id: "dashboard", label: t("nav_dashboard"), icon: Activity },
        { id: "map", label: t("nav_map"), icon: MapPin },
        { id: "curtain", label: t("nav_curtain"), icon: Layers },
        { id: "simulator", label: t("nav_simulator"), icon: PlayCircle }
      ]
    },
    {
      title: t("group_intelligence"),
      items: [
        { id: "radar", label: t("nav_radar"), icon: Radar },
        { id: "copilot", label: t("nav_copilot"), icon: MessageSquareText },
        { id: "brief", label: t("nav_brief"), icon: FileCheck2 }
      ]
    },
    {
      title: t("group_records"),
      items: [
        { id: "events", label: t("nav_events"), icon: ShieldAlert },
        { id: "review", label: t("nav_review"), icon: FileSearch },
        { id: "catalogue", label: t("nav_catalogue"), icon: Database }
      ]
    }
  ];

  const startResizing = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!isDragging) return;
      const newWidth = Math.max(216, Math.min(340, e.clientX));
      setSidebarWidth(newWidth);
    };

    const handleMouseUp = () => setIsDragging(false);

    if (isDragging) {
      window.addEventListener("mousemove", handleMouseMove);
      window.addEventListener("mouseup", handleMouseUp);
      document.body.style.cursor = "col-resize";
      document.body.style.userSelect = "none";
    } else {
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    }

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
      document.body.style.cursor = "";
      document.body.style.userSelect = "";
    };
  }, [isDragging]);

  const currentWidth = isCollapsed ? 64 : Math.max(228, sidebarWidth);

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden bg-canvas text-ink font-sans antialiased">
      {/* Top Engineering Header */}
      <header className="h-14 bg-surface border-b border-line px-4 flex items-center justify-between z-30 shrink-0 select-none overflow-hidden">
        {/* Left: Sidebar Toggle, Brand Mark & Title */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="p-1.5 rounded-lg text-ink-muted hover:text-ink hover:bg-subtle transition-colors shrink-0 cursor-pointer"
            title={isCollapsed ? t("expandSidebar") : t("collapseSidebar")}
          >
            {isCollapsed ? (
              <PanelLeft className="w-[18px] h-[18px] text-copper" />
            ) : (
              <PanelLeftClose className="w-[18px] h-[18px]" />
            )}
          </button>

          <div className="flex items-center shrink-0 bg-white/95 dark:px-1.5 dark:py-0.5 dark:rounded-md transition-all">
            <img
              src="/oil-india-logo-clean.png"
              alt="Oil India Limited"
              style={{ height: "30px", maxHeight: "30px", width: "auto" }}
              className="object-contain"
            />
          </div>

          <div className="h-5 w-px bg-line mx-0.5 hidden sm:block shrink-0" />

          <div className="hidden md:flex flex-col min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-bold text-[13px] text-ink tracking-tight truncate">
                {t("brandTitle")}
              </span>
              <span className="text-[10px] font-mono font-medium text-teal bg-teal-soft px-2 py-0.5 rounded border border-teal-line shrink-0">
                {t("versionTag")}
              </span>
            </div>
            <span className="text-[11px] text-ink-muted truncate">
              {t("brandSubtitle")}
            </span>
          </div>
        </div>

        {/* Right: Active Well Context + Telemetry Status + Utilities */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Quick Active Well Switcher */}
          <div className="flex items-center gap-1.5 bg-subtle/80 hover:bg-subtle px-2.5 py-1 rounded-lg border border-line transition-colors">
            <Target className="w-3.5 h-3.5 text-copper shrink-0" />
            <span className="hidden lg:inline text-[11px] text-ink-muted font-medium">Well:</span>
            <select
              value={activeWellId}
              onChange={(e) => setActiveWellId(e.target.value)}
              aria-label="Active Target Well"
              className="bg-transparent text-xs font-mono font-semibold text-ink focus:outline-none cursor-pointer pr-1"
            >
              {wellOptions.map((w) => (
                <option key={w.well_id} value={w.well_id} className="bg-surface text-ink">
                  {w.well_id} ({w.field})
                </option>
              ))}
            </select>
          </div>

          <div className="hidden sm:flex items-center gap-1.5 text-[11px] font-medium text-pine-text bg-pine-soft px-2.5 py-1 rounded-lg border border-pine-line">
            <span className="w-1.5 h-1.5 rounded-full bg-pine" />
            <span className="font-mono text-[11px] font-semibold">{t("ertmacConnected")}</span>
          </div>

          <div className="hidden xl:flex items-center gap-1.5 text-ink-muted font-mono tabular-nums text-[11px] bg-subtle/60 px-2.5 py-1 rounded-lg border border-line">
            <Clock className="w-3.5 h-3.5 text-ink-faint" />
            <span>{currentTime || "LIVE IST"}</span>
          </div>

          <div className="h-5 w-px bg-line hidden sm:block mx-0.5" />

          {/* Language Switcher */}
          <button
            onClick={toggleLanguage}
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-line bg-surface hover:bg-subtle text-ink text-[11px] font-semibold transition-colors cursor-pointer"
            title={t("languageToggle")}
          >
            <Languages className="w-3.5 h-3.5 text-copper shrink-0" />
            <span>{language === "hi" ? "हिंदी" : "EN"}</span>
          </button>

          {/* Theme Switcher */}
          <button
            onClick={toggleTheme}
            className="p-1.5 rounded-lg border border-line bg-surface hover:bg-subtle text-ink-muted hover:text-ink transition-colors cursor-pointer"
            title={t("themeToggle")}
            aria-label="Toggle Theme"
          >
            {theme === "dark" ? (
              <Sun className="w-4 h-4 text-copper" />
            ) : (
              <Moon className="w-4 h-4" />
            )}
          </button>
        </div>
      </header>

      {/* Main Body */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Clean Grouped Sidebar */}
        <aside
          style={{ width: `${currentWidth}px` }}
          className={`flex flex-col border-r border-line bg-surface select-none z-20 shrink-0 relative transition-[width] ${
            isDragging ? "transition-none" : "duration-200 ease-out"
          }`}
        >
          {/* Resize Handle */}
          {!isCollapsed && (
            <div
              onMouseDown={startResizing}
              className="absolute top-0 right-0 w-1.5 h-full cursor-col-resize hover:bg-copper/30 transition-colors z-30"
              title="Drag to resize sidebar"
            />
          )}

          {/* Grouped Navigation */}
          <nav className="flex-1 px-2.5 py-3 space-y-5 overflow-y-auto">
            {navGroups.map((group) => (
              <div key={group.title} className="space-y-1">
                {!isCollapsed && (
                  <div className="px-2.5 pb-1 text-[10px] font-bold uppercase tracking-wider text-ink-faint">
                    {group.title}
                  </div>
                )}
                <div className="space-y-0.5">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const active = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => setActiveTab(item.id)}
                        title={isCollapsed ? item.label : undefined}
                        className={`relative w-full flex items-center rounded-lg text-[13px] transition-colors group cursor-pointer ${
                          isCollapsed ? "justify-center py-2.5 px-2" : "gap-3 px-3 py-2"
                        } ${
                          active
                            ? "bg-copper-soft text-copper-text font-semibold border border-copper-line"
                            : "text-ink-muted hover:bg-subtle/70 hover:text-ink font-medium border border-transparent"
                        }`}
                      >
                        {active && !isCollapsed && (
                          <span className="absolute left-0 top-1.5 bottom-1.5 w-[3px] rounded-r bg-copper" />
                        )}
                        <Icon
                          className={`w-[17px] h-[17px] shrink-0 transition-colors ${
                            active ? "text-copper" : "text-ink-faint group-hover:text-ink-muted"
                          }`}
                        />
                        {!isCollapsed && (
                          <span className="truncate">{item.label}</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>

          {/* Minimalist Asset Footer */}
          <div className="px-3.5 py-3 border-t border-line bg-subtle/40 shrink-0">
            {!isCollapsed ? (
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-ink">{t("ertmacStream")}</span>
                  <span className="text-pine-text font-mono text-[10px] font-semibold">
                    {t("liveConnected")}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[10px] text-ink-faint font-mono">
                  <span>{t("assetLocation")}</span>
                  <span>60 Wells</span>
                </div>
              </div>
            ) : (
              <div className="flex justify-center" title={`${t("ertmacStream")}: ${t("liveConnected")}`}>
                <span className="w-2 h-2 rounded-full bg-pine" />
              </div>
            )}
          </div>
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 flex flex-col overflow-hidden relative bg-canvas">
          {activeTab === "dashboard" && <Dashboard />}
          {activeTab === "map" && <WellMap />}
          {activeTab === "curtain" && <OffsetCurtain />}
          {activeTab === "simulator" && <DrillingSimulator />}
          {activeTab === "radar" && <PredictiveRadar />}
          {activeTab === "copilot" && <Copilot />}
          {activeTab === "brief" && <OffsetBrief />}
          {activeTab === "events" && <Events />}
          {activeTab === "review" && <ReviewQueue />}
          {activeTab === "catalogue" && <Catalogue />}
        </main>
      </div>
    </div>
  );
}
