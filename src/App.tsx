
import {
  createContext,
  forwardRef,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import HTMLFlipBook from "react-pageflip";
import * as THREE from "three";
// @ts-ignore - Vanta's WAVES distribution has no TypeScript declarations
import WAVES from "vanta/dist/vanta.waves.min";

import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  LoaderCircle,
} from "lucide-react";

import type { PDFDocumentProxy } from "pdfjs-dist";

import { usePdf } from "./hooks/usePdf";
import PdfPage from "./components/PdfPage";
import Toolbar from "./components/Toolbar";
import ThumbnailSidebar from "./components/ThumbnailSidebar";

import "./App.css";

interface PageViewState {
  activePage: number;
  zoom: number;
}

const PageViewContext = createContext<PageViewState>({
  activePage: 1,
  zoom: 1,
});

interface FlipPageProps {
  pdf: PDFDocumentProxy;
  pageNumber: number;
}

const FlipPage = forwardRef<HTMLDivElement, FlipPageProps>(
  function FlipPage({ pdf, pageNumber }, ref) {
    const { activePage, zoom } = useContext(PageViewContext);

    return (
      <div className="flip-page" ref={ref}>
        <PdfPage
          pdf={pdf}
          pageNumber={pageNumber}
          activePage={activePage}
          zoom={zoom}
        />
      </div>
    );
  }
);

FlipPage.displayName = "FlipPage";

