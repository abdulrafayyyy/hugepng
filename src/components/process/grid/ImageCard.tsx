import { useState } from "react";
import { ImageFile } from "@/types";
import { Card } from "@/components/ui/card";
import { ImageCardContent } from "./ImageCardContent";
import { ImageCardOverlay } from "./ImageCardOverlay";
import { ImageCardTopOverlay } from "./ImageCardTopOverlay";
import { ImageCardBottomInfo } from "./ImageCardBottomInfo";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { useIsMobile } from "@/hooks/use-mobile";
import { logger } from "@/utils/logger";

interface ImageCardProps {
  image: ImageFile;
  onProcess: () => Promise<void>;
  onDownload: (image: ImageFile) => void;
  onViewDetails?: () => void;
  onDelete?: () => void;
  onOpenFullscreen?: () => void;
  onRename?: () => void;
  isProcessing?: boolean;
}

export function ImageCard({
  image,
  onProcess,
  onDownload,
  onViewDetails,
  onDelete,
  onOpenFullscreen,
  onRename,
  isProcessing = false,
}: ImageCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const isMobile = useIsMobile();
  const { toast } = useToast();

  const handleProcess = async () => {
    if (isProcessing) return;
    try {
      await onProcess();
    } catch (error) {
      logger.error("Processing error:", error);
      toast({
        title: "Processing Failed",
        description: "There was an error processing the image.",
        variant: "destructive",
      });
    }
  };

  const handleViewDetails = () => {
    if (onViewDetails) {
      onViewDetails();
    } else if (onOpenFullscreen) {
      onOpenFullscreen();
    }
  };

  return (
    <Card
      className={cn(
        "group relative bg-card backdrop-blur-sm overflow-hidden",
        "border-[5px] border-white dark:border-white",
        "rounded-[20px]",
        "transition-all duration-300 hover:border-primary/60 hover:shadow-xl hover:shadow-primary/10",
        "hover:-translate-y-0.5 cursor-pointer flex flex-col"
      )}
      onMouseEnter={() => !isMobile && setIsHovered(true)}
      onMouseLeave={() => !isMobile && setIsHovered(false)}
      onClick={handleViewDetails}
    >
      <div className="relative w-full overflow-hidden">
        <ImageCardContent
          image={image}
          processingStatus={image.processingStatus || "idle"}
          error={image.error}
        />

        {/* Mobile-friendly overlay */}
        <ImageCardOverlay
          image={image}
          isHovered={isMobile || isHovered}
          onProcess={handleProcess}
          onDownload={() => onDownload(image)}
          onOpenFullscreen={onOpenFullscreen}
          onDelete={onDelete}
          onRename={onRename}
          isProcessing={isProcessing}
        />

        {/* Top overlay with status */}
        <ImageCardTopOverlay image={image} isHovered={isHovered} />
      </div>

      {/* Bottom info - Always visible, more prominent on mobile */}
      <div className="p-3 md:p-4 bg-card/80 backdrop-blur-sm border-t border-white/20 dark:border-white/20">
        <ImageCardBottomInfo image={image} />
      </div>
    </Card>
  );
}
