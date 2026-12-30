import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Check,
  Zap,
  Shield,
  Sparkles,
  ArrowRight,
  CheckCircle,
  Trash2,
  ImageIcon,
  Users,
  TrendingUp,
  Palette,
  Infinity,
  Lock,
  BarChart3,
  X,
  XCircle,
  Grid3x3,
} from "lucide-react";
import { Logo } from "@/components/layout/Logo";
import { useImageStore } from "@/store/useImageStore";
import { RenameDialog } from "@/components/images/RenameDialog";
import { ComparisonModal } from "@/components/modals/ComparisonModal";
import { ImageFile, AppState } from "@/types";
import { useProcessPageLogic } from "@/hooks/useProcessPageLogic";
import { useToast } from "@/hooks/use-toast";
import { UploadZone } from "@/components/upload/UploadZone";
import { ImageProcessorGrid } from "@/components/process/ImageProcessorGrid";
import { ModernProcessLayout } from "@/components/process/ModernProcessLayout";
import { ProcessHeaderControls } from "@/components/process/ProcessHeaderControls";
import { useArchiveProcessor } from "@/hooks/useArchiveProcessor";
import { motion, AnimatePresence } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { FeatureRequestForm } from "@/components/forms/FeatureRequestForm";
import { RealtimeAnalytics } from "@/components/analytics/RealtimeAnalytics";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { logger } from "@/utils/logger";
import {
  useTitle,
  useScrollPosition,
  useIntersectionObserver,
  useNetwork,
  usePreventBodyScroll,
} from "react-haiku";

