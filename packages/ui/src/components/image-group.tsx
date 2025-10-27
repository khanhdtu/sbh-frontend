"use client";

import * as React from "react";
import { cn } from "@workspace/ui/lib/utils";

export interface ImageGroupProps {
  images: Array<{
    url: string;
    alt: string;
  }>;
  maxDisplay?: number;
  size?: "sm" | "md" | "lg";
  className?: string;
  showCounter?: boolean;
}

const sizeClasses = {
  sm: {
    container: "flex -space-x-1",
    image: "w-6 h-6",
    counter: "w-6 h-6",
    text: "text-xs"
  },
  md: {
    container: "flex -space-x-2",
    image: "w-8 h-8",
    counter: "w-8 h-8",
    text: "text-xs"
  },
  lg: {
    container: "flex -space-x-2",
    image: "w-12 h-12",
    counter: "w-12 h-12",
    text: "text-sm"
  }
};

export function ImageGroup({
  images,
  maxDisplay = 4,
  size = "md",
  className,
  showCounter = true
}: ImageGroupProps) {
  if (!images || images.length === 0) {
    return null;
  }

  const classes = sizeClasses[size];
  const displayImages = images.slice(0, maxDisplay);
  const remainingCount = images.length - maxDisplay;

  return (
    <div className={cn(classes.container, className)}>
      {displayImages.map((image, index) => (
        <div
          key={index}
          className={cn(
            classes.image,
            "bg-gray-200 rounded-full flex items-center justify-center overflow-hidden border-2 border-white"
          )}
        >
          <img
            src={image.url}
            alt={image.alt}
            className="w-full h-full object-cover"
          />
        </div>
      ))}

      {showCounter && remainingCount > 0 && (
        <div
          className={cn(
            classes.counter,
            "bg-gray-300 rounded-full flex items-center justify-center border-2 border-white"
          )}
        >
          <span className={cn("font-medium text-gray-600", classes.text)}>
            +{remainingCount}
          </span>
        </div>
      )}
    </div>
  );
}
