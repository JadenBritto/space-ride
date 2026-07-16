/**
 * Sidebar — Collapsible left panel with constellation list,
 * create controls, and analytics mini-panel.
 */
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, Orbit, Plus, Save, Trash2, Eye } from "lucide-react";
import type { Constellation, ConstellationEdge, Star } from "../types";

interface Props {
  constellations: Constellation[];
  stars: Star[];
  isOpen: boolean;
  onToggle: () => void;
  mode: "explore" | "create";
  pendingEdges: ConstellationEdge[];
  pendingName: string;
  onPendingNameChange: (name: string) => void;
  onSaveConstellation: () => void;
  onClearPending: () => void;
  onHighlight: (name: string | null) => void;
  highlightConstellation: string | null;
}

export default function Sidebar({
  constellations, stars, isOpen, onToggle, mode,
  pendingEdges, pendingName, onPendingNameChange,
  onSaveConstellation, onClearPending,
  onHighlight, highlightConstellation,
}: Props) {
  const [tab, setTab] = useState<"list" | "analytics">("list");

  const getStarName = (id: number) => stars.find(s => s.id === id)?.name ?? `#${id}`;

  return (
    <>
      {/* Toggle button */}
      <button
        onClick={onToggle}
        className="fixed top-1/2 -translate-y-1/2 z-50 glass-panel rounded-r-[12px] px-1.5 py-4 text-ash-gray hover:text-bone-white transition-colors cursor-pointer"
        style={{ left: isOpen ? 300 : 0 }}
        id="sidebar-toggle"
      >
        {isOpen ? <ChevronLeft size={16} /> : <ChevronRight size={16} />}
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.aside
            initial={{ x: -300 }}
            animate={{ x: 0 }}
            exit={{ x: -300 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="fixed left-0 top-[52px] bottom-0 w-[300px] z-40 glass-panel border-r border-electric-iris/10 flex flex-col"
            id="sidebar"
          >
            {/* Tabs */}
            <div className="flex border-b border-electric-iris/10">
              <button
                onClick={() => setTab("list")}
                className={`flex-1 py-3 text-[12px] font-[600] uppercase tracking-[0.35px] transition-colors cursor-pointer ${
                  tab === "list" ? "text-electric-iris border-b-2 border-electric-iris" : "text-ash-gray"
                }`}
              >
                Constellations
              </button>
              <button
                onClick={() => setTab("analytics")}
                className={`flex-1 py-3 text-[12px] font-[600] uppercase tracking-[0.35px] transition-colors cursor-pointer ${
                  tab === "analytics" ? "text-electric-iris border-b-2 border-electric-iris" : "text-ash-gray"
                }`}
              >
                Analytics
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4">
              {tab === "list" && (
                <>
                  {/* Create mode panel */}
                  {mode === "create" && (
                    <div className="mb-6 p-4 rounded-[24px] border border-saffron-spark/20">
                      <div className="flex items-center gap-2 mb-3">
                        <Plus size={14} className="text-saffron-spark" />
                        <span className="text-[12px] font-[600] uppercase tracking-[0.35px] text-saffron-spark">
                          New Constellation
                        </span>
                      </div>
                      <input
                        value={pendingName}
                        onChange={e => onPendingNameChange(e.target.value)}
                        placeholder="Name your constellation…"
                        className="w-full bg-transparent border border-electric-iris/20 rounded-[12px] px-3 py-2 text-[14px] text-bone-white placeholder:text-ash-gray outline-none focus:border-electric-iris/50 mb-3"
                      />
                      {pendingEdges.length > 0 && (
                        <div className="mb-3 space-y-1">
                          {pendingEdges.map((edge, i) => (
                            <div key={i} className="text-caption text-silver-mist flex items-center gap-1">
                              <span className="text-saffron-spark">●</span>
                              {getStarName(edge.from_star_id)} → {getStarName(edge.to_star_id)}
                            </div>
                          ))}
                        </div>
                      )}
                      <p className="text-caption text-ash-gray mb-3">
                        {pendingEdges.length === 0
                          ? "Click stars on the canvas to draw edges"
                          : `${pendingEdges.length} edge${pendingEdges.length > 1 ? "s" : ""} drawn`}
                      </p>
                      <div className="flex gap-2">
                        <button
                          onClick={onSaveConstellation}
                          disabled={pendingEdges.length === 0 || !pendingName.trim()}
                          className="flex items-center gap-1.5 px-4 py-2 bg-electric-iris text-bone-white rounded-[24px] text-[12px] font-[600] uppercase tracking-[0.35px] disabled:opacity-30 hover:brightness-110 transition-all cursor-pointer"
                        >
                          <Save size={12} /> Save
                        </button>
                        <button
                          onClick={onClearPending}
                          className="flex items-center gap-1.5 px-4 py-2 text-ash-gray hover:text-bone-white rounded-[24px] text-[12px] font-[600] uppercase tracking-[0.35px] transition-colors cursor-pointer"
                        >
                          <Trash2 size={12} /> Clear
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Constellation list */}
                  <div className="space-y-1">
                    {constellations.map(c => (
                      <button
                        key={c.id}
                        onClick={() => onHighlight(highlightConstellation === c.name ? null : c.name)}
                        className={`w-full text-left flex items-center gap-3 px-3 py-2.5 rounded-[12px] transition-all cursor-pointer ${
                          highlightConstellation === c.name
                            ? "bg-electric-iris/15 text-bone-white"
                            : "text-silver-mist hover:bg-electric-iris/8 hover:text-bone-white"
                        }`}
                      >
                        <Orbit size={14} className={highlightConstellation === c.name ? "text-electric-iris" : "text-ash-gray"} />
                        <span className="text-[14px] font-[400] flex-1">{c.name}</span>
                        {c.is_custom && (
                          <span className="text-[10px] uppercase tracking-[0.5px] text-saffron-spark font-[600]">Custom</span>
                        )}
                        <Eye size={12} className="text-ash-gray" />
                      </button>
                    ))}
                  </div>
                </>
              )}

              {tab === "analytics" && <AnalyticsMini stars={stars} />}
            </div>
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}

/** Mini analytics panel showing magnitude distribution */
function AnalyticsMini({ stars }: { stars: Star[] }) {
  // Magnitude distribution buckets
  const buckets = [
    { label: "< 0", count: 0 },
    { label: "0–1", count: 0 },
    { label: "1–2", count: 0 },
    { label: "2–3", count: 0 },
    { label: "3+", count: 0 },
  ];
  for (const s of stars) {
    if (s.magnitude < 0) buckets[0].count++;
    else if (s.magnitude < 1) buckets[1].count++;
    else if (s.magnitude < 2) buckets[2].count++;
    else if (s.magnitude < 3) buckets[3].count++;
    else buckets[4].count++;
  }
  const maxCount = Math.max(...buckets.map(b => b.count), 1);

  return (
    <div>
      <h3 className="text-[12px] font-[600] uppercase tracking-[0.35px] text-electric-iris mb-4">
        Magnitude Distribution
      </h3>
      <div className="space-y-3">
        {buckets.map(b => (
          <div key={b.label} className="flex items-center gap-3">
            <span className="text-caption text-ash-gray w-[36px] text-right">{b.label}</span>
            <div className="flex-1 h-[6px] rounded-full bg-electric-iris/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-electric-iris transition-all"
                style={{ width: `${(b.count / maxCount) * 100}%` }}
              />
            </div>
            <span className="text-caption text-silver-mist w-[20px]">{b.count}</span>
          </div>
        ))}
      </div>

      <div className="mt-8">
        <h3 className="text-[12px] font-[600] uppercase tracking-[0.35px] text-electric-iris mb-4">
          Catalog Summary
        </h3>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <div className="text-heading-2xs text-bone-white">{stars.length}</div>
            <div className="text-caption text-ash-gray">Total Stars</div>
          </div>
          <div>
            <div className="text-heading-2xs text-saffron-spark">
              {stars.filter(s => s.magnitude < 1).length}
            </div>
            <div className="text-caption text-ash-gray">Brightest (mag &lt; 1)</div>
          </div>
          <div>
            <div className="text-heading-2xs text-deep-verdant">
              {new Set(stars.map(s => s.constellation)).size}
            </div>
            <div className="text-caption text-ash-gray">Constellations</div>
          </div>
          <div>
            <div className="text-heading-2xs text-bone-white">
              {Math.round(Math.max(...stars.map(s => s.distance_ly)))}
            </div>
            <div className="text-caption text-ash-gray">Max Distance (ly)</div>
          </div>
        </div>
      </div>
    </div>
  );
}
