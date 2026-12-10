import React, { useState, useEffect } from "react";
import { ShieldAlert, Download, Search, FileText } from "lucide-react";
import { fetchEvents, fetchEventStats } from "../api/client";

export default function Events() {
  const [events, setEvents] = useState([]);
  const [stats, setStats] = useState(null);
  const [typeFilter, setTypeFilter] = useState("");
  const [search, setSearch] = useState("");
  const [selectedQuote, setSelectedQuote] = useState(null);

  useEffect(() => {
    async function load() {
      const params = {};
      if (typeFilter) params.type = typeFilter;
      const res = await fetchEvents(params);
      setEvents(res.events || []);

      const s = await fetchEventStats();
      setStats(s);
    }
    load();
  }, [typeFilter]);

  const filtered = events.filter((e) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      e.well_id.toLowerCase().includes(q) ||
      e.formation.toLowerCase().includes(q) ||
      e.cause.toLowerCase().includes(q)
    );
  });

  const handleExportCsv = () => {
    const header = ["Well ID", "Type", "MD From", "MD To", "Formation", "NPT (hrs)", "Cause", "Mitigation", "Source Doc", "Page"];
    const rows = filtered.map((e) => [
      e.well_id,
      e.type,
      e.md_from,
      e.md_to,
      `"${(e.formation || "").replace(/"/g, '""')}"`,
      e.npt_h,
      `"${(e.cause || "").replace(/"/g, '""')}"`,
      `"${(e.mitigation || "").replace(/"/g, '""')}"`,
      e.source_doc_id,
      e.page
    ]);
    const csv = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "nwis_historical_events.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-canvas p-6 lg:p-8 space-y-5 text-ink">
      {/* Header & Summary */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-line">
        <div>
          <h1 className="text-xl font-bold text-ink tracking-tight flex items-center gap-2.5">
            <ShieldAlert className="w-5 h-5 text-crimson" />
            <span>Historical Drilling Events & NPT Archive</span>
          </h1>
          <p className="text-xs text-ink-muted mt-1">
            Extracted from 47 WCR and DDR logs across Dikom, Nahorkatiya, and Moran fields.
          </p>
        </div>

        {stats && (
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="px-3 py-1.5 rounded-lg bg-surface border border-line text-ink text-xs font-mono">
              <strong className="text-crimson-text">{stats.total_events}</strong> Incidents
            </div>
            <div className="px-3 py-1.5 rounded-lg bg-surface border border-line text-ink text-xs font-mono">
              <strong className="text-copper">{stats.total_npt_hours}h</strong> NPT
            </div>
            <div className="px-3 py-1.5 rounded-lg bg-surface border border-line text-ink text-xs font-mono">
              <strong className="text-pine-text">${stats.estimated_cost_usd.toLocaleString()}</strong> Exposure
            </div>
          </div>
        )}
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-3.5 rounded-xl bg-surface border border-line">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <div className="relative flex-1 min-w-[200px] max-w-xs">
            <Search className="w-4 h-4 text-ink-faint absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search well, formation, cause..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 rounded-lg bg-canvas border border-line text-xs text-ink placeholder-ink-faint focus:outline-none focus:border-copper"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {["", "LOSS", "KICK", "STUCK", "TORQUE_DRAG"].map((type) => (
              <button
                key={type}
                onClick={() => setTypeFilter(type)}
                className={
                  "px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer border " +
                  (typeFilter === type
                    ? "bg-copper text-white border-copper"
                    : "bg-subtle/60 text-ink-muted hover:text-ink border-line")
                }
              >
                {type === "" ? "All Hazards" : type}
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={handleExportCsv}
          className="px-3.5 py-2 rounded-lg bg-subtle hover:bg-line text-ink text-xs font-semibold flex items-center gap-2 transition-colors border border-line cursor-pointer shrink-0"
        >
          <Download className="w-3.5 h-3.5 text-ink-muted" />
          <span>Export CSV</span>
        </button>
      </div>

      {/* Events Table */}
      <div className="flex-1 overflow-auto rounded-xl border border-line bg-surface">
        <table className="w-full text-xs text-left">
          <thead className="bg-subtle text-ink-muted border-b border-line uppercase text-[10px] tracking-wider font-semibold sticky top-0">
            <tr>
              <th className="p-3.5">Well ID</th>
              <th className="p-3.5">Hazard</th>
              <th className="p-3.5">Depth Interval</th>
              <th className="p-3.5">Formation</th>
              <th className="p-3.5">Root Cause</th>
              <th className="p-3.5">NPT</th>
              <th className="p-3.5">Citation</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line font-mono text-[11px]">
            {filtered.map((ev) => (
              <tr key={ev.event_id} className="hover:bg-subtle/40 transition-colors">
                <td className="p-3.5 text-copper font-bold">{ev.well_id}</td>
                <td className="p-3.5">
                  <span
                    className={
                      "px-2 py-0.5 rounded text-[10px] font-bold border " +
                      (ev.type === "LOSS"
                        ? "bg-crimson-soft text-crimson-text border-crimson-line"
                        : ev.type === "KICK"
                        ? "bg-ochre-soft text-ochre-text border-ochre-line"
                        : "bg-teal-soft text-teal-text border-teal-line")
                    }
                  >
                    {ev.type}
                  </span>
                </td>
                <td className="p-3.5 text-ink-muted tabular-nums">
                  {ev.md_from}–{ev.md_to}m
                </td>
                <td className="p-3.5 text-ink font-sans font-medium">{ev.formation}</td>
                <td className="p-3.5 text-ink-muted font-sans max-w-sm truncate" title={ev.cause}>
                  {ev.cause}
                </td>
                <td className="p-3.5 text-crimson-text font-bold tabular-nums">{ev.npt_h} hrs</td>
                <td className="p-3.5">
                  <button
                    onClick={() => setSelectedQuote(ev)}
                    className="text-copper hover:underline flex items-center gap-1 font-semibold text-xs cursor-pointer"
                  >
                    <FileText className="w-3.5 h-3.5" />
                    <span>p.{ev.page}</span>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Quote Citation Modal */}
      {selectedQuote && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-xl bg-surface border border-line-strong shadow-2xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <span className="font-bold text-sm text-ink">Verified WCR Citation</span>
              <button
                onClick={() => setSelectedQuote(null)}
                className="text-ink-muted hover:text-ink text-xs font-bold px-2 py-1 rounded bg-subtle cursor-pointer"
              >
                ✕
              </button>
            </div>
            <div className="space-y-3 text-xs">
              <div className="flex justify-between text-ink-muted text-[11px] font-mono bg-subtle/70 p-2.5 rounded-lg border border-line">
                <span>
                  Doc: <strong className="text-ink">{selectedQuote.source_doc_id}</strong>
                </span>
                <span>
                  Page: <strong className="text-copper">{selectedQuote.page}</strong>
                </span>
              </div>
              <div className="p-3.5 rounded-lg bg-canvas border border-line font-mono text-ink leading-relaxed italic">
                "{selectedQuote.evidence_quote}"
              </div>
              <div className="p-3 rounded-lg bg-pine-soft border border-pine-line text-pine-text text-xs">
                <strong>Remedial Action:</strong> {selectedQuote.mitigation}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
