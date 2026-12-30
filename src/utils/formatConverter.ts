import { ImageFormat } from "@/types";

export interface FormatConfig {
  targetMimeType: string;
  qualityValue: number | undefined;
  fileExtension: string;
}

export function getFormatConfig(
  format: ImageFormat,
  quality: number,
  originalType: string
): FormatConfig {
  if (format === "original") {
    return {
      targetMimeType: originalType,
      qualityValue: originalType.includes("png") ? undefined : quality / 100,
      fileExtension: originalType.split("/")[1],
    };
  }

  switch (format) {
    case "jpeg":
      return {
        targetMimeType: "image/jpeg",
        qualityValue: quality / 100,
        fileExtension: "jpg",
      };
    case "png":
      return {
        targetMimeType: "image/png",
        qualityValue: undefined, // PNG doesn't support quality
        fileExtension: "png",
      };
    case "webp":
      return {
        targetMimeType: "image/webp",
        qualityValue: quality / 100,
        fileExtension: "webp",
      };
    case "avif":
      return {
        targetMimeType: "image/avif",
        qualityValue: quality / 100,
        fileExtension: "avif",
      };
    case "gif":
      return {
        targetMimeType: "image/gif",
        qualityValue: undefined, // GIF doesn't support quality
        fileExtension: "gif",
      };
    case "bmp":
      return {
        targetMimeType: "image/bmp",
        qualityValue: undefined, // BMP doesn't support quality
        fileExtension: "bmp",
      };
    case "tiff":
      return {
        targetMimeType: "image/tiff",
        qualityValue: undefined, // TIFF doesn't support quality in canvas
        fileExtension: "tiff",
      };
    case "svg":
      return {
        targetMimeType: "image/svg+xml",
        qualityValue: undefined, // SVG is vector-based
        fileExtension: "svg",
      };
    default:
      return {
        targetMimeType: "image/webp",
        qualityValue: quality / 100,
        fileExtension: "webp",
      };
  }
}

export function updateFilename(
  originalName: string,
  format: ImageFormat,
  fileExtension: string
): string {
  if (format === "original") {
    return originalName;
  }

  const nameWithoutExt = originalName.replace(/\.[^/.]+$/, "");
  return `${nameWithoutExt}.${fileExtension}`;
}
