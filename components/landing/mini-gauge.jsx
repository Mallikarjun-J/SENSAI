"use client";

import { motion } from "framer-motion";

/** Animated Half-Circle Speedometer Gauge */
export default function MiniGauge({ score = 88, light = true }) {
  const cx = 110;
  const cy = 96;
  const r = 68;
  const T = Math.PI * r;
  const arc = `M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`;
  const zones = [
    { color: "#ef4444", from: 0, to: 0.495 },
    { color: "#f97316", from: 0.495, to: 0.695 },
    { color: "#a3e635", from: 0.695, to: 0.845 },
    { color: "#22c55e", from: 0.845, to: 1.0 },
  ];
  const theta = ((180 - score * 1.8) * Math.PI) / 180;
  const nLen = 48;
  const nx = (cx + nLen * Math.cos(theta)).toFixed(1);
  const ny = (cy - nLen * Math.sin(theta)).toFixed(1);

  return (
    <svg viewBox="0 0 220 112" className="w-full max-w-[185px]">
      <path
        d={arc}
        fill="none"
        stroke={light ? "#e5e7eb" : "#1f222d"}
        strokeWidth="14"
        strokeLinecap="round"
      />
      {zones.map((z, i) => {
        const start = z.from * T;
        const len = (z.to - z.from) * T;
        return (
          <path
            key={i}
            d={arc}
            fill="none"
            stroke={z.color}
            strokeWidth="11"
            strokeDasharray={`${len.toFixed(1)} ${(T - len + 2).toFixed(1)}`}
            strokeDashoffset={`${(-start).toFixed(1)}`}
          />
        );
      })}
      <motion.line
        x1={cx}
        y1={cy}
        initial={{ x2: cx - nLen, y2: cy }}
        animate={{ x2: nx, y2: ny }}
        transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
        stroke={light ? "#111827" : "#ffffff"}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <circle cx={cx} cy={cy} r="4.5" fill={light ? "#111827" : "#ffffff"} />
    </svg>
  );
}
