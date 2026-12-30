import { ImageFile, ProcessingStatus } from "@/types";
import { RefreshCw, AlertTriangle } from "lucide-react";

interface ImageCardContentProps {
  image: ImageFile;
  processingStatus: ProcessingStatus;
  error?: string;
}
export function ImageCardContent({
  image,
  processingStatus,
  error,
}: ImageCardContentProps) {
  if (image.processedUrl && processingStatus === "done") {
    return (
      <div className="relative aspect-[4/3] w-full">
        <img
          src={image.processedUrl}
          alt="Processed image"
          className="w-full h-full object-cover"
        />
        <div className="absolute top-2 right-2 bg-primary/90 text-primary-foreground text-xs px-2 py-1 rounded-md font-medium">
          Processed
        </div>
      </div>
    );
  }

  return (
    <div className="relative aspect-[4/3] w-full">
      <img
        src={image.originalUrl}
        alt={image.name}
        className="w-full h-full object-cover"
      />

      {processingStatus === "processing" && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="flex flex-col items-center text-white">
            <RefreshCw className="h-8 w-8 animate-spin mb-2" />
            <span>Processing...</span>
          </div>
        </div>
      )}

      {processingStatus === "error" && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="flex flex-col items-center text-white">
            <AlertTriangle className="h-8 w-8 text-destructive mb-2" />
            <span>{error || "Processing failed"}</span>
          </div>
        </div>
      )}
    </div>
  );
}
