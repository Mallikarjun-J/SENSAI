"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  CheckCircle2,
  Circle,
  Target,
  BookMarked,
  BookOpen,
  Play,
  ExternalLink,
} from "lucide-react";
import { ROADMAP_NODES } from "../constants";

/** Interactive Career Roadmap Preview inside White Hero Frame */
export default function RoadmapShowcase() {
  const canvasRef = useRef(null);
  const nodeRefs = useRef({});
  const [connectors, setConnectors] = useState(null);
  const [selectedId, setSelectedId] = useState("p1s1");
  const [completedMap, setCompletedMap] = useState(() => {
    const initial = {};
    Object.values(ROADMAP_NODES).forEach((n) => {
      initial[n.id] = n.done;
    });
    return initial;
  });

  const measureConnectors = () => {
    const container = canvasRef.current;
    if (!container) return;
    const base = container.getBoundingClientRect();
    if (!base.width || !base.height) return;

    const getPorts = (id) => {
      const el = nodeRefs.current[id];
      if (!el) return null;
      const r = el.getBoundingClientRect();
      return {
        left: { x: r.left - base.left, y: r.top - base.top + r.height / 2 },
        right: { x: r.right - base.left, y: r.top - base.top + r.height / 2 },
        top: { x: r.left - base.left + r.width / 2, y: r.top - base.top },
        bottom: { x: r.left - base.left + r.width / 2, y: r.bottom - base.top },
      };
    };

    const p1 = getPorts("p1");
    const p2 = getPorts("p2");
    const s1 = getPorts("p1s1");
    const s2 = getPorts("p1s2");
    const s3 = getPorts("p1s3");
    const s4 = getPorts("p1s4");
    const b1 = getPorts("p2s1");
    const b2 = getPorts("p2s2");
    const b3 = getPorts("p2s3");
    const b4 = getPorts("p2s4");

    if (!p1 || !p2 || !s1 || !s2 || !s3 || !s4 || !b1 || !b2 || !b3 || !b4) return;

    const makeBranch = (start, end, dir) => {
      const dx = Math.abs(end.x - start.x) * 0.55;
      const c1x = dir === "left" ? start.x - dx : start.x + dx;
      const c2x = dir === "left" ? end.x + dx : end.x - dx;
      return {
        d: `M ${start.x.toFixed(1)} ${start.y.toFixed(1)} C ${c1x.toFixed(1)} ${start.y.toFixed(1)}, ${c2x.toFixed(1)} ${end.y.toFixed(1)}, ${end.x.toFixed(1)} ${end.y.toFixed(1)}`,
        start,
        end,
      };
    };

    setConnectors({
      width: base.width,
      height: base.height,
      trunk: {
        d: `M ${p1.bottom.x.toFixed(1)} ${p1.bottom.y.toFixed(1)} L ${p2.top.x.toFixed(1)} ${p2.top.y.toFixed(1)}`,
        start: p1.bottom,
        end: p2.top,
      },
      branches: [
        makeBranch(p1.left, s1.right, "left"),
        makeBranch(p1.left, s2.right, "left"),
        makeBranch(p1.right, s3.left, "right"),
        makeBranch(p1.right, s4.left, "right"),
        makeBranch(p2.left, b1.right, "left"),
        makeBranch(p2.left, b2.right, "left"),
        makeBranch(p2.right, b3.left, "right"),
        makeBranch(p2.right, b4.left, "right"),
      ],
    });
  };

  useLayoutEffect(() => {
    measureConnectors();
    const ro = new ResizeObserver(measureConnectors);
    if (canvasRef.current) ro.observe(canvasRef.current);
    const t = setTimeout(measureConnectors, 260);
    return () => {
      ro.disconnect();
      clearTimeout(t);
    };
  }, []);

  const selectedNode = ROADMAP_NODES[selectedId] || ROADMAP_NODES.p1s1;
  const isSelectedDone = !!completedMap[selectedNode.id];
  const doneCount = Object.values(completedMap).filter(Boolean).length;
  const totalCount = Object.keys(completedMap).length;
  const pct = Math.round((doneCount / totalCount) * 100);

  const renderStepCard = (id, num) => {
    const node = ROADMAP_NODES[id];
    const done = !!completedMap[id];
    const active = selectedId === id;

    return (
      <motion.button
        key={id}
        type="button"
        ref={(el) => {
          nodeRefs.current[id] = el;
        }}
        whileHover={{ y: -2, scale: 1.015 }}
        whileTap={{ scale: 0.99 }}
        onClick={() => setSelectedId(id)}
        className={`w-full rounded-xl border p-2.5 text-left transition-all cursor-pointer ${
          active
            ? "border-neutral-900 bg-white shadow-md ring-1 ring-neutral-900"
            : done
            ? "border-emerald-300 bg-emerald-50/70 hover:border-emerald-500"
            : "border-neutral-200 bg-white hover:border-neutral-400"
        }`}
      >
        <div className="flex items-center justify-between text-[9px]">
          <span
            className={`font-semibold uppercase tracking-wider ${
              done ? "text-emerald-700" : "text-neutral-500"
            }`}
          >
            Step {num}
          </span>
          {done ? (
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
          ) : (
            <span className="flex h-4 w-4 items-center justify-center rounded-full border border-neutral-300 bg-neutral-100 text-[9px] font-bold text-neutral-700">
              {num}
            </span>
          )}
        </div>
        <p className="mt-1.5 text-[11px] font-medium leading-snug text-neutral-900">
          {node.title}
        </p>
      </motion.button>
    );
  };

  return (
    <motion.div
      key="roadmap"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.2 }}
      className="space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 pb-3">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1 text-[11px] text-neutral-500">
            <ArrowLeft className="h-3 w-3" /> Back
          </span>
          <div>
            <h3 className="text-sm font-bold text-neutral-900 sm:text-base">
              Custom Career Roadmap
            </h3>
            <p className="text-[10px] text-neutral-500">
              {doneCount} / {totalCount} steps · {pct}% complete · click any node to inspect
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="h-1.5 w-24 overflow-hidden rounded-full bg-neutral-200">
            <motion.div
              className="h-full rounded-full bg-neutral-900"
              animate={{ width: `${pct}%` }}
              transition={{ duration: 0.4 }}
            />
          </div>
          <span className="font-mono text-[11px] font-semibold text-neutral-900">
            {pct}%
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-12">
        <div
          ref={canvasRef}
          className="relative overflow-hidden rounded-xl border border-neutral-200 bg-neutral-50 p-3 sm:p-5 lg:col-span-8"
          style={{
            backgroundImage: "radial-gradient(rgba(15,23,42,0.12) 1px, transparent 1px)",
            backgroundSize: "18px 18px",
          }}
        >
          {connectors && (
            <svg
              aria-hidden
              viewBox={`0 0 ${connectors.width} ${connectors.height}`}
              className="pointer-events-none absolute inset-0 hidden h-full w-full sm:block"
            >
              <path
                d={connectors.trunk.d}
                stroke="#94a3b8"
                strokeWidth="2"
                strokeDasharray="6 6"
                fill="none"
              />
              <circle r="3.5" fill="#111827">
                <animateMotion dur="2.6s" repeatCount="indefinite" path={connectors.trunk.d} />
              </circle>
              <circle
                cx={connectors.trunk.start.x}
                cy={connectors.trunk.start.y}
                r="3.5"
                fill="#111827"
                stroke="#ffffff"
                strokeWidth="1.5"
              />
              <circle
                cx={connectors.trunk.end.x}
                cy={connectors.trunk.end.y}
                r="3.5"
                fill="#111827"
                stroke="#ffffff"
                strokeWidth="1.5"
              />

              {connectors.branches.map((b, idx) => (
                <g key={idx}>
                  <path d={b.d} stroke="#cbd5e1" strokeWidth="2" fill="none" />
                  <circle r="2.8" fill="#111827">
                    <animateMotion
                      dur={`${2.1 + (idx % 3) * 0.35}s`}
                      repeatCount="indefinite"
                      path={b.d}
                    />
                  </circle>
                  <circle
                    cx={b.start.x}
                    cy={b.start.y}
                    r="3.2"
                    fill="#111827"
                    stroke="#ffffff"
                    strokeWidth="1.2"
                  />
                  <circle
                    cx={b.end.x}
                    cy={b.end.y}
                    r="3.2"
                    fill="#111827"
                    stroke="#ffffff"
                    strokeWidth="1.2"
                  />
                </g>
              ))}
            </svg>
          )}

          <div className="relative z-10 space-y-6 sm:space-y-9">
            <div className="grid grid-cols-1 items-center gap-3 sm:grid-cols-3 sm:gap-4 xl:gap-6">
              <div className="space-y-2.5 sm:space-y-3">
                {renderStepCard("p1s1", 1)}
                {renderStepCard("p1s2", 2)}
              </div>

              <div
                ref={(el) => {
                  nodeRefs.current.p1 = el;
                }}
                className="order-first rounded-2xl border-2 border-neutral-900 bg-white p-3 shadow-sm sm:order-none sm:p-3.5"
              >
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-neutral-900 text-white">
                    <Target className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[9px] font-semibold uppercase tracking-wider text-neutral-500">
                      Phase 1
                    </p>
                    <p className="truncate text-xs font-bold text-neutral-900">Foundation</p>
                  </div>
                </div>
              </div>

              <div className="space-y-2.5 sm:space-y-3">
                {renderStepCard("p1s3", 3)}
                {renderStepCard("p1s4", 4)}
              </div>
            </div>

            <div className="grid grid-cols-1 items-center gap-3 sm:grid-cols-3 sm:gap-4 xl:gap-6">
              <div className="space-y-2.5 sm:space-y-3">
                {renderStepCard("p2s1", 1)}
                {renderStepCard("p2s2", 2)}
              </div>

              <div
                ref={(el) => {
                  nodeRefs.current.p2 = el;
                }}
                className="order-first rounded-2xl border-2 border-neutral-900 bg-white p-3 shadow-sm sm:order-none sm:p-3.5"
              >
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-neutral-900 text-white">
                    <Target className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[9px] font-semibold uppercase tracking-wider text-neutral-500">
                      Phase 2
                    </p>
                    <p className="text-xs font-bold leading-tight text-neutral-900">
                      Growth &amp; Mastery
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-2.5 sm:space-y-3">
                {renderStepCard("p2s3", 3)}
                {renderStepCard("p2s4", 4)}
              </div>
            </div>
          </div>
        </div>

        <div className="flex min-w-0 flex-col justify-between rounded-xl border border-neutral-200 bg-neutral-50 p-3.5 sm:p-4 lg:col-span-4">
          <AnimatePresence mode="wait">
            <motion.div
              key={selectedNode.id}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.18 }}
              className="space-y-3.5"
            >
              <div className="flex items-start justify-between gap-2 border-b border-neutral-200 pb-3">
                <div className="min-w-0">
                  <p className="text-[9px] font-semibold uppercase tracking-wider text-neutral-500">
                    {selectedNode.stepLabel}
                  </p>
                  <h4 className="mt-0.5 text-sm font-bold leading-snug text-neutral-900">
                    {selectedNode.title}
                  </h4>
                </div>
                <span className="rounded-md border border-neutral-200 bg-white px-1.5 py-0.5 text-[9px] font-medium text-neutral-600">
                  Selected
                </span>
              </div>

              <button
                type="button"
                onClick={() =>
                  setCompletedMap((prev) => ({
                    ...prev,
                    [selectedNode.id]: !prev[selectedNode.id],
                  }))
                }
                className={`flex w-full items-center justify-center gap-1.5 rounded-lg border py-2 text-[11px] font-semibold transition-all cursor-pointer ${
                  isSelectedDone
                    ? "border-emerald-300 bg-emerald-50 text-emerald-700"
                    : "border-neutral-300 bg-white text-neutral-800 hover:bg-neutral-100"
                }`}
              >
                {isSelectedDone ? (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Completed - click to undo</span>
                  </>
                ) : (
                  <>
                    <Circle className="h-3.5 w-3.5" />
                    <span>Mark as Complete</span>
                  </>
                )}
              </button>

              <div>
                <div className="mb-1.5 flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-wider text-neutral-500">
                  <BookMarked className="h-3 w-3 text-neutral-700" /> Must Learn
                </div>
                <ul className="space-y-1.5 text-[11px] text-neutral-700">
                  {selectedNode.topics.map((topic) => (
                    <li key={topic} className="flex items-start gap-2">
                      <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-neutral-900" />
                      <span className="leading-snug">{topic}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-2 border-t border-neutral-200 pt-2.5">
                <div className="flex items-center gap-1.5 text-[9px] font-semibold uppercase tracking-wider text-neutral-500">
                  <BookOpen className="h-3 w-3" /> Summary
                </div>
                <p className="text-[11px] leading-relaxed text-neutral-600">
                  {selectedNode.phase}: {selectedNode.title}
                </p>

                <div className="flex items-center justify-between gap-2 rounded-lg border border-neutral-200 bg-white p-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <div className="flex h-7 w-9 shrink-0 items-center justify-center rounded bg-red-50 text-red-600">
                      <Play className="h-3 w-3 fill-current" />
                    </div>
                    <p className="truncate text-[10px] font-medium text-neutral-800">
                      {selectedNode.video}
                    </p>
                  </div>
                  <ExternalLink className="h-3 w-3 shrink-0 text-neutral-400" />
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
}
