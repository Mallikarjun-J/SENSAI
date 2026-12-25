"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  BackgroundVariant,
  useNodesState,
  useEdgesState,
  useReactFlow,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import CustomRoadmapNode from "./custom-roadmap-node";
import CustomEdge from "./custom-edge";
import NodeDetail from "./node-detail";

const nodeTypes = { customNode: CustomRoadmapNode };
const edgeTypes = { customEdge: CustomEdge };

const THEME = { primary: "#ffffff", secondary: "#ffffff" };

function RoadmapViewportController({ rawNodes, containerRef, userMovedRef }) {
  const { fitView } = useReactFlow();
  const focusNodeIds = useMemo(() => {
    const phase1 = rawNodes.find((n) => n.isPhase && n.phaseNumber === 1) ?? rawNodes.find((n) => n.isPhase);
    if (!phase1) return [];
    const ids = new Set([phase1.id]);
    for (const stepId of phase1.connections || []) {
      ids.add(stepId);
    }
    for (const n of rawNodes) {
      if (n.isStep && n.phaseNumber === phase1.phaseNumber) {
        ids.add(n.id);
      }
    }
    return [...ids].map((id) => ({ id }));
  }, [rawNodes]);

  const applyInitialFit = useCallback(
    (duration = 0) => {
      if (focusNodeIds.length > 0) {
        fitView({
          nodes: focusNodeIds,
          padding: 0.24,
          minZoom: 0.32,
          maxZoom: 1,
          duration,
        });
      } else {
        fitView({ padding: 0.15, minZoom: 0.2, maxZoom: 1, duration });
      }
    },
    [fitView, focusNodeIds]
  );

  useEffect(() => {
    const timer = setTimeout(() => applyInitialFit(0), 60);
    return () => clearTimeout(timer);
  }, [applyInitialFit]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    let lastWidth = el.getBoundingClientRect().width;
    let rafId = null;
    const ro = new ResizeObserver((entries) => {
      const nextWidth = entries[0]?.contentRect?.width ?? lastWidth;
      if (Math.abs(nextWidth - lastWidth) < 24) return;
      const majorResize = Math.abs(nextWidth - lastWidth) > 100;
      lastWidth = nextWidth;
      if (userMovedRef.current && !majorResize) return;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => applyInitialFit(0));
    });
    ro.observe(el);
    return () => {
      ro.disconnect();
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [containerRef, applyInitialFit, userMovedRef]);

  return null;
}

export default function RoadmapCanvas({ nodes: rawNodes, completedSteps, onToggleStep }) {
  const [selectedNode, setSelectedNode] = useState(null);
  const containerRef = useRef(null);
  const userMovedRef = useRef(false);

  const handleNodeClick = useCallback((node) => {
    setSelectedNode(node);
  }, []);

  const flowNodes = useMemo(
    () =>
      rawNodes.map((n) => ({
        id: n.id,
        type: "customNode",
        position: { x: n.x, y: n.y },
        data: { ...n, theme: THEME, onNodeClick: handleNodeClick, completedSteps },
        draggable: false,
      })),
    [rawNodes, handleNodeClick, completedSteps]
  );

  const flowEdges = useMemo(() => {
    const edges = [];
    rawNodes.forEach((n) => {
      if (n.isPhase) {
        const nextPhase = rawNodes.find(
          (p) => p.isPhase && p.phaseNumber === (n.phaseNumber ?? 0) + 1
        );
        if (nextPhase) {
          edges.push({
            id: `trunk-${n.id}-${nextPhase.id}`,
            source: n.id,
            target: nextPhase.id,
            sourceHandle: "bottom",
            type: "customEdge",
            data: { theme: THEME, isTrunk: true },
            animated: false,
          });
        }
        (n.connections || []).forEach((stepId) => {
          const step = rawNodes.find((s) => s.id === stepId);
          if (!step) return;
          edges.push({
            id: `branch-${n.id}-${stepId}`,
            source: n.id,
            target: stepId,
            sourceHandle: step.isLeft ? "left" : "right",
            type: "customEdge",
            data: { theme: THEME, isBranch: true, isLeftBranch: step.isLeft },
            animated: false,
          });
        });
      }
    });
    return edges;
  }, [rawNodes]);

  const [nodes, setNodes, onNodesChange] = useNodesState(flowNodes);
  const [edges, , onEdgesChange] = useEdgesState(flowEdges);

  // Re-sync ReactFlow internal state whenever completedSteps changes upstream
  useEffect(() => { setNodes(flowNodes); }, [flowNodes]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div ref={containerRef} className="w-full h-full relative">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onMoveStart={(event) => {
          if (event) userMovedRef.current = true;
        }}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        fitViewOptions={{ padding: 0.15 }}
        minZoom={0.1}
        maxZoom={2}
        proOptions={{ hideAttribution: true }}
        style={{ background: "transparent" }}
      >
        <RoadmapViewportController
          rawNodes={rawNodes}
          containerRef={containerRef}
          userMovedRef={userMovedRef}
        />
        <Background
          variant={BackgroundVariant.Dots}
          gap={32}
          size={1}
          color="rgba(255,255,255,0.08)"
        />
        <Controls
          position="bottom-left"
          className="!rounded-xl !overflow-hidden !border !border-white/15 !bg-black"
          style={{
            "--xy-controls-button-background-color": "#000000",
            "--xy-controls-button-background-color-hover": "#18181b",
            "--xy-controls-button-color": "#ffffff",
            "--xy-controls-button-color-hover": "#ffffff",
            "--xy-controls-button-border-color": "rgba(255, 255, 255, 0.15)",
          }}
        />
      </ReactFlow>

      {selectedNode && (
        <NodeDetail
          node={selectedNode}
          allNodes={rawNodes}
          onClose={() => setSelectedNode(null)}
          isCompleted={completedSteps.has(selectedNode.id)}
          onToggleComplete={onToggleStep}
        />
      )}
    </div>
  );
}
