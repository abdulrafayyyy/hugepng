import { useCallback } from "react";
import { saveAs } from "file-saver";
import JSZip from "jszip";
import { ImageFile } from "@/types";
import { useToast } from "@/hooks/use-toast";
import { logger } from "@/utils/logger";

export function useDownloadOperations() {
  const { toast } = useToast();

  const filenameForBlob = (image: ImageFile, blob: Blob) => {
    const extension = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/avif": "avif" }[blob.type] || blob.type.split("/")[1] || "bin";
    return image.name.replace(/\.[^/.]+$/, "") + "." + extension;
  };

  const downloadSingleImage = useCallback(
    (image: ImageFile) => {
      if (!image.processedUrl) {
        toast({
          title: "No processed image",
          description: "Please process the image before downloading",
          variant: "destructive",
        });
        return;
      }

      // Use encoded blob MIME, not a possibly stale UI selection.
      fetch(image.processedUrl)
        .then((response) => response.blob())
        .then((blob) => {
          const filename = filenameForBlob(image, blob);
          saveAs(blob, filename);

          toast({
            title: "Download started",
            description: `Downloading ${filename}`,
          });
        })
        .catch((err) => {
          logger.error("Download error:", err);
          toast({
            title: "Download failed",
            description: `Error downloading: ${err.message}`,
            variant: "destructive",
          });
        });
    },
    [toast]
  );

  const downloadAllImages = useCallback(
    (images: ImageFile[]) => {
      if (images.length === 0) return;

      const zip = new JSZip();
      const promises: Promise<void>[] = [];

      toast({
        title: "Preparing download",
        description: `Preparing ${images.length} images for download...`,
      });

      images.forEach((image) => {
        if (!image.processedUrl) return;

        const promise = fetch(image.processedUrl)
          .then((response) => response.blob())
          .then((blob) => {
            const filename = filenameForBlob(image, blob);
            zip.file(filename, blob);
          });

        promises.push(promise);
      });

      Promise.all(promises)
        .then(() => {
          return zip.generateAsync({ type: "blob" });
        })
        .then((content) => {
          saveAs(content, "optimized-images.zip");

          toast({
            title: "Download started",
            description: `Downloading ${images.length} optimized images`,
          });
        })
        .catch((err) => {
          logger.error("Error creating zip:", err);
          toast({
            title: "Download failed",
            description: `Error creating zip: ${err.message}`,
            variant: "destructive",
          });
        });
    },
    [toast]
  );

  return {
    downloadSingleImage,
    downloadAllImages,
  };
}
