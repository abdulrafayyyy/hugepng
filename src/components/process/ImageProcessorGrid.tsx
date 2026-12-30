import { useState } from "react";
import { ImageFile } from "@/types";
import { motion } from "framer-motion";
import { ImageCard } from "./grid/ImageCard";

interface ImageProcessorGridProps {
  images: ImageFile[];
  onProcess: (image: ImageFile) => void;
  onRename: (image: ImageFile) => void;
  onDownload: (image: ImageFile) => void;
  onDelete?: (image: ImageFile) => void;
  onOpenFullscreen?: (image: ImageFile, index: number) => void;
  isProcessing?: boolean;
  gridColumns?: number;
}

export function ImageProcessorGrid({
  images,
  onProcess,
  onRename,
  onDownload,
  onDelete,
  onOpenFullscreen,
  isProcessing: globalProcessing = false,
  gridColumns = 4,
}: ImageProcessorGridProps) {
  const [processingIds, setProcessingIds] = useState<Set<string>>(new Set());

  const handleProcess = async (image: ImageFile) => {
    if (globalProcessing) return; // Don't allow individual processing during batch processing

    setProcessingIds((prev) => new Set(prev).add(image.id));
    try {
      await onProcess(image);
    } finally {
      setProcessingIds((prev) => {
        const newSet = new Set(prev);
        newSet.delete(image.id);
        return newSet;
      });
    }
  };

  const container={hidden: {
      opacity: 0,
    },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.05,
      },
    },
  };

  const item={hidden: {
      opacity: 0,
      y: 20,
    },
    show: {
      opacity: 1,
      y: 0,
    },
  };

  // Dynamic grid columns based on user selection
  const gridColsClass = `grid-cols-${gridColumns}`;
  const gridStyle={display: "grid",
    gridTemplateColumns: `repeat(${gridColumns}, minmax(0, 1fr))`,
    gap: "1.25rem",
  };

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="show"
      style={gridStyle}
      className="mb-6 min-h-[600px]"
    >
      {images.map((image, index) => (
        <motion.div key={image.id} variants={item}>
          <ImageCard
            image={image}
            isProcessing={processingIds.has(image.id) ||
              (globalProcessing && image.processingStatus === "processing")}
            onProcess={() => handleProcess(image)}
            onRename={() => onRename(image)}
            onDownload={() => onDownload(image)}
            onDelete={onDelete ? () => onDelete(image) : undefined}
            onOpenFullscreen={() => onOpenFullscreen && onOpenFullscreen(image, index)} />
        </motion.div>
      ))}
    </motion.div>
  );
}
