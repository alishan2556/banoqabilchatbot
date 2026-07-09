"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { createPortal } from "react-dom";
import mermaid from "mermaid";
import {
  Download,
  Maximize2,
  X,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Image as ImageIcon,
  FileCode,
} from "lucide-react";

let initialized = false;

function initMermaid() {
  if (initialized) return;
  initialized = true;
  mermaid.initialize({
    startOnLoad: false,
    theme: "base",
    themeVariables: {
      primaryColor: "#8b5cf6",
      primaryTextColor: "#ffffff",
      primaryBorderColor: "#7c3aed",
      lineColor: "#6b7280",
      secondaryColor: "#10b981",
      secondaryTextColor: "#ffffff",
      secondaryBorderColor: "#059669",
      tertiaryColor: "#f59e0b",
      tertiaryTextColor: "#ffffff",
      tertiaryBorderColor: "#d97706",
      background: "#ffffff",
      mainBkg: "#8b5cf6",
      secondBkg: "#10b981",
      tertiaryBkg: "#f59e0b",
      textColor: "#1f2937",
      nodeTextColor: "#ffffff",
      edgeLabelBackground: "#ffffff",
      clusterBkg: "#faf5ff",
      clusterBorder: "#c4b5fd",
      titleColor: "#1f2937",
      fontSize: "14px",
      fontFamily: "Inter, sans-serif",
      actorBkg: "#8b5cf6",
      actorBorder: "#7c3aed",
      actorTextColor: "#ffffff",
      actorLineColor: "#6b7280",
      signalColor: "#374151",
      signalTextColor: "#1f2937",
      labelBoxBkgColor: "#8b5cf6",
      labelBoxBorderColor: "#7c3aed",
      labelTextColor: "#ffffff",
      loopTextColor: "#1f2937",
      noteBkgColor: "#fef3c7",
      noteBorderColor: "#f59e0b",
      noteTextColor: "#1f2937",
      activationBorderColor: "#7c3aed",
      activationBkgColor: "#ede9fe",
    },
    flowchart: {
      htmlLabels: true,
      curve: "basis",
      padding: 14,
      nodeSpacing: 40,
      rankSpacing: 40,
    },
    sequence: {
      actorMargin: 60,
      boxMargin: 12,
      noteMargin: 12,
      messageMargin: 40,
    },
    securityLevel: "loose",
  });
}

let diagramCounter = 0;

interface MermaidDiagramProps {
  chart: string;
}

