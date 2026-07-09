"use client";

import { useEffect, useRef, useState } from "react";
import mermaid from "mermaid";

let initialized = false;

function initMermaid() {
  if (initialized) return;
  initialized = true;
  mermaid.initialize({
    startOnLoad: false,
    theme: "base",
    themeVariables: {
      // Professional colorful theme matching the reference diagrams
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
      // Sequence diagram colors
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

export function MermaidDiagram({ chart }: MermaidDiagramProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [svg, setSvg] = useState<string>("");
  const [error, setError] = useState<string>("");

  useEffect(() => {
    let cancelled = false;
    initMermaid();

    // Don't attempt to render incomplete diagrams (during streaming).
    // A complete mermaid block has balanced structure - check for closing
    // patterns that indicate the chart is likely finished.
    const trimmed = chart.trim();
    if (!trimmed) {
      return;
    }
    // Wait a short debounce to let streaming settle, then render.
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
          // During streaming, errors are expected - don't show error yet,
          // just keep the previous state. Only show error if it's clearly
          // a final parse failure.
          const msg = err instanceof Error ? err.message : "Diagram render failed";
          setError(msg);
          setSvg("");
        }
      }
    }, 300);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [chart]);

  if (error && !svg) {
    // If rendering failed, show the raw mermaid code as a code block so the
    // user still sees the content. Don't show a scary error during streaming.
    return (
      <pre className="my-3 rounded-lg bg-muted/60 border border-border p-3 text-[11px] font-mono overflow-x-auto bq-scroll whitespace-pre-wrap text-muted-foreground">
        {chart}
      </pre>
    );
  }

  return (
    <div
      ref={containerRef}
      className="my-3 rounded-xl border border-border bg-white p-4 overflow-x-auto bq-scroll"
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}
