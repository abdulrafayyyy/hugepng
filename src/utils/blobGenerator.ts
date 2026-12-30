import { ImageFormat } from "@/types";
import { logger } from "./logger";

export async function createBlobFromCanvas(
  canvas: HTMLCanvasElement,
  targetMimeType: string,
  qualityValue: number | undefined,
  format: ImageFormat
): Promise<Blob> {
  const blob = await new Promise<Blob | null>((resolve, reject) => {
    try {
      const callback = (blob: Blob | null) => {
        if (!blob) {
          reject(new Error(`Failed to create ${format.toUpperCase()} blob`));
          return;
        }
        resolve(blob);
      };
      if (qualityValue !== undefined) {
        canvas.toBlob(callback, targetMimeType, qualityValue);
      } else {
        canvas.toBlob(callback, targetMimeType);
      }
    } catch (error) {
      logger.error("Error creating blob:", error);
      reject(error);
    }
  });
  if (!blob) {
    throw new Error(
      `Failed to create ${format.toUpperCase()} blob - format may not be supported by this browser`
    );
  }
  return blob;
}
export function validateBlobFormat(
  blob: Blob,
  targetMimeType: string,
  format: ImageFormat
): {
  isSupported: boolean;
  actualType: string;
} {
  const isSupported = blob.type === targetMimeType;
  return {
    isSupported,
    actualType: blob.type,
  };
}
