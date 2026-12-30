import { create } from "zustand";
import { immer } from "zustand/middleware/immer";
import { ImageFile, ImageSettings, AnalyticsData } from "@/types";
import { addImagesSlice } from "./slices/addImagesSlice";
import { processImagesSlice } from "./slices/processImagesSlice";
import { imageSelectionSlice } from "./slices/imageSelectionSlice";
import { imageSettingsSlice } from "./slices/imageSettingsSlice";
import { analyticsSlice } from "./slices/analyticsSlice";
import { imageOperationsSlice } from "./slices/imageOperationsSlice";

// Base state interface
export interface ImageState {
  images: Record<string, ImageFile>;
  selectedImages: string[];
  defaultSettings: ImageSettings;
  analytics: AnalyticsData;
}

// Initial state values
export const initialState: ImageState = {
  images: {},
  selectedImages: [],
  defaultSettings: {
    format: "webp",
    quality: 80,
    stripMetadata: true,
  },
  analytics: {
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
  },
};

// Define the store types more precisely
type StoreWithSlices = ImageState &
  ReturnType<typeof addImagesSlice> &
  ReturnType<typeof processImagesSlice> &
  ReturnType<typeof imageSelectionSlice> &
  ReturnType<typeof imageSettingsSlice> &
  ReturnType<typeof analyticsSlice> &
  ReturnType<typeof imageOperationsSlice>;

// Create the store with Zustand and immer middleware
export const useImageStore = create<StoreWithSlices>()(
  immer((set, get) => ({
    ...initialState,
    ...addImagesSlice(set, get),
    ...processImagesSlice(set, get),
    ...imageSelectionSlice(set, get),
    ...imageSettingsSlice(set, get),
    ...analyticsSlice(set, get),
    ...imageOperationsSlice(set, get),
  }))
);
