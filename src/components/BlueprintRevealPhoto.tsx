"use client";

import { useEffect, useRef, useState } from "react";

interface BlueprintRevealPhotoProps {
  src: string;
  alt: string;
  className?: string;
}

interface BlueprintParticle {
  homeX: number;
  homeY: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  r: number;
  g: number;
  b: number;
  isAccent: boolean;
  settled: boolean;
}

/**
 * Generates an opaque Spider-Man symbol blueprint schematic canvas
 * that completely hides the underlying photo until scattered by the cursor.
 */
function buildSpiderBlueprintCanvas(
  width: number,
  height: number,
  dpr: number
): HTMLCanvasElement {
  const pw = Math.max(1, Math.round(width * dpr));
  const ph = Math.max(1, Math.round(height * dpr));

  const bpCanvas = document.createElement("canvas");
  bpCanvas.width = pw;
  bpCanvas.height = ph;
  const ctx = bpCanvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return bpCanvas;

  ctx.save();
  ctx.scale(dpr, dpr);

  const cx = width / 2;
  const cy = height / 2;
  const maxR = Math.hypot(cx, cy);

  // 1. Deep obsidian-crimson background (completely opaque)
  const bg = ctx.createRadialGradient(cx, cy, width * 0.08, cx, cy, maxR);
  bg.addColorStop(0, "#1c0a0e");
  bg.addColorStop(0.55, "#11080b");
  bg.addColorStop(1, "#090708");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // 2. Subtle architectural grid
  const minor = 18;
  const major = 54;
  ctx.lineWidth = 0.5;
  ctx.strokeStyle = "rgba(255, 255, 255, 0.04)";
  ctx.beginPath();
  for (let gx = minor; gx < width; gx += minor) {
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, height);
  }
  for (let gy = minor; gy < height; gy += minor) {
    ctx.moveTo(0, gy);
    ctx.lineTo(width, gy);
  }
  ctx.stroke();

  ctx.lineWidth = 0.7;
  ctx.strokeStyle = "rgba(239, 68, 68, 0.1)";
  ctx.beginPath();
  for (let gx = major; gx < width; gx += major) {
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, height);
  }
  for (let gy = major; gy < height; gy += major) {
    ctx.moveTo(0, gy);
    ctx.lineTo(width, gy);
  }
  ctx.stroke();

  // 3. Radial Spider-Web spokes & concentric curved web rings
  const spokes = 12;
  ctx.lineWidth = 0.8;
  ctx.strokeStyle = "rgba(239, 68, 68, 0.22)";
  ctx.beginPath();
  for (let s = 0; s < spokes; s++) {
    const angle = (s / spokes) * Math.PI * 2;
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(angle) * maxR, cy + Math.sin(angle) * maxR);
  }
  ctx.stroke();

  const rings = [0.22, 0.42, 0.64, 0.86];
  ctx.strokeStyle = "rgba(248, 113, 113, 0.2)";
  ctx.lineWidth = 0.75;
  for (const rf of rings) {
    const r = maxR * rf;
    ctx.beginPath();
    for (let s = 0; s <= spokes; s++) {
      const a1 = (s / spokes) * Math.PI * 2;
      const a2 = ((s + 1) / spokes) * Math.PI * 2;
      const x1 = cx + Math.cos(a1) * r;
      const y1 = cy + Math.sin(a1) * r;
      const x2 = cx + Math.cos(a2) * r;
      const y2 = cy + Math.sin(a2) * r;
      const midA = (a1 + a2) / 2;
      const ctrlR = r * 0.88;
      const ctrlX = cx + Math.cos(midA) * ctrlR;
      const ctrlY = cy + Math.sin(midA) * ctrlR;
      if (s === 0) ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo(ctrlX, ctrlY, x2, y2);
    }
    ctx.stroke();
  }

  // 4. Centered Spider-Man symbol
  const sScale = Math.min(width, height) * 0.27;
  ctx.save();
  ctx.translate(cx, cy);

  ctx.shadowColor = "rgba(239, 68, 68, 0.55)";
  ctx.shadowBlur = 14;
  ctx.strokeStyle = "#ef4444";
  ctx.fillStyle = "rgba(220, 38, 38, 0.24)";
  ctx.lineWidth = 2.2;
  ctx.lineJoin = "round";
  ctx.lineCap = "round";

  // Spider head & abdomen
  ctx.beginPath();
  ctx.moveTo(0, -sScale * 0.42);
  ctx.lineTo(sScale * 0.14, -sScale * 0.16);
  ctx.lineTo(sScale * 0.09, 0);
  ctx.lineTo(sScale * 0.19, sScale * 0.24);
  ctx.lineTo(0, sScale * 0.58);
  ctx.lineTo(-sScale * 0.19, sScale * 0.24);
  ctx.lineTo(-sScale * 0.09, 0);
  ctx.lineTo(-sScale * 0.14, -sScale * 0.16);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // 8 angular Spider-Man legs (mirrored left & right)
  const legPaths: [number, number][][] = [
    [[0.1, -0.14], [0.42, -0.46], [0.34, -0.94]],
    [[0.11, -0.05], [0.58, -0.28], [0.64, -0.78]],
    [[0.12, 0.08], [0.62, 0.25], [0.68, 0.78]],
    [[0.1, 0.18], [0.44, 0.46], [0.36, 0.96]],
  ];
  ctx.beginPath();
  for (const sign of [1, -1]) {
    for (const pts of legPaths) {
      ctx.moveTo(pts[0][0] * sScale * sign, pts[0][1] * sScale);
      ctx.lineTo(pts[1][0] * sScale * sign, pts[1][1] * sScale);
      ctx.lineTo(pts[2][0] * sScale * sign, pts[2][1] * sScale);
    }
  }
  ctx.stroke();

  // Crisp inner highlight on spider symbol
  ctx.shadowBlur = 0;
  ctx.strokeStyle = "rgba(254, 226, 226, 0.55)";
  ctx.lineWidth = 0.8;
  ctx.stroke();
  ctx.restore();

  // 5. Corner registration brackets
  const pad = 12;
  const tick = 11;
  ctx.strokeStyle = "rgba(239, 68, 68, 0.7)";
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.moveTo(pad, pad + tick);
  ctx.lineTo(pad, pad);
  ctx.lineTo(pad + tick, pad);

  ctx.moveTo(width - pad - tick, pad);
  ctx.lineTo(width - pad, pad);
  ctx.lineTo(width - pad, pad + tick);

  ctx.moveTo(pad, height - pad - tick);
  ctx.lineTo(pad, height - pad);
  ctx.lineTo(pad + tick, height - pad);

  ctx.moveTo(width - pad - tick, height - pad);
  ctx.lineTo(width - pad, height - pad);
  ctx.lineTo(width - pad, height - pad - tick);
  ctx.stroke();

  ctx.restore();
  return bpCanvas;
}

