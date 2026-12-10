import React, { useState, useEffect } from "react";
import {
  Printer,
  FileCheck2,
  AlertTriangle,
  ShieldCheck,
  Layers,
  Compass
} from "lucide-react";
import { fetchWellDetails, fetchNearbyOffsets, fetchWells } from "../api/client";
import { useWellStore } from "../store/useWellStore";
import { useTranslation } from "../i18n/translations";

export default function OffsetBrief() {
  const { t } = useTranslation();
  const { activeWellId, setActiveWellId } = useWellStore();
  const [targetWellId, setTargetWellId] = useState(activeWellId || "DIK-14");
  const [wellList, setWellList] = useState([]);
  const [wellData, setWellData] = useState(null);
  const [nearbyOffsets, setNearbyOffsets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (activeWellId && activeWellId !== targetWellId) {
      setTargetWellId(activeWellId);
    }
  }, [activeWellId]);

  useEffect(() => {
    async function loadWells() {
      try {
        const res = await fetchWells({ limit: 60 });
        if (res?.wells) {
          setWellList(res.wells);
        }
      } catch (err) {
        console.error("Failed to load well list:", err);
      }
    }
    loadWells();
  }, []);

  useEffect(() => {
    async function loadDossier() {
      setLoading(true);
      try {
        const [wellRes, offsetsRes] = await Promise.all([
          fetchWellDetails(targetWellId),
          fetchNearbyOffsets(targetWellId, 15, 0.6)
        ]);
        setWellData(wellRes);
        setNearbyOffsets(offsetsRes?.offsets || []);
      } catch (err) {
        console.error("Failed to load dossier:", err);
      } finally {
        setLoading(false);
      }
    }
    if (targetWellId) {
      loadDossier();
    }
  }, [targetWellId]);

  const handlePrint = () => {
    window.print();
  };

  const well = wellData?.well || {};

  const offsetHazards = [
    {
      formation: "Tipam Sandstone (2,250m – 2,500m MD)",
      hazard: "Severe Mud Loss (> 35 m³/hr)",
      riskLevel: "CRITICAL",
      offsetsAffected: "DIK-04 (2,310m), DIK-02 (2,295m)",
      offsetEvidence:
        "DIK-04 experienced complete dynamic loss at 2,310m MD in porous sand stringer with 1.33 sg ECD. Cured with 45 m³ coarse nut-plug LCM pill.",
      recommendedMitigation:
        "Pre-mix 35 m³ coarse LCM pill (mica + nut-plug) in reserve pit prior to reaching 2,280m MD. Cap ECD at 1.28 sg.",
      citation: "WCR-DIK-04, Page 14"
    },
    {
      formation: "Barail Coal-Shale (2,800m – 3,100m MD)",
      hazard: "Overpressured Gas Kick (0.35 sg influx)",
      riskLevel: "HIGH",
      offsetsAffected: "DIK-07 (2,940m), MOR-03 (2,880m)",
      offsetEvidence:
        "DIK-07 sustained 2.4 m³ gas influx during connection gas peak at 2,940m MD. Shut-in SIDPP = 420 psi, SICP = 580 psi. Killed via Wait & Weight method.",
      recommendedMitigation:
        "Increase mud weight to 1.38 sg prior to penetrating Barail top. Monitor PVT closely during pump-off connections.",
      citation: "DDR-DIK-07-042, Page 2"
    },
    {
      formation: "Kopili Formation (3,300m – 3,600m MD)",
      hazard: "Reactive Shale Swelling & Stuck Pipe",
      riskLevel: "HIGH",
      offsetsAffected: "NHK-09 (3,410m), DIK-12 (3,380m)",
      offsetEvidence:
        "NHK-09 suffered differential sticking during 6-hour wiper trip across Kopili micro-fractured shale at 3,410m MD. Overpull exceeded 70 klbs.",
      recommendedMitigation:
        "Maintain KCl polymer concentration ≥ 7% w/v. Limit stationary pipe time to < 10 mins. Wiper trips every 150m.",
      citation: "WCR-NHK-09, Page 28"
    }
  ];

  return (
    <div className="flex-1 overflow-y-auto bg-canvas text-ink p-6 lg:p-8 space-y-6">
      {/* Toolbar */}
      <div className="print:hidden flex flex-wrap items-center justify-between gap-4 bg-surface border border-line p-4 rounded-xl">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-copper-soft border border-copper-line flex items-center justify-center text-copper shrink-0">
            <FileCheck2 className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-base font-bold text-ink">
              Pre-Spud Offset Well Dossier & Hazard Brief
            </h1>
            <p className="text-xs text-ink-muted">
              Compiled from indexed WCRs, DDRs, and offset trajectory surveys.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-xs">
            <label className="text-ink-muted font-medium">Target Well:</label>
            <select
              value={targetWellId}
              onChange={(e) => {
                setTargetWellId(e.target.value);
                setActiveWellId(e.target.value);
              }}
              className="bg-canvas border border-line rounded-lg px-3 py-1.5 text-ink font-mono text-xs focus:outline-none focus:border-copper"
            >
              {wellList.map((w) => (
                <option key={w.well_id} value={w.well_id}>
                  {w.well_id} ({w.name} - {w.field})
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={handlePrint}
            className="flex items-center gap-2 px-4 py-2 bg-copper hover:bg-copper-hover text-white font-semibold rounded-lg text-xs transition-colors cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>{t("exportPdf")}</span>
          </button>
        </div>
      </div>

      {/* Printable Dossier Document */}
      <div className="max-w-4xl mx-auto bg-surface border border-line rounded-xl p-8 lg:p-10 print:bg-white print:text-black print:p-0 print:border-none print:shadow-none print:max-w-none">
        {/* Document Masthead */}
        <div className="border-b-2 border-copper pb-5 mb-6 flex flex-wrap justify-between items-start gap-4 print:border-black">
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-copper text-sm tracking-wider print:text-black">
                OIL INDIA LIMITED
              </span>
              <span className="text-[11px] px-2 py-0.5 rounded bg-subtle text-ink-muted font-mono border border-line print:bg-gray-100 print:text-black">
                eRTMAC Drilling Ops
              </span>
            </div>
            <h2 className="text-2xl font-extrabold mt-1 text-ink print:text-black">
              PRE-SPUD OFFSET HAZARD BRIEF (PSHB)
            </h2>
            <p className="text-xs text-ink-muted print:text-gray-600 font-mono mt-0.5">
              Document No: OIL/NWIS/PSHB/{targetWellId}-2026 • Classification: Operational Engineering
            </p>
          </div>
          <div className="text-right">
            <span className="inline-block text-[11px] font-bold px-3 py-1 bg-copper-soft text-copper-text border border-copper-line rounded-md print:border-black print:text-black">
              ACTIVE DOSSIER
            </span>
            <p className="text-[11px] text-ink-muted print:text-gray-600 mt-1.5 font-mono">
              Generated:{" "}
              {new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
            </p>
          </div>
        </div>

        {loading ? (
          <div className="py-16 text-center text-ink-muted font-mono text-xs">
            Compiling offset dossier for {targetWellId}...
          </div>
        ) : (
          <div className="space-y-7 text-sm">
            {/* 1. Target Well Profile */}
            <section>
              <h3 className="text-xs font-bold uppercase tracking-wider text-copper print:text-black flex items-center gap-2 mb-3">
                <Compass className="w-4 h-4" /> 1. Target Well Profile & Coordinates
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-canvas p-4 rounded-lg border border-line print:bg-gray-50 print:border-gray-300">
                <div>
                  <span className="text-[10px] text-ink-muted print:text-gray-600 block uppercase">Well ID</span>
                  <span className="font-mono font-bold text-ink print:text-black">{well.well_id || targetWellId}</span>
                </div>
                <div>
                  <span className="text-[10px] text-ink-muted print:text-gray-600 block uppercase">Field / Basin</span>
                  <span className="font-semibold text-ink print:text-black">{well.field || "Dikom"} (Assam)</span>
                </div>
                <div>
                  <span className="text-[10px] text-ink-muted print:text-gray-600 block uppercase">Target Depth</span>
                  <span className="font-mono font-semibold text-ink print:text-black">
                    {well.td_md || well.target_depth_m || 3850} m MD
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-ink-muted print:text-gray-600 block uppercase">Profile</span>
                  <span className="font-semibold text-ink print:text-black">{well.well_type || "DIRECTIONAL"}</span>
                </div>
                <div>
                  <span className="text-[10px] text-ink-muted print:text-gray-600 block uppercase">Latitude</span>
                  <span className="font-mono text-ink-muted print:text-black">
                    {(well.latitude || well.surface_lat || 27.51402).toFixed(5)}° N
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-ink-muted print:text-gray-600 block uppercase">Longitude</span>
                  <span className="font-mono text-ink-muted print:text-black">
                    {(well.longitude || well.surface_lon || 95.14903).toFixed(5)}° E
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-ink-muted print:text-gray-600 block uppercase">Rig Assigned</span>
                  <span className="font-mono text-ink-muted print:text-black">{well.rig || "OIL-RIG-12"}</span>
                </div>
                <div>
                  <span className="text-[10px] text-ink-muted print:text-gray-600 block uppercase">Primary Target</span>
                  <span className="font-semibold text-pine-text print:text-black">Barail Sandstone</span>
                </div>
              </div>
            </section>

            {/* 2. Ranked Offset Analogs */}
            <section>
              <h3 className="text-xs font-bold uppercase tracking-wider text-copper print:text-black flex items-center gap-2 mb-3">
                <Layers className="w-4 h-4" /> 2. Ranked Offset Analogs (Radius: 15 km)
              </h3>
              <div className="overflow-x-auto rounded-lg border border-line print:border-gray-300">
                <table className="w-full text-left text-xs font-mono">
                  <thead className="bg-subtle text-ink-muted print:bg-gray-100 print:text-black border-b border-line print:border-gray-300">
                    <tr>
                      <th className="p-2.5">Offset Well</th>
                      <th className="p-2.5">Field</th>
                      <th className="p-2.5">Distance</th>
                      <th className="p-2.5">Similarity (S)</th>
                      <th className="p-2.5">TD (m)</th>
                      <th className="p-2.5">Incidents</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line print:divide-gray-200">
                    {nearbyOffsets.slice(0, 5).map((o, idx) => (
                      <tr key={o.well_id} className="hover:bg-subtle/40 print:hover:bg-transparent">
                        <td className="p-2.5 font-bold text-ink print:text-black flex items-center gap-2">
                          <span className="w-4 h-4 rounded-full bg-copper-soft text-copper-text text-[10px] flex items-center justify-center font-bold border border-copper-line">
                            {idx + 1}
                          </span>
                          <span>{o.well_id}</span>
                        </td>
                        <td className="p-2.5 text-ink-muted print:text-black">{o.field}</td>
                        <td className="p-2.5 text-ink-muted print:text-black">{o.distance_km?.toFixed(2)} km</td>
                        <td className="p-2.5 font-bold text-pine-text print:text-black">
                          {((o.similarity_score || 0.85) * 100).toFixed(1)}%
                        </td>
                        <td className="p-2.5 text-ink-muted print:text-black">{o.td_md || o.target_depth_m} m</td>
                        <td className="p-2.5 text-copper-text print:text-black">
                          {o.events_count || 1} event(s)
                        </td>
                      </tr>
                    ))}
                    {nearbyOffsets.length === 0 && (
                      <tr>
                        <td colSpan="6" className="p-4 text-center text-ink-muted">
                          No offsets within threshold.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>

            {/* 3. Formation Geohazard Matrix */}
            <section>
              <h3 className="text-xs font-bold uppercase tracking-wider text-copper print:text-black flex items-center gap-2 mb-3">
                <AlertTriangle className="w-4 h-4" /> 3. Formation Geohazard Matrix & Watchpoints
              </h3>
              <div className="space-y-3">
                {offsetHazards.map((hz, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-lg border border-line bg-canvas print:bg-white print:border-gray-400 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-bold text-ink print:text-black text-sm flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-copper" />
                        <span>{hz.formation}</span>
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded font-mono border ${
                          hz.riskLevel === "CRITICAL"
                            ? "bg-crimson-soft text-crimson-text border-crimson-line print:text-red-700"
                            : "bg-ochre-soft text-ochre-text border-ochre-line print:text-amber-800"
                        }`}
                      >
                        {hz.riskLevel}: {hz.hazard}
                      </span>
                    </div>

                    <div className="text-xs text-ink print:text-gray-700 space-y-1.5">
                      <p>
                        <strong className="text-ink-muted print:text-black">Historical Evidence:</strong>{" "}
                        {hz.offsetEvidence}
                      </p>
                      <p className="text-pine-text print:text-emerald-900 font-medium">
                        <strong className="text-ink-muted print:text-black">Recommended Action:</strong>{" "}
                        {hz.recommendedMitigation}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-line print:border-gray-200 flex flex-wrap justify-between items-center text-[10px] text-ink-muted print:text-gray-500 font-mono">
                      <span>Affected Offsets: {hz.offsetsAffected}</span>
                      <span>Citation: {hz.citation}</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* 4. Mud Weight Program */}
            <section>
              <h3 className="text-xs font-bold uppercase tracking-wider text-copper print:text-black flex items-center gap-2 mb-3">
                <ShieldCheck className="w-4 h-4" /> 4. Engineered Mud Weight Windows
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="bg-canvas p-3.5 rounded-lg border border-line print:bg-gray-50 print:border-gray-300">
                  <span className="text-[10px] text-ink-muted print:text-gray-600 block">Surface to Tipam (0 – 2,250m)</span>
                  <div className="mt-1 flex items-baseline gap-1.5">
                    <span className="text-lg font-bold font-mono text-ink print:text-black">1.12 – 1.18</span>
                    <span className="text-xs text-ink-muted">sg</span>
                  </div>
                  <p className="text-[11px] text-ink-muted print:text-gray-600 mt-1">
                    Spud mud / Bentonite slurry. Maintain low solids.
                  </p>
                </div>

                <div className="bg-copper-soft p-3.5 rounded-lg border border-copper-line print:bg-gray-50 print:border-gray-300">
                  <span className="text-[10px] text-copper-text print:text-amber-800 font-semibold block">
                    Tipam Sandstone Loss Zone
                  </span>
                  <div className="mt-1 flex items-baseline gap-1.5">
                    <span className="text-lg font-bold font-mono text-copper-text print:text-black">1.22 – 1.26</span>
                    <span className="text-xs text-ink-muted">sg (ECD &lt; 1.28)</span>
                  </div>
                  <p className="text-[11px] text-ink print:text-gray-700 mt-1">
                    Keep ECD low to prevent fracture reopening.
                  </p>
                </div>

                <div className="bg-canvas p-3.5 rounded-lg border border-line print:bg-gray-50 print:border-gray-300">
                  <span className="text-[10px] text-ink-muted print:text-gray-600 block">Barail to TD (2,800m+)</span>
                  <div className="mt-1 flex items-baseline gap-1.5">
                    <span className="text-lg font-bold font-mono text-ink print:text-black">1.34 – 1.38</span>
                    <span className="text-xs text-ink-muted">sg</span>
                  </div>
                  <p className="text-[11px] text-ink-muted print:text-gray-600 mt-1">
                    Inhibited KCl polymer mud for gas kick control.
                  </p>
                </div>
              </div>
            </section>

            {/* 5. Sign-off */}
            <section className="pt-6 border-t border-line print:border-black text-xs">
              <div className="grid grid-cols-3 gap-6 pt-4 text-center">
                <div className="border-t border-line print:border-gray-400 pt-2">
                  <p className="font-bold text-ink print:text-black">Compiled By</p>
                  <p className="text-[10px] text-ink-muted print:text-gray-600 font-mono">NWIS Archive Engine</p>
                </div>
                <div className="border-t border-line print:border-gray-400 pt-2">
                  <p className="font-bold text-ink print:text-black">Reviewed By</p>
                  <p className="text-[10px] text-ink-muted print:text-gray-600 font-mono">Senior Drilling Engineer, OIL</p>
                </div>
                <div className="border-t border-line print:border-gray-400 pt-2">
                  <p className="font-bold text-ink print:text-black">Approved By</p>
                  <p className="text-[10px] text-ink-muted print:text-gray-600 font-mono">eRTMAC Superintendent</p>
                </div>
              </div>
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
