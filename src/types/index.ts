export type ProcessingStatus =
  | "pending"
  | "processing"
  | "done"
  | "error"
  | "idle";

export type ImageFile = {
  id: string;
  name: string;
  type: string;
  size: number;
  originalUrl: string;
  processedUrl?: string;
  processedSize?: number;
  processingStatus: ProcessingStatus;
  settings?: ImageSettings;
  exifData?: any;
  processingStartTime?: number;
  processingDuration?: number;
  file?: File;
  error?: string;
  width?: number;
  height?: number;
};

export type ImageSettings = {
  format: ImageFormat;
  quality: number;
  stripMetadata: boolean;
};

export type ImageFormat =
  | "webp"
  | "jpeg"
  | "png"
  | "avif"
  | "gif"
  | "bmp"
  | "tiff"
  | "svg"
  | "original";

export type FormatDistribution = {
  input: Record<string, number>;
  output: Record<string, number>;
};

export type SizeReductionEntry = {
  timestamp: number;
  originalSize: number;
  processedSize: number;
};

export type ProcessingTimeEntry =
  | number
  | {
      timestamp: number;
      duration: number;
      fileSize: number;
    };

export type AnalyticsData = {
  totalProcessedImages: number;
  totalOriginalSize: number;
  totalProcessedSize: number;
  totalSizeSaved: number;
  averageReduction: number;
  qualityDistribution: Record<string, number>;
  formatDistribution: FormatDistribution;
  processingTimes: ProcessingTimeEntry[];
  sizeReductionHistory: SizeReductionEntry[];
};

export type AppState = "awaiting" | "added" | "processing" | "processed";
