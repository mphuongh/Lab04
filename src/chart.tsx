/** @jsx createElement */
import { createElement } from "./jsx-runtime";
import type { DataPoint } from "./data-service";

// ============================================================
// Lab 2 — Part 4
// Exercise 4.1: Chart Component using Canvas
//
// FIX: Canvas only draws once if you rely on ref.
//      We store the canvas reference and explicitly redraw
//      whenever `type` or `data` changes.
// ============================================================

export type ChartType = "bar" | "line" | "pie";

export interface ChartProps {
  type: ChartType;
  data: DataPoint[];
  height?: number;
}

// Keep the latest canvas reference for redraw
let lastCanvas: HTMLCanvasElement | null = null;

function setupCanvas(canvas: HTMLCanvasElement, height: number) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  // Ensure CSS height exists so clientHeight is correct
  canvas.style.height = `${height}px`;
  canvas.style.width = "100%";

  // HiDPI crispness
  const dpr = window.devicePixelRatio || 1;
  const cssWidth = canvas.clientWidth || 900;
  const cssHeight = canvas.clientHeight || height;

  canvas.width = Math.floor(cssWidth * dpr);
  canvas.height = Math.floor(cssHeight * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.font = "12px system-ui";
  return { ctx, w: cssWidth, h: cssHeight };
}

function clear(ctx: CanvasRenderingContext2D, w: number, h: number) {
  ctx.clearRect(0, 0, w, h);
}

function drawGrid(ctx: CanvasRenderingContext2D, pad: number, innerW: number, innerH: number) {
  ctx.save();
  ctx.strokeStyle = "rgba(255,255,255,0.10)";
  ctx.lineWidth = 1;
  for (let i = 0; i <= 4; i++) {
    const y = pad + (innerH * i) / 4;
    ctx.beginPath();
    ctx.moveTo(pad, y);
    ctx.lineTo(pad + innerW, y);
    ctx.stroke();
  }
  ctx.restore();
}

function drawBar(ctx: CanvasRenderingContext2D, w: number, h: number, data: DataPoint[]) {
  const pad = 24;
  const innerW = w - pad * 2;
  const innerH = h - pad * 2;

  const max = Math.max(1, ...data.map((d) => d.value));
  const barW = innerW / Math.max(1, data.length);

  clear(ctx, w, h);
  drawGrid(ctx, pad, innerW, innerH);

  ctx.save();
  ctx.fillStyle = "rgba(99,102,241,0.78)";

  data.forEach((d, i) => {
    const x = pad + i * barW + barW * 0.12;
    const bh = (d.value / max) * innerH;
    const y = pad + innerH - bh;
    ctx.fillRect(x, y, barW * 0.76, bh);
  });

  ctx.restore();
}

function drawLine(ctx: CanvasRenderingContext2D, w: number, h: number, data: DataPoint[]) {
  const pad = 24;
  const innerW = w - pad * 2;
  const innerH = h - pad * 2;

  const max = Math.max(1, ...data.map((d) => d.value));

  clear(ctx, w, h);
  drawGrid(ctx, pad, innerW, innerH);

  const pts = data.map((d, i) => {
    const x = pad + (innerW * i) / Math.max(1, data.length - 1);
    const y = pad + innerH - (d.value / max) * innerH;
    return { x, y };
  });

  ctx.save();
  ctx.strokeStyle = "rgba(16,185,129,0.88)";
  ctx.lineWidth = 2;

  ctx.beginPath();
  pts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
  ctx.stroke();

  ctx.fillStyle = "rgba(16,185,129,0.95)";
  pts.forEach((p) => {
    ctx.beginPath();
    ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.restore();
}

function drawPie(ctx: CanvasRenderingContext2D, w: number, h: number, data: DataPoint[]) {
  clear(ctx, w, h);

  const total = data.reduce((s, d) => s + d.value, 0) || 1;
  const cx = w / 2;
  const cy = h / 2;
  const r = Math.min(w, h) * 0.32;

  let angle = -Math.PI / 2;

  ctx.save();
  data.forEach((d, i) => {
    const slice = (d.value / total) * Math.PI * 2;

    const hue = (i * 55) % 360;
    ctx.fillStyle = `hsla(${hue}, 85%, 65%, 0.85)`;
    ctx.strokeStyle = "rgba(255,255,255,0.12)";
    ctx.lineWidth = 1;

    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, angle, angle + slice);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    angle += slice;
  });
  ctx.restore();
}

export const Chart = (props: ChartProps) => {
  const { type, data, height = 260 } = props;

  const draw = () => {
    if (!lastCanvas) return;

    const setup = setupCanvas(lastCanvas, height);
    if (!setup) return;

    const { ctx, w, h } = setup;

    if (type === "bar") drawBar(ctx, w, h, data);
    else if (type === "line") drawLine(ctx, w, h, data);
    else if (type === "pie") drawPie(ctx, w, h, data);
  };

  // Ref callback: capture canvas
  const onCanvas = (canvas: HTMLCanvasElement) => {
    if (!canvas) return;
    lastCanvas = canvas;
    // Always draw on ref (mount or update)
    draw();
  };

  // Force redraw on every render by calling directly if canvas exists
  if (lastCanvas) {
    draw();
  }

  return (
    <div className="chart">
      <canvas ref={onCanvas}></canvas>
    </div>
  );
};
