import { useCallback } from "react";
import JSZip from "jszip";
import { useToast } from "@/hooks/use-toast";
import { logger } from "@/utils/logger";

const imageTypes: Record<string, string> = {
  jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp", avif: "image/avif",
  gif: "image/gif", bmp: "image/bmp", tif: "image/tiff", tiff: "image/tiff", svg: "image/svg+xml",
};

export function useArchiveProcessor() {
  const { toast } = useToast();
  const processArchive = useCallback(async (file: File): Promise<File[]> => {
    if (!/\.zip$/i.test(file.name) && file.type !== "application/zip") {
      toast({ title: "Unsupported archive", description: "Please use a ZIP archive.", variant: "destructive" });
      return [];
    }
    try {
      const zip = await JSZip.loadAsync(await file.arrayBuffer());
      const files: File[] = [];
      for (const entry of Object.values(zip.files)) {
        if (entry.dir) continue;
        const name = entry.name.split("/").pop() || "image";
        const extension = name.split(".").pop()?.toLowerCase() || "";
        const type = imageTypes[extension];
        if (!type) continue;
        const blob = await entry.async("blob");
        files.push(new File([blob], name, { type }));
      }
      return files;
    } catch (error) {
      logger.error("Error processing ZIP file:", error);
      toast({ title: "ZIP extraction failed", description: "Choose a readable ZIP archive.", variant: "destructive" });
      return [];
    }
  }, [toast]);
  return { processArchive };
}
