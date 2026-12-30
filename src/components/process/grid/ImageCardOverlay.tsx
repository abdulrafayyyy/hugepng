import { useState } from "react";
import { ImageFile } from "@/types";
import { ImageCardHoverControls } from "./ImageCardHoverControls";
import { Button } from "@/components/ui/button";
import {
  Play,
  Download,
  Eye,
  MoreVertical,
  Trash2,
  RefreshCw,
  Pencil,
  Maximize2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useIsMobile } from "@/hooks/use-mobile";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface ImageCardOverlayProps {
  image: ImageFile;
  isHovered: boolean;
  onProcess: () => Promise<void>;
  onDownload: () => void;
  onOpenFullscreen?: () => void;
  onDelete?: () => void;
  onRename?: () => void;
  isProcessing?: boolean;
}

export function ImageCardOverlay({
  image,
  isHovered,
  onProcess,
  onDownload,
  onOpenFullscreen,
  onDelete,
  onRename,
  isProcessing = false,
}: ImageCardOverlayProps) {
  const isMobile = useIsMobile();
  const hasProcessed = image.processedUrl && image.processingStatus === "done";

  // On mobile, show a simplified overlay with menu and delete
  if (isMobile) {
    return (
      <div
        className={cn(
          "absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity duration-300",
          isHovered ? "opacity-100" : "opacity-0"
        )}
      >
        {/* Top-right corner buttons */}
        <div className="absolute top-3 right-3 flex items-center gap-2">
          {/* Dropdown Menu for Actions */}
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
              <Button
                size="default"
                variant="secondary"
                className="rounded-full shadow-lg w-10 h-10 p-0"
                onClick={(e) => e.stopPropagation()}
              >
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="w-48"
              onClick={(e) => e.stopPropagation()}
            >
              {!hasProcessed && !isProcessing && (
                <DropdownMenuItem
                  onSelect={(e) => {
                    e.preventDefault();
                    onProcess();
                  }}
                  className="gap-2 cursor-pointer"
                >
                  <RefreshCw className="h-4 w-4" />
                  Process
                </DropdownMenuItem>
              )}

              {hasProcessed && (
                <DropdownMenuItem
                  onSelect={(e) => {
                    e.preventDefault();
                    onDownload();
                  }}
                  className="gap-2 cursor-pointer"
                >
                  <Download className="h-4 w-4" />
                  Download
                </DropdownMenuItem>
              )}

              {onRename && (
                <DropdownMenuItem
                  onSelect={(e) => {
                    e.preventDefault();
                    onRename();
                  }}
                  className="gap-2 cursor-pointer"
                >
                  <Pencil className="h-4 w-4" />
                  Rename
                </DropdownMenuItem>
              )}

              {onOpenFullscreen && (
                <DropdownMenuItem
                  onSelect={() => {
                    onOpenFullscreen();
                  }}
                  className="gap-2 cursor-pointer"
                >
                  <Maximize2 className="h-4 w-4" />
                  View
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>

          {/* Delete Button - Always visible as icon only */}
          {onDelete && (
            <Button
              size="default"
              variant="destructive"
              onClick={(e) => {
                e.stopPropagation();
                onDelete();
              }}
              className="rounded-full shadow-lg w-10 h-10 p-0"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          )}
        </div>
      </div>
    );
  }

  // Desktop overlay with full controls
  return (
    <div
      className={cn(
        "absolute inset-0 transition-all duration-300",
        isHovered ? "opacity-100" : "opacity-0"
      )}
    >
      {/* Full hover controls for desktop */}
      {onRename && onOpenFullscreen && (
        <ImageCardHoverControls
          image={image}
          isHovered={isHovered}
          isProcessing={isProcessing}
          onProcess={onProcess}
          onRename={onRename}
          onDownload={onDownload}
          onOpenFullscreen={onOpenFullscreen}
          onDelete={onDelete}
        />
      )}
    </div>
  );
}
