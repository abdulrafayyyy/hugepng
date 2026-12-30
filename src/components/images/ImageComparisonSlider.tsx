import { useState } from "react";
import {
  ReactCompareSlider,
  ReactCompareSliderHandle,
} from "react-compare-slider";

interface ImageComparisonSliderProps {
  firstImage: string;
  secondImage: string;
  firstImageSize: number;
  secondImageSize: number;
  showLabels?: boolean;
  formatBytes: (bytes: number) => string;
  className?: string;
  hideOverlay?: boolean;
}

export function ImageComparisonSlider({
  firstImage,
  secondImage,
  firstImageSize,
  secondImageSize,
  showLabels = true,
  formatBytes,
  className = "",
  hideOverlay = false,
}: ImageComparisonSliderProps) {
  const [sliderPosition, setSliderPosition] = useState(50);
  const [isHovering, setIsHovering] = useState(false);
  const savingsPercentage = (
    ((firstImageSize - secondImageSize) / firstImageSize) *
    100
  ).toFixed(1);

  return (
    <div
      className={"relative " + className}
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
    >
      <ReactCompareSlider
        position={sliderPosition}
        onPositionChange={setSliderPosition}
        className="h-full hover:shadow-xl transition-all duration-200"
        handle={
          <ReactCompareSliderHandle
            buttonStyle={{
              backdropFilter: "blur(10px)",
              backgroundColor: "hsl(var(--primary) / 0.2)",
              border: "2px solid hsl(var(--primary))",
              color: "white",
              boxShadow: "0 0 12px hsl(var(--primary) / 0.5)",
              transform: "scale(1.3)",
              transition: "transform 0.3s cubic-bezier(.4,0,.2,1)",
            }}
          />
        }
        itemOne={
          <ImageWithLabel
            src={firstImage}
            alt="Original image"
            size={firstImageSize}
            position="left"
            showLabels={showLabels}
            formatBytes={formatBytes}
          />
        }
        itemTwo={
          <ImageWithLabel
            src={secondImage}
            alt="Processed image"
            size={secondImageSize}
            position="right"
            showLabels={showLabels}
            formatBytes={formatBytes}
            isSavings={true}
            savingsPercentage={savingsPercentage}
          />
        }
      />
      {!hideOverlay && (
        <SliderOverlay
          isHovering={isHovering}
          sliderPosition={sliderPosition}
        />
      )}
    </div>
  );
}

function ImageWithLabel({
  src,
  alt,
  size,
  position,
  showLabels,
  formatBytes,
  isSavings,
  savingsPercentage,
}: any) {
  return (
    <div className="relative w-full h-full">
      <img
        src={src}
        alt={alt}
        className="w-full h-full object-contain"
        style={{ userSelect: "none", pointerEvents: "none" }}
      />
      {showLabels && (
        <div
          className={
            "absolute top-4 " +
            (position === "left" ? "left-4" : "right-4") +
            " bg-black/70 backdrop-blur-sm px-3 py-2 rounded-lg text-white text-sm font-medium shadow-lg"
          }
        >
          <div className="font-semibold">
            {position === "left" ? "Original" : "Processed"}
          </div>
          <div className="text-xs opacity-90">{formatBytes(size)}</div>
          {isSavings && savingsPercentage && (
            <div className="text-xs text-primary font-bold mt-1">
              {savingsPercentage}% saved
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function SliderOverlay({ isHovering, sliderPosition }: any) {
  if (!isHovering) return null;
  return (
    <div
      className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-black/70 backdrop-blur-sm px-4 py-2 rounded-full text-white text-xs font-medium shadow-lg pointer-events-none"
      style={{ opacity: isHovering ? 1 : 0, transition: "opacity 0.3s" }}
    >
      {sliderPosition.toFixed(0)}%
    </div>
  );
}
