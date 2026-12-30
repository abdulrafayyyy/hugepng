/**
 * Format bytes to human-readable string
 */
export function formatBytes(bytes: number, decimals: number = 1) {
  if (bytes === 0) return "0 B";

  const k = 1024;
  const dm = decimals <0 ? 0 : decimals;
  const sizes = ["B", "KB", "MB", "GB", "TB", "PB", "EB", "ZB", "YB"];

  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + " " + sizes[i];
}

/**
 * Calculate savings percentage between original and processed file
 */
export function getSavingsPercentage(image: { size: number; processedSize?: number }) {
  if (!image.processedSize) return "0.0";

  const originalSize = image.size || 0;
  const processedSize = image.processedSize || 0;

  if (originalSize === 0) return "0.0";

  const savedPercentage = ((originalSize - processedSize) / originalSize) * 100;
  return savedPercentage.toFixed(1);
}

/**
 * Get compression efficiency label based on percentage saved
 */
export function getCompressionEfficiencyLabel(percentage: number) {
  if (percentage >= 75) return "Excellent";
  if (percentage >= 50) return "Good";
  if (percentage >= 25) return "Fair";
  return "Minimal";
}

/**
 * Get compression efficiency color class based on percentage saved
 */
export function getCompressionEfficiencyColor(percentage: number) {
  if (percentage >= 75) return "text-secondary";
  if (percentage >= 50) return "text-primary";
  if (percentage >= 25) return "text-warning";
  return "text-foreground";
}

/**
 * Format processing time in ms to human-readable string
 */
export function formatTime(ms: number): string {
  if (ms <1) return "0ms";
  if (ms <1000) return `${Math.round(ms)}ms`;
  return `${(ms / 1000).toFixed(2)}s`;
}
