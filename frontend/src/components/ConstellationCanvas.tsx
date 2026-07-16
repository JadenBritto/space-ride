/**
 * ConstellationCanvas — High-performance HTML5 Canvas star renderer.
 * Handles background starfield, star nodes, constellation lines,
 * and all user interactions (pan, zoom, click-to-select, create mode).
 */
import { useRef, useEffect, useCallback, useState } from "react";
import type { Star, Constellation, ViewState, ConstellationEdge } from "../types";
import { projectToCanvas, canvasToRADec, magnitudeToRadius, spectralColor } from "../lib/projection";

interface Props {
  stars: Star[];
  constellations: Constellation[];
  selectedStar: Star | null;
  onSelectStar: (star: Star | null) => void;
  onCursorCoords: (ra: number, dec: number) => void;
  mode: "explore" | "create";
  pendingEdges: ConstellationEdge[];
  onAddEdge: (starId: number) => void;
  highlightConstellation: string | null;
}

/** Static background star particles (generated once) */
function generateBgStars(count: number) {
  const out: { x: number; y: number; r: number; alpha: number; twinkleSpeed: number }[] = [];
  for (let i = 0; i < count; i++) {
    out.push({
      x: Math.random(),
      y: Math.random(),
      r: Math.random() * 1.2 + 0.3,
      alpha: Math.random() * 0.6 + 0.1,
      twinkleSpeed: Math.random() * 2 + 0.5,
    });
  }
  return out;
}

const BG_STARS = generateBgStars(600);

