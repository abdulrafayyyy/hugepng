import { useCallback } from "react";
import { ImageFile } from "@/types";
import { useToast } from "@/hooks/use-toast";
import {
  loadImageFromFile,
  drawImageToCanvas,
  processMetadata,
} from "@/utils/imageProcessing";
import { getFormatConfig, updateFilename } from "@/utils/formatConverter";
import {
  createBlobFromCanvas,
  validateBlobFormat,
} from "@/utils/blobGenerator";
import { logger, perfLogger } from "@/utils/logger";

export function useImageProcessor() {
  const { toast } = useToast();

  const processImage = useCallback(
    async (image: ImageFile): Promise<{ url: string; size: number } | null> => {
      const startTime = perfLogger.start(`Process ${image.name}`);

      try {
        const { settings } = image;
        const { format, quality, stripMetadata } = settings;
        const file =
          image.file || new File([], image.name, { type: image.type });

        logger.log(
          `Processing ${image.name}: Selected format: ${format}, Quality: ${quality}%`
        );

        // Load and draw image to canvas
        const img = await loadImageFromFile(file);
        const canvas = drawImageToCanvas(img);

        // Process metadata if requested
        await processMetadata(file, stripMetadata, image.name);

        // Get format configuration
        const formatConfig = getFormatConfig(format, quality, image.type);
        const { targetMimeType, qualityValue, fileExtension } = formatConfig;

        logger.log(
          `Converting ${image.name} from ${image.type} to ${targetMimeType} with quality: ${
            qualityValue ? qualityValue * 100 + "%" : "lossless"
          }`
        );

        // Create blob from canvas
        const blob = await createBlobFromCanvas(
          canvas,
          targetMimeType,
          qualityValue,
          format
        );

        // Verify the blob format
        const { isSupported, actualType } = validateBlobFormat(
          blob,
          targetMimeType,
          format
        );

        logger.log(
          `Expected: ${targetMimeType}, Got: ${actualType}, Size: ${blob.size} bytes`
        );

        if (!isSupported) {
          throw new Error(`This browser cannot encode ${targetMimeType}. Choose PNG, JPEG or WebP.`);
        }

        // Update filename if format changed
        const processedName = updateFilename(image.name, format, fileExtension);
        if (processedName !== image.name) {
          logger.log(`Updated filename: ${image.name} -> ${processedName}`);
        }

        // Create URL for the blob
        const url = URL.createObjectURL(blob);

        perfLogger.end(`Process ${image.name}`, startTime);
        return { url, size: blob.size };
      } catch (error) {
        logger.error("Error processing image:", error);
        toast({
          title: "Processing Error",
          description: `Failed to process ${image.name}: ${(error as Error).message}`,
          variant: "destructive",
        });
        return null;
      }
    },
    [toast]
  );

  const batchProcess = useCallback(
    async (
      images: Record<string, ImageFile>,
      onProgress?: (
        id: string,
        status: string,
        result?: { url: string; size: number }
      ) => void
    ) => {
      const imageIds = Object.keys(images);
      const results: Record<string, { url: string; size: number } | null> = {};

      // Process images in batches to avoid browser freezing
      const batchSize = 3; // Process 3 images at a time

      for (let i = 0; i < imageIds.length; i += batchSize) {
        const batch = imageIds.slice(i, i + batchSize);

        // Process batch in parallel
        const batchPromises = batch.map(async (id) => {
          const image = images[id];
          if (onProgress) {
            onProgress(id, "processing");
          }

          const result = await processImage(image);
          results[id] = result;

          if (onProgress && result) {
            onProgress(id, "done", result);
          } else if (onProgress) {
            onProgress(id, "error");
          }

          return { id, result };
        });

        // Wait for the current batch to complete before starting the next one
        await Promise.all(batchPromises);
      }

      return results;
    },
    [processImage]
  );

  return {
    processImage,
    batchProcess,
  };
}
