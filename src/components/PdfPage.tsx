import { useEffect, useRef, useState } from "react";
import type { PDFDocumentProxy, RenderTask } from "pdfjs-dist";

interface PdfPageProps {
  pdf: PDFDocumentProxy;
  pageNumber: number;
  activePage: number;
  zoom: number;
  onReady?: (pageNumber: number) => void;
}

export default function PdfPage({ pdf, pageNumber, activePage, zoom, onReady }: PdfPageProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [rendering, setRendering] = useState(false);
  const [renderError, setRenderError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let renderTask: RenderTask | null = null;

    // Render only the current page and nearby pages to keep memory use controlled.
    if (Math.abs(pageNumber - activePage) > 3) return;

    async function draw() {
      const canvas = canvasRef.current;
      if (!canvas) return;
      setRendering(true);
      setRenderError(false);
      try {
        const page = await pdf.getPage(pageNumber);
        if (cancelled) return;
        const base = page.getViewport({ scale: 1 });
        const maxWidth = 820;
        // const scale = Math.min(maxWidth / base.width, 1.65) * zoom;
        // const scale = Math.min(maxWidth / base.width, 1.65);
        const scale = Math.min(maxWidth / base.width, 1.65);
        const viewport = page.getViewport({ scale });
        const context = canvas.getContext("2d", { alpha: false });
        if (!context) throw new Error("Canvas context unavailable");
        canvas.width = Math.ceil(viewport.width);
        canvas.height = Math.ceil(viewport.height);
        canvas.style.width = "100%";
canvas.style.height = "100%";
// canvas.style.transform = `scale(${zoom})`;
// canvas.style.transformOrigin = "center center";
// canvas.style.transition = "transform 0.2s ease";
        renderTask = page.render({ canvasContext: context, viewport });
        await renderTask.promise;
        if (!cancelled) onReady?.(pageNumber);
      } catch (error) {
        if (!cancelled) {
          console.error(`Could not render PDF page ${pageNumber}`, error);
          setRenderError(true);
        }
      } finally {
        if (!cancelled) setRendering(false);
      }
    }
    void draw();
    return () => {
      cancelled = true;
      renderTask?.cancel();
    };
  }, [pdf, pageNumber, activePage, zoom, onReady]);

  return (
    <div className="pdf-page-inner">
      <canvas ref={canvasRef} aria-label={`Catalogue page ${pageNumber}`} />
      {rendering && <div className="page-loading">Rendering page…</div>}
      {renderError && <div className="page-error">This page could not be rendered.</div>}
    </div>
  );
}
