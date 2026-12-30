import { StateCreator } from "zustand";
import { ImageState } from "../useImageStore";

export const imageOperationsSlice = (set: any, get: () => ImageState) => ({
  renameImage: (id: string, newName: string) => {
    set((state: ImageState) => {
      const image = state.images[id];
      if (!image) return;

      // Get original file extension
      const extension = image.name.split(".").pop();

      // Apply new name with original extension
      state.images[id].name = `${newName}.${extension}`;
    });
  },
  renameAllImages: (prefix: string) => {
    set((state: ImageState) => {
      Object.keys(state.images).forEach((id) => {
        const image = state.images[id];
        if (image) {
          // Add prefix to original name
          state.images[id].name = `${prefix}${image.name}`;
        }
      });
    });
  },
});
