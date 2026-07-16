# Constellation Web App

An interactive, high-performance astronomical visualization tool that models star patterns, performs coordinate conversions, runs proper motion drift simulations, and tracks real-time telemetry.

Built using the **Dala Design System**—a dark space luxury theme characterized by a pure black void, weightless typography, and glowing violet/amber vectors.

---

## Features

### 🌌 Interactive Star Map
- Rendered on a high-efficiency HTML5 Canvas.
- Supports smooth panning (click-drag) and zooming (scroll wheel).
- Star nodes are dynamically scaled by their apparent magnitude and colored based on spectral classification.
- Neon glow effects highlight active constellation structures.

### ✍️ Constellation Creator
- Toggle to **Create Mode** to draw custom constellations.
- Click stars on the canvas to trace paths.
- Name and save your custom constellation definitions back to the backend.

### 🛰️ Real-Time Telemetry Stream
- Live telemetry panel that tracks mock orbital paths with elliptical coordinate computations.
- Displays dynamic stellar magnitude charts and transiting status alerts (visible, rising, setting).

### 🔍 Deep Space Fuzzy Search
- Autonomous search bar that parses stars, deep-sky objects (nebulae, galaxies), and constellations.
- Powered by a Python-based fuzzy matching algorithm to autocomplete queries instantly.

### 🔭 Astrological & Physics Engine
- **Horizontal Coordinate Converter**: Converts stellar Right Ascension (RA) and Declination (Dec) into Altitude and Azimuth (Alt/Az) based on your observer location (Latitude/Longitude) and time.
- **Proper Motion Drift Tracker**: Simulates stellar displacement over thousands of years using gaussion-seeded proper motion parameters.

---

## Tech Stack

- **Backend**: FastAPI (Python), Uvicorn, NumPy (matrix rotations & conversions), Pydantic v2.
- **Frontend**: React (Vite + TypeScript), Tailwind CSS v4 (CSS-first token declarations), Framer Motion, Lucide Icons.
- **Environment**: Separated services running in unified concurrency.

---

## Getting Started

### Prerequisites
- Python 3.10+
- Node.js 18+

### Setup & Run
Run the unified start script in the root directory. It will automatically build the backend virtual environment, install requirements, download node modules, and boot both servers.

```bash
chmod +x start.sh
./start.sh
```

- **Frontend Interface**: [http://localhost:5173](http://localhost:5173)
- **FastAPI Documentation**: [http://localhost:8000/docs](http://localhost:8000/docs)
