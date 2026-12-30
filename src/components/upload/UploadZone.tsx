import React, { useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Button } from "@/components/ui/button";
import { Upload, FileImage, Archive, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

interface UploadZoneProps {
  onFilesSelected: (files: File[]) => void;
  compact?: boolean;
  className?: string;
}

export const UploadZone = React.memo(function UploadZone({
  onFilesSelected,
  compact = false,
  className,
}: UploadZoneProps) {
  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      onFilesSelected(acceptedFiles);
    },
    [onFilesSelected]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "image/*": [
        ".png",
        ".jpg",
        ".jpeg",
        ".webp",
        ".avif",
        ".gif",
        ".bmp",
        ".tiff",
        ".tif",
        ".svg",
      ],
      "application/zip": [".zip"],
      "application/x-zip-compressed": [".zip"],
    },
    multiple: true,
    noClick: false,
    noKeyboard: false,
  });

  if (compact) {
    return (
      <Button
        {...getRootProps()}
        variant="outline"
        className={cn(
          "border-2 border-dashed border-border hover:border-primary bg-card hover:bg-primary/10 transition-all duration-300 gap-2 rounded-full",
          isDragActive && "border-primary bg-primary/10",
          className
        )}
      >
        <input {...getInputProps()} />
        <Upload className="h-4 w-4" />
        Add More Images
      </Button>
    );
  }

  return (
    <div
      {...getRootProps()}
      className={cn(
        "w-full max-w-5xl mx-auto p-16 border-2 border-dashed rounded-3xl transition-all duration-300 cursor-pointer group relative overflow-hidden backdrop-blur-xl",
        isDragActive
          ? "border-primary bg-primary/10 shadow-xl shadow-primary/20"
          : "border-border hover:border-primary/60 hover:bg-primary/5 bg-card/40",
        className
      )}
      role="button"
      tabIndex={0}
      aria-label="Upload zone for images and archives"
    >
      <input {...getInputProps()} aria-label="File input" />

      {/* Liquid glass effect */}
      <div className="absolute inset-0 bg-gradient-to-br from-white/10 via-transparent to-white/5 pointer-events-none" />
      {/* Background gradient effect */}
      <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-secondary/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

      <div className="relative flex flex-col items-center justify-center space-y-8 text-center">
        <div className="relative">
          <div className="p-8 rounded-full bg-primary/10 group-hover:bg-primary/20 transition-all duration-300 shadow-2xl">
            <Upload className="h-16 w-16 text-primary group-hover:scale-110 transition-transform duration-300" />
          </div>
          <div className="absolute -top-2 -right-2 p-2 rounded-full bg-secondary/20 opacity-0 group-hover:opacity-100 transition-all duration-300 delay-100">
            <Sparkles className="h-4 w-4 text-secondary" />
          </div>
        </div>

        <div className="space-y-4">
          <h3 className="text-3xl font-bold group-hover:text-primary transition-colors duration-300">
            {isDragActive ? "Drop your files here" : "Drag & Drop Images"}
          </h3>
          <p className="text-xl text-muted-foreground group-hover:text-foreground transition-colors">
            or click to browse files
          </p>
          <div className="max-w-lg mx-auto">
            <p className="text-base text-muted-foreground leading-relaxed">
              Browser-decodable inputs:{" "}
              <span className="font-semibold text-primary">
                PNG, JPEG, WebP, AVIF, GIF, BMP, TIFF, SVG (browser-dependent)
              </span>
              <br />
              <span className="text-sm">
                Plus ZIP archives
              </span>
            </p>
          </div>
        </div>

        <div className="flex items-center justify-center space-x-12 pt-6">
          <div className="flex items-center space-x-3 text-muted-foreground group-hover:text-foreground transition-colors">
            <div className="p-3 rounded-xl bg-card group-hover:bg-primary/10 transition-colors border border-border">
              <FileImage className="h-6 w-6" />
            </div>
            <span className="font-medium">Images</span>
          </div>
          <div className="flex items-center space-x-3 text-muted-foreground group-hover:text-foreground transition-colors">
            <div className="p-3 rounded-xl bg-card group-hover:bg-primary/10 transition-colors border border-border">
              <Archive className="h-6 w-6" />
            </div>
            <span className="font-medium">Archives</span>
          </div>
        </div>
      </div>
    </div>
  );
});
