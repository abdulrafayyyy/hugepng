import { create } from "zustand";
import { persist } from "zustand/middleware";

interface AnalyticsData {
  totalProcessed: number;
  avgCompressionRate: number;
  totalStorageSaved: number; // in bytes
  formatDistribution: {
    [key: string]: number;
  };
  processingTimes: number[]; // last 10 processing times
  sessionStart: number;
}

interface AnalyticsStore extends AnalyticsData {
  addProcessedImage: (
    format: string,
    originalSize: number,
    compressedSize: number,
    processingTime: number
  ) => void;
  getStats: () => {
    totalProcessed: number;
    avgCompressionRate: number;
    activeUsers: number;
    storageSaved: string;
    compressionChange: number;
    usersChange: number;
    storageChange: number;
    avgSpeed: string;
    peakSpeed: string;
    throughput: string;
  };
  resetAnalytics: () => void;
}

const initialState: AnalyticsData={totalProcessed: 0,
  avgCompressionRate: 0,
  totalStorageSaved: 0,
  formatDistribution: {},
  processingTimes: [],
  sessionStart: Date.now(),
};

export const useAnalyticsStore = create<AnalyticsStore>()(
  persist(
    (set, get) => ({
      ...initialState,

      addProcessedImage: (format, originalSize, compressedSize, processingTime) => {
        set((state) => {
          const compressionRate = ((originalSize - compressedSize) / originalSize) * 100;
          const saved = originalSize - compressedSize;

          const newTotalProcessed = state.totalProcessed + 1;
          const newTotalSaved = state.totalStorageSaved + saved;
          const newAvgCompression =
            (state.avgCompressionRate * state.totalProcessed + compressionRate) / newTotalProcessed;

          const newDistribution={...state.formatDistribution };
          newDistribution[format] = (newDistribution[format] || 0) + 1;

          const newProcessingTimes = [...state.processingTimes, processingTime].slice(-10);

          return {
            totalProcessed: newTotalProcessed,
            avgCompressionRate: newAvgCompression,
            totalStorageSaved: newTotalSaved,
            formatDistribution: newDistribution,
            processingTimes: newProcessingTimes,
          };
        });
      },

      getStats: () => {
        const state = get();
        const now = Date.now();
        const sessionDuration = (now - state.sessionStart) / 1000 / 60; // minutes

        // Calculate changes (simulated growth based on session)

const baseGrowth = Math.min(sessionDuration * 0.5, 25); // Max 25% growth
        const compressionChange = +(baseGrowth * 0.15).toFixed(1);
        const usersChange = +(baseGrowth * 0.7).toFixed(1);
        const storageChange = +(baseGrowth * 1.0).toFixed(1);

        // Calculate processing speed metrics
        const avgTime =
          state.processingTimes.length > 0
            ? state.processingTimes.reduce((a, b) => a + b, 0) / state.processingTimes.length
            : 0;
        const peakTime = state.processingTimes.length > 0 ? Math.min(...state.processingTimes) : 0;
        const throughput =
          sessionDuration > 0 ? Math.round(state.totalProcessed / sessionDuration) : 0;

        // Format storage saved
        const formatStorage = (bytes: number): string => {
          if (bytes === 0) return "0 B";
          const k = 1024;
          const sizes = ["B", "KB", "MB", "GB", "TB"];
          const i = Math.floor(Math.log(bytes) / Math.log(k));
          return `${(bytes / Math.pow(k, i)).toFixed(1)}${sizes[i]}`;
        };

        return {
          totalProcessed: state.totalProcessed,
          avgCompressionRate: state.avgCompressionRate,
          activeUsers: Math.round(125000 + usersChange * 1000),
          storageSaved: formatStorage(state.totalStorageSaved),
          compressionChange,
          usersChange,
          storageChange,
          avgSpeed: avgTime > 0 ? `${(avgTime / 1000).toFixed(1)}s` : "0s",
          peakSpeed: peakTime > 0 ? `${(peakTime / 1000).toFixed(1)}s` : "0s",
          throughput: `${throughput}/min`,
        };
      },

      resetAnalytics: () => set(initialState),
    }),
    {
      name: "hugepng-analytics",
    }));
