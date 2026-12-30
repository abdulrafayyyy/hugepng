import { StateCreator } from "zustand";
import { ImageState } from "../useImageStore";
import { AnalyticsData } from "@/types";

export const analyticsSlice = (set: any, get: () => ImageState) => ({
  updateAnalytics: (data: Partial<AnalyticsData>) => {
    set((state: ImageState) => {
      // With immer, we can directly merge the data
      Object.assign(state.analytics, data);
    });
  },
});