export default function ConstellationCanvas({
  stars, constellations, selectedStar, onSelectStar,
  onCursorCoords, mode, pendingEdges, onAddEdge, highlightConstellation,
}: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);
  const viewRef = useRef<ViewState>({ centerRA: 180, centerDec: 20, zoom: 1.2 });
  const dragRef = useRef<{ dragging: boolean; lastX: number; lastY: number }>({ dragging: false, lastX: 0, lastY: 0 });
  const [canvasSize, setCanvasSize] = useState({ w: window.innerWidth, h: window.innerHeight });

  // Resize handler
  useEffect(() => {
    const onResize = () => setCanvasSize({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // ── Drawing Loop ────────────────────────────────────────────────────────
  const draw = useCallback((time: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const { w, h } = canvasSize;
    canvas.width = w * devicePixelRatio;
    canvas.height = h * devicePixelRatio;
    ctx.scale(devicePixelRatio, devicePixelRatio);

    const view = viewRef.current;

    // ── Background ──────────────────────────────────────────────────────
    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, w, h);

    // Background star particles with twinkle
    const t = time * 0.001;
    for (const bg of BG_STARS) {
      const twinkle = 0.5 + 0.5 * Math.sin(t * bg.twinkleSpeed + bg.x * 100);
      ctx.globalAlpha = bg.alpha * twinkle;
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(bg.x * w, bg.y * h, bg.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // ── Project stars ───────────────────────────────────────────────────
    const projected = new Map<number, { x: number; y: number; star: Star }>();
    for (const star of stars) {
      const p = projectToCanvas(star.ra, star.dec, view, w, h);
      // Frustum cull — skip stars far offscreen
      if (p.x > -100 && p.x < w + 100 && p.y > -100 && p.y < h + 100) {
        projected.set(star.id, { ...p, star });
      }
    }

    // ── Constellation lines ─────────────────────────────────────────────
    for (const c of constellations) {
      const isHighlighted = highlightConstellation === c.name;
      const alpha = isHighlighted ? 1 : 0.35;
      const lineWidth = isHighlighted ? 2 : 1;

      ctx.strokeStyle = `rgba(128, 82, 255, ${alpha})`;
      ctx.lineWidth = lineWidth;
      ctx.shadowColor = "#8052ff";
      ctx.shadowBlur = isHighlighted ? 12 : 4;

      for (const edge of c.edges) {
        const from = projected.get(edge.from_star_id);
        const to = projected.get(edge.to_star_id);
        if (from && to) {
          ctx.beginPath();
          ctx.moveTo(from.x, from.y);
          ctx.lineTo(to.x, to.y);
          ctx.stroke();
        }
      }
    }

    // ── Pending edges (create mode) ─────────────────────────────────────
    if (pendingEdges.length > 0) {
      ctx.strokeStyle = "rgba(255, 184, 41, 0.7)";
      ctx.lineWidth = 2;
      ctx.shadowColor = "#ffb829";
      ctx.shadowBlur = 10;
      ctx.setLineDash([6, 4]);
      for (const edge of pendingEdges) {
        const from = projected.get(edge.from_star_id);
        const to = projected.get(edge.to_star_id);
        if (from && to) {
          ctx.beginPath();
          ctx.moveTo(from.x, from.y);
          ctx.lineTo(to.x, to.y);
          ctx.stroke();
        }
      }
      ctx.setLineDash([]);
    }

    ctx.shadowBlur = 0;

    // ── Star nodes ──────────────────────────────────────────────────────
    for (const [id, { x, y, star }] of projected) {
      const r = magnitudeToRadius(star.magnitude, view.zoom);
      const color = spectralColor(star.spectral_type);
      const isSelected = selectedStar?.id === id;

      // Glow
      const gradient = ctx.createRadialGradient(x, y, 0, x, y, r * 3);
      gradient.addColorStop(0, color);
      gradient.addColorStop(1, "transparent");
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(x, y, r * 3, 0, Math.PI * 2);
      ctx.fill();

      // Core dot
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();

      // Selection ring
      if (isSelected) {
        ctx.strokeStyle = "#8052ff";
        ctx.lineWidth = 2;
        ctx.shadowColor = "#8052ff";
        ctx.shadowBlur = 15;
        ctx.beginPath();
        ctx.arc(x, y, r + 6, 0, Math.PI * 2);
        ctx.stroke();
        ctx.shadowBlur = 0;
      }

      // Label for bright stars (mag < 2) or selected
      if (star.magnitude < 1.5 || isSelected) {
        ctx.fillStyle = isSelected ? "#ffffff" : "rgba(255,255,255,0.6)";
        ctx.font = `${isSelected ? 600 : 400} 11px Inter, sans-serif`;
        ctx.textAlign = "left";
        ctx.fillText(star.name, x + r + 5, y + 3);
      }
    }

    // ── Create mode cursor indicator ────────────────────────────────────
    if (mode === "create") {
      ctx.fillStyle = "rgba(255, 184, 41, 0.15)";
      ctx.strokeStyle = "#ffb829";
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 4]);
      // Draw a small crosshair in the center
      const cx = w / 2, cy = h / 2;
      ctx.beginPath();
      ctx.moveTo(cx - 15, cy);
      ctx.lineTo(cx + 15, cy);
      ctx.moveTo(cx, cy - 15);
      ctx.lineTo(cx, cy + 15);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    animRef.current = requestAnimationFrame(draw);
  }, [stars, constellations, selectedStar, canvasSize, mode, pendingEdges, highlightConstellation]);

  // Start/stop animation loop
  useEffect(() => {
    animRef.current = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(animRef.current);
  }, [draw]);

  // ── Mouse Handlers ──────────────────────────────────────────────────────
  const handleMouseDown = (e: React.MouseEvent) => {
    dragRef.current = { dragging: true, lastX: e.clientX, lastY: e.clientY };
  };

  const handleMouseUp = (e: React.MouseEvent) => {
    const d = dragRef.current;
    const dx = Math.abs(e.clientX - d.lastX);
    const dy = Math.abs(e.clientY - d.lastY);
    d.dragging = false;

    // If barely moved, treat as a click
    if (dx < 5 && dy < 5) {
      handleClick(e.clientX, e.clientY);
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const { w, h } = canvasSize;
    const view = viewRef.current;

    // Update cursor coords
    const coords = canvasToRADec(e.clientX, e.clientY, view, w, h);
    onCursorCoords(coords.ra, coords.dec);

    // Pan
    if (dragRef.current.dragging) {
      const dx = e.clientX - dragRef.current.lastX;
      const dy = e.clientY - dragRef.current.lastY;
      const scale = 0.3 / view.zoom;
      view.centerRA -= dx * scale;
      view.centerDec += dy * scale;
      view.centerDec = Math.max(-90, Math.min(90, view.centerDec));
      dragRef.current.lastX = e.clientX;
      dragRef.current.lastY = e.clientY;
    }
  };

  const handleWheel = (e: React.WheelEvent) => {
    const view = viewRef.current;
    const factor = e.deltaY > 0 ? 0.9 : 1.1;
    view.zoom = Math.max(0.3, Math.min(8, view.zoom * factor));
  };

  const handleClick = (cx: number, cy: number) => {
    const view = viewRef.current;
    const { w, h } = canvasSize;
    // Find nearest star within 20px
    let closest: Star | null = null;
    let minDist = 20;
    for (const star of stars) {
      const p = projectToCanvas(star.ra, star.dec, view, w, h);
      const dist = Math.hypot(p.x - cx, p.y - cy);
      if (dist < minDist) {
        minDist = dist;
        closest = star;
      }
    }

    if (mode === "create" && closest) {
      onAddEdge(closest.id);
    } else {
      onSelectStar(closest);
    }
  };

  return (
    <canvas
      ref={canvasRef}
      style={{ width: canvasSize.w, height: canvasSize.h, display: "block", cursor: mode === "create" ? "crosshair" : "grab" }}
      onMouseDown={handleMouseDown}
      onMouseUp={handleMouseUp}
      onMouseMove={handleMouseMove}
      onWheel={handleWheel}
    />
  );
}