/** Convert an SVG string to a PNG blob at a given scale (for high-res download). */
async function svgToPngBlob(svgString: string, scale = 2): Promise<Blob> {
  return new Promise((resolve, reject) => {
    try {
      const svgBlob = new Blob([svgString], { type: "image/svg+xml;charset=utf-8" });
      const url = URL.createObjectURL(svgBlob);
      const img = new Image();
      img.onload = () => {
        const svgEl = new DOMParser().parseFromString(svgString, "image/svg+xml").documentElement;
        const w = parseFloat(svgEl.getAttribute("width") || "800");
        const h = parseFloat(svgEl.getAttribute("height") || "600");
        const canvas = document.createElement("canvas");
        canvas.width = w * scale;
        canvas.height = h * scale;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Canvas not supported"));
          return;
        }
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        URL.revokeObjectURL(url);
        canvas.toBlob((blob) => {
          if (blob) resolve(blob);
          else reject(new Error("Failed to create PNG"));
        }, "image/png");
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        reject(new Error("Failed to load SVG"));
      };
      img.src = url;
    } catch (err) {
      reject(err);
    }
  });
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function MermaidDiagram({ chart }: MermaidDiagramProps) {
  const [svg, setSvg] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [fullscreen, setFullscreen] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [downloading, setDownloading] = useState<null | "png" | "svg">(null);

  useEffect(() => {
    let cancelled = false;
    initMermaid();
    const trimmed = chart.trim();
    if (!trimmed) return;
    const id = `mermaid-${++diagramCounter}-${Date.now()}`;
    const timer = setTimeout(async () => {
      if (cancelled) return;
      try {
        const { svg: renderedSvg } = await mermaid.render(id, chart);
        if (!cancelled) {
          setSvg(renderedSvg);
          setError("");
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Diagram render failed");
          setSvg("");
        }
      }
    }, 300);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [chart]);

  const handleDownloadPng = useCallback(async () => {
    if (!svg) return;
    setDownloading("png");
    try {
      const blob = await svgToPngBlob(svg, 2);
      downloadBlob(blob, `banoqabil-diagram-${Date.now()}.png`);
    } catch {
      /* ignore */
    } finally {
      setDownloading(null);
    }
  }, [svg]);

  const handleDownloadSvg = useCallback(() => {
    if (!svg) return;
    setDownloading("svg");
    try {
      const blob = new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
      downloadBlob(blob, `banoqabil-diagram-${Date.now()}.svg`);
    } finally {
      setDownloading(null);
    }
  }, [svg]);

  const openFullscreen = useCallback(() => {
    setZoom(1);
    setFullscreen(true);
  }, []);

  const closeFullscreen = useCallback(() => setFullscreen(false), []);
  const zoomIn = useCallback(() => setZoom((z) => Math.min(z + 0.25, 4)), []);
  const zoomOut = useCallback(() => setZoom((z) => Math.max(z - 0.25, 0.25)), []);
  const resetZoom = useCallback(() => setZoom(1), []);

  if (error && !svg) {
    return (
      <pre className="my-3 rounded-lg bg-muted/60 border border-border p-3 text-[11px] font-mono overflow-x-auto bq-scroll whitespace-pre-wrap text-muted-foreground">
        {chart}
      </pre>
    );
  }

  if (!svg) {
    return (
      <div className="my-3 rounded-xl border border-border bg-white p-4 h-32 grid place-items-center">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <span className="w-2 h-2 rounded-full bg-primary bq-dot" />
          <span className="w-2 h-2 rounded-full bg-primary bq-dot" />
          <span className="w-2 h-2 rounded-full bg-primary bq-dot" />
          <span className="ml-1">Rendering diagram…</span>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="my-3 rounded-xl border border-border bg-white overflow-hidden group relative">
        {/* Toolbar */}
        <div className="flex items-center justify-between px-3 py-2 border-b border-border bg-muted/30">
          <span className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
            <ImageIcon className="w-3.5 h-3.5" />
            Diagram
          </span>
          <div className="flex items-center gap-1">
            <ToolbarBtn label="Download PNG" onClick={handleDownloadPng} disabled={downloading === "png"}>
              {downloading === "png" ? (
                <span className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
              ) : (
                <Download className="w-3.5 h-3.5" />
              )}
              <span className="hidden sm:inline">PNG</span>
            </ToolbarBtn>
            <ToolbarBtn label="Download SVG" onClick={handleDownloadSvg} disabled={downloading === "svg"}>
              <FileCode className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">SVG</span>
            </ToolbarBtn>
            <ToolbarBtn label="Open & zoom" onClick={openFullscreen}>
              <Maximize2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Open</span>
            </ToolbarBtn>
          </div>
        </div>
        {/* Diagram */}
        <div
          className="p-4 overflow-x-auto bq-scroll cursor-zoom-in"
          onClick={openFullscreen}
          dangerouslySetInnerHTML={{ __html: svg }}
        />
      </div>

      {/* Fullscreen modal */}
      {fullscreen &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex flex-col"
            role="dialog"
            aria-modal="true"
            aria-label="Diagram viewer"
          >
            {/* Modal header */}
            <div className="flex items-center justify-between px-4 py-3 bg-black/40 text-white">
              <span className="text-sm font-semibold flex items-center gap-2">
                <ImageIcon className="w-4 h-4" />
                Diagram Viewer
              </span>
              <div className="flex items-center gap-1">
                <ModalBtn label="Zoom out" onClick={zoomOut} disabled={zoom <= 0.25}>
                  <ZoomOut className="w-[18px] h-[18px]" />
                </ModalBtn>
                <span className="text-xs font-mono w-14 text-center">
                  {Math.round(zoom * 100)}%
                </span>
                <ModalBtn label="Zoom in" onClick={zoomIn} disabled={zoom >= 4}>
                  <ZoomIn className="w-[18px] h-[18px]" />
                </ModalBtn>
                <ModalBtn label="Reset zoom" onClick={resetZoom}>
                  <RotateCcw className="w-[18px] h-[18px]" />
                </ModalBtn>
                <div className="w-px h-5 bg-white/20 mx-1" />
                <ModalBtn label="Download PNG" onClick={handleDownloadPng} disabled={downloading === "png"}>
                  {downloading === "png" ? (
                    <span className="w-[18px] h-[18px] border-2 border-current border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Download className="w-[18px] h-[18px]" />
                  )}
                </ModalBtn>
                <ModalBtn label="Download SVG" onClick={handleDownloadSvg} disabled={downloading === "svg"}>
                  <FileCode className="w-[18px] h-[18px]" />
                </ModalBtn>
                <div className="w-px h-5 bg-white/20 mx-1" />
                <ModalBtn label="Close" onClick={closeFullscreen}>
                  <X className="w-[18px] h-[18px]" />
                </ModalBtn>
              </div>
            </div>
            {/* Diagram area with scroll + zoom */}
            <div
              className="flex-1 overflow-auto bq-scroll grid place-items-center p-8"
              onClick={(e) => {
                if (e.target === e.currentTarget) closeFullscreen();
              }}
            >
              <div
                className="bg-white rounded-xl shadow-2xl transition-transform duration-150"
                style={{ transform: `scale(${zoom})`, transformOrigin: "center center" }}
                dangerouslySetInnerHTML={{ __html: svg }}
              />
            </div>
            {/* Footer hint */}
            <div className="px-4 py-2 bg-black/40 text-white/60 text-[11px] text-center">
              Use zoom controls or click outside to close. Download as PNG or SVG to save the diagram.
            </div>
          </div>,
          document.body
        )}
    </>
  );
}

function ToolbarBtn({
  children,
  label,
  onClick,
  disabled,
}: {
  children: React.ReactNode;
  label: string;
  onClick?: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={label}
      aria-label={label}
      className="inline-flex items-center gap-1 h-7 px-2 rounded-md text-foreground hover:bg-secondary text-xs font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {children}
    </button>
  );
}

function ModalBtn({
  children,
  label,
  onClick,
  disabled,
}: {
  children: React.ReactNode;
  label: string;
  onClick?: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      title={label}
      aria-label={label}
      className="grid place-items-center w-9 h-9 rounded-lg text-white hover:bg-white/15 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
    >
      {children}
    </button>
  );
}