/**
 * Samples the blueprint canvas into a jittered grid of scatterable particles.
 */
function buildParticleGrid(
  bpCanvas: HTMLCanvasElement,
  width: number,
  height: number,
  dpr: number
): BlueprintParticle[] {
  const ctx = bpCanvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return [];

  const pw = bpCanvas.width;
  const ph = bpCanvas.height;
  const imgData = ctx.getImageData(0, 0, pw, ph).data;

  const step = 4;
  const particles: BlueprintParticle[] = [];

  for (let y = step / 2; y < height; y += step) {
    for (let x = step / 2; x < width; x += step) {
      const jx = Math.min(width - 1, Math.max(0, x + (Math.random() - 0.5) * 1.8));
      const jy = Math.min(height - 1, Math.max(0, y + (Math.random() - 0.5) * 1.8));

      const px = Math.min(pw - 1, Math.round(jx * dpr));
      const py = Math.min(ph - 1, Math.round(jy * dpr));
      const rgbaIdx = (py * pw + px) * 4;

      const r = imgData[rgbaIdx];
      const g = imgData[rgbaIdx + 1];
      const b = imgData[rgbaIdx + 2];
      const isAccent = r > 70;

      particles.push({
        homeX: jx,
        homeY: jy,
        x: jx,
        y: jy,
        vx: 0,
        vy: 0,
        size: isAccent ? 1.85 + Math.random() * 0.9 : 1.35 + Math.random() * 0.75,
        r,
        g,
        b,
        isAccent,
        settled: true,
      });
    }
  }

  return particles;
}

