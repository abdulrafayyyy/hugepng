import { useState } from "react";
import { useImageStore } from "@/store/useImageStore";
import { useImageProcessor } from "@/hooks/useImageProcessor";
import { useDownloadOperations } from "@/hooks/useDownloadOperations";
import { useToast } from "@/hooks/use-toast";
import { ImageFile, ImageFormat, ProcessingStatus } from "@/types";
import { logger } from "@/utils/logger";

export function useProcessPageLogic() {
  const { toast } = useToast();
  const {
    images,
    defaultSettings,
    updateDefaultSettings,
    updateImageSettings,
    updateProcessedImage,
    setImageProcessingStatus,
  } = useImageStore();
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedFormat, setSelectedFormat] = useState<ImageFormat>(
    defaultSettings.format
  );
  const [quality, setQuality] = useState(defaultSettings.quality);
  const [stripMetadata, setStripMetadata] = useState(
    defaultSettings.stripMetadata
  );
  const { processImage, batchProcess } = useImageProcessor();
  const { downloadSingleImage, downloadAllImages } = useDownloadOperations();

  const imagesArray = Object.values(images);

  const applySettingsToAll = () => {
    if (imagesArray.length === 0) {
      toast({
        title: "No images",
        description: "Add some images before applying settings.",
        variant: "destructive",
      });
      return;
    }

    logger.log(
      `Applying settings to all images: format=${selectedFormat}, quality=${quality}%, stripMetadata=${stripMetadata}`
    );

    imagesArray.forEach((image) => {
      updateImageSettings(image.id, {
        format: selectedFormat,
        quality,
        stripMetadata,
      });
    });

    // Update default settings as well
    updateDefaultSettings({
      format: selectedFormat,
      quality,
      stripMetadata,
    });

    toast({
      title: "Settings Applied",
      description: `Settings applied to all ${imagesArray.length} images. Format: ${selectedFormat}, Quality: ${quality}%`,
    });
  };

  const processAllImages = async () => {
    if (imagesArray.length === 0) {
      toast({
        title: "No images",
        description: "Add some images before processing.",
        variant: "destructive",
      });
      return;
    }

    // First apply current settings to all images
    imagesArray.forEach((image) => {
      updateImageSettings(image.id, {
        format: selectedFormat,
        quality,
        stripMetadata,
      });
    });

    setIsProcessing(true);
    toast({
      title: "Processing Images",
      description: `Processing ${imagesArray.length} images with format: ${selectedFormat}`,
    });

    try {
      // Get updated images with new settings
      const updatedImages = Object.values(useImageStore.getState().images);
      const imagesMap = updatedImages.reduce(
        (acc, img) => {
          acc[img.id] = img;
          return acc;
        },
        {} as Record<string, ImageFile>
      );

      const results = await batchProcess(imagesMap, (id, status, result) => {
        setImageProcessingStatus(id, status as ProcessingStatus);
        if (status === "done" && result) {
          updateProcessedImage(id, result.url, result.size);
        }
      });

      toast({
        title: "Processing Complete",
        description: `Processed ${Object.values(results).filter(Boolean).length} of ${imagesArray.length} images.`,
      });
    } catch (error) {
      logger.error("Processing error:", error);
      toast({
        title: "Processing Error",
        description: `Error processing images: ${(error as Error).message}`,
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const removeExifOnly = async () => {
    if (imagesArray.length === 0) {
      toast({
        title: "No images",
        description: "Add some images before removing EXIF data.",
        variant: "destructive",
      });
      return;
    }

    setIsProcessing(true);
    toast({
      title: "Removing EXIF Data",
      description: `Processing ${imagesArray.length} images...`,
    });

    imagesArray.forEach((image) => {
      updateImageSettings(image.id, {
        format: "original",
        quality: 100,
        stripMetadata: true,
      });
    });

    try {
      const results = await batchProcess(useImageStore.getState().images, (id, status, result) => {
        setImageProcessingStatus(id, status as ProcessingStatus);
        if (status === "done" && result) {
          updateProcessedImage(id, result.url, result.size);
        }
      });

      toast({
        title: "EXIF Removal Complete",
        description: `Re-encoded ${Object.values(results).filter(Boolean).length} of ${imagesArray.length} images without copying EXIF.`,
      });
    } catch (error) {
      logger.error("Processing error:", error);
      toast({
        title: "Processing Error",
        description: `Error removing EXIF data: ${(error as Error).message}`,
        variant: "destructive",
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownloadAll = () => {
    const processedImages = imagesArray.filter(
      (img) => img.processedUrl && img.processingStatus === "done"
    );
    if (processedImages.length === 0) {
      toast({
        title: "No Processed Images",
        description: "Process your images before downloading.",
        variant: "destructive",
      });
      return;
    }
    downloadAllImages(processedImages);
  };

  const processSingleImage = async (image: ImageFile) => {
    // Apply current settings to the image before processing
    updateImageSettings(image.id, {
      format: selectedFormat,
      quality,
      stripMetadata,
    });

    // Get the updated image with new settings
    const updatedImage = {
      ...image,
      settings: {
        format: selectedFormat,
        quality,
        stripMetadata,
      },
    };
    setImageProcessingStatus(image.id, "processing");
    const result = await processImage(updatedImage);
    if (result) {
      updateProcessedImage(image.id, result.url, result.size);
    } else {
      setImageProcessingStatus(image.id, "error");
    }
    return result;
  };

  return {
    selectedFormat,
    setSelectedFormat,
    quality,
    setQuality,
    stripMetadata,
    setStripMetadata,
    isProcessing,
    applySettingsToAll,
    processAllImages,
    removeExifOnly,
    handleDownloadAll,
    processImage: processSingleImage,
    downloadSingleImage,
  };
}
