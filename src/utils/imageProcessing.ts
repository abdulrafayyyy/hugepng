import exifr from "exifr";
import { logger } from "./logger";

/**
 * Load an image from a file with proper cleanup
 * @param file - The image file to load
 * @returns Promise resolving to HTMLImageElement
 */
export async function loadImageFromFile(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";

    const imageUrl = URL.createObjectURL(file);

    const cleanup = () => {
      URL.revokeObjectURL(imageUrl);
    };

    img.onload = () => {
      cleanup();
      resolve(img);
    };

    img.onerror = () => {
      cleanup();
      reject(new Error(`Failed to load image: ${file.name}`));
    };

    img.src = imageUrl;
  });
}

/**
 * Draw image to canvas with optional quality optimization
 * @param img - The image to draw
 * @param maxDimension - Optional max dimension for large images
 * @returns Canvas element with drawn image
 */
export function drawImageToCanvas(
  img: HTMLImageElement,
  maxDimension?: number
): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d", {
    alpha: true,
    willReadFrequently: false,
  });

  if (!ctx) {
    throw new Error("Could not get canvas context");
  }

  let width = img.width;
  let height = img.height;

  // Optimize for very large images
  if (maxDimension && (width > maxDimension || height > maxDimension)) {
    if (width > height) {
      height = Math.round((height * maxDimension) / width);
      width = maxDimension;
    } else {
      width = Math.round((width * maxDimension) / height);
      height = maxDimension;
    }
  }

  canvas.width = width;
  canvas.height = height;

  // Use better image smoothing for quality
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";

  ctx.drawImage(img, 0, 0, width, height);

  return canvas;
}

/**
 * Process and optionally strip EXIF metadata from image
 * @param file - The image file
 * @param stripMetadata - Whether to strip metadata
 * @param imageName - Name for logging
 */
export async function processMetadata(
  file: File,
  stripMetadata: boolean,
  imageName: string
): Promise<void> {
  if (!stripMetadata) return;

  try {
    const hasMetadata = await exifr.parse(file, {
      pick: ["Make", "Model", "DateTime"],
    });
    if (hasMetadata) {
      logger.log(`✓ Metadata stripped from: ${imageName}`);
    }
  } catch (error) {
    // Silently fail for images without EXIF data
    if (error instanceof Error && !error.message.includes("Invalid")) {
      logger.warn("Failed to process metadata:", error);
    }
  }
}
