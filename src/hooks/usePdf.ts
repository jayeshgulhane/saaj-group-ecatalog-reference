import { useEffect, useState } from "react";
import * as pdfjsLib from "pdfjs-dist";
import type { PDFDocumentProxy } from "pdfjs-dist";
import pdfWorker from "pdfjs-dist/build/pdf.worker.min.mjs?url";

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

export interface PdfState {
  pdf: PDFDocumentProxy | null;
  numPages: number;
  loading: boolean;
  error: string | null;
}

export function usePdf(pdfUrl = "/catalogue.pdf"): PdfState {
  const [pdf, setPdf] = useState<PDFDocumentProxy | null>(null);
  const [numPages, setNumPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    const task = pdfjsLib.getDocument({ url: pdfUrl });

    setLoading(true);
    setError(null);

    task.promise.then((document) => {
      if (cancelled) return;
      setPdf(document);
      setNumPages(document.numPages);
      setLoading(false);
    }).catch((reason: unknown) => {
      if (cancelled) return;
      setError(reason instanceof Error ? reason.message : "Unable to load the catalogue PDF.");
      setLoading(false);
    });

    return () => {
      cancelled = true;
      void task.destroy();
    };
  }, [pdfUrl]);

  return { pdf, numPages, loading, error };
}
