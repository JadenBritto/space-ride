/**
 * HUDBar — Top heads-up display bar.
 * Shows app title, search bar, mode toggle, and cursor coordinate readout.
 */
import { Crosshair, MousePointer, PenTool } from "lucide-react";
import SearchDropdown from "./SearchDropdown";
import type { SearchResult } from "../types";

interface Props {
  mode: "explore" | "create";
  onModeChange: (mode: "explore" | "create") => void;
  cursorRA: number;
  cursorDec: number;
  onSearchSelect: (result: SearchResult) => void;
}

/** Format degrees to hours/minutes/seconds (RA) or degrees/minutes/seconds (Dec) */
function formatRA(deg: number): string {
  const h = deg / 15;
  const hours = Math.floor(h);
  const minutes = Math.floor((h - hours) * 60);
  const seconds = ((h - hours) * 60 - minutes) * 60;
  return `${hours}h ${minutes}m ${seconds.toFixed(1)}s`;
}

function formatDec(deg: number): string {
  const sign = deg >= 0 ? "+" : "-";
  const abs = Math.abs(deg);
  const d = Math.floor(abs);
  const m = Math.floor((abs - d) * 60);
  const s = ((abs - d) * 60 - m) * 60;
  return `${sign}${d}° ${m}' ${s.toFixed(1)}"`;
}

export default function HUDBar({ mode, onModeChange, cursorRA, cursorDec, onSearchSelect }: Props) {
  return (
    <header
      className="fixed top-0 left-0 right-0 z-40 glass-panel flex items-center justify-between px-6 py-3"
      id="hud-bar"
    >
      {/* Left — App Title */}
      <div className="flex items-center gap-3">
        <Crosshair size={18} className="text-electric-iris" />
        <span className="text-nav-label text-electric-iris tracking-[0.35px]">
          CONSTELLATION
        </span>
      </div>

      {/* Center — Search */}
      <SearchDropdown onSelect={onSearchSelect} />

      {/* Right — Mode Toggle + Coordinates */}
      <div className="flex items-center gap-6">
        {/* Mode toggle */}
        <div className="flex items-center gap-1 glass-panel rounded-[24px] p-1">
          <button
            onClick={() => onModeChange("explore")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-[20px] text-[12px] font-[600] uppercase tracking-[0.35px] transition-all cursor-pointer ${
              mode === "explore"
                ? "bg-electric-iris text-bone-white"
                : "text-ash-gray hover:text-bone-white"
            }`}
            id="mode-explore"
          >
            <MousePointer size={12} />
            Explore
          </button>
          <button
            onClick={() => onModeChange("create")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-[20px] text-[12px] font-[600] uppercase tracking-[0.35px] transition-all cursor-pointer ${
              mode === "create"
                ? "bg-electric-iris text-bone-white"
                : "text-ash-gray hover:text-bone-white"
            }`}
            id="mode-create"
          >
            <PenTool size={12} />
            Create
          </button>
        </div>

        {/* Coordinate readout */}
        <div className="flex items-center gap-4 text-caption text-ash-gray font-mono">
          <span>RA {formatRA(cursorRA)}</span>
          <span className="text-electric-iris/40">|</span>
          <span>Dec {formatDec(cursorDec)}</span>
        </div>
      </div>
    </header>
  );
}
