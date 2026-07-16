/* ── TypeScript interfaces matching backend Pydantic schemas ─────────── */

export interface Star {
  id: number;
  name: string;
  ra: number;   // Right Ascension in degrees
  dec: number;  // Declination in degrees
  magnitude: number;
  spectral_type: string;
  distance_ly: number;
  constellation: string;
}

export interface ConstellationEdge {
  from_star_id: number;
  to_star_id: number;
}

export interface Constellation {
  id: number;
  name: string;
  edges: ConstellationEdge[];
  is_custom: boolean;
}

export interface ConstellationCreate {
  name: string;
  edges: ConstellationEdge[];
}

export interface SearchResult {
  id: number;
  name: string;
  type: "star" | "deep_sky" | "constellation";
  score: number;
}

export interface CoordinateConvertResponse {
  alt: number;
  az: number;
  is_visible: boolean;
}

export interface DriftResult {
  star_id: number;
  star_name: string;
  original_ra: number;
  original_dec: number;
  projected_ra: number;
  projected_dec: number;
  years: number;
  drift_arcsec: number;
}

export interface TelemetryData {
  orbital_positions: Array<{ x: number; y: number; active: boolean }>;
  magnitude_chart: Array<{ name: string; magnitude: number; brightness: number }>;
  visibility: Array<{ id: number; name: string; status: "visible" | "rising" | "setting" }>;
  timestamp: number;
}

/** Canvas viewport state for pan/zoom */
export interface ViewState {
  centerRA: number;
  centerDec: number;
  zoom: number;
}
