/**
 * Stereographic projection utilities.
 * Converts RA/Dec celestial coordinates to 2D canvas positions and back.
 */
import type { ViewState } from "../types";

/** Convert degrees to radians */
const toRad = (d: number) => (d * Math.PI) / 180;
/** Convert radians to degrees */
const toDeg = (r: number) => (r * 180) / Math.PI;

/**
 * Project RA/Dec to canvas XY using stereographic projection.
 * Returns pixel coordinates relative to canvas center.
 */
export function projectToCanvas(
  ra: number,
  dec: number,
  view: ViewState,
  canvasW: number,
  canvasH: number,
): { x: number; y: number } {
  const dRA = toRad(ra - view.centerRA);
  const decRad = toRad(dec);
  const dec0 = toRad(view.centerDec);

  // Stereographic projection
  const cosC = Math.sin(dec0) * Math.sin(decRad) + Math.cos(dec0) * Math.cos(decRad) * Math.cos(dRA);
  const k = 1 / (1 + Math.max(cosC, 0.001)); // Clamp to avoid singularity

  const projX = k * Math.cos(decRad) * Math.sin(dRA);
  const projY = k * (Math.cos(dec0) * Math.sin(decRad) - Math.sin(dec0) * Math.cos(decRad) * Math.cos(dRA));

  const scale = view.zoom * Math.min(canvasW, canvasH) * 0.5;
  return {
    x: canvasW / 2 + projX * scale,
    y: canvasH / 2 - projY * scale, // Flip Y for screen coordinates
  };
}

/**
 * Inverse projection: canvas XY → RA/Dec.
 */
export function canvasToRADec(
  x: number,
  y: number,
  view: ViewState,
  canvasW: number,
  canvasH: number,
): { ra: number; dec: number } {
  const scale = view.zoom * Math.min(canvasW, canvasH) * 0.5;
  const px = (x - canvasW / 2) / scale;
  const py = -(y - canvasH / 2) / scale;

  const rho = Math.sqrt(px * px + py * py);
  if (rho < 1e-10) return { ra: view.centerRA, dec: view.centerDec };

  const c = 2 * Math.atan(rho);
  const dec0 = toRad(view.centerDec);

  const dec = toDeg(Math.asin(Math.cos(c) * Math.sin(dec0) + (py * Math.sin(c) * Math.cos(dec0)) / rho));
  const ra =
    view.centerRA +
    toDeg(Math.atan2(px * Math.sin(c), rho * Math.cos(dec0) * Math.cos(c) - py * Math.sin(dec0) * Math.sin(c)));

  return { ra: ((ra % 360) + 360) % 360, dec };
}

/**
 * Map star magnitude to visual radius on canvas.
 * Brighter stars (lower magnitude) get larger radii.
 */
export function magnitudeToRadius(magnitude: number, zoom: number): number {
  const base = Math.max(1, 6 - magnitude * 0.8);
  return base * Math.min(zoom * 0.3 + 0.7, 2.5);
}

/**
 * Map spectral type to a display color.
 */
export function spectralColor(type: string): string {
  const t = type.charAt(0).toUpperCase();
  switch (t) {
    case "O": return "#aaccff";
    case "B": return "#cad8ff";
    case "A": return "#f0f0ff";
    case "F": return "#fffde8";
    case "G": return "#fff4c8";
    case "K": return "#ffd8a8";
    case "M": return "#ffb070";
    default: return "#e0e0e0";
  }
}
