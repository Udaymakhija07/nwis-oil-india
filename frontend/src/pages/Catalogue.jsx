import React, { useState, useEffect } from "react";
import { Database, Search } from "lucide-react";
import { fetchWells } from "../api/client";
import { useWellStore } from "../store/useWellStore";

export default function Catalogue() {
  const { activeWellId, setActiveWellId, setActiveTab } = useWellStore();
  const [wells, setWells] = useState([]);
  const [search, setSearch] = useState("");
  const [selectedField, setSelectedField] = useState("");

  useEffect(() => {
    async function load() {
      const res = await fetchWells({ limit: 100 });
      setWells(res.wells || []);
    }
    load();
  }, []);

  const filtered = wells.filter((w) => {
    if (selectedField && w.field !== selectedField) return false;
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      w.well_id.toLowerCase().includes(q) ||
      w.name.toLowerCase().includes(q) ||
      w.rig.toLowerCase().includes(q)
    );
  });

  const handleInspectWell = (wellId) => {
    setActiveWellId(wellId);
    setActiveTab("map");
  };

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden bg-canvas p-6 lg:p-8 space-y-5 text-ink">
      <div className="flex items-center justify-between pb-4 border-b border-line">
        <div>
          <h1 className="text-xl font-bold text-ink tracking-tight flex items-center gap-2.5">
            <Database className="w-5 h-5 text-teal" />
            <span>Oil India Well Catalogue (60 Wells)</span>
          </h1>
          <p className="text-xs text-ink-muted mt-1">
            Indexed Upper Assam assets: Dikom (25), Nahorkatiya (20), and Moran (15). Click any well to inspect on map.
          </p>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 p-3.5 rounded-xl bg-surface border border-line">
        <div className="relative flex-1 max-w-xs">
          <Search className="w-4 h-4 text-ink-faint absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search by well ID, name, or rig..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-canvas border border-line text-xs text-ink placeholder-ink-faint focus:outline-none focus:border-copper"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {["", "Dikom", "Nahorkatiya", "Moran"].map((f) => (
            <button
              key={f}
              onClick={() => setSelectedField(f)}
              className={
                "px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer border " +
                (selectedField === f
                  ? "bg-copper text-white border-copper"
                  : "bg-subtle/60 text-ink-muted hover:text-ink border-line")
              }
            >
              {f === "" ? "All Fields (60)" : f}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="flex-1 overflow-auto rounded-xl border border-line bg-surface">
        <table className="w-full text-xs text-left">
          <thead className="bg-subtle text-ink-muted border-b border-line uppercase text-[10px] tracking-wider font-semibold sticky top-0">
            <tr>
              <th className="p-3.5">Well ID</th>
              <th className="p-3.5">Well Name</th>
              <th className="p-3.5">Field</th>
              <th className="p-3.5">Profile</th>
              <th className="p-3.5">Coordinates</th>
              <th className="p-3.5">Total Depth</th>
              <th className="p-3.5">Rig</th>
              <th className="p-3.5">Spud Date</th>
              <th className="p-3.5">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line font-mono text-[11px]">
            {filtered.map((w) => {
              const isActive = w.well_id === activeWellId;
              return (
                <tr
                  key={w.well_id}
                  onClick={() => handleInspectWell(w.well_id)}
                  className={`cursor-pointer transition-colors ${
                    isActive ? "bg-copper-soft/60" : "hover:bg-subtle/40"
                  }`}
                >
                  <td className="p-3.5 text-copper font-bold">{w.well_id}</td>
                  <td className="p-3.5 text-ink font-sans font-medium">{w.name}</td>
                  <td className="p-3.5 text-ink-muted font-sans">{w.field}</td>
                  <td className="p-3.5">
                    <span
                      className={
                        "px-2 py-0.5 rounded text-[10px] font-bold border " +
                        (w.well_type === "DIRECTIONAL"
                          ? "bg-teal-soft text-teal-text border-teal-line"
                          : "bg-subtle text-ink-muted border-line")
                      }
                    >
                      {w.well_type}
                    </span>
                  </td>
                  <td className="p-3.5 text-ink-muted tabular-nums">
                    {w.latitude.toFixed(4)}° N, {w.longitude.toFixed(4)}° E
                  </td>
                  <td className="p-3.5 text-ink font-semibold tabular-nums">{w.td_md}m</td>
                  <td className="p-3.5 text-ink-muted">{w.rig}</td>
                  <td className="p-3.5 text-ink-faint">{w.spud_date}</td>
                  <td className="p-3.5">
                    <span
                      className={
                        "px-2 py-0.5 rounded text-[10px] font-bold border " +
                        (w.status === "DRILLING"
                          ? "bg-pine-soft text-pine-text border-pine-line"
                          : "bg-subtle text-ink-muted border-line")
                      }
                    >
                      {w.status}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
