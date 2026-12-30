import { StateCreator } from "zustand";
import { ImageState } from "../useImageStore";
import { ProcessingStatus } from "@/types";
import { useAnalyticsStore } from "../useAnalyticsStore";

export const processImagesSlice = (set: any, get: () => ImageState) => ({
  updateProcessedImage: (
    id: string,
    processedUrl: string,
    processedSize: number
  ) => {
    set((state: ImageState) => {
      const image = state.images[id];
      if (!image) return;

      // If there was a previous processed URL, revoke it
      if (image.processedUrl) {
        URL.revokeObjectURL(image.processedUrl);
      }

      const previousSize = image.processedSize;
      const isNewlyProcessed = previousSize === undefined;

      // Update the image with new processed data
      state.images[id].processedUrl = processedUrl;
      state.images[id].processedSize = processedSize;
      state.images[id].processingStatus = "done";

      // Calculate processing duration if start time exists
      if (state.images[id].processingStartTime) {
        state.images[id].processingDuration =
          Date.now() - state.images[id].processingStartTime;
      }

      // Update analytics
      const sizeSaved = image.size - processedSize;
      const startTime = state.images[id].processingStartTime || Date.now();
      const processingTime = Date.now() - startTime;

      // Track in real-time analytics store
      const outputFormatForAnalytics =
        image.settings.format === "original"
          ? image.file
            ? image.file.type.split("/")[1]
            : image.type.split("/")[1]
          : image.settings.format;

      useAnalyticsStore
        .getState()
        .addProcessedImage(
          outputFormatForAnalytics,
          image.size,
          processedSize,
          processingTime
        );

      if (isNewlyProcessed) {
        state.analytics.totalProcessedImages += 1;
        state.analytics.totalProcessedSize += processedSize;
        state.analytics.totalOriginalSize += image.size;
      } else {
        // Update the difference
        state.analytics.totalProcessedSize =
          state.analytics.totalProcessedSize -
          (previousSize || 0) +
          processedSize;
      }

      // Update total size saved
      state.analytics.totalSizeSaved =
        state.analytics.totalOriginalSize - state.analytics.totalProcessedSize;

      // Update average reduction
      if (state.analytics.totalOriginalSize > 0) {
        state.analytics.averageReduction =
          (state.analytics.totalSizeSaved / state.analytics.totalOriginalSize) *
          100;
      }

      // Update quality distribution
      const quality = image.settings.quality;
      state.analytics.qualityDistribution[quality] =
        (state.analytics.qualityDistribution[quality] || 0) + 1;

      // Update format distribution for input
      const inputFormat = image.file
        ? image.file.type.split("/")[1]
        : image.type.split("/")[1];
      state.analytics.formatDistribution.input[inputFormat] =
        (state.analytics.formatDistribution.input[inputFormat] || 0) + 1;

      // Update format distribution for output
      const outputFormat =
        image.settings.format === "original"
          ? inputFormat
          : image.settings.format;
      state.analytics.formatDistribution.output[outputFormat] =
        (state.analytics.formatDistribution.output[outputFormat] || 0) + 1;

      // Add to size reduction history
      state.analytics.sizeReductionHistory.push({
        timestamp: Date.now(),
        originalSize: image.size,
        processedSize,
      });

      // Add processing time to analytics
      state.analytics.processingTimes.push({
        timestamp: Date.now(),
        duration: processingTime,
        fileSize: image.size,
      });
    });
  },

  setImageProcessingStatus: (
    id: string,
    status: ProcessingStatus,
    error?: string
  ) => {
    set((state: ImageState) => {
      if (!state.images[id]) return;

      state.images[id].processingStatus = status;

      // Record processing start time
      if (status === "processing") {
        state.images[id].processingStartTime = Date.now();
      }

      if (error) {
        state.images[id].error = error;
      } else if (state.images[id].error) {
        delete state.images[id].error;
      }
    });
  },
});
