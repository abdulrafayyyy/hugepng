import { motion } from "framer-motion";
import { TrendingUp, Image as ImageIcon, Database, Zap } from "lucide-react";
import { useImageStore } from "@/store/useImageStore";
import { useMemo, useEffect, useState } from "react";

export function RealtimeAnalytics() {
  const { images, analytics } = useImageStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Calculate real-time stats from actual store data
  const stats = useMemo(() => {
    const imagesArray = Object.values(images);
    const processedImages = imagesArray.filter((img) => img.processedUrl);

    const totalOriginal = processedImages.reduce((sum, img) => sum + (img.size || 0), 0);
    const totalProcessed = processedImages.reduce((sum, img) => sum + (img.processedSize || 0), 0);
    const avgCompression =
      totalOriginal > 0 ? ((totalOriginal - totalProcessed) / totalOriginal) * 100 : 0;

    // Format distribution
    const formatDist: Record<string, number> = {};
    processedImages.forEach((img) => {
      const format = img.settings?.format || "unknown";
      formatDist[format] = (formatDist[format] || 0) + 1;
    });

    const totalFormats = Object.values(formatDist).reduce((a, b) => a + b, 0);
    const formatPercentages = Object.entries(formatDist)
      .map(([format, count]) => ({
        format: format.toUpperCase(),
        percentage: totalFormats > 0 ? Math.round((count / totalFormats) * 100) : 0,
        count,
      }))
      .sort((a, b) => b.percentage - a.percentage);

    // Processing speed from analytics
    const processingTimes = analytics.processingTimes || [];
    const times = processingTimes.map((t) => (typeof t === "number" ? t : t.duration));
    const avgTime = times.length > 0 ? times.reduce((a, b) => a + b, 0) / times.length : 0;
    const peakTime = times.length > 0 ? Math.min(...times) : 0;

    // Format storage
    const formatBytes = (bytes: number): string => {
      if (bytes === 0) return "0 B";
      const k = 1024;
      const sizes = ["B", "KB", "MB", "GB", "TB"];
      const i = Math.floor(Math.log(bytes) / Math.log(k));
      return `${(bytes / Math.pow(k, i)).toFixed(1)} ${sizes[i]}`;
    };

    return {
      totalProcessed: processedImages.length,
      avgCompression: avgCompression.toFixed(1),
      storageSaved: formatBytes(totalOriginal - totalProcessed),
      formatPercentages,
      avgSpeed: avgTime > 0 ? (avgTime / 1000).toFixed(1) : "0.0",
      peakSpeed: peakTime > 0 ? (peakTime / 1000).toFixed(1) : "0.0",
      throughputPerMin: "0",
      hasProcessedImages: Object.values(images).some((img) => img.processedUrl),
    };
  }, [images, analytics]);

  if (!mounted || !stats.hasProcessedImages) return null;

  const statCards = [
    {
      icon: ImageIcon,
      label: "Total Images Processed",
      value: stats.totalProcessed.toLocaleString(),
      change: stats.totalProcessed > 0 ? "+100%" : "0%",
      color: "primary",
      bgColor: "bg-primary/10",
      iconColor: "text-primary",
    },
    {
      icon: Zap,
      label: "Avg. Compression Rate",
      value: `${stats.avgCompression}%`,
      change: parseFloat(stats.avgCompression) > 0 ? `${stats.avgCompression}%` : "0%",
      color: "secondary",
      bgColor: "bg-secondary/10",
      iconColor: "text-secondary",
    },
    {
      icon: Database,
      label: "Storage Saved",
      value: stats.storageSaved,
      change: stats.totalProcessed > 0 ? "↑" : "—",
      color: "primary",
      bgColor: "bg-primary/10",
      iconColor: "text-primary",
    },
  ];

  const containerVariants={hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants={hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } };

  return (
    <section className="w-full">
      <div className="space-y-4">
        {/* Modern Header with Badge */}
        <motion.div
          className="flex items-center justify-between flex-shrink-0"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.4 }}>
          <div className="flex items-center gap-2.5">
            <div className="relative">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center border border-primary/20">
                <TrendingUp className="w-5 h-5 text-primary" />
              </div>
              <div className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-success rounded-full animate-pulse" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-foreground leading-none">
                Analytics Dashboard
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                Live session insights & performance metrics
              </p>
            </div>
          </div>
        </motion.div>

        {/* First Row - Stat Cards Grid - Full Width 3 or 4 columns */}
        <motion.div
          className="grid grid-cols-1 md:grid-cols-3 gap-3"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}>
          {statCards.map((stat, i) => (
            <motion.div
              key={i}
              variants={itemVariants}
              whileHover={{ y: -2, transition: { duration: 0.2 } }}
              className="relative group"
            >
              {/* Gradient border effect */}
              <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-secondary/10 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

              <div className="relative bg-card/60 backdrop-blur-md border border-border/40 rounded-xl p-4 group-hover:border-primary/30 group-hover:bg-card/80 transition-all duration-300">
                <div className="flex items-start gap-3">
                  <div
                    className={`w-12 h-12 rounded-xl ${stat.bgColor} flex items-center justify-center shrink-0 group-hover:scale-110 transition-transform duration-300`}>
                    <stat.icon className={`w-6 h-6 ${stat.iconColor}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-wide mb-1.5">
                      {stat.label}
                    </p>
                    <div className="flex items-end justify-between gap-2">
                      <p className="text-2xl font-bold text-foreground leading-none truncate">
                        {stat.value}
                      </p>
                      <span className="flex items-center gap-0.5 text-[10px] font-bold text-success mb-0.5">
                        <TrendingUp className="w-3.5 h-3.5" />
                        {stat.change}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {/* Second Row - Detailed Analytics Cards - Side by Side */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          {/* Format Distribution Card - Modern Design */}
          <motion.div
            className="relative group"
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4 }}>
            <div className="bg-card/60 backdrop-blur-md border border-border/40 rounded-xl p-4 group-hover:border-primary/30 group-hover:bg-card/80 transition-all duration-300 h-full">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center border border-primary/20">
                    <ImageIcon className="w-4.5 h-4.5 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-foreground">Format Distribution</h3>
                    <p className="text-[10px] text-muted-foreground">Output formats breakdown</p>
                  </div>
                </div>
              </div>

              <div className="space-y-2.5">
                {stats.formatPercentages.length > 0 ? (
                  stats.formatPercentages.map((item, i) => (
                    <div key={i} className="space-y-1.5">
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-1.5">
                          <div className="w-1.5 h-1.5 rounded-full bg-primary" />
                          <span className="font-medium text-foreground text-xs">{item.format}</span>
                        </div>
                        <span className="text-xs font-semibold text-primary">
                          {item.percentage}%
                        </span>
                      </div>
                      <div className="relative w-full h-1.5 bg-muted/50 rounded-full overflow-hidden">
                        <motion.div
                          className="absolute top-0 left-0 h-full bg-gradient-to-r from-primary to-primary/60 rounded-full"
                          initial={{ width: 0 }}
                          whileInView={{ width: `${item.percentage}%` }}
                          viewport={{ once: true }}
                          transition={{
                            delay: 0.1 + i * 0.08,
                            duration: 0.6,
                            ease: "easeOut",
                          }} />
                      </div>
                    </div>
                  ))) : (
                  <div className="text-center py-6">
                    <Database className="w-8 h-8 text-muted-foreground/30 mx-auto mb-1.5" />
                    <p className="text-xs text-muted-foreground">No data yet</p>
                  </div>
                )}
              </div>
            </div>
          </motion.div>

          {/* Processing Speed Card - Modern Chart */}
          <motion.div
            className="relative group"
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.4, delay: 0.1 }}>
            <div className="bg-card/60 backdrop-blur-md border border-border/40 rounded-xl p-4 group-hover:border-secondary/30 group-hover:bg-card/80 transition-all duration-300 h-full">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-secondary/20 to-secondary/5 flex items-center justify-center border border-secondary/20">
                    <Zap className="w-4.5 h-4.5 text-secondary" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-foreground">Processing Speed</h3>
                    <p className="text-[10px] text-muted-foreground">Performance metrics</p>
                  </div>
                </div>
              </div>

              {/* Mini Chart */}
              <div className="relative h-16 mb-3 flex items-end gap-0.5 px-1">
                {[65, 78, 52, 88, 95, 72, 85, 92, 68, 98, 82, 90].map((height, i) => (
                  <motion.div
                    key={i}
                    className="flex-1 relative group/bar"
                    initial={{ height: 0 }}
                    whileInView={{ height: `${height}%` }}
                    viewport={{ once: true }}
                    transition={{
                      delay: i * 0.04,
                      duration: 0.5,
                      ease: "easeOut",
                    }}>
                    <div className="w-full h-full bg-gradient-to-t from-secondary to-secondary/40 rounded-t-sm group-hover/bar:from-secondary group-hover/bar:to-secondary/60 transition-all duration-200" />
                  </motion.div>
                ))}
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-3 gap-2 pt-3 border-t border-border/30">
                <div className="text-center">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wide mb-0.5">
                    Average
                  </p>
                  <p className="text-base font-bold text-foreground leading-none">
                    {stats.avgSpeed}
                    <span className="text-[10px] text-muted-foreground ml-0.5">s</span>
                  </p>
                </div>
                <div className="text-center border-x border-border/30">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wide mb-0.5">
                    Peak
                  </p>
                  <p className="text-base font-bold text-secondary leading-none">
                    {stats.peakSpeed}
                    <span className="text-[10px] text-muted-foreground ml-0.5">s</span>
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wide mb-0.5">
                    Total
                  </p>
                  <p className="text-base font-bold text-foreground leading-none">
                    {stats.throughputPerMin}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
