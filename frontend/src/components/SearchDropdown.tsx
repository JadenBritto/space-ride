/**
 * SearchDropdown — Fuzzy autocomplete dropdown for the HUD search bar.
 * Groups results by type and highlights matching chars in Saffron Spark.
 */
import { useState, useEffect, useRef, useCallback } from "react";
import { Search, Star, Telescope, Orbit } from "lucide-react";
import { api } from "../lib/api";
import type { SearchResult } from "../types";

interface Props {
  onSelect: (result: SearchResult) => void;
}

const TYPE_ICONS: Record<string, typeof Star> = {
  star: Star,
  deep_sky: Telescope,
  constellation: Orbit,
};

const TYPE_LABELS: Record<string, string> = {
  star: "Stars",
  deep_sky: "Deep-Sky Objects",
  constellation: "Constellations",
};

export default function SearchDropdown({ onSelect }: Props) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [open, setOpen] = useState(false);
  const [activeIdx, setActiveIdx] = useState(-1);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const doSearch = useCallback(async (q: string) => {
    if (q.length < 1) { setResults([]); return; }
    try {
      const data = await api.search(q);
      setResults(data);
      setOpen(data.length > 0);
      setActiveIdx(-1);
    } catch { setResults([]); }
  }, []);

  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => doSearch(query), 200);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [query, doSearch]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setActiveIdx(i => Math.min(i + 1, results.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActiveIdx(i => Math.max(i - 1, 0)); }
    else if (e.key === "Enter" && activeIdx >= 0) {
      e.preventDefault();
      onSelect(results[activeIdx]);
      setOpen(false);
      setQuery("");
    }
    else if (e.key === "Escape") { setOpen(false); }
  };

  // Group results by type
  const grouped = results.reduce<Record<string, SearchResult[]>>((acc, r) => {
    (acc[r.type] ??= []).push(r);
    return acc;
  }, {});

  let flatIdx = -1;

  return (
    <div className="relative" id="search-container">
      <div className="flex items-center gap-2 glass-panel rounded-[24px] px-4 py-2">
        <Search size={16} className="text-ash-gray" />
        <input
          ref={inputRef}
          value={query}
          onChange={e => setQuery(e.target.value)}
          onFocus={() => results.length > 0 && setOpen(true)}
          onBlur={() => setTimeout(() => setOpen(false), 200)}
          onKeyDown={handleKeyDown}
          placeholder="Search stars, nebulae, constellations…"
          className="bg-transparent border-none outline-none text-bone-white placeholder:text-ash-gray text-[14px] w-[280px] font-[400]"
          id="search-input"
        />
      </div>

      {open && (
        <div className="absolute top-full mt-2 left-0 w-[360px] glass-panel rounded-[24px] overflow-hidden z-50 max-h-[400px] overflow-y-auto">
          {Object.entries(grouped).map(([type, items]) => {
            const Icon = TYPE_ICONS[type] ?? Star;
            return (
              <div key={type}>
                <div className="flex items-center gap-2 px-4 py-2 border-b border-electric-iris/10">
                  <Icon size={12} className="text-electric-iris" />
                  <span className="text-nav-label text-ash-gray">{TYPE_LABELS[type] ?? type}</span>
                </div>
                {items.map((item) => {
                  flatIdx++;
                  const idx = flatIdx;
                  return (
                    <button
                      key={`${type}-${item.id}`}
                      onMouseDown={() => { onSelect(item); setOpen(false); setQuery(""); }}
                      className={`w-full text-left px-5 py-2.5 flex items-center gap-3 transition-colors cursor-pointer ${
                        idx === activeIdx ? "bg-electric-iris/15" : "hover:bg-electric-iris/8"
                      }`}
                    >
                      <span className="text-[15px] text-bone-white font-[400]">
                        {highlightMatch(item.name, query)}
                      </span>
                      <span className="ml-auto text-caption text-ash-gray">
                        {Math.round(item.score * 100)}%
                      </span>
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/** Highlight matching substring in Saffron Spark amber */
function highlightMatch(text: string, query: string) {
  if (!query) return text;
  const idx = text.toLowerCase().indexOf(query.toLowerCase());
  if (idx === -1) return text;
  return (
    <>
      {text.slice(0, idx)}
      <span className="text-saffron-spark font-[600]">{text.slice(idx, idx + query.length)}</span>
      {text.slice(idx + query.length)}
    </>
  );
}