export default function BlueprintRevealPhoto({
  src,
  alt,
  className = "",
}: BlueprintRevealPhotoProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const blueprintRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<BlueprintParticle[]>([]);

  const sizeRef = useRef({ width: 0, height: 0, dpr: 1 });
  const pointerRef = useRef({
    hovering: false,
    x: -999,
    y: -999,
    vx: 0,
    vy: 0,
    hasLast: false,
  });
  const rafRef = useRef<number | null>(null);
  const reducedMotionRef = useRef(false);

  const [isReady, setIsReady] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);

  const renderFrameRef = useRef<() => void>(() => {});

  useEffect(() => {
    reducedMotionRef.current = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const rebuild = () => {
      const wrap = wrapRef.current;
      const canvas = canvasRef.current;
      if (!wrap || !canvas) return;

      const rect = wrap.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      sizeRef.current = { width: rect.width, height: rect.height, dpr };

      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);

      const bpCanvas = buildSpiderBlueprintCanvas(rect.width, rect.height, dpr);
      blueprintRef.current = bpCanvas;
      particlesRef.current = buildParticleGrid(
        bpCanvas,
        rect.width,
        rect.height,
        dpr
      );

      setIsReady(true);
      renderFrameRef.current();
    };

    rebuild();

    const observer = new ResizeObserver(rebuild);
    if (wrapRef.current) observer.observe(wrapRef.current);

    return () => {
      observer.disconnect();
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  useEffect(() => {
    const step = () => {
      const canvas = canvasRef.current;
      const bp = blueprintRef.current;
      const { width, height, dpr } = sizeRef.current;

      if (!canvas || !bp || width === 0 || height === 0) {
        rafRef.current = null;
        return;
      }

      const ctx = canvas.getContext("2d");
      if (!ctx) {
        rafRef.current = null;
        return;
      }

      const particles = particlesRef.current;
      const ptr = pointerRef.current;
      const scatterRadius = Math.max(48, Math.min(68, width * 0.23));
      const scatterRadiusSq = scatterRadius * scatterRadius;

      let activeCount = 0;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        if (ptr.hovering) {
          const dx = p.x - ptr.x;
          const dy = p.y - ptr.y;
          const distSq = dx * dx + dy * dy;

          if (distSq < scatterRadiusSq) {
            const dist = Math.sqrt(distSq) || 0.001;
            const falloff = 1 - dist / scatterRadius;
            const push = falloff * (reducedMotionRef.current ? 3.5 : 8.5);

            p.vx += (dx / dist) * push + ptr.vx * falloff * 0.22 + (Math.random() - 0.5) * 0.9;
            p.vy += (dy / dist) * push + ptr.vy * falloff * 0.22 + (Math.random() - 0.5) * 0.9;
            p.settled = false;
          }
        }

        if (!p.settled) {
          const spring = ptr.hovering ? 0.045 : 0.085;
          p.vx += (p.homeX - p.x) * spring;
          p.vy += (p.homeY - p.y) * spring;

          p.vx *= 0.84;
          p.vy *= 0.84;

          p.x += p.vx;
          p.y += p.vy;

          const homeDistSq =
            (p.x - p.homeX) * (p.x - p.homeX) + (p.y - p.homeY) * (p.y - p.homeY);
          const speedSq = p.vx * p.vx + p.vy * p.vy;

          if (!ptr.hovering && homeDistSq < 0.35 && speedSq < 0.04) {
            p.x = p.homeX;
            p.y = p.homeY;
            p.vx = 0;
            p.vy = 0;
            p.settled = true;
          } else {
            activeCount++;
          }
        }
      }

      ptr.vx *= 0.7;
      ptr.vy *= 0.7;

      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(bp, 0, 0);

      if (activeCount > 0) {
        ctx.save();
        ctx.scale(dpr, dpr);

        ctx.globalCompositeOperation = "destination-out";
        ctx.fillStyle = "#000";
        ctx.beginPath();
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          if (p.settled) continue;
          const distFromHome = Math.hypot(p.x - p.homeX, p.y - p.homeY);
          if (distFromHome > 1.8) {
            const eraseR = 3.5;
            ctx.moveTo(p.homeX + eraseR, p.homeY);
            ctx.arc(p.homeX, p.homeY, eraseR, 0, Math.PI * 2);
          }
        }
        ctx.fill();

        ctx.globalCompositeOperation = "source-over";
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          if (p.settled) continue;
          const distFromHome = Math.hypot(p.x - p.homeX, p.y - p.homeY);
          if (distFromHome <= 1.2) continue;

          const boost = p.isAccent ? 28 : 0;
          const r = Math.min(255, p.r + boost);
          const g = Math.min(255, p.g + boost);
          const b = Math.min(255, p.b + boost);
          const alpha = Math.min(0.95, 0.55 + distFromHome * 0.015);

          ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`;
          ctx.fillRect(p.x - p.size * 0.5, p.y - p.size * 0.5, p.size, p.size);
        }

        ctx.restore();
      }

      if (ptr.hovering || activeCount > 0) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        rafRef.current = null;
      }
    };

    renderFrameRef.current = step;
  }, []);

  const ensureLoop = () => {
    if (rafRef.current === null) {
      rafRef.current = requestAnimationFrame(renderFrameRef.current);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const rect = wrap.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const p = pointerRef.current;
    p.hovering = true;
    setHasInteracted(true);

    if (!p.hasLast) {
      p.x = x;
      p.y = y;
      p.vx = 0;
      p.vy = 0;
      p.hasLast = true;
    } else {
      p.vx = Math.max(-24, Math.min(24, x - p.x));
      p.vy = Math.max(-24, Math.min(24, y - p.y));
      p.x = x;
      p.y = y;
    }

    ensureLoop();
  };

  const handlePointerLeave = () => {
    pointerRef.current.hovering = false;
    pointerRef.current.hasLast = false;
    pointerRef.current.vx = 0;
    pointerRef.current.vy = 0;
    ensureLoop();
  };

  return (
    <div
      ref={wrapRef}
      className={`hero-photo-wrap blueprint-wrap ${className}`}
      onPointerEnter={handlePointerMove}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onPointerCancel={handlePointerLeave}
      aria-label={`${alt} — move cursor over the Spider-Man blueprint to reveal photo`}
    >
      <img
        src={src}
        alt={alt}
        className="hero-photo"
        draggable={false}
      />

      <canvas
        ref={canvasRef}
        className={`blueprint-canvas ${isReady ? "ready" : ""}`}
      />

      <div className="hero-photo-border" />

      <span
        className={`blueprint-hint ${hasInteracted ? "hidden" : ""}`}
        aria-hidden="true"
      >
        Hover to reveal
      </span>
    </div>
  );
}
