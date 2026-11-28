
import {
  ChevronLeft,
  ChevronRight,
  Download,
  Minimize,
  Maximize2,
  ZoomIn,
  ZoomOut,
} from "lucide-react";

interface ToolbarProps {
  page: number;
  total: number;
  zoom: number;
  onPrev: () => void;
  onNext: () => void;
  onPageChange: (page: number) => void;
  onZoom: (zoom: number) => void;
  onFullscreen: () => void;
  fullscreen: boolean;
}

export default function Toolbar({
  page,
  total,
  zoom,
  onPrev,
  onNext,
  onPageChange,
  onZoom,
  onFullscreen,
  fullscreen,
}: ToolbarProps) {
  return (
    <header className="toolbar">
      <div className="toolbar-brand">
        <div className="brand-mark">S</div>

        <div className="brand-copy">
          <strong>SAAJ GROUP</strong>
          <span>ONE STOP INDUSTRIAL SOLUTION</span>
        </div>
      </div>

      <div className="toolbar-controls">
        <button
          className="icon-button"
          onClick={onPrev}
          disabled={page <= 1}
          aria-label="Previous page"
        >
          <ChevronLeft size={20} />
        </button>

        <div className="page-counter">
          <input
            aria-label="Current page"
            type="number"
            min={1}
            max={total}
            value={page}
            onChange={(event) =>
              onPageChange(Number(event.target.value))
            }
          />

          <span>/ {total || "—"}</span>
        </div>

        <button
          className="icon-button"
          onClick={onNext}
          disabled={page >= total}
          aria-label="Next page"
        >
          <ChevronRight size={20} />
        </button>

        <span className="toolbar-divider" />

        <button
          className="icon-button"
          onClick={() =>
            onZoom(Math.max(0.75, +(zoom - 0.1).toFixed(2)))
          }
          aria-label="Zoom out"
        >
          <ZoomOut size={18} />
        </button>

        <span className="zoom-value">
          {Math.round(zoom * 100)}%
        </span>

        <button
          className="icon-button"
          onClick={() =>
            onZoom(Math.min(1.5, +(zoom + 0.1).toFixed(2)))
          }
          aria-label="Zoom in"
        >
          <ZoomIn size={18} />
        </button>

        <span className="toolbar-divider" />

        <a
          className="icon-button download-button"
          href="/catalogue.pdf"
          download="SAAJ-Group-Catalogue.pdf"
          aria-label="Download catalogue"
        >
          <Download size={18} />
        </a>

        <button
          className="icon-button fullscreen-button"
          onClick={onFullscreen}
          aria-label={
            fullscreen ? "Exit fullscreen" : "Enter fullscreen"
          }
        >
          {fullscreen ? (
            <Minimize size={18} />
          ) : (
            <Maximize2 size={18} />
          )}
        </button>
      </div>
    </header>
  );
}
