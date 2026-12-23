"use client";

import { useEffect, useRef } from "react";

// Landmass clusters (lat, lon, radiusLat, radiusLon) for dotted continents
const LAND_REGIONS = [
  // North America & Greenland
  [56, -108, 13, 25],
  [41, -98, 13, 22],
  [24, -102, 10, 9],
  [64, -148, 7, 15],
  [72, -42, 8, 15],
  // South America
  [-4, -60, 14, 15],
  [-22, -59, 14, 11],
  [-42, -68, 12, 6],
  // Europe
  [50, 12, 10, 18],
  [62, 18, 8, 12],
  [42, -3, 6, 8],
  // Africa
  [18, 12, 14, 22],
  [-4, 24, 15, 13],
  [-24, 24, 11, 9],
  // Asia & Middle East
  [58, 88, 14, 48],
  [36, 98, 15, 28],
  [21, 79, 12, 9],
  [24, 46, 10, 12],
  [13, 104, 10, 10],
  [36, 138, 6, 5],
  // Australia
  [-25, 134, 10, 18],
];

// Highlighted market hubs with callout tags
const BEACONS = [
  { lat: 37.7, lon: -122.4, tag: "Tech", accent: "amber" },
  { lat: 40.7, lon: -74.0, tag: "Finance", accent: "ice" },
  { lat: 51.5, lon: -0.1, tag: "Product", accent: "ice" },
  { lat: 12.9, lon: 77.6, tag: "AI & Cloud", accent: "amber" },
  { lat: 35.7, lon: 139.7, tag: "Robotics", accent: "ice" },
  { lat: -33.8, lon: 151.2, tag: "Health", accent: "amber" },
];

function isLand(lat, lon) {
  for (let i = 0; i < LAND_REGIONS.length; i++) {
    const [cLat, cLon, rLat, rLon] = LAND_REGIONS[i];
    const dLat = (lat - cLat) / rLat;
    const dLon = (lon - cLon) / rLon;
    if (dLat * dLat + dLon * dLon <= 1) return true;
  }
  return false;
}

function toVec(latDeg, lonDeg) {
  const lat = (latDeg * Math.PI) / 180;
  const lon = (lonDeg * Math.PI) / 180;
  return {
    x: Math.cos(lat) * Math.sin(lon),
    y: Math.sin(lat),
    z: Math.cos(lat) * Math.cos(lon),
  };
}

