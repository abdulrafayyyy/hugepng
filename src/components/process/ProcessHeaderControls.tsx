import {
  Search,
  Grid3x3,
  X,
  Trash2,
  CheckCircle,
  Image as ImageIcon,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { AppState } from "@/types";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { UploadZone } from "@/components/upload/UploadZone";

interface ProcessHeaderControlsProps {
  imagesCount: number;
  hasProcessedImages: boolean;
  appState: AppState;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  columns: number;
  rows: number;
  perPage: number;
  currentPage?: number;
  totalPages?: number;
  onColumnsChange: (columns: number) => void;
  onRowsChange: (rows: number) => void;
  onClearAll: () => void;
  onAddMoreImages: (files: File[]) => void;
}

export function ProcessHeaderControls({
  imagesCount,
  hasProcessedImages,
  appState,
  searchQuery,
  onSearchChange,
  columns,
  rows,
  perPage,
  currentPage = 1,
  totalPages = 1,
  onColumnsChange,
  onRowsChange,
  onClearAll,
  onAddMoreImages,
}: ProcessHeaderControlsProps) {
  return (
    <div className="space-y-4 mb-6">
      {/* Top Row: Title, Stats and Actions */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-4">
          <h2 className="text-2xl font-bold text-foreground">
            {appState === "processed"
              ? "Images Processed"
              : appState === "processing"
                ? "Processing Images..."
                : "Ready to Process"}
          </h2>
          <Badge variant="secondary" className="gap-2">
            <ImageIcon className="h-3 w-3" />
            {imagesCount} images
          </Badge>
          {hasProcessedImages && (
            <Badge className="bg-success/20 text-success border-success/30 gap-1">
              <CheckCircle className="h-3 w-3" />
              Session Complete
            </Badge>
          )}
        </div>

        <div className="flex items-center gap-3">
          <Button
            onClick={onClearAll}
            variant="outline"
            disabled={imagesCount === 0}
            className="gap-2 border-red-500/30 text-red-400 hover:bg-red-500/10 hover:border-red-500/50 hover:text-red-300 rounded-xl font-medium transition-all hover:scale-105 disabled:opacity-50 disabled:hover:scale-100"
          >
            <Trash2 className="h-4 w-4" />
            Clear All Images
          </Button>
          <UploadZone
            onFilesSelected={onAddMoreImages}
            compact
            className="max-w-xs"
          />
        </div>
      </div>

      {/* Second Row: Search and Grid Controls */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        {/* Search Bar */}
        <div className="relative flex-1 min-w-[300px] max-w-xl">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none z-10" />
          <Input
            type="text"
            placeholder="Search images by name..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-10 pr-10 bg-card/50 border-border/50 focus:border-primary/50 rounded-xl"
          />
          {searchQuery && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onSearchChange("")}
              className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 p-0 hover:bg-muted"
            >
              <X className="h-3 w-3" />
            </Button>
          )}
        </div>

        {/* Grid Layout Controls */}
        <div className="flex items-center gap-4 bg-card/50 backdrop-blur-sm rounded-xl p-3 border border-border/50">
          <div className="flex items-center gap-2">
            <Grid3x3 className="h-4 w-4 text-muted-foreground" />
            <Label className="text-sm font-medium text-foreground">
              Grid Layout:
            </Label>
          </div>

          {/* Columns */}
          <div className="flex items-center gap-2">
            <Label className="text-sm text-muted-foreground">Columns:</Label>
            <Select
              value={columns.toString()}
              onValueChange={(v) => onColumnsChange(parseInt(v))}
            >
              <SelectTrigger className="w-[70px] h-8 bg-background">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <SelectItem key={n} value={n.toString()}>
                    {n}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <X className="h-4 w-4 text-muted-foreground" />

          {/* Rows */}
          <div className="flex items-center gap-2">
            <Label className="text-sm text-muted-foreground">Rows:</Label>
            <Select
              value={rows.toString()}
              onValueChange={(v) => onRowsChange(parseInt(v))}
            >
              <SelectTrigger className="w-[70px] h-8 bg-background">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <SelectItem key={n} value={n.toString()}>
                    {n}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Per Page */}
          <div className="flex items-center gap-2 ml-4 pl-4 border-l border-border">
            <Badge variant="secondary" className="gap-1 text-xs">
              {perPage}
            </Badge>
            <Label className="text-sm text-muted-foreground">per page</Label>
            {totalPages > 1 && (
              <>
                {" "}
                <span className="text-muted-foreground">•</span>{" "}
                <Label className="text-sm text-muted-foreground">
                  Page {currentPage} of {totalPages}
                </Label>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
