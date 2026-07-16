"""
Constellation Web App — FastAPI Backend
Handles star catalog, constellation CRUD, fuzzy search, coordinate conversions, and telemetry.
"""
import math
import time
import random
from difflib import SequenceMatcher
from typing import Optional

import numpy as np
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware

from schemas import (
    Star, Constellation, ConstellationCreate, ConstellationEdge,
    SearchResult, CoordinateConvertRequest, CoordinateConvertResponse,
    DriftResult, TelemetryData,
)
from star_data import STARS, BUILTIN_CONSTELLATIONS, DEEP_SKY_OBJECTS

# ── App Initialization ──────────────────────────────────────────────────────
app = FastAPI(
    title="Constellation API",
    version="1.0.0",
    description="Astronomical data, constellation management, and real-time telemetry",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── In-Memory State ─────────────────────────────────────────────────────────
star_index: dict[int, Star] = {s.id: s for s in STARS}
custom_constellations: list[Constellation] = []
next_constellation_id: int = 100


# ── Helper: Fuzzy Match Score ────────────────────────────────────────────────
def fuzzy_score(query: str, target: str) -> float:
    q, t = query.lower(), target.lower()
    if q in t:
        return 0.9 + (len(q) / len(t)) * 0.1  # Substring match scores high
    return SequenceMatcher(None, q, t).ratio()


# ── Stars ────────────────────────────────────────────────────────────────────
@app.get("/api/stars", response_model=list[Star])
async def get_stars():
    """Return the full star catalog."""
    return STARS


@app.get("/api/stars/{star_id}", response_model=Star)
async def get_star(star_id: int):
    """Return a single star by ID."""
    if star_id not in star_index:
        raise HTTPException(status_code=404, detail=f"Star {star_id} not found")
    return star_index[star_id]


# ── Constellations ───────────────────────────────────────────────────────────
@app.get("/api/constellations", response_model=list[Constellation])
async def get_constellations():
    """Return all constellations (built-in + user-created)."""
    return BUILTIN_CONSTELLATIONS + custom_constellations


@app.post("/api/constellations", response_model=Constellation, status_code=201)
async def create_constellation(body: ConstellationCreate):
    """Create a new custom constellation."""
    global next_constellation_id
    # Validate all referenced star IDs exist
    for edge in body.edges:
        if edge.from_star_id not in star_index:
            raise HTTPException(400, f"Star {edge.from_star_id} not found")
        if edge.to_star_id not in star_index:
            raise HTTPException(400, f"Star {edge.to_star_id} not found")
    # Check name uniqueness
    all_names = {c.name.lower() for c in BUILTIN_CONSTELLATIONS + custom_constellations}
    if body.name.lower() in all_names:
        raise HTTPException(409, f"Constellation '{body.name}' already exists")

    constellation = Constellation(
        id=next_constellation_id,
        name=body.name,
        edges=body.edges,
        is_custom=True,
    )
    next_constellation_id += 1
    custom_constellations.append(constellation)
    return constellation


# ── Search ───────────────────────────────────────────────────────────────────
@app.get("/api/search", response_model=list[SearchResult])
async def search_objects(q: str = Query("", min_length=1, max_length=100)):
    """Fuzzy search across stars, deep-sky objects, and constellations."""
    results: list[SearchResult] = []
    threshold = 0.35

    for star in STARS:
        score = fuzzy_score(q, star.name)
        if score >= threshold:
            results.append(SearchResult(id=star.id, name=star.name, type="star", score=score))

    for dso in DEEP_SKY_OBJECTS:
        score = fuzzy_score(q, dso["name"])
        if score >= threshold:
            results.append(SearchResult(id=dso["id"], name=dso["name"], type="deep_sky", score=score))

    for c in BUILTIN_CONSTELLATIONS + custom_constellations:
        score = fuzzy_score(q, c.name)
        if score >= threshold:
            results.append(SearchResult(id=c.id, name=c.name, type="constellation", score=score))

    results.sort(key=lambda r: r.score, reverse=True)
    return results[:20]


# ── Coordinate Conversion ───────────────────────────────────────────────────
@app.post("/api/coordinates/convert", response_model=CoordinateConvertResponse)
async def convert_coordinates(body: CoordinateConvertRequest):
    """Convert RA/Dec to Alt/Az for a given observer location and time."""
    ts = body.timestamp or time.time()
    # Julian date from Unix timestamp
    jd = ts / 86400.0 + 2440587.5
    # Greenwich Mean Sidereal Time (approximate)
    t = (jd - 2451545.0) / 36525.0
    gmst_deg = (280.46061837 + 360.98564736629 * (jd - 2451545.0)
                + 0.000387933 * t**2) % 360.0
    # Local Sidereal Time
    lst = (gmst_deg + body.longitude) % 360.0
    # Hour angle
    ha_deg = (lst - body.ra) % 360.0

    # Convert to radians
    ha = np.radians(ha_deg)
    dec = np.radians(body.dec)
    lat = np.radians(body.latitude)

    # Altitude
    sin_alt = np.sin(dec) * np.sin(lat) + np.cos(dec) * np.cos(lat) * np.cos(ha)
    alt = np.degrees(np.arcsin(np.clip(sin_alt, -1, 1)))

    # Azimuth
    cos_az = (np.sin(dec) - np.sin(np.radians(alt)) * np.sin(lat)) / (
        np.cos(np.radians(alt)) * np.cos(lat) + 1e-10
    )
    az = np.degrees(np.arccos(np.clip(cos_az, -1, 1)))
    if np.sin(ha) > 0:
        az = 360.0 - az

    return CoordinateConvertResponse(alt=round(alt, 4), az=round(az, 4), is_visible=alt > 0)


# ── Star Drift ───────────────────────────────────────────────────────────────
@app.get("/api/drift/{star_id}", response_model=DriftResult)
async def compute_drift(star_id: int, years: int = Query(1000, ge=1, le=100000)):
    """Compute projected star position after N years of proper motion."""
    if star_id not in star_index:
        raise HTTPException(404, f"Star {star_id} not found")
    star = star_index[star_id]
    # Simulated proper motion (arcsec/year) — seeded by star ID for consistency
    rng = random.Random(star_id)
    pm_ra = rng.gauss(0, 0.05)   # arcsec/year in RA
    pm_dec = rng.gauss(0, 0.05)  # arcsec/year in Dec
    drift_ra = pm_ra * years / 3600.0   # Convert arcsec to degrees
    drift_dec = pm_dec * years / 3600.0

    total_drift = math.sqrt((pm_ra * years) ** 2 + (pm_dec * years) ** 2)

    return DriftResult(
        star_id=star.id,
        star_name=star.name,
        original_ra=star.ra,
        original_dec=star.dec,
        projected_ra=round(star.ra + drift_ra, 6),
        projected_dec=round(star.dec + drift_dec, 6),
        years=years,
        drift_arcsec=round(total_drift, 2),
    )


# ── Telemetry ────────────────────────────────────────────────────────────────
@app.get("/api/telemetry", response_model=TelemetryData)
async def get_telemetry():
    """Return mock real-time telemetry data."""
    t = time.time()
    # Mock orbital path (elliptical positions)
    orbital = []
    for i in range(36):
        angle = math.radians(i * 10 + (t * 5) % 360)
        orbital.append({
            "x": round(math.cos(angle) * 120 + math.cos(angle * 2) * 20, 2),
            "y": round(math.sin(angle) * 80 + math.sin(angle * 3) * 10, 2),
            "active": i == int((t * 2) % 36),
        })
    # Magnitude chart — top 12 brightest stars
    mag_chart = [
        {"name": s.name, "magnitude": s.magnitude, "brightness": round(10 ** (-s.magnitude / 2.5), 4)}
        for s in sorted(STARS, key=lambda s: s.magnitude)[:12]
    ]
    # Visibility status for key stars
    visibility = []
    for star in STARS[:15]:
        phase = math.sin(t * 0.1 + star.id)
        if phase > 0.3:
            status = "visible"
        elif phase > -0.3:
            status = "rising"
        else:
            status = "setting"
        visibility.append({"id": star.id, "name": star.name, "status": status})

    return TelemetryData(
        orbital_positions=orbital,
        magnitude_chart=mag_chart,
        visibility=visibility,
        timestamp=round(t, 3),
    )


# ── Health Check ─────────────────────────────────────────────────────────────
@app.get("/api/health")
async def health():
    return {"status": "ok", "stars": len(STARS), "constellations": len(BUILTIN_CONSTELLATIONS)}
