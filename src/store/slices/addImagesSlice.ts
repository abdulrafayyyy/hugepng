import { StateCreator } from "zustand";
import { ImageState } from "../useImageStore";
import { ImageFile } from "@/types";

const generateUniqueId = () => {
  return `img_${Math.random().toString(36).substring(2, 9)}_${Date.now()}`;
};

export const addImagesSlice = (set: any, get: () => ImageState) => ({
  addImages: (files: File[]) => {
    set((state: ImageState) => {
      const newImages: Record<string, ImageFile> = {};
      let totalOriginalSize = state.analytics.totalOriginalSize;

      files.forEach((file) => {
        const id = generateUniqueId();
        const url = URL.createObjectURL(file);

        newImages[id] = {
          id,
          file,
          name: file.name,
          type: file.type,
          size: file.size,
          originalUrl: url,
          processingStatus: "idle" as const,
          settings: {
            ...get().defaultSettings,
          },
        };

        totalOriginalSize += file.size;

        // Load image dimensions asynchronously
        if (file.type.startsWith("image/")) {
          const img = new Image();
          img.onload = () => {
            set((state: ImageState) => {
              if (state.images[id]) {
                state.images[id].width = img.width;
                state.images[id].height = img.height;
              }
            });
          };
          img.src = url;
        }
      });

      // Update format distribution
      files.forEach((file) => {
        const format = file.type.split("/")[1].toLowerCase();
        state.analytics.formatDistribution.input[format] =
          (state.analytics.formatDistribution.input[format] || 0) + 1;
      });

      // With immer, we can directly mutate state
      Object.assign(state.images, newImages);
      state.analytics.totalOriginalSize = totalOriginalSize;
    });
  },

  removeImage: (id: string) => {
    set((state: ImageState) => {
      const image = state.images[id];
      if (!image) return;

      // Revoke object URLs to prevent memory leaks
      if (image.originalUrl) {
        URL.revokeObjectURL(image.originalUrl);
      }
      if (image.processedUrl) {
        URL.revokeObjectURL(image.processedUrl);
      }

      // Update analytics if the image was processed
      if (image.processingStatus === "done" && image.processedSize) {
        state.analytics.totalProcessedImages -= 1;
        state.analytics.totalOriginalSize -= image.size;
        state.analytics.totalProcessedSize -= image.processedSize;
        state.analytics.totalSizeSaved =
          state.analytics.totalOriginalSize -
          state.analytics.totalProcessedSize;

        // Recalculate average reduction
        if (state.analytics.totalProcessedImages > 0) {
          state.analytics.averageReduction =
            (state.analytics.totalSizeSaved /
              state.analytics.totalOriginalSize) *
            100;
        } else {
          state.analytics.averageReduction = 0;
        }
      }

      // Filter out the image id from selectedImages
      state.selectedImages = state.selectedImages.filter(
        (selectedId) => selectedId !== id
      );

      // Delete the image
      delete state.images[id];
    });
  },

  clearImages: () => {
    set((state: ImageState) => {
      // Revoke all object URLs
      Object.values(state.images).forEach((image) => {
        if (image.originalUrl) {
          URL.revokeObjectURL(image.originalUrl);
        }
        if (image.processedUrl) {
          URL.revokeObjectURL(image.processedUrl);
        }
      });

      // Reset state
      state.images = {};
      state.selectedImages = [];
      state.analytics = {
        totalProcessedImages: 0,
        totalOriginalSize: 0,
        totalProcessedSize: 0,
        totalSizeSaved: 0,
        averageReduction: 0,
        qualityDistribution: {},
        formatDistribution: {
          input: {},
          output: {},
        },
        processingTimes: [],
        sizeReductionHistory: [],
      };
    });
  },
});
