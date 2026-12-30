import React from "react";
import { ImageFile } from "@/types";
import { Badge } from "@/components/ui/badge";

interface ImageCardTopOverlayProps {
  image: ImageFile;
  isHovered: boolean;
}

export function ImageCardTopOverlay({
  image,
  isHovered,
}: ImageCardTopOverlayProps) {
  const isProcessed = !!image.processedUrl && image.processingStatus === "done";
  const formatLabel = isProcessed ? image.settings.format.toUpperCase() : "";

  return (
    <div className="absolute top-0 left-0 right-0 flex justify-start items-start p-3 z-10">
      {/* Format badge - only show when not hovered to avoid overlap */}
      {!isHovered && (
        <div className="flex flex-col items-start gap-2">
          {/* Format badge */}
          {isProcessed && formatLabel && (
            <Badge className="bg-black/90 text-white text-xs font-medium px-2 py-1 border border-white/30 backdrop-blur-sm">
              {formatLabel}
            </Badge>
          )}
        </div>
      )}
    </div>
  );
}
