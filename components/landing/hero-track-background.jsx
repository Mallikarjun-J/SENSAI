"use client";

import { useEffect, useRef } from "react";

/** Paired Diagonal Dotted Tracks + Golden Beams that Explode on Any Tagged Shape */
export default function HeroTrackBackground({ sectionRef }) {
  const bgCanvasRef = useRef(null);
  const fxCanvasRef = useRef(null);

  useEffect(() => {
    const bgCanvas = bgCanvasRef.current;
    const fxCanvas = fxCanvasRef.current;
    const section = sectionRef.current;
    if (!bgCanvas || !fxCanvas || !section) return;

    const bgCtx = bgCanvas.getContext("2d");
    const fxCtx = fxCanvas.getContext("2d");
    if (!bgCtx || !fxCtx) return;

    let animId = null;
    let isVisible = true;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let colliders = [];

    const trackSpacing = 380;
    const laneWidth = 75;
    const sparks = [];
    const rings = [];

    const measureColliders = () => {
      const sRect = section.getBoundingClientRect();
      const nodes = section.querySelectorAll("[data-beam-collider]");
      const boxes = [];

      nodes.forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) {
          boxes.push({
            left: r.left - sRect.left,
            right: r.right - sRect.left,
            top: r.top - sRect.top,
            bottom: r.bottom - sRect.top,
          });
        }
      });

      colliders = boxes;
    };

    const resize = () => {
      const rect = section.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);

      [bgCanvas, fxCanvas].forEach((c) => {
        c.width = Math.floor(width * dpr);
        c.height = Math.floor(height * dpr);
      });

      bgCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      measureColliders();
    };

    const createBlast = (x, y, edge = "top") => {
      rings.push({ x, y, r: 2, maxR: 18, alpha: 0.9 });

      const count = 14;
      for (let i = 0; i < count; i++) {
        const angle =
          edge === "left"
            ? Math.PI * 0.65 + Math.random() * (Math.PI * 0.9)
            : Math.PI + 0.15 + Math.random() * (Math.PI - 0.3);
        const speed = 0.9 + Math.random() * 2.4;

        sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          decay: 0.018 + Math.random() * 0.016,
          size: 1.4 + Math.random() * 1.4,
          color: i % 3 === 0 ? "#fde68a" : "#fbbf24",
        });
      }
    };

    // Exact segment vs AABB intersection so beams never skip past thin buttons
    const findFirstHit = (x0, y0, x1, y1) => {
      const dx = x1 - x0;
      const dy = y1 - y0;
      if (dx === 0 && dy === 0) return null;

      let closest = null;

      for (let i = 0; i < colliders.length; i++) {
        const b = colliders[i];

        if (x0 > b.left && x0 < b.right && y0 > b.top && y0 < b.bottom) continue;

        const tx1 = (b.left - x0) / dx;
        const tx2 = (b.right - x0) / dx;
        const tminX = Math.min(tx1, tx2);
        const tmaxX = Math.max(tx1, tx2);

        const ty1 = (b.top - y0) / dy;
        const ty2 = (b.bottom - y0) / dy;
        const tminY = Math.min(ty1, ty2);
        const tmaxY = Math.max(ty1, ty2);

        const tEnter = Math.max(tminX, tminY);
        const tExit = Math.min(tmaxX, tmaxY);

        if (tExit >= Math.max(0, tEnter) && tEnter >= 0 && tEnter <= 1) {
          if (!closest || tEnter < closest.t) {
            closest = {
              t: tEnter,
              x: x0 + dx * tEnter,
              y: y0 + dy * tEnter,
              edge: tminX > tminY ? "left" : "top",
            };
          }
        }
      }

      return closest;
    };

    const makeBeam = (delayOffset) => {
      const beam = {
        startX: 0,
        x: 0,
        y: 0,
        speed: 1.15,
        length: 42,
        reset(initialOffset = 0) {
          const trackCount = Math.max(1, Math.ceil((width + height) / trackSpacing));
          const randomTrack = Math.floor(Math.random() * trackCount);
          const laneOffset = [0, laneWidth / 2, laneWidth][Math.floor(Math.random() * 3)];

          this.startX = -height + randomTrack * trackSpacing + laneOffset;
          this.y = -40 - initialOffset;
          this.x = this.startX + this.y;
          this.speed = 1.05 + Math.random() * 0.45;
          this.length = 42;
        },
        update() {
          const prevX = this.x;
          const prevY = this.y;
          const nextY = this.y + this.speed;
          const nextX = this.startX + nextY;

          const hit = findFirstHit(prevX, prevY, nextX, nextY);
          if (hit) {
            createBlast(hit.x, hit.y, hit.edge);
            this.reset(Math.random() * 240);
            return;
          }

          this.x = nextX;
          this.y = nextY;

          const bottomEdge = height - 4;
          if (this.y >= bottomEdge) {
            createBlast(this.x, bottomEdge, "top");
            this.reset(Math.random() * 240);
          }
        },
        draw() {
          const tailX = this.x - this.length;
          const tailY = this.y - this.length;

          const grad = bgCtx.createLinearGradient(this.x, this.y, tailX, tailY);
          grad.addColorStop(0, "#f59e0b");
          grad.addColorStop(0.6, "rgba(245, 158, 11, 0.35)");
          grad.addColorStop(1, "rgba(245, 158, 11, 0)");

          bgCtx.save();
          bgCtx.strokeStyle = grad;
          bgCtx.lineWidth = 1.6;
          bgCtx.lineCap = "round";
          bgCtx.beginPath();
          bgCtx.moveTo(this.x, this.y);
          bgCtx.lineTo(tailX, tailY);
          bgCtx.stroke();
          bgCtx.restore();
        },
      };
      beam.reset(delayOffset);
      return beam;
    };

    resize();
    const beams = [
      makeBeam(0),
      makeBeam(180),
      makeBeam(360),
      makeBeam(540),
      makeBeam(720),
    ];

    const drawBackground = () => {
      bgCtx.fillStyle = "#161616";
      bgCtx.fillRect(0, 0, width, height);

      bgCtx.save();
      bgCtx.fillStyle = "rgba(0, 0, 0, 0.24)";
      bgCtx.beginPath();
      bgCtx.moveTo(width * 0.14, 0);
      bgCtx.lineTo(width * 0.3, 0);
      bgCtx.lineTo(width * 0.3 + height, height);
      bgCtx.lineTo(width * 0.14 + height, height);
      bgCtx.closePath();
      bgCtx.fill();

      bgCtx.beginPath();
      bgCtx.moveTo(width * 0.5, 0);
      bgCtx.lineTo(width * 0.68, 0);
      bgCtx.lineTo(width * 0.68 + height, height);
      bgCtx.lineTo(width * 0.5 + height, height);
      bgCtx.closePath();
      bgCtx.fill();
      bgCtx.restore();

      bgCtx.save();
      bgCtx.lineWidth = 1.2;
      bgCtx.setLineDash([2, 6]);
      for (let startX = -height; startX < width + height; startX += trackSpacing) {
        bgCtx.strokeStyle = "rgba(255, 255, 255, 0.055)";
        bgCtx.beginPath();
        bgCtx.moveTo(startX, 0);
        bgCtx.lineTo(startX + height, height);
        bgCtx.stroke();

        bgCtx.strokeStyle = "rgba(255, 255, 255, 0.13)";
        bgCtx.beginPath();
        bgCtx.moveTo(startX + laneWidth, 0);
        bgCtx.lineTo(startX + laneWidth + height, height);
        bgCtx.stroke();
      }
      bgCtx.restore();
    };

    const animate = () => {
      if (!isVisible) {
        animId = null;
        return;
      }

      drawBackground();
      fxCtx.clearRect(0, 0, width, height);

      for (let i = 0; i < beams.length; i++) {
        beams[i].update();
        beams[i].draw();
      }

      for (let i = rings.length - 1; i >= 0; i--) {
        const ring = rings[i];
        ring.r += 1.1;
        ring.alpha -= 0.055;
        if (ring.alpha <= 0) {
          rings.splice(i, 1);
        } else {
          fxCtx.save();
          fxCtx.globalAlpha = ring.alpha;
          fxCtx.strokeStyle = "#fbbf24";
          fxCtx.lineWidth = 1.4;
          fxCtx.beginPath();
          fxCtx.arc(ring.x, ring.y, ring.r, 0, Math.PI * 2);
          fxCtx.stroke();
          fxCtx.restore();
        }
      }

      for (let i = sparks.length - 1; i >= 0; i--) {
        const p = sparks[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.06;
        p.alpha -= p.decay;

        if (p.alpha <= 0) {
          sparks.splice(i, 1);
        } else {
          fxCtx.save();
          fxCtx.globalAlpha = p.alpha;
          fxCtx.fillStyle = p.color;
          fxCtx.shadowColor = "#f59e0b";
          fxCtx.shadowBlur = 6;
          fxCtx.beginPath();
          fxCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          fxCtx.fill();
          fxCtx.restore();
        }
      }

      animId = requestAnimationFrame(animate);
    };

    const startLoop = () => {
      if (animId === null && isVisible) {
        animId = requestAnimationFrame(animate);
      }
    };

    const ro = new ResizeObserver(resize);
    ro.observe(section);
    window.addEventListener("resize", resize);

    // Pause hero canvas loop when scrolled out of view so lower sections scroll smoothly
    const io = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
        if (isVisible) startLoop();
      },
      { threshold: 0 }
    );
    io.observe(section);

    // Re-measure colliders once after hero entrance transform settles
    const settleTimer = setTimeout(measureColliders, 1050);

    startLoop();

    return () => {
      if (animId !== null) cancelAnimationFrame(animId);
      clearTimeout(settleTimer);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("resize", resize);
    };
  }, [sectionRef]);

  return (
    <>
      <canvas
        ref={bgCanvasRef}
        aria-hidden
        className="pointer-events-none absolute inset-0 z-0 h-full w-full"
      />
      <canvas
        ref={fxCanvasRef}
        aria-hidden
        className="pointer-events-none absolute inset-0 z-20 h-full w-full"
      />
    </>
  );
}