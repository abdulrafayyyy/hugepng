import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { motion, AnimatePresence } from "framer-motion";
import { Upload, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useIsMobile } from "@/hooks/use-mobile";

interface DropZoneOverlayProps {
  onFilesSelected: (files: File[]) => void;
  showAddButton?: boolean;
}

export function DropZoneOverlay({
  onFilesSelected,
  showAddButton = true,
}: DropZoneOverlayProps) {
  const [isDragging, setIsDragging] = useState(false);
  const isMobile = useIsMobile();

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      if (acceptedFiles.length > 0) {
        onFilesSelected(acceptedFiles);
      }
      setIsDragging(false);
    },
    [onFilesSelected]
  );

  const { getRootProps, getInputProps, open } = useDropzone({
    onDrop,
    noClick: true,
    noKeyboard: true,
    accept: {
      "image/*": [".png", ".jpg", ".jpeg", ".webp", ".avif"],
      "application/zip": [".zip"],
    },
    onDragEnter: () => setIsDragging(true),
    onDragLeave: () => setIsDragging(false),
  });

  return (
    <>
      {/* Full-page drop zone overlay */}
      <div
        {...getRootProps()}
        className="fixed inset-0 pointer-events-none z-[100]"
      >
        <input {...getInputProps()} />
        <AnimatePresence>
          {isDragging && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-primary/20 backdrop-blur-sm pointer-events-auto"
            >
              <div className="flex items-center justify-center h-full">
                <motion.div
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.9, opacity: 0 }}
                  className="bg-card border-2 border-dashed border-primary rounded-2xl p-12 text-center"
                >
                  <div className="rounded-full p-6 bg-primary/10 inline-block mb-4">
                    <Upload className="h-12 w-12 text-primary" />
                  </div>
                  <h3 className="text-2xl font-semibold text-foreground mb-2">
                    Drop Images Here
                  </h3>
                  <p className="text-muted-foreground">
                    Add more images to your collection
                  </p>
                </motion.div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Floating Add More button - Desktop & Mobile */}
      {showAddButton && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className={`fixed z-50 ${
            isMobile ? "bottom-24 right-4" : "bottom-6 right-6"
          }`}>
          <Button
            onClick={open}
            size={isMobile ? "default" : "lg"}
            className={`rounded-xl shadow-lg shadow-primary/20 hover:shadow-xl hover:shadow-primary/30 transition-all hover:scale-105 ${
              isMobile ? "h-12 w-12 p-0" : "h-14 px-6"
            } bg-primary hover:bg-primary/90 border border-primary/20`}>
            <Plus className={`${isMobile ? "h-5 w-5" : "h-5 w-5 mr-2"}`} />
            {!isMobile && "Add More Images"}
          </Button>
        </motion.div>
      )}
    </>
  );
}
