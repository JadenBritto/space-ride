"""Pydantic v2 schemas for the Constellation API."""
from pydantic import BaseModel, Field
from typing import Optional

class Star(BaseModel):
    id: int
    name: str
    ra: float = Field(..., description="Right Ascension in degrees")
    dec: float = Field(..., description="Declination in degrees")
    magnitude: float = Field(..., description="Apparent magnitude")
    spectral_type: str = "G2V"
    distance_ly: float = Field(0.0, description="Distance in light-years")
    constellation: str = ""

class ConstellationEdge(BaseModel):
    from_star_id: int
    to_star_id: int

class Constellation(BaseModel):
    id: int
    name: str
    edges: list[ConstellationEdge]
    is_custom: bool = False

class ConstellationCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=50)
    edges: list[ConstellationEdge] = Field(..., min_length=1)

class SearchResult(BaseModel):
    id: int
    name: str
    type: str  # "star", "constellation", "deep_sky"
    score: float

class CoordinateConvertRequest(BaseModel):
    ra: float
    dec: float
    latitude: float = 28.6139
    longitude: float = 77.2090
    timestamp: Optional[float] = None

class CoordinateConvertResponse(BaseModel):
    alt: float
    az: float
    is_visible: bool

class DriftResult(BaseModel):
    star_id: int
    star_name: str
    original_ra: float
    original_dec: float
    projected_ra: float
    projected_dec: float
    years: int
    drift_arcsec: float

class TelemetryData(BaseModel):
    orbital_positions: list[dict]
    magnitude_chart: list[dict]
    visibility: list[dict]
    timestamp: float