export default function Landing() {
  // React Haiku hooks
  useTitle("HugePNG - Free Image Optimizer & Converter");
  const [scrollPosition, setScrollPosition] = useScrollPosition();
  const isOnline = useNetwork();

  // Intersection observer for scroll animations
  const { observeRef: heroRef, isVisible: heroInView } =
    useIntersectionObserver({
      animateOnce: false,
      options: {
        threshold: 0.1,
      },
    });

  const { observeRef: featuresRef, isVisible: featuresInView } =
    useIntersectionObserver({
      animateOnce: true,
      options: {
        threshold: 0.2,
      },
    });

  const { toast } = useToast();
  const {
    images: imagesMap,
    addImages,
    clearImages,
    renameImage,
    renameAllImages,
    removeImage,
  } = useImageStore();

  const [appState, setAppState] = useState<AppState>("awaiting");
  const [renameModalOpen, setRenameModalOpen] = useState(false);
  const [imageToRename, setImageToRename] = useState<ImageFile | null>(null);
  const [comparisonModalOpen, setComparisonModalOpen] = useState(false);
  const [selectedImage, setSelectedImage] = useState<{
    image: ImageFile;
    index: number;
  } | null>(null);
  const [showAnalytics, setShowAnalytics] = useState(false);
  const analyticsRef = useRef<HTMLDivElement>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [gridColumns, setGridColumns] = useState(4);
  const [gridRows, setGridRows] = useState(2);
  const [currentPage, setCurrentPage] = useState(1);

  const imagesArray = Object.values(imagesMap);

  // Pagination calculations
  const perPage = gridColumns * gridRows;
  const filteredImages = imagesArray.filter((img) =>
    img.name.toLowerCase().includes(searchQuery.toLowerCase())
  );
  const totalPages = Math.ceil(filteredImages.length / perPage);
  const startIndex = (currentPage - 1) * perPage;
  const endIndex = startIndex + perPage;
  const paginatedImages = filteredImages.slice(startIndex, endIndex);

  const {
    selectedFormat,
    quality,
    stripMetadata,
    isProcessing,
    processAllImages,
    removeExifOnly,
    handleDownloadAll,
    processImage,
    downloadSingleImage,
    setSelectedFormat,
    setQuality,
    setStripMetadata,
  } = useProcessPageLogic();

  const { processArchive } = useArchiveProcessor();

  // Reset to page 1 when search query, columns, or rows change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, gridColumns, gridRows]);

  // Keyboard navigation for pagination
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Only handle pagination keys when not typing in an input
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }

      if (totalPages <= 1) return;

      if (e.key === "ArrowLeft" && currentPage > 1) {
        e.preventDefault();
        setCurrentPage((p) => p - 1);
      } else if (e.key === "ArrowRight" && currentPage < totalPages) {
        e.preventDefault();
        setCurrentPage((p) => p + 1);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [currentPage, totalPages]);

  useEffect(() => {
    if (imagesArray.length === 0) {
      setAppState("awaiting");
    } else if (isProcessing) {
      setAppState("processing");
    } else if (imagesArray.some((img) => img.processingStatus === "done")) {
      setAppState("processed");
    } else {
      setAppState("added");
    }
  }, [imagesArray, isProcessing]);

  const handleFilesSelected = async (files: File[]) => {
    const imageFiles: File[] = [];
    const archiveFiles: File[] = [];

    files.forEach((file) => {
      if (file.type.startsWith("image/") && !/\.(heic|heif)$/i.test(file.name)) {
        imageFiles.push(file);
      } else if (
        /\.zip$/i.test(file.name) ||
        file.type === "application/zip"
      ) {
        archiveFiles.push(file);
      }
    });

    let extractedFiles: File[] = [];
    for (const archive of archiveFiles) {
      const files = await processArchive(archive);
      extractedFiles = [...extractedFiles, ...files];
    }

    const allFiles = [...imageFiles, ...extractedFiles];
    if (allFiles.length > 0) {
      addImages(allFiles);
      toast({
        title: "Images added",
        description: `Added ${allFiles.length} images${
          extractedFiles.length > 0
            ? ` (including ${extractedFiles.length} from archives)`
            : ""
        }`,
        duration: 3000,
      });
    } else if (files.length > 0 && allFiles.length === 0) {
      toast({
        title: "No valid images",
        description: "No valid image files were found in your selection.",
        variant: "destructive",
        duration: 4000,
      });
    }
  };

  const handleClearAll = () => {
    clearImages();
    toast({
      title: "All images cleared",
      description: "All images have been removed from the batch.",
      duration: 2000,
    });
  };

  const handleDeleteImage = (image: ImageFile) => {
    removeImage(image.id);
    toast({
      title: "Image removed",
      description: `${image.name} has been removed from the batch.`,
      duration: 2000,
    });
  };

  const openRenameModal = (image: ImageFile) => {
    setImageToRename(image);
    setRenameModalOpen(true);
  };

  const openComparisonModal = (image: ImageFile, index: number) => {
    setSelectedImage({ image, index });
    setComparisonModalOpen(true);
  };

  const goToNextImage = () => {
    if (!selectedImage) return;
    const nextIndex = selectedImage.index + 1;
    if (nextIndex < imagesArray.length) {
      setSelectedImage({
        image: imagesArray[nextIndex],
        index: nextIndex,
      });
    }
  };

  const goToPreviousImage = () => {
    if (!selectedImage) return;
    const prevIndex = selectedImage.index - 1;
    if (prevIndex >= 0) {
      setSelectedImage({
        image: imagesArray[prevIndex],
        index: prevIndex,
      });
    }
  };

  const handleProcessImage = async (image: ImageFile) => {
    try {
      await processImage(image);
    } catch (error) {
      logger.error("Error processing image:", error);
      toast({
        title: "Processing Error",
        description: "Failed to process image. Please try again.",
        variant: "destructive",
        duration: 4000,
      });
    }
  };

  const hasProcessedImages = imagesArray.some(
    (img) => img.processingStatus === "done"
  );

  // Show analytics and scroll when images are processed
  useEffect(() => {
    if (hasProcessedImages && !showAnalytics) {
      setShowAnalytics(true);
      // Scroll to analytics after a short delay to ensure it's rendered
      setTimeout(() => {
        analyticsRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 300);
    } else if (!hasProcessedImages && imagesArray.length === 0) {
      setShowAnalytics(false);
    }
  }, [hasProcessedImages, showAnalytics, imagesArray.length]);

  const features = [
    "Export PNG, JPEG and WebP",
    "Batch process images",
    "Browser-based image processing",
    "Adjustable compression quality",
    "Re-encode images without copying EXIF metadata",
    "Before/after comparison",
  ];

  const webFeatures = [
    {
      icon: Shield,
      title: "Privacy First",
      description:
        "All processing happens in your browser. Zero server uploads.",
    },
    {
      icon: Zap,
      title: "Lightning Fast",
      description:
        "Process batches locally with parallel processing, subject to device capacity.",
    },
    {
      icon: Sparkles,
      title: "Quality Control",
      description: "Choose an output format and quality, then compare the result.",
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Network Status Indicator */}
      <AnimatePresence>
        {!isOnline && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-0 left-0 right-0 z-[100] bg-destructive text-destructive-foreground py-2 text-center text-sm font-medium"
          >
            ⚠️ You are currently offline. Some features may not work.
          </motion.div>
        )}
      </AnimatePresence>

      {/* Navigation */}
      <nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 relative ${
          scrollY > 50
            ? "bg-card/90 backdrop-blur-xl border-b border-white/10 shadow-2xl"
            : "bg-card/60 backdrop-blur-xl border-b border-white/5 shadow-lg"
        } ${!isOnline ? "mt-10" : ""}`}
      >
        {/* Liquid glass effect */}
        <div className="absolute inset-0 bg-gradient-to-r from-white/5 via-transparent to-white/5 pointer-events-none" />
        <div className="container mx-auto px-6 py-5 flex items-center justify-between relative z-10">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
          >
            <Logo />
          </motion.div>
          <motion.div
            className="flex items-center gap-4"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            {!isOnline && (
              <Badge
                variant="destructive"
                className="text-xs font-semibold px-3 py-1"
              >
                Offline
              </Badge>
            )}
            <ThemeToggle />
            <Button
              size="sm"
              className="gap-2 bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg hover:shadow-xl hover:shadow-primary/30 rounded-xl font-bold px-5 py-2 transition-all duration-300 hover:scale-105"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            >
              <Zap className="w-4 h-4" />
              Start Optimizing
            </Button>
          </motion.div>
        </div>
      </nav>

      {/* Hero Section with App */}
      <section
        ref={heroRef as any}
        className="container mx-auto px-6 pt-32 pb-8 md:pt-40 md:pb-12 relative z-10"
      >
        <div className="max-w-7xl mx-auto space-y-16 relative z-10">
          {/* Hero Text */}
          <motion.div
            className="max-w-4xl mx-auto text-center space-y-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <motion.div
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-primary/20 backdrop-blur-md text-primary text-sm font-bold border border-primary/40 shadow-lg shadow-primary/20"
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.5 }}
            >
              <Sparkles className="w-4 h-4 animate-pulse" />
              <span className="tracking-wide">
                PNG, JPEG & WebP • Batch processing • No image uploads
              </span>
            </motion.div>

            <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight leading-[1.1] drop-shadow-2xl">
              <span className="block mb-3">Optimize Images,</span>{" "}
              <span className="text-primary drop-shadow-[0_0_30px_rgba(157,129,255,0.6)]">
                Absolutely Free
              </span>
            </h1>

            <p className="text-lg md:text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
              Professional image compression for designers and developers.{" "}
              <strong className="text-primary font-bold">
                Batch conversions
              </strong>
              , no file uploads, and{" "}
              <strong className="text-primary font-bold">local image processing</strong>.
              Works right in your browser.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-4">
              {[
                {
                  icon: Palette,
                  text: "3 Output Formats",
                  detail: "PNG, JPEG, WebP output; browser-supported inputs",
                },
                { icon: Infinity, text: "Batch", detail: "Limited by your device memory" },
                {
                  icon: Lock,
                  text: "Private",
                  detail: "Image data stays in your browser",
                },
                { icon: Zap, text: "Fast", detail: "Browser-based processing" },
              ].map((item, i) => (
                <motion.div
                  key={i}
                  className="group flex items-center gap-2.5 px-5 py-3 bg-card/80 backdrop-blur-xl rounded-xl shadow-lg border border-white/10 hover:border-primary/60 hover:shadow-xl hover:shadow-primary/20 hover:scale-105 transition-all duration-300 cursor-default relative overflow-hidden"
                  initial={{ opacity: 0, scale: 0.8, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{
                    delay: 0.4 + i * 0.1,
                    duration: 0.5,
                    type: "spring",
                    stiffness: 100,
                  }}
                  title={item.detail}
                  whileHover={{ y: -2 }}
                >
                  {/* Liquid glass effect */}
                  <div className="absolute inset-0 bg-gradient-to-br from-white/5 via-transparent to-white/5 pointer-events-none" />
                  <item.icon className="w-5 h-5 text-primary drop-shadow-md group-hover:scale-110 transition-transform duration-300 relative z-10" />
                  <span className="text-sm font-bold text-foreground group-hover:text-primary transition-colors duration-300 relative z-10">
                    {item.text}
                  </span>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* App Interface */}
          <div className="w-full">
            <AnimatePresence mode="wait">
              {appState === "awaiting" ? (
                <motion.div
                  className="w-full"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.4 }}
                >
                  <UploadZone onFilesSelected={handleFilesSelected} />
                </motion.div>
              ) : (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.4 }}
                >
                  <ModernProcessLayout
                    selectedFormat={selectedFormat}
                    quality={quality}
                    stripMetadata={stripMetadata}
                    isProcessing={isProcessing}
                    imagesCount={imagesArray.length}
                    appState={appState}
                    images={imagesArray}
                    onProcessAll={processAllImages}
                    onRemoveExifOnly={removeExifOnly}
                    onDownloadAll={handleDownloadAll}
                    onOpenRename={() => setRenameModalOpen(true)}
                    onBulkRename={renameAllImages}
                    onFormatChange={setSelectedFormat}
                    onQualityChange={setQuality}
                    onStripMetadataChange={setStripMetadata}
                    onAddMoreImages={handleFilesSelected}
                  >
                    <div className="space-y-4">
                      {/* Process Header Controls */}
                      <ProcessHeaderControls
                        searchQuery={searchQuery}
                        onSearchChange={setSearchQuery}
                        columns={gridColumns}
                        rows={gridRows}
                        perPage={perPage}
                        currentPage={currentPage}
                        totalPages={totalPages}
                        onColumnsChange={setGridColumns}
                        onRowsChange={setGridRows}
                        imagesCount={imagesArray.length}
                        hasProcessedImages={hasProcessedImages}
                        appState={appState}
                        onClearAll={handleClearAll}
                        onAddMoreImages={handleFilesSelected}
                      />

                      {/* New 2-Row Layout - Break out of container */}
                      <div className="-mx-4 lg:-mx-8 space-y-6">
                        {/* First Row: Images Section - Full Width */}
                        <div className="px-4 lg:px-8">
                          <div className="w-full space-y-4">
                            <ImageProcessorGrid
                              images={paginatedImages}
                              onProcess={handleProcessImage}
                              onRename={openRenameModal}
                              onDownload={downloadSingleImage}
                              onDelete={handleDeleteImage}
                              onOpenFullscreen={openComparisonModal}
                              isProcessing={isProcessing}
                              gridColumns={gridColumns}
                            />

                            {/* Pagination Controls */}
                            {totalPages > 1 && (
                              <div className="flex items-center justify-center gap-2 pt-4">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() =>
                                    setCurrentPage((p) => Math.max(1, p - 1))
                                  }
                                  disabled={currentPage === 1}
                                  className="rounded-lg"
                                >
                                  Previous
                                </Button>
                                <div className="flex items-center gap-2">
                                  {/* First page */}
                                  {currentPage > 3 && (
                                    <>
                                      <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setCurrentPage(1)}
                                        className="rounded-lg w-9"
                                      >
                                        1
                                      </Button>
                                      {currentPage > 4 && (
                                        <span className="text-muted-foreground px-1">
                                          ...
                                        </span>
                                      )}
                                    </>
                                  )}

                                  {/* Pages around current */}
                                  {Array.from(
                                    { length: totalPages },
                                    (_, i) => i + 1
                                  )
                                    .filter(
                                      (page) =>
                                        page === currentPage ||
                                        page === currentPage - 1 ||
                                        page === currentPage - 2 ||
                                        page === currentPage + 1 ||
                                        page === currentPage + 2
                                    )
                                    .filter(
                                      (page) => page >= 1 && page <= totalPages
                                    )
                                    .map((page) => (
                                      <Button
                                        key={page}
                                        variant={
                                          currentPage === page
                                            ? "default"
                                            : "outline"
                                        }
                                        size="sm"
                                        onClick={() => setCurrentPage(page)}
                                        className={`rounded-lg w-9 ${
                                          currentPage === page
                                            ? "bg-primary text-primary-foreground"
                                            : ""
                                        }`}
                                      >
                                        {page}
                                      </Button>
                                    ))}

                                  {/* Last page */}
                                  {currentPage < totalPages - 2 && (
                                    <>
                                      {currentPage < totalPages - 3 && (
                                        <span className="text-muted-foreground px-1">
                                          ...
                                        </span>
                                      )}
                                      <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() =>
                                          setCurrentPage(totalPages)
                                        }
                                        className="rounded-lg w-9"
                                      >
                                        {totalPages}
                                      </Button>
                                    </>
                                  )}
                                </div>
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() =>
                                    setCurrentPage((p) =>
                                      Math.min(totalPages, p + 1)
                                    )
                                  }
                                  disabled={currentPage === totalPages}
                                  className="rounded-lg"
                                >
                                  Next
                                </Button>
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Second Row: Analytics Section - Full Width (conditionally rendered) */}
                        <AnimatePresence mode="wait">
                          {showAnalytics && (
                            <motion.div
                              ref={analyticsRef}
                              initial={{ opacity: 0, y: 20 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: 20 }}
                              transition={{
                                duration: 0.4,
                                ease: "easeOut",
                                layout: { duration: 0.3 },
                              }}
                              layout
                              className="px-4 lg:px-8"
                            >
                              <div className="relative w-full">
                                {/* Analytics Container */}
                                <div className="bg-card/20 backdrop-blur-sm border border-border/50 rounded-2xl p-4 lg:p-5 relative min-h-fit">
                                  <RealtimeAnalytics />
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </div>
                  </ModernProcessLayout>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* Workflow Section */}
      <section ref={featuresRef as any} className="container mx-auto px-4 py-24 border-t border-border/50 relative z-10">
        <div className="max-w-6xl mx-auto space-y-12">
          <div className="text-center space-y-4">
            <h2 className="text-4xl md:text-5xl font-bold">A simpler image workflow</h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">Upload images or a ZIP archive, choose an output format, and review the results before downloading.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {title: "Choose your format", description: "Export PNG, JPEG or WebP from browser-decodable images."},
              {title: "Tune the result", description: "Set quality for JPEG and WebP. Compare original and processed images."},
              {title: "Download together", description: "Save individual images or export processed images as a ZIP file."},
            ].map((item) => (
              <Card key={item.title} className="bg-card/80 backdrop-blur-xl p-8 rounded-2xl border-border space-y-3">
                <CheckCircle className="w-8 h-8 text-primary" />
                <h3 className="font-bold text-xl">{item.title}</h3>
                <p className="text-muted-foreground">{item.description}</p>
              </Card>
            ))}
          </div>
          <p className="text-center text-sm text-muted-foreground">Processing uses your device's memory and browser image codecs. Large or unsupported files may fail; animated inputs are flattened to a static frame.</p>
        </div>
      </section>

      {/* Web Features */}
      <section className="container mx-auto px-4 py-20 border-t border-border/50">
        <div className="max-w-6xl mx-auto space-y-16">
          <motion.div
            className="text-center space-y-4"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
          >
            <h2 className="text-3xl md:text-5xl lg:text-6xl font-bold">
              Powerful <span className="text-primary">Features</span>
            </h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Everything you need for professional image optimization, built
              right into your browser
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {webFeatures.map((feature, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.5 }}
              >
                <Card className="bg-card p-8 space-y-6 hover:scale-105 transition-all duration-300 border-border hover:border-primary/50 hover:shadow-xl hover:shadow-primary/10 group h-full">
                  <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center ring-1 ring-primary/20 group-hover:scale-110 group-hover:ring-primary/40 transition-all duration-300">
                    <feature.icon className="w-8 h-8 text-primary" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-2xl font-bold">{feature.title}</h3>
                    <p className="text-muted-foreground leading-relaxed">
                      {feature.description}
                    </p>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>

          {/* Additional feature highlights */}
          <motion.div
            className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-8"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3, duration: 0.6 }}
          >
            {[
              { label: "Output Formats", value: "3", icon: Palette },
              { label: "Compression Quality", value: "Adjustable", icon: BarChart3 },
              { label: "Processing Speed", value: "Fast", icon: Zap },
              { label: "Image Processing", value: "Local", icon: Lock },
            ].map((stat, i) => (
              <Card
                key={i}
                className="bg-card p-8 text-center space-y-3 border-border hover:border-primary/40 transition-colors rounded-lg"
              >
                <div className="flex justify-center mb-3">
                  <div className="w-12 h-12 rounded-md bg-primary/10 flex items-center justify-center">
                    <stat.icon className="w-6 h-6 text-primary" />
                  </div>
                </div>
                <div className="text-3xl font-bold text-primary">
                  {stat.value}
                </div>
                <div className="text-sm font-medium text-foreground">
                  {stat.label}
                </div>
              </Card>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-12">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto grid md:grid-cols-3 gap-8">
            <div className="space-y-4">
              <Logo />
              <p className="text-sm text-muted-foreground">
                A free browser-based image optimizer for designers and developers.
              </p>
            </div>

            <div className="space-y-4">
              <h4 className="font-semibold">Quick Links</h4>
              <div className="flex flex-col gap-2 text-sm">
                <a
                  href="mailto:hello@abdulrafay.dev?subject=Bug Report"
                  className="text-muted-foreground hover:text-primary transition-colors"
                >
                  Report a Bug
                </a>
                <a
                  href="https://github.com/abdulrafayyyy/hugepng"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-muted-foreground hover:text-primary transition-colors"
                >
                  GitHub
                </a>
              </div>
            </div>

            <div className="space-y-4">
              <h4 className="font-semibold">Have an Idea?</h4>
              <p className="text-sm text-muted-foreground">
                Share feature requests through the public project repository.
              </p>
              <FeatureRequestForm />
            </div>
          </div>

          <div className="max-w-6xl mx-auto mt-8 pt-8 border-t border-white/5 space-y-3">
            <p className="text-center text-sm text-muted-foreground">
              © {new Date().getFullYear()} HugePNG. Images are processed locally. Website fonts may load from external providers.
            </p>
            <p className="text-center text-sm text-muted-foreground">
              Built by{" "}
              <a
                href="https://abdulrafay.dev/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:text-primary/80 font-semibold transition-colors underline underline-offset-4 decoration-primary/30 hover:decoration-primary/60"
              >
                Abdul Rafay
              </a>
            </p>
          </div>
        </div>
      </footer>

      {/* Modals */}
      <RenameDialog
        isOpen={renameModalOpen}
        onClose={() => {
          setRenameModalOpen(false);
          setImageToRename(null);
        }}
        onRename={renameImage}
        image={imageToRename}
      />

      <ComparisonModal
        image={selectedImage?.image || null}
        isOpen={comparisonModalOpen}
        onClose={() => {
          setComparisonModalOpen(false);
          setSelectedImage(null);
        }}
        onDownload={() =>
          selectedImage && downloadSingleImage(selectedImage.image)
        }
        onNext={
          selectedImage && selectedImage.index < imagesArray.length - 1
            ? goToNextImage
            : undefined
        }
        onPrevious={
          selectedImage && selectedImage.index > 0
            ? goToPreviousImage
            : undefined
        }
        hasNext={
          selectedImage ? selectedImage.index < imagesArray.length - 1 : false
        }
        hasPrevious={selectedImage ? selectedImage.index > 0 : false}
        currentIndex={selectedImage?.index}
        totalCount={imagesArray.length}
      />
    </div>
  );
}
