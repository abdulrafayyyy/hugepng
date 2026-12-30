import { useState, useCallback } from "react";
import { ImageFormat, AppState, ImageFile } from "@/types";
import { ModernBottomBar } from "./ModernBottomBar";
import { motion, AnimatePresence } from "framer-motion";
import { Progress } from "@/components/ui/progress";
import { Card } from "@/components/ui/card";
import { useIsMobile } from "@/hooks/use-mobile";
import { DropZoneOverlay } from "@/components/upload/DropZoneOverlay";
import { useDropzone } from "react-dropzone";
import { Upload } from "lucide-react";

interface ModernProcessLayoutProps {
  children: React.ReactNode;
  selectedFormat: ImageFormat;
  quality: number;
  stripMetadata: boolean;
  isProcessing: boolean;
  imagesCount: number;
  appState: AppState;
  images: ImageFile[];
  onProcessAll: () => void;
  onRemoveExifOnly: () => void;
  onDownloadAll: () => void;
  onOpenRename: () => void;
  onBulkRename?: (prefix: string) => void;
  onFormatChange: (format: ImageFormat) => void;
  onQualityChange: (quality: number) => void;
  onStripMetadataChange?: (value: boolean) => void;
  onAddMoreImages?: (files: File[]) => void;
}

export function ModernProcessLayout({
  children,
  selectedFormat,
  quality,
  stripMetadata,
  isProcessing,
  imagesCount,
  appState,
  images,
  onProcessAll,
  onRemoveExifOnly,
  onDownloadAll,
  onOpenRename,
  onBulkRename,
  onFormatChange,
  onQualityChange,
  onStripMetadataChange,
  onAddMoreImages,
}: ModernProcessLayoutProps) {
  const [isDraggingOver, setIsDraggingOver] = useState(false);
  const isMobile = useIsMobile();

  // Calculate progress
  const processedImages = images.filter(
    (img) => img.processingStatus === "done"
  ).length;
  const processingImages = images.filter(
    (img) => img.processingStatus === "processing"
  ).length;
  const progress = imagesCount > 0 ? (processedImages / imagesCount) * 100 : 0;

  // Drop zone for main content area
  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (acceptedFiles.length > 0 && onAddMoreImages) {
        onAddMoreImages(acceptedFiles);
      }
      setIsDraggingOver(false);
    },
    [onAddMoreImages]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    noClick: true,
    noKeyboard: true,
    accept: {
      "image/*": [".png", ".jpg", ".jpeg", ".webp", ".avif"],
      "application/zip": [".zip"],
    },
    onDragEnter: () => setIsDraggingOver(true),
    onDragLeave: () => setIsDraggingOver(false),
  });

  return (
    <div className="bg-background relative">
      {/* Drop zone overlay for adding more images */}
      {imagesCount > 0 && onAddMoreImages && (
        <DropZoneOverlay
          onFilesSelected={onAddMoreImages}
          showAddButton={false}
        />
      )}

      {/* Modern Bottom Bar */}
      {imagesCount > 0 && (
        <ModernBottomBar
          selectedFormat={selectedFormat}
          quality={quality}
          stripMetadata={stripMetadata}
          isProcessing={isProcessing}
          imagesCount={imagesCount}
          appState={appState}
          images={images}
          onProcessAll={onProcessAll}
          onRemoveExifOnly={onRemoveExifOnly}
          onDownloadAll={onDownloadAll}
          onOpenRename={onOpenRename}
          onBulkRename={onBulkRename}
          onFormatChange={onFormatChange}
          onQualityChange={onQualityChange}
          onStripMetadataChange={onStripMetadataChange}
        />
      )}

      {/* Main Content - Mobile responsive with drop zone */}
      <div {...getRootProps()} className="relative">
        <input {...getInputProps()} />

        <motion.div
          className={`transition-all duration-300 relative ${
            isMobile ? "px-4 pt-3 pb-4" : "px-8 pt-4 pb-4"
          }`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.4 }}
        >
          {/* Drag overlay for content area */}
          <AnimatePresence>
            {(isDragActive || isDraggingOver) && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-primary/10 backdrop-blur-sm border-4 border-dashed border-primary rounded-2xl z-50 flex items-center justify-center pointer-events-none"
              >
                <div className="bg-card/90 backdrop-blur-xl border-2 border-dashed border-primary rounded-xl p-8 text-center">
                  <div className="rounded-full p-4 bg-primary/20 inline-block mb-3">
                    <Upload className="h-8 w-8 text-primary" />
                  </div>
                  <h3 className="text-xl font-semibold text-foreground mb-1">
                    Drop Images Here
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    Add more images to your collection
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="transition-all duration-300">{children}</div>
        </motion.div>
      </div>
    </div>
  );
}
