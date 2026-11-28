import { useEffect, useRef, useState } from "react";
import type { PDFDocumentProxy } from "pdfjs-dist";

interface ThumbnailSidebarProps {
  pdf: PDFDocumentProxy;
  total: number;
  current: number;
  onSelect: (page: number) => void;
}

export default function ThumbnailSidebar({ pdf, total, current, onSelect }: ThumbnailSidebarProps) {
  const [thumbs, setThumbs] = useState<Record<number, string>>({});
  const [visible, setVisible] = useState(8);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    async function renderThumbs() {
      for (let number = 1; number <= Math.min(visible, total); number += 1) {
        if (thumbs[number]) continue;
        try {
          const page = await pdf.getPage(number);
          const viewport = page.getViewport({ scale: 0.22 });
          const canvas = document.createElement("canvas");
          const context = canvas.getContext("2d", { alpha: false });
          if (!context) continue;
          canvas.width = Math.ceil(viewport.width);
          canvas.height = Math.ceil(viewport.height);
          await page.render({ canvasContext: context, viewport }).promise;
          if (cancelled) return;
          setThumbs((previous) => ({ ...previous, [number]: canvas.toDataURL("image/jpeg", 0.72) }));
          canvas.width = 0;
          canvas.height = 0;
        } catch (error) {
          console.warn(`Thumbnail ${number} failed`, error);
        }
      }
    }
    void renderThumbs();
    return () => { cancelled = true; };
  }, [pdf, total, visible]);

  return (
    <aside className="thumbnail-sidebar">
      <div className="sidebar-heading">
        <span>CONTENTS</span>
        <small>{total} PAGES</small>
      </div>
      <div className="thumbnail-list" ref={listRef}>
        {Array.from({ length: Math.min(visible, total) }, (_, index) => index + 1).map((number) => (
          <button
            key={number}
            className={`thumbnail-item ${current === number ? "active" : ""}`}
            onClick={() => onSelect(number)}
          >
            <div className="thumbnail-frame">
              {thumbs[number] ? <img src={thumbs[number]} alt={`Page ${number} preview`} /> : <div className="thumb-placeholder" />}
            </div>
            <span>{String(number).padStart(2, "0")}</span>
          </button>
        ))}
        {visible < total && (
          <button className="load-more-thumbs" onClick={() => setVisible((value) => Math.min(value + 8, total))}>
            Load more pages
          </button>
        )}
      </div>
    </aside>
  );
}
