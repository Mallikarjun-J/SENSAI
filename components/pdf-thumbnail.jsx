"use client";

import { useState, useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import { Loader2, FileText } from "lucide-react";
import { getSafePdfUrl } from "@/lib/pdf-url";

// Dynamically import react-pdf to avoid any SSR issues
const Document = dynamic(
  () => import("react-pdf").then((mod) => mod.Document),
  { ssr: false }
);

const Page = dynamic(
  () => import("react-pdf").then((mod) => mod.Page),
  { ssr: false }
);

const PDF_OPTIONS = { isEvalSupported: false };

export default function PdfThumbnail({ url, className = "", pageNumber = 1 }) {
  const [workerReady, setWorkerReady] = useState(false);
  const [hasError, setHasError] = useState(false);
  const [containerWidth, setContainerWidth] = useState(0);
  const [renderedKey, setRenderedKey] = useState("");
  const containerRef = useRef(null);

  useEffect(() => {
    let cancelled = false;

    // Configure self-hosted PDF.js worker (no third-party CDN script execution)
    import("react-pdf")
      .then(({ pdfjs }) => {
        if (cancelled) return;
        pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
        setWorkerReady(true);
      })
      .catch(() => {
        if (!cancelled) setHasError(true);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const measure = () => {
      const w = Math.floor(el.clientWidth || 0);
      if (w > 0) {
        setContainerWidth((prev) => (prev > 0 && Math.abs(prev - w) < 8 ? prev : w));
      }
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const safeUrl = getSafePdfUrl(url);
  const pageKey = `${safeUrl}-${pageNumber}-${containerWidth}`;
  const isReady = workerReady && containerWidth > 0 && Boolean(safeUrl);
  const isRendered = renderedKey === pageKey;

  if ((url && !safeUrl) || hasError) {
    return (
      <div
        ref={containerRef}
        className={`flex flex-col items-center justify-center p-4 text-center bg-white/[0.02] ${className}`}
      >
        <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center mb-2">
          <FileText className="w-5 h-5 text-purple-400" />
        </div>
        <span className="text-xs font-medium text-white/80">PDF Document</span>
        <span className="text-[11px] text-muted-foreground mt-0.5">Click to view analysis</span>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden flex items-start justify-center bg-white/[0.02] ${className}`}
    >
      {!isReady ? (
        <div className="flex min-h-[240px] w-full items-center justify-center">
          <Loader2 className="w-5 h-5 text-muted-foreground animate-spin" />
        </div>
      ) : (
        <>
          {!isRendered && (
            <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-white/[0.02]">
              <Loader2 className="w-5 h-5 text-muted-foreground animate-spin" />
            </div>
          )}
          <Document
            file={safeUrl}
            options={PDF_OPTIONS}
            onLoadError={(err) => {
              console.warn("[PdfThumbnail] Load error:", err?.name ?? "unknown", err?.message ?? "");
              setHasError(true);
            }}
            onSourceError={(err) => {
              console.warn("[PdfThumbnail] Source error:", err?.name ?? "unknown", err?.message ?? "");
              setHasError(true);
            }}
            loading={null}
            className="w-full flex justify-center"
          >
            <Page
              key={pageKey}
              pageNumber={pageNumber}
              width={containerWidth}
              canvasBackground="#ffffff"
              renderTextLayer={false}
              renderAnnotationLayer={false}
              onRenderSuccess={() => setRenderedKey(pageKey)}
              onRenderError={(err) => {
                console.warn("[PdfThumbnail] Render error:", err?.name ?? "unknown", err?.message ?? "");
                setHasError(true);
              }}
              className="w-full max-w-full shadow-sm [&_canvas]:!block [&_canvas]:!h-auto [&_canvas]:!w-full"
            />
          </Document>
        </>
      )}
    </div>
  );
}
