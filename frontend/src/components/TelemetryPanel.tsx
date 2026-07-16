/**
 * TelemetryPanel — Floating telemetry panel.
 * Displays animated orbital paths, stellar magnitude charts, and visibility updates.
 */
import { useEffect, useState } from "react";
import { Orbit, BarChart2, Radio } from "lucide-react";
import { api } from "../lib/api";
import type { TelemetryData } from "../types";

export default function TelemetryPanel() {
  const [telemetry, setTelemetry] = useState<TelemetryData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await api.fetchTelemetry();
        setTelemetry(data);
        setError(null);
      } catch (err: any) {
        setError(err.message || "Failed to fetch telemetry");
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 3000);
    return () => clearInterval(interval);
  }, []);

  if (error) {
    return (
      <div className="fixed bottom-6 right-6 w-[320px] glass-panel rounded-[24px] p-4 text-[12px] text-saffron-spark">
        Telemetry unavailable: {error}
      </div>
    );
  }

  if (!telemetry) {
    return (
      <div className="fixed bottom-6 right-6 w-[320px] glass-panel rounded-[24px] p-4 text-[12px] text-ash-gray flex items-center gap-2">
        <Radio size={12} className="animate-pulse text-electric-iris" />
        Connecting to telemetry stream…
      </div>
    );
  }

  // Draw miniature orbital paths using SVGs
  const activeOrbit = telemetry.orbital_positions.find((p) => p.active);

  return (
    <div
      className="fixed bottom-6 right-6 w-[320px] glass-panel rounded-[24px] p-4 flex flex-col gap-4 max-h-[380px] overflow-y-auto"
      id="telemetry-panel"
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-electric-iris/10 pb-2">
        <div className="flex items-center gap-2">
          <Radio size={14} className="text-electric-iris animate-pulse" />
          <span className="text-[12px] font-[600] uppercase tracking-[0.35px] text-bone-white">
            Telemetry Stream
          </span>
        </div>
        <span className="text-[10px] font-mono text-ash-gray">
          {telemetry.timestamp.toFixed(2)}
        </span>
      </div>

      {/* Orbital Path Visual */}
      <div>
        <div className="flex items-center gap-1.5 mb-2">
          <Orbit size={12} className="text-ash-gray" />
          <span className="text-caption text-ash-gray">Orbital Telemetry</span>
        </div>
        <div className="h-[80px] w-full bg-void rounded-[12px] relative flex items-center justify-center border border-electric-iris/5">
          <svg className="w-full h-full" viewBox="-150 -100 300 200">
            {/* Projected Ellipse Grid */}
            <ellipse
              cx="0"
              cy="0"
              rx="120"
              ry="80"
              fill="none"
              stroke="rgba(128, 82, 255, 0.15)"
              strokeWidth="1"
            />
            {/* Telemetry Dots */}
            {telemetry.orbital_positions.map((pt, i) => (
              <circle
                key={i}
                cx={pt.x}
                cy={pt.y}
                r={pt.active ? 4 : 1.5}
                fill={pt.active ? "#8052ff" : "rgba(128, 82, 255, 0.3)"}
                className={pt.active ? "neon-glow" : ""}
              />
            ))}
          </svg>
          {activeOrbit && (
            <div className="absolute bottom-2 right-3 text-[9px] font-mono text-ash-gray">
              x: {activeOrbit.x.toFixed(1)} y: {activeOrbit.y.toFixed(1)}
            </div>
          )}
        </div>
      </div>

      {/* Magnitude Brightness Chart */}
      <div>
        <div className="flex items-center gap-1.5 mb-2">
          <BarChart2 size={12} className="text-ash-gray" />
          <span className="text-caption text-ash-gray">Stellar Brightness</span>
        </div>
        <div className="space-y-1.5">
          {telemetry.magnitude_chart.slice(0, 4).map((star) => (
            <div key={star.name} className="flex items-center gap-2">
              <span className="text-[11px] text-silver-mist w-[70px] truncate">{star.name}</span>
              <div className="flex-1 h-[8px] bg-void rounded-full border border-electric-iris/5 overflow-hidden">
                <div
                  className="h-full bg-electric-iris rounded-full"
                  style={{ width: `${Math.min(100, star.brightness * 30)}%` }}
                />
              </div>
              <span className="text-[9px] font-mono text-ash-gray w-[25px]">
                {star.magnitude.toFixed(1)}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Visibility Alerts */}
      <div>
        <div className="text-[9px] font-[600] uppercase tracking-[0.5px] text-ash-gray mb-1.5">
          Transit Status
        </div>
        <div className="grid grid-cols-3 gap-2">
          {telemetry.visibility.slice(0, 3).map((v) => (
            <div key={v.id} className="bg-void p-1.5 rounded-[12px] border border-electric-iris/5 flex flex-col items-center">
              <span className="text-[10px] text-bone-white truncate w-full text-center">{v.name}</span>
              <span
                className={`text-[9px] font-[600] uppercase tracking-[0.5px] ${
                  v.status === "visible"
                    ? "text-deep-verdant"
                    : v.status === "rising"
                    ? "text-saffron-spark"
                    : "text-ash-gray"
                }`}
              >
                {v.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
