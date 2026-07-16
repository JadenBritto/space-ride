/**
 * StarDetailPopover — Detail view for the selected star.
 * Handles: star properties, horizontal coordinates calculation (Alt/Az), proper motion drift calculations.
 */
import { useEffect, useState } from "react";
import { X, MapPin } from "lucide-react";
import { api } from "../lib/api";
import type { Star, CoordinateConvertResponse, DriftResult } from "../types";

interface Props {
  star: Star;
  onClose: () => void;
}

export default function StarDetailPopover({ star, onClose }: Props) {
  const [altAz, setAltAz] = useState<CoordinateConvertResponse | null>(null);
  const [drift, setDrift] = useState<DriftResult | null>(null);
  const [years, setYears] = useState(1000);
  const [loadingAltAz, setLoadingAltAz] = useState(false);
  const [loadingDrift, setLoadingDrift] = useState(false);

  // Observer coordinates defaults (e.g. Delhi, India)
  const [lat, setLat] = useState(28.6139);
  const [lng, setLng] = useState(77.209);

  // Fetch Alt/Az on mount and when lat/lng changes
  useEffect(() => {
    const fetchAltAz = async () => {
      setLoadingAltAz(true);
      try {
        const res = await api.convertCoordinates(star.ra, star.dec, lat, lng);
        setAltAz(res);
      } catch (err) {
        console.error(err);
      } finally {
        setLoadingAltAz(false);
      }
    };
    fetchAltAz();
  }, [star, lat, lng]);

  const handleCalculateDrift = async () => {
    setLoadingDrift(true);
    try {
      const res = await api.fetchDrift(star.id, years);
      setDrift(res);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingDrift(false);
    }
  };

  return (
    <div
      className="fixed bottom-6 left-[320px] w-[340px] glass-panel rounded-[24px] p-5 flex flex-col gap-4 z-40 max-h-[400px] overflow-y-auto"
      id="star-detail-popover"
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-electric-iris/10 pb-2">
        <div>
          <h2 className="text-[18px] font-[600] text-bone-white">{star.name}</h2>
          <p className="text-caption text-ash-gray font-mono">{star.spectral_type} Type Star</p>
        </div>
        <button
          onClick={onClose}
          className="text-ash-gray hover:text-bone-white transition-colors cursor-pointer"
        >
          <X size={16} />
        </button>
      </div>

      {/* Grid details */}
      <div className="grid grid-cols-2 gap-3 text-[12px]">
        <div>
          <span className="text-ash-gray block">Apparent Magnitude</span>
          <span className="font-[600] text-bone-white">{star.magnitude.toFixed(2)}</span>
        </div>
        <div>
          <span className="text-ash-gray block">Distance</span>
          <span className="font-[600] text-bone-white">{star.distance_ly} ly</span>
        </div>
        <div>
          <span className="text-ash-gray block">Right Ascension</span>
          <span className="font-mono text-bone-white">{star.ra.toFixed(3)}°</span>
        </div>
        <div>
          <span className="text-ash-gray block">Declination</span>
          <span className="font-mono text-bone-white">{star.dec.toFixed(3)}°</span>
        </div>
      </div>

      {/* Alt/Az Coordinate Converter */}
      <div className="border-t border-electric-iris/10 pt-3">
        <span className="text-[11px] font-[600] uppercase tracking-[0.5px] text-electric-iris block mb-2">
          Observer Coordinates (Local Horizon)
        </span>
        <div className="flex items-center gap-2 mb-3">
          <MapPin size={12} className="text-ash-gray" />
          <input
            type="number"
            value={lat}
            onChange={(e) => setLat(parseFloat(e.target.value) || 0)}
            placeholder="Lat"
            className="w-1/2 bg-void border border-electric-iris/20 rounded-[12px] px-2 py-1 text-[12px] text-bone-white outline-none"
          />
          <input
            type="number"
            value={lng}
            onChange={(e) => setLng(parseFloat(e.target.value) || 0)}
            placeholder="Lng"
            className="w-1/2 bg-void border border-electric-iris/20 rounded-[12px] px-2 py-1 text-[12px] text-bone-white outline-none"
          />
        </div>

        {loadingAltAz ? (
          <div className="text-caption text-ash-gray animate-pulse">Calculating Alt/Az…</div>
        ) : (
          altAz && (
            <div className="grid grid-cols-3 gap-2 bg-void p-2.5 rounded-[12px] border border-electric-iris/5 text-[11px]">
              <div>
                <span className="text-ash-gray block">Altitude</span>
                <span className="font-mono text-bone-white">{altAz.alt.toFixed(2)}°</span>
              </div>
              <div>
                <span className="text-ash-gray block">Azimuth</span>
                <span className="font-mono text-bone-white">{altAz.az.toFixed(2)}°</span>
              </div>
              <div className="flex flex-col justify-center items-center">
                <span className="text-ash-gray block text-[9px]">Status</span>
                <span
                  className={`font-[600] uppercase tracking-[0.5px] text-[10px] ${
                    altAz.is_visible ? "text-deep-verdant" : "text-saffron-spark"
                  }`}
                >
                  {altAz.is_visible ? "Visible" : "Horizon block"}
                </span>
              </div>
            </div>
          )
        )}
      </div>

      {/* Physics Engine proper motion / Star Drift */}
      <div className="border-t border-electric-iris/10 pt-3">
        <span className="text-[11px] font-[600] uppercase tracking-[0.5px] text-electric-iris block mb-2">
          Stellar Drift Tracker
        </span>
        <div className="flex items-center gap-2 mb-2">
          <input
            type="number"
            value={years}
            onChange={(e) => setYears(parseInt(e.target.value) || 0)}
            min="100"
            max="100000"
            className="flex-1 bg-void border border-electric-iris/20 rounded-[12px] px-2 py-1.5 text-[12px] text-bone-white outline-none"
            placeholder="Years"
          />
          <button
            onClick={handleCalculateDrift}
            disabled={loadingDrift}
            className="px-3 py-1.5 bg-electric-iris text-bone-white rounded-[24px] text-[11px] font-[600] uppercase tracking-[0.35px] cursor-pointer hover:brightness-110 transition-all"
          >
            Compute Drift
          </button>
        </div>

        {loadingDrift && <div className="text-caption text-ash-gray animate-pulse">Running Physics Engine…</div>}

        {drift && !loadingDrift && (
          <div className="bg-void p-2.5 rounded-[12px] border border-saffron-spark/10 text-[11px] space-y-1">
            <div className="flex justify-between">
              <span className="text-ash-gray">Projected RA:</span>
              <span className="font-mono text-bone-white">{drift.projected_ra.toFixed(4)}°</span>
            </div>
            <div className="flex justify-between">
              <span className="text-ash-gray">Projected Dec:</span>
              <span className="font-mono text-bone-white">{drift.projected_dec.toFixed(4)}°</span>
            </div>
            <div className="flex justify-between border-t border-electric-iris/5 pt-1 mt-1">
              <span className="text-ash-gray">Total angular shift:</span>
              <span className="text-saffron-spark font-mono font-[600]">
                {drift.drift_arcsec.toFixed(1)} arcsec
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
