/**
 * API client for the Constellation backend.
 * All fetch calls are typed and handle errors gracefully.
 */
import type {
  Star, Constellation, ConstellationCreate,
  SearchResult, TelemetryData, CoordinateConvertResponse, DriftResult,
} from "../types";

const BASE = import.meta.env.VITE_API_URL ?? "http://localhost:8000";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.detail ?? `API error ${res.status}`);
  }
  return res.json();
}

export const api = {
  fetchStars: () => request<Star[]>("/api/stars"),

  fetchStar: (id: number) => request<Star>(`/api/stars/${id}`),

  fetchConstellations: () => request<Constellation[]>("/api/constellations"),

  createConstellation: (data: ConstellationCreate) =>
    request<Constellation>("/api/constellations", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  search: (q: string) => request<SearchResult[]>(`/api/search?q=${encodeURIComponent(q)}`),

  fetchTelemetry: () => request<TelemetryData>("/api/telemetry"),

  convertCoordinates: (ra: number, dec: number, lat?: number, lng?: number) =>
    request<CoordinateConvertResponse>("/api/coordinates/convert", {
      method: "POST",
      body: JSON.stringify({ ra, dec, latitude: lat ?? 28.6, longitude: lng ?? 77.2 }),
    }),

  fetchDrift: (starId: number, years = 1000) =>
    request<DriftResult>(`/api/drift/${starId}?years=${years}`),
};
