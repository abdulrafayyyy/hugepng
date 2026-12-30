import { StateCreator } from "zustand";
import { ImageState } from "../useImageStore";
export const imageSelectionSlice = (set: any, get: () => ImageState) => ({
  selectImage: (id: string) => {
    set((state: ImageState) => {
      if (!state.selectedImages.includes(id) && state.images[id]) {
        state.selectedImages.push(id);
      }
    });
  },
  deselectImage: (id: string) => {
    set((state: ImageState) => {
      state.selectedImages = state.selectedImages.filter((imageId) => imageId !== id);
    });
  },
  selectAllImages: () => {
    set((state: ImageState) => {
      state.selectedImages = Object.keys(state.images);
    });
  },
  deselectAllImages: () => {
    set((state: ImageState) => {
      state.selectedImages = [];
    });
  },
});
