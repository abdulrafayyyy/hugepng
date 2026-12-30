import { useState } from "react";
import { motion } from "framer-motion";
import { ImageFormat, AppState, ImageFile } from "@/types";
import { Button } from "@/components/ui/button";
import { Zap, Download, Plus } from "lucide-react";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

interface ModernBottomBarProps {
  selectedFormat: ImageFormat;
  quality: number;
  stripMetadata: boolean;
  isProcessing: boolean;
  imagesCount: number;
  appState: AppState;
  images: ImageFile[];
  onProcessAll: () => void;
  onRemoveExifOnly: () => void;
  onDownloadAll: () => void;
  onOpenRename: () => void;
  onBulkRename?: (prefix: string) => void;
  onFormatChange: (format: ImageFormat) => void;
  onQualityChange: (quality: number) => void;
  onStripMetadataChange?: (value: boolean) => void;
}

export function ModernBottomBar({
  selectedFormat,
  quality,
  stripMetadata,
  isProcessing,
  imagesCount,
  appState,
  images,
  onProcessAll,
  onRemoveExifOnly,
  onDownloadAll,
  onOpenRename,
  onBulkRename,
  onFormatChange,
  onQualityChange,
  onStripMetadataChange = () => {},
}: ModernBottomBarProps) {
  const { toast } = useToast();
  const [prefix, setPrefix] = useState("");
  const hasProcessedImages = images.some(
    (img) => img.processingStatus === "done"
  );
  const processedCount = images.filter(
    (img) => img.processingStatus === "done"
  ).length;

  const handleAddPrefix = () => {
    if (prefix.trim() && onBulkRename) {
      onBulkRename(prefix.trim());
      toast({
        title: "Prefix Added",
        description: `Added "${prefix.trim()}" to all ${imagesCount} image filenames.`,
      });
      setPrefix("");
    }
  };

  return (
    <motion.div
      initial={{ y: 100 }}
      animate={{ y: 0 }}
      transition={{ type: "spring", damping: 25, stiffness: 300 }}
      className="sticky bottom-0 left-0 right-0 z-[60] mt-6 mb-6"
    >
      <div className="max-w-7xl mx-auto px-4">
        <div className="backdrop-blur-xl bg-card/95 border border-primary/20 rounded-2xl shadow-2xl shadow-primary/10 ring-1 ring-primary/10">
          <div className="px-6 py-4">
            <TooltipProvider>
              <div className="flex items-center justify-between gap-4 flex-wrap lg:flex-nowrap">
                {/* Settings Section - Now Inline */}
                <div className="flex items-center gap-4 flex-shrink-0">
                  {/* Format Selector */}
                  <div className="flex items-center gap-2">
                    <Label className="text-sm font-medium text-muted-foreground whitespace-nowrap">
                      Format:
                    </Label>
                    <Select
                      value={selectedFormat}
                      onValueChange={(value) =>
                        onFormatChange(value as ImageFormat)
                      }
                    >
                      <SelectTrigger className="w-[110px] h-9 bg-background/50 border-primary/20">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="webp">WebP</SelectItem>
                        <SelectItem value="jpeg">JPEG</SelectItem>
                        <SelectItem value="png">PNG</SelectItem>
                        <SelectItem value="original">Original</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Quality Slider */}
                  <div className="flex items-center gap-2 min-w-[180px]">
                    <Label className="text-sm font-medium text-muted-foreground whitespace-nowrap">
                      Quality:
                    </Label>
                    <div className="flex-1 flex items-center gap-2">
                      <Slider
                        value={[quality]}
                        onValueChange={(value) => onQualityChange(value[0])}
                        min={1}
                        max={100}
                        step={1}
                        className="flex-1"
                      />
                      <span className="text-sm font-bold text-primary w-[40px] text-right">
                        {quality}%
                      </span>
                    </div>
                  </div>

                  {/* Strip Metadata Toggle */}
                  <div className="flex items-center gap-2">
                    <Label className="text-sm font-medium text-muted-foreground whitespace-nowrap">
                      Strip Metadata:
                    </Label>
                    <Switch
                      checked={stripMetadata}
                      onCheckedChange={onStripMetadataChange}
                      className="data-[state=checked]:bg-primary"
                    />
                  </div>
                </div>

                {/* Divider */}
                <div className="hidden lg:block h-8 w-px bg-border" />

                {/* Action Buttons */}
                <div className="flex items-center gap-2 flex-shrink-0">
                  {/* Add Filename Prefix - Inline */}
                  <div className="flex items-center gap-2">
                    <Input
                      value={prefix}
                      onChange={(e) => setPrefix(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && prefix.trim()) {
                          handleAddPrefix();
                        }
                      }}
                      placeholder="Add prefix..."
                      className="h-9 w-[140px] bg-background/50 border-primary/20 text-sm"
                    />
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <span>
                          <Button
                            onClick={handleAddPrefix}
                            disabled={!prefix.trim()}
                            variant="ghost"
                            size="icon"
                            className="h-9 w-9 rounded-lg bg-card hover:bg-primary/20 text-muted-foreground hover:text-primary border border-border hover:border-primary/40 transition-all disabled:opacity-50"
                            aria-label="Add prefix to all filenames"
                          >
                            <Plus className="h-4 w-4" />
                          </Button>
                        </span>
                      </TooltipTrigger>
                      <TooltipContent
                        side="top"
                        className="bg-card border-primary/20"
                      >
                        Add Prefix
                      </TooltipContent>
                    </Tooltip>
                  </div>

                  {/* Download All */}
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <span>
                        <Button
                          onClick={onDownloadAll}
                          disabled={!hasProcessedImages}
                          variant="ghost"
                          size="icon"
                          className="h-10 w-10 rounded-xl bg-card hover:bg-primary/20 text-muted-foreground hover:text-primary border border-border hover:border-primary/40 transition-all disabled:opacity-50"
                          aria-label={`Download all ${processedCount} optimized images as ZIP`}
                        >
                          <Download className="h-4 w-4" />
                        </Button>
                      </span>
                    </TooltipTrigger>
                    <TooltipContent
                      side="top"
                      className="bg-card border-primary/20"
                    >
                      Download All
                    </TooltipContent>
                  </Tooltip>

                  {/* Divider */}
                  <div className="h-7 w-px bg-border mx-1.5" />

                  {/* Process All - Primary Action */}
                  <Button
                    onClick={onProcessAll}
                    disabled={isProcessing || appState === "awaiting"}
                    className="bg-secondary hover:bg-secondary/90 text-black font-semibold border-none gap-2 h-10 px-5 rounded-xl shadow-lg shadow-secondary/20 transition-all hover:shadow-xl hover:shadow-secondary/30 disabled:opacity-50"
                  >
                    <Zap className="h-4 w-4" />
                    <span className="hidden sm:inline">
                      {isProcessing ? "Processing..." : "Process All"}
                    </span>
                    <span className="sm:hidden">Process</span>
                  </Button>
                </div>
              </div>
            </TooltipProvider>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
