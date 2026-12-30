import React, { useState } from "react";
import { ImageFile } from "@/types";
import { Button } from "@/components/ui/button";
import {
  Pencil,
  Eye,
  Download,
  Maximize2,
  RefreshCw,
  Trash2,
  MoreVertical,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface ImageCardHoverControlsProps {
  image: ImageFile;
  isHovered: boolean;
  isProcessing: boolean;
  onProcess: () => Promise<void>;
  onRename: () => void;
  onDownload: () => void;
  onOpenFullscreen: () => void;
  onDelete?: () => void;
}

export function ImageCardHoverControls({
  image,
  isHovered,
  isProcessing,
  onProcess,
  onRename,
  onDownload,
  onOpenFullscreen,
  onDelete,
}: ImageCardHoverControlsProps) {
  const isProcessed = !!image.processedUrl && image.processingStatus === "done";

  if (!isHovered || isProcessing) {
    return null;
  }

  return (
    <div className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-fade-in z-30">
      {/* Top-right corner buttons */}
      <div className="absolute top-3 right-3 flex items-center gap-2">
        {/* Dropdown Menu for Actions */}
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger asChild>
            <Button
              size="default"
              variant="secondary"
              className="rounded-full shadow-lg hover:scale-105 transition-transform w-10 h-10 p-0"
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
            {image.processingStatus !== "done" && (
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

            {isProcessed && (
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

            <DropdownMenuItem
              onSelect={() => {
                onOpenFullscreen();
              }}
              className="gap-2 cursor-pointer"
            >
              <Maximize2 className="h-4 w-4" />
              View
            </DropdownMenuItem>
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
            className="rounded-full shadow-lg hover:scale-105 transition-transform w-10 h-10 p-0"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        )}
      </div>
    </div>
  );
}
