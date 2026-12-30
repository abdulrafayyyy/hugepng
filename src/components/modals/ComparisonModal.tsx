import { useEffect, useState, useRef } from "react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import { Button } from "@/components/ui/button";
import { ImageFile } from "@/types";
import {
  Download,
  X,
  ZoomIn,
  ZoomOut,
  ArrowLeft,
  ArrowRight,
} from "lucide-react";
import { formatBytes } from "@/lib/format";
import { ImageComparisonSlider } from "@/components/images/ImageComparisonSlider";
import { useIsMobile } from "@/hooks/use-mobile";
import { cn } from "@/lib/utils";

interface ComparisonModalProps {
  image: ImageFile | null;
  isOpen: boolean;
  onClose: () => void;
  onDownload?: () => void;
  onNext?: () => void;
  onPrevious?: () => void;
  hasNext?: boolean;
  hasPrevious?: boolean;
  currentIndex?: number;
  totalCount?: number;
}

export function ComparisonModal({
  image,
  isOpen,
  onClose,
  onDownload,
  onNext,
  onPrevious,
  hasNext = false,
  hasPrevious = false,
  currentIndex,
  totalCount = 0,
}: ComparisonModalProps) {
  const [zoomLevel, setZoomLevel] = useState(1);
  const [panPosition, setPanPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const containerRef = useRef<HTMLDivElement>(null);
  const isMobile = useIsMobile();

  // Add keyboard navigation
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case "ArrowLeft":
          if (hasPrevious && onPrevious) onPrevious();
          break;
        case "ArrowRight":
          if (hasNext && onNext) onNext();
          break;
        case "Escape":
          onClose();
          break;
        case "+":
        case "=":
          setZoomLevel((prev) => Math.min(prev + 0.25, 5));
          break;
        case "-":
        case "_":
          setZoomLevel((prev) => Math.max(prev - 0.25, 1));
          break;
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose, hasPrevious, hasNext, onPrevious, onNext]);

  // Handle mouse wheel zoom
  useEffect(() => {
    if (!isOpen || !containerRef.current) return;

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      const delta = e.deltaY > 0 ? -0.1 : 0.1;
      setZoomLevel((prev) => Math.max(1, Math.min(5, prev + delta)));
    };

    const container = containerRef.current;
    container.addEventListener("wheel", handleWheel, { passive: false });
    return () => {
      container.removeEventListener("wheel", handleWheel);
    };
  }, [isOpen]);

  // Handle mouse drag for panning
  const handleMouseDown = (e: React.MouseEvent) => {
    if (zoomLevel <= 1) return;
    setIsDragging(true);
    setDragStart({
      x: e.clientX - panPosition.x,
      y: e.clientY - panPosition.y,
    });
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || zoomLevel <= 1) return;
    setPanPosition({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y,
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleMouseLeave = () => {
    setIsDragging(false);
  };

  // Reset zoom and pan when image changes
  useEffect(() => {
    setZoomLevel(1);
    setPanPosition({ x: 0, y: 0 });
  }, [image]);

  if (!image) return null;

  const hasProcessed =
    !!image.processedUrl && image.processingStatus === "done";

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        hideClose
        className={cn(
          "bg-card backdrop-blur-sm p-0 flex flex-col shadow-2xl shadow-primary/10",
          "border-[5px] border-white dark:border-white rounded-[20px] overflow-hidden",
          isMobile ? "max-w-[95vw] h-[95vh] m-2" : "max-w-7xl h-[95vh]"
        )}
      >
        <VisuallyHidden>
          <DialogTitle>Image Comparison</DialogTitle>
          <DialogDescription>
            View and compare original and optimized images
          </DialogDescription>
        </VisuallyHidden>

        {/* Top toolbar - Mobile responsive */}
        <div className="flex justify-between items-center p-4 md:p-5 border-b border-white/20 dark:border-white/20 bg-card/80 backdrop-blur-sm">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <h2 className="text-sm md:text-lg font-medium truncate">
              {image.name}
            </h2>
            {!isMobile && (
              <span className="text-xs text-muted-foreground font-medium whitespace-nowrap bg-muted/50 px-2 py-1 rounded-lg">
                {currentIndex !== undefined && totalCount > 0
                  ? `${currentIndex + 1} of ${totalCount}`
                  : ""}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 md:gap-3">
            {/* Zoom controls - Hidden on mobile */}
            {!isMobile && (
              <div className="flex items-center gap-1 bg-muted/30 rounded-lg p-1">
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-8 w-8 text-muted-foreground hover:bg-primary/20 hover:text-primary transition-colors"
                  onClick={() => {
                    setZoomLevel((prev) => Math.max(prev - 0.25, 1));
                    if (zoomLevel - 0.25 <= 1) setPanPosition({ x: 0, y: 0 });
                  }}
                  disabled={zoomLevel <= 1}
                >
                  <ZoomOut className="h-4 w-4" />
                </Button>
                <span className="text-sm w-16 text-center font-semibold text-primary">
                  {Math.round(zoomLevel * 100)}%
                </span>
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-8 w-8 text-muted-foreground hover:bg-primary/20 hover:text-primary transition-colors"
                  onClick={() =>
                    setZoomLevel((prev) => Math.min(prev + 0.25, 5))
                  }
                  disabled={zoomLevel >= 5}
                >
                  <ZoomIn className="h-4 w-4" />
                </Button>
              </div>
            )}

            {hasProcessed && onDownload && (
              <Button
                variant="outline"
                size={isMobile ? "sm" : "sm"}
                onClick={onDownload}
                className="flex-shrink-0 border-primary/30 hover:border-primary/50 hover:bg-primary/20 font-semibold transition-colors"
              >
                <Download className="h-4 w-4 mr-1 md:mr-2" />
                {!isMobile && "Download"}
              </Button>
            )}

            <Button
              variant="ghost"
              size="icon"
              className="h-9 w-9 text-muted-foreground hover:bg-red-500/20 hover:text-red-400 rounded-lg transition-colors"
              onClick={onClose}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Main content */}
        <div
          ref={containerRef}
          className={cn(
            "flex-1 overflow-hidden relative flex items-center justify-center p-0",
            zoomLevel > 1
              ? isDragging
                ? "cursor-grabbing"
                : "cursor-grab"
              : "cursor-default"
          )}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseLeave}
        >
          {hasProcessed ? (
            <div
              className="w-full h-full flex items-center justify-center"
              style={{
                transform: `scale(${zoomLevel}) translate(${panPosition.x / zoomLevel}px, ${panPosition.y / zoomLevel}px)`,
                transition: isDragging
                  ? "none"
                  : "transform 0.2s cubic-bezier(0.4, 0, 0.2, 1)",
                transformOrigin: "center center",
              }}
            >
              <div
                className="w-full h-full"
                style={
                  {
                    ["--handle-scale" as string]: `${1 / zoomLevel}`,
                  } as React.CSSProperties
                }
              >
                <ImageComparisonSlider
                  firstImage={image.originalUrl}
                  secondImage={image.processedUrl}
                  firstImageSize={image.size}
                  secondImageSize={image.processedSize || image.size}
                  className="w-full h-full [&_button]:!scale-[var(--handle-scale)] [&_button]:transition-transform"
                  showLabels={true}
                  formatBytes={formatBytes}
                />
              </div>
            </div>
          ) : (
            <div
              className="flex flex-col items-center gap-3"
              style={{
                transform: `scale(${zoomLevel}) translate(${panPosition.x / zoomLevel}px, ${panPosition.y / zoomLevel}px)`,
                transition: isDragging
                  ? "none"
                  : "transform 0.2s cubic-bezier(0.4, 0, 0.2, 1)",
              }}
            >
              <p className="text-sm text-muted-foreground font-medium bg-muted/50 px-3 py-1.5 rounded-lg">
                Original ({formatBytes(image.size)})
              </p>
              <div className="relative overflow-hidden bg-card border border-border rounded-xl shadow-lg">
                <img
                  src={image.originalUrl}
                  alt="Original"
                  className="object-contain max-w-full max-h-[calc(80vh-200px)]"
                  draggable={false}
                />
              </div>
            </div>
          )}
        </div>

        {/* Bottom navigation - Mobile responsive */}
        <div className="flex justify-between items-center p-4 md:p-5 border-t border-white/20 dark:border-white/20 bg-card/80 backdrop-blur-sm">
          <Button
            variant="ghost"
            onClick={onPrevious}
            disabled={!hasPrevious}
            className="gap-2 text-muted-foreground hover:bg-primary/20 hover:text-primary disabled:opacity-50 transition-colors rounded-xl"
            size={isMobile ? "sm" : "default"}
          >
            <ArrowLeft className="h-4 w-4" />
            {!isMobile && "Previous"}
          </Button>

          {isMobile && currentIndex !== undefined && totalCount > 0 && (
            <span className="text-xs text-muted-foreground font-medium bg-muted/50 px-2 py-1 rounded-lg">
              {currentIndex + 1} of {totalCount}
            </span>
          )}

          <Button
            variant="ghost"
            onClick={onNext}
            disabled={!hasNext}
            className="gap-2 text-muted-foreground hover:bg-primary/20 hover:text-primary disabled:opacity-50 transition-colors rounded-xl"
            size={isMobile ? "sm" : "default"}
          >
            {!isMobile && "Next"}
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