export default function App() {
  const { pdf, numPages, loading, error } = usePdf("/catalogue.pdf");

const bookRef = useRef<any>(null);
const audioRef = useRef<HTMLAudioElement | null>(null);
const soundPlayedRef = useRef<boolean>(false);
const viewerRef = useRef<HTMLDivElement>(null);

  const [currentPage, setCurrentPage] = useState(1);
  const [zoom, setZoom] = useState(1);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [fullscreen, setFullscreen] = useState(false);
  const [containerWidth, setContainerWidth] = useState(
    window.innerWidth
  );

  useEffect(() => {
    const updateWidth = () => {
      setContainerWidth(window.innerWidth);
    };

    window.addEventListener("resize", updateWidth);

    return () => {
      window.removeEventListener("resize", updateWidth);
    };
  }, []);
  useEffect(() => {
  const audio = new Audio("/page-flip.mp3");

  audio.preload = "auto";
  audio.volume = 0.45;

  audioRef.current = audio;

  return () => {
    audio.pause();
    audioRef.current = null;
  };
}, []);

  const isPortrait = containerWidth < 760;

const availableHeight = Math.max(
  300,
  Math.min(window.innerHeight - 230, 735)
);

const pageHeight = isPortrait
  ? Math.round(
      Math.min(
        430,
        Math.max(280, containerWidth - (sidebarOpen ? 105 : 36))
      ) * 1.414
    )
  : availableHeight;

const pageWidth = isPortrait
  ? Math.min(
      430,
      Math.max(
        280,
        containerWidth - (sidebarOpen ? 105 : 36)
      )
    )
  : Math.round(pageHeight / 1.414);
  // Keep PDF page elements stable while updating their view state.
  const pageViewState = useMemo(
    () => ({
      activePage: currentPage,
      zoom,
    }),
    [currentPage, zoom]
  );

  // Create page elements only when the PDF document changes.
  const pages = useMemo(() => {
    if (!pdf || !numPages) return [];

    return Array.from({ length: numPages }, (_, index) => (
      <FlipPage
        key={index + 1}
        pdf={pdf}
        pageNumber={index + 1}
      />
    ));
  }, [pdf, numPages]);

  // Direct navigation for page number and thumbnails.
  const goToPage = useCallback(
    (requestedPage: number) => {
      if (!numPages) return;

      const safePage = Math.max(
        1,
        Math.min(numPages, Math.round(requestedPage || 1))
      );

      if (safePage === currentPage) return;

      const flipBook = bookRef.current?.pageFlip();

      if (!flipBook) return;

      flipBook.turnToPage(safePage - 1);
    },
    [numPages, currentPage]
  );

  // Next page with native page-turn animation.
  const handleNext = useCallback(() => {
    const flipBook = bookRef.current?.pageFlip();

    if (!flipBook || currentPage >= numPages) return;

    flipBook.flipNext();
  }, [currentPage, numPages]);

  // Previous page with native page-turn animation.
  const handlePrevious = useCallback(() => {
    const flipBook = bookRef.current?.pageFlip();

    if (!flipBook || currentPage <= 1) return;

    flipBook.flipPrev();
  }, [currentPage]);

  // Update the page counter after the flip completes.
const playPageFlipSound = useCallback(() => {
  const audio = audioRef.current;
  if (!audio) return;

  audio.pause();
  audio.currentTime = 0;

  void audio.play().catch((error) => {
    console.error("Page flip sound failed:", error);
  });
}, []);

// const handleChangeState = useCallback(
//   (event: { data: string }) => {
//     if (event.data === "flipping") {
//       playPageFlipSound();
//     }
//   },
//   [playPageFlipSound]
// );
const handleChangeState = useCallback(
  (event: { data: string }) => {
    const state = event.data;

    if (state === "read") {
      soundPlayedRef.current = false;
      return;
    }

    if (
      (state === "user_fold" || state === "flipping") &&
      !soundPlayedRef.current
    ) {
      soundPlayedRef.current = true;
      playPageFlipSound();
    }
  },
  [playPageFlipSound]
);

const handleFlip = useCallback((event: { data: number }) => {
  setCurrentPage(event.data + 1);
}, []);

  // Fullscreen handling.
  const toggleFullscreen = useCallback(async () => {
    try {
      if (!document.fullscreenElement) {
        await viewerRef.current?.requestFullscreen?.();
      } else {
        await document.exitFullscreen();
      }
    } catch (err) {
      console.error("Fullscreen error:", err);
    }
  }, []);

  useEffect(() => {
    const onFullscreenChange = () => {
      setFullscreen(Boolean(document.fullscreenElement));
    };

    document.addEventListener(
      "fullscreenchange",
      onFullscreenChange
    );

    return () => {
      document.removeEventListener(
        "fullscreenchange",
        onFullscreenChange
      );
    };
  }, []);

  // Keyboard navigation.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;

      if (
        target.tagName === "INPUT" ||
        target.tagName === "TEXTAREA" ||
        target.isContentEditable
      ) {
        return;
      }

      if (event.key === "ArrowRight") {
        event.preventDefault();
        handleNext();
      }

      if (event.key === "ArrowLeft") {
        event.preventDefault();
        handlePrevious();
      }

      if (
        event.key === "Escape" &&
        document.fullscreenElement
      ) {
        void document.exitFullscreen();
      }
    };

    window.addEventListener("keydown", onKeyDown);

    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [handleNext, handlePrevious]);

  if (loading) {
    return (
      <main className="state-screen">
        <LoaderCircle className="spin" size={34} />
        <h2>Preparing your catalogue</h2>
        <p>Loading the original SAAJ Group brochure…</p>
      </main>
    );
  }

  if (error || !pdf) {
    return (
      <main className="state-screen error-state">
        <AlertCircle size={34} />
        <h2>Catalogue could not be loaded</h2>

        <p>
          {error || "Please check that public/catalogue.pdf exists."}
        </p>

        <span>
          Place your PDF at <code>public/catalogue.pdf</code> and refresh.
        </span>
      </main>
    );
  }

  return (
    <main
      className={`app-shell ${fullscreen ? "is-fullscreen" : ""}`}
      ref={viewerRef}
    >
      <Toolbar
        page={currentPage}
        total={numPages}
        zoom={zoom}
        onPrev={handlePrevious}
        onNext={handleNext}
        onPageChange={goToPage}
        onZoom={setZoom}
        onFullscreen={() => void toggleFullscreen()}
        fullscreen={fullscreen}
        sidebarOpen={sidebarOpen}
        onToggleSidebar={() =>
          setSidebarOpen((value) => !value)
        }
      />

      <div className="reader-layout">
        {sidebarOpen && (
          <ThumbnailSidebar
            pdf={pdf}
            total={numPages}
            current={currentPage}
            onSelect={goToPage}
          />
        )}

        <section className="reader-main">
          <div className="reader-topline">
            <div>
              <BookOpen size={15} />
              <span>DIGITAL CORPORATE CATALOGUE</span>
            </div>

            <span className="reader-hint">
              Use arrows or swipe to turn pages
            </span>
          </div>

          <div className="book-stage">
            <button
              type="button"
              className="stage-arrow stage-prev"
              onClick={handlePrevious}
              disabled={currentPage <= 1}
              aria-label="Previous page"
            >
              <ArrowLeft size={21} />
            </button>

            {/* <div className="book-wrap"> */}
            <div
  className="book-wrap"
  style={{
    transform: `scale(${zoom})`,
    transformOrigin: "center center",
    transition: "transform 0.2s ease",
  }}
>
              <PageViewContext.Provider value={pageViewState}>
                <HTMLFlipBook
                  ref={bookRef}
                  width={pageWidth}
                  height={pageHeight}
                  size="fixed"
                  minWidth={280}
                  maxWidth={520}
                  minHeight={396}
                  maxHeight={735}
                  drawShadow={true}
                  flippingTime={850}
                  usePortrait={isPortrait}
                  startPage={0}
                  autoSize={true}
                  maxShadowOpacity={0.32}
                  showCover={true}
                  mobileScrollSupport={true}
                  onFlip={handleFlip}
                  onChangeState={handleChangeState}
                  className="saaj-flipbook"
                  style={{}}
                  startZIndex={10}
                  clickEventForward={true}
                  useMouseEvents={true}
                  swipeDistance={30}
                  showPageCorners={true}
                  disableFlipByClick={false}
                >
                  {pages}
                </HTMLFlipBook>
             </PageViewContext.Provider>

              <div
                className="book-center-line"
                aria-hidden="true"
              />
            </div>

            <button
              type="button"
              className="stage-arrow stage-next"
              onClick={handleNext}
              disabled={currentPage >= numPages}
              aria-label="Next page"
            >
              <ArrowRight size={21} />
            </button>
          </div>

          <div className="reader-footer">
            <span>
              SAAJ <b>GROUP</b>
            </span>

            <div className="progress-track">
              <div
                style={{
                  width: `${(currentPage / numPages) * 100}%`,
                }}
              />
            </div>

            <span>
              {String(currentPage).padStart(2, "0")} /{" "}
              {String(numPages).padStart(2, "0")}
            </span>
          </div>
        </section>
      </div>
    </main>
  );
}
