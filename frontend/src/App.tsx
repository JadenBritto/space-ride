import { useState, useEffect } from "react";
import HUDBar from "./components/HUDBar";
import Sidebar from "./components/Sidebar";
import ConstellationCanvas from "./components/ConstellationCanvas";
import TelemetryPanel from "./components/TelemetryPanel";
import StarDetailPopover from "./components/StarDetailPopover";
import { api } from "./lib/api";
import type { Star, Constellation, ConstellationEdge, SearchResult } from "./types";
import { Compass } from "lucide-react";

export default function App() {
  const [stars, setStars] = useState<Star[]>([]);
  const [constellations, setConstellations] = useState<Constellation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Interaction State
  const [selectedStar, setSelectedStar] = useState<Star | null>(null);
  const [cursorCoords, setCursorCoords] = useState({ ra: 180, dec: 20 });
  const [mode, setMode] = useState<"explore" | "create">("explore");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [highlightConstellation, setHighlightConstellation] = useState<string | null>(null);

  // Constellation Creation State
  const [pendingEdges, setPendingEdges] = useState<ConstellationEdge[]>([]);
  const [pendingName, setPendingName] = useState("");
  const [lastSelectedStarId, setLastSelectedStarId] = useState<number | null>(null);

  // Fetch initial data
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const [starsData, constsData] = await Promise.all([
          api.fetchStars(),
          api.fetchConstellations(),
        ]);
        setStars(starsData);
        setConstellations(constsData);
        setError(null);
      } catch (err: any) {
        setError(err.message || "Failed to sync with celestial servers");
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const handleSearchSelect = (result: SearchResult) => {
    if (result.type === "star") {
      const star = stars.find(s => s.id === result.id);
      if (star) {
        setSelectedStar(star);
        setMode("explore");
      }
    } else if (result.type === "constellation") {
      const constel = constellations.find(c => c.id === result.id);
      if (constel) {
        setHighlightConstellation(constel.name);
        setMode("explore");
      }
    }
  };

  const handleAddEdge = (starId: number) => {
    if (lastSelectedStarId === null) {
      setLastSelectedStarId(starId);
    } else {
      if (lastSelectedStarId !== starId) {
        // Prevent duplicate edges
        const exists = pendingEdges.some(
          e =>
            (e.from_star_id === lastSelectedStarId && e.to_star_id === starId) ||
            (e.from_star_id === starId && e.to_star_id === lastSelectedStarId)
        );
        if (!exists) {
          setPendingEdges([...pendingEdges, { from_star_id: lastSelectedStarId, to_star_id: starId }]);
        }
      }
      setLastSelectedStarId(starId);
    }
  };

  const handleSaveConstellation = async () => {
    if (!pendingName.trim() || pendingEdges.length === 0) return;
    try {
      const newConst = await api.createConstellation({
        name: pendingName.trim(),
        edges: pendingEdges,
      });
      setConstellations([...constellations, newConst]);
      setPendingEdges([]);
      setPendingName("");
      setLastSelectedStarId(null);
      setMode("explore");
      setHighlightConstellation(newConst.name);
    } catch (err: any) {
      alert(err.message || "Failed to build custom constellation");
    }
  };

  const handleClearPending = () => {
    setPendingEdges([]);
    setPendingName("");
    setLastSelectedStarId(null);
  };

  if (loading) {
    return (
      <div className="h-screen w-screen flex flex-col items-center justify-center bg-void text-bone-white gap-4">
        <Compass size={48} className="animate-spin text-electric-iris" />
        <span className="text-nav-label tracking-[2px] text-ash-gray animate-pulse">Syncing Celestial Grid…</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="h-screen w-screen flex flex-col items-center justify-center bg-void text-saffron-spark gap-4 p-6 text-center">
        <h1 className="text-heading-xs uppercase tracking-[0.5px]">Cosmic Grid Sync Error</h1>
        <p className="text-body max-w-md text-silver-mist">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="mt-4 px-6 py-2.5 bg-electric-iris text-bone-white rounded-[24px] text-[14px] font-[600] uppercase tracking-[0.35px] cursor-pointer hover:brightness-110"
        >
          Re-establish Connection
        </button>
      </div>
    );
  }

  return (
    <div className="relative h-screen w-screen bg-void text-bone-white overflow-hidden select-none">
      {/* Heads Up Display (HUD) */}
      <HUDBar
        mode={mode}
        onModeChange={(newMode) => {
          setMode(newMode);
          if (newMode === "explore") handleClearPending();
        }}
        cursorRA={cursorCoords.ra}
        cursorDec={cursorCoords.dec}
        onSearchSelect={handleSearchSelect}
      />

      {/* Primary Interaction Canvas */}
      <ConstellationCanvas
        stars={stars}
        constellations={constellations}
        selectedStar={selectedStar}
        onSelectStar={setSelectedStar}
        onCursorCoords={(ra, dec) => setCursorCoords({ ra, dec })}
        mode={mode}
        pendingEdges={pendingEdges}
        onAddEdge={handleAddEdge}
        highlightConstellation={highlightConstellation}
      />

      {/* Control Sidebar */}
      <Sidebar
        constellations={constellations}
        stars={stars}
        isOpen={sidebarOpen}
        onToggle={() => setSidebarOpen(!sidebarOpen)}
        mode={mode}
        pendingEdges={pendingEdges}
        pendingName={pendingName}
        onPendingNameChange={setPendingName}
        onSaveConstellation={handleSaveConstellation}
        onClearPending={handleClearPending}
        onHighlight={setHighlightConstellation}
        highlightConstellation={highlightConstellation}
      />

      {/* Real-time Telemetry Stream */}
      <TelemetryPanel />

      {/* Star Property Popover */}
      {selectedStar && (
        <StarDetailPopover
          star={selectedStar}
          onClose={() => setSelectedStar(null)}
        />
      )}
    </div>
  );
}
