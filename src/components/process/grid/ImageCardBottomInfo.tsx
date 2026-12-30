import React from "react";
import { ImageFile } from "@/types";
import { formatBytes, getSavingsPercentage } from "@/lib/format";

interface ImageCardBottomInfoProps {
  image: ImageFile;
}

export function ImageCardBottomInfo({ image }: ImageCardBottomInfoProps) {
  const isProcessed = !!image.processedUrl && image.processingStatus === "done";
  const savingsPercentage = isProcessed ? getSavingsPercentage(image) : null;

  return (
    <div className="space-y-2">
      <p className="text-foreground font-semibold text-sm truncate pr-2">{image.name}</p>
      <div className="flex justify-between items-center text-xs">
        <span className="text-muted-foreground font-medium">{formatBytes(image.size)}</span>
        {isProcessed && (
          <div className="flex items-center gap-1.5 text-right">
            <span className="text-primary font-semibold">
              {formatBytes(image.processedSize || 0)}
            </span>
            <span className="text-primary bg-primary/10 px-2 py-0.5 rounded-full font-semibold">
              {savingsPercentage}%
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