function drawPill(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export default function IndustryGlobe() {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId = null;
    let isVisible = true;
    let width = 0;
    let height = 0;
    let rotY = -0.65;
    let velocity = 0.0022;
    let isDragging = false;
    let lastX = 0;
    let tick = 0;

    const TILT = 0.26;
    const COS_TILT = Math.cos(TILT);
    const SIN_TILT = Math.sin(TILT);

    // Precompute dense continent dots
    const landDots = [];
    for (let lat = -58; lat <= 74; lat += 3.6) {
      const cosLat = Math.max(0.24, Math.cos((lat * Math.PI) / 180));
      const lonStep = 3.8 / cosLat;
      for (let lon = -180; lon < 180; lon += lonStep) {
        if (isLand(lat, lon)) {
          landDots.push(toVec(lat, lon));
        }
      }
    }

    const beaconPts = BEACONS.map((b, i) => ({
      ...b,
      vec: toVec(b.lat, b.lon),
      phase: i * 1.1,
    }));

    const project = (v, cx, cy, r, cosR, sinR) => {
      const x1 = v.x * cosR + v.z * sinR;
      const z1 = -v.x * sinR + v.z * cosR;
      const y2 = v.y * COS_TILT - z1 * SIN_TILT;
      const z2 = v.y * SIN_TILT + z1 * COS_TILT;
      return {
        x: cx + x1 * r,
        y: cy - y2 * r,
        z: z2,
      };
    };

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const render = () => {
      if (!isVisible) {
        animId = null;
        return;
      }

      ctx.clearRect(0, 0, width, height);

      // Sized so the dome + rim + callout tags stay cleanly inside the canvas
      const cx = width * 0.54;
      const r = Math.min(width * 0.5, height * 0.68);
      const cy = height + r * 0.16;

      const cosR = Math.cos(rotY);
      const sinR = Math.sin(rotY);

      // Soft outer atmospheric glow along the curved horizon
      const halo = ctx.createRadialGradient(cx, cy, r * 0.96, cx, cy, r * 1.13);
      halo.addColorStop(0, "rgba(255, 255, 255, 0.26)");
      halo.addColorStop(0.35, "rgba(180, 210, 255, 0.1)");
      halo.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 1.13, Math.PI, Math.PI * 2);
      ctx.fill();

      // Deep dark sphere fill
      const sphereGrad = ctx.createRadialGradient(
        cx - r * 0.25,
        cy - r * 0.75,
        r * 0.05,
        cx,
        cy,
        r
      );
      sphereGrad.addColorStop(0, "#1A1E28");
      sphereGrad.addColorStop(0.55, "#0C0E13");
      sphereGrad.addColorStop(1, "#060709");
      ctx.fillStyle = sphereGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();

      // Crisp specular rim stroke along top arc
      const rimStroke = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy - r);
      rimStroke.addColorStop(0, "rgba(255, 255, 255, 0.04)");
      rimStroke.addColorStop(0.5, "rgba(255, 255, 255, 0.65)");
      rimStroke.addColorStop(1, "rgba(255, 255, 255, 0.06)");
      ctx.strokeStyle = rimStroke;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.arc(cx, cy, r - 0.5, Math.PI * 1.04, Math.PI * 1.96);
      ctx.stroke();

      // Dotted continent points clipped cleanly inside the sphere
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, r - 1.5, 0, Math.PI * 2);
      ctx.clip();

      for (let i = 0; i < landDots.length; i++) {
        const p = project(landDots[i], cx, cy, r, cosR, sinR);
        if (p.z > 0.02) {
          if (p.y < 14 || p.y > height + 4) continue;
          const alpha = 0.2 + p.z * 0.68;
          ctx.fillStyle = `rgba(125, 195, 255, ${alpha})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 1.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();

      // Highlighted glowing points + floating callout tags
      const projected = beaconPts
        .map((b) => ({ ...b, p: project(b.vec, cx, cy, r, cosR, sinR) }))
        .sort((a, b) => a.p.z - b.p.z);

      for (let i = 0; i < projected.length; i++) {
        const b = projected[i];
        const { x, y, z } = b.p;
        if (z <= 0.08 || y < 26 || y > height) continue;

        const pulse = 0.5 + 0.5 * Math.sin(tick * 0.05 + b.phase);
        const isAmber = b.accent === "amber";

        const glow = ctx.createRadialGradient(x, y, 0.5, x, y, 10 + pulse * 4);
        if (isAmber) {
          glow.addColorStop(0, `rgba(251, 191, 36, ${0.85 * z})`);
          glow.addColorStop(0.45, `rgba(245, 158, 11, ${0.32 * z})`);
          glow.addColorStop(1, "rgba(245, 158, 11, 0)");
        } else {
          glow.addColorStop(0, `rgba(96, 165, 250, ${0.9 * z})`);
          glow.addColorStop(0.45, `rgba(59, 130, 246, ${0.35 * z})`);
          glow.addColorStop(1, "rgba(59, 130, 246, 0)");
        }
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(x, y, 10 + pulse * 4, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = isAmber ? "#fde68a" : "#bfdbfe";
        ctx.beginPath();
        ctx.arc(x, y, 2.2, 0, Math.PI * 2);
        ctx.fill();

        // Callout pill when facing toward the viewer
        if (z > 0.35 && y > 34 && y < height - 18) {
          const alpha = Math.min(1, (z - 0.35) / 0.38);
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.font =
            '600 10px ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
          const textW = ctx.measureText(b.tag).width;
          const pillW = textW + 20;
          const pillH = 19;
          const pillX = Math.max(10, Math.min(width - pillW - 10, x - pillW / 2));
          const pillY = y - 24;

          drawPill(ctx, pillX, pillY, pillW, pillH, 6);
          ctx.fillStyle = "rgba(17, 17, 20, 0.92)";
          ctx.fill();
          ctx.strokeStyle = "rgba(255, 255, 255, 0.14)";
          ctx.lineWidth = 1;
          ctx.stroke();

          ctx.fillStyle = isAmber ? "#fbbf24" : "#60a5fa";
          ctx.beginPath();
          ctx.arc(pillX + 8, pillY + pillH / 2, 2.1, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = "#F4F4F5";
          ctx.textBaseline = "middle";
          ctx.fillText(b.tag, pillX + 14, pillY + pillH / 2 + 0.5);
          ctx.restore();
        }
      }

      if (!isDragging) {
        rotY += velocity;
        velocity += (0.0022 - velocity) * 0.04;
      }

      tick += 1;
      animId = requestAnimationFrame(render);
    };

    const startLoop = () => {
      if (animId === null && isVisible) {
        animId = requestAnimationFrame(render);
      }
    };

    const stopLoop = () => {
      if (animId !== null) {
        cancelAnimationFrame(animId);
        animId = null;
      }
    };

    const onPointerDown = (e) => {
      isDragging = true;
      lastX = e.clientX;
      canvas.setPointerCapture?.(e.pointerId);
    };

    const onPointerMove = (e) => {
      if (!isDragging) return;
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      rotY += dx * 0.006;
      velocity = dx * 0.0022;
    };

    const onPointerUp = (e) => {
      isDragging = false;
      canvas.releasePointerCapture?.(e.pointerId);
    };

    resize();

    const io = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible) startLoop();
        else stopLoop();
      },
      { threshold: 0 }
    );
    io.observe(wrap);

    const ro = new ResizeObserver(resize);
    ro.observe(wrap);

    canvas.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);

    startLoop();

    return () => {
      stopLoop();
      io.disconnect();
      ro.disconnect();
      canvas.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
    };
  }, []);

  return (
    <div ref={wrapRef} className="relative h-72 w-full overflow-hidden select-none">
      <canvas
        ref={canvasRef}
        style={{ touchAction: "pan-y" }}
        className="block h-full w-full cursor-grab active:cursor-grabbing"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[#141416] to-transparent"
      />
    </div>
  );
}