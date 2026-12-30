import { StateCreator } from "zustand";
import { ImageState } from "../useImageStore";
import { ImageSettings } from "@/types";

export const imageSettingsSlice = (set: any, get: () => ImageState) => ({
  updateImageSettings: (id: string, settings: Partial<ImageSettings>) => {
    set((state: ImageState) => {
      const image = state.images[id];
      if (!image) return;

      // Update settings and reset processing status when settings change
      Object.assign(state.images[id].settings, settings);

      // Reset processing status when settings change
      if (image.processingStatus === "done") {
        state.images[id].processingStatus = "idle" as const;
      }
    });
  },
  updateDefaultSettings: (settings: Partial<ImageSettings>) => {
    set((state: ImageState) => {
      Object.assign(state.defaultSettings, settings);
    });
  },
});
