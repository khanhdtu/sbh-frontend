"use client";

import { useMediaQuery } from "@client/app/utils/useMediaQuery";
import { GetVesselAndVesselPost } from "@client/server/api/schemas/vessel/vessel";
import { cn } from "@workspace/ui/lib/utils";
import { ChevronDown } from "lucide-react";
import React from "react";

import { VesselCard } from "../../_components/boat/vessel-list";

type VesselListProps = {
  data: GetVesselAndVesselPost[];
  pageSize?: number;
  title?: string;
  onSortChange?: (sort: string) => void;
  currentSort?: string;
};

export default function VesselList({
  data,
  pageSize = 6,
  title,
  onSortChange,
  currentSort = "default",
}: VesselListProps) {
  const { isXs } = useMediaQuery();

  // Calculate grid columns based on pageSize
  const getGridCols = () => {
    if (pageSize <= 3) return "grid-cols-1 sm:grid-cols-2 md:grid-cols-3";
    if (pageSize <= 6) return "grid-cols-1 sm:grid-cols-2 md:grid-cols-3";
    if (pageSize <= 8) return "grid-cols-1 sm:grid-cols-2 md:grid-cols-4";
    return "grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4";
  };

  return (
    <div className={cn("p-15 rounded-xl", isXs && "p-0")}>
      <div className="flex justify-between items-center mb-4">
        <h2 className="ml-4 text-lg font-semibold text-gray-500">
          {title + " (" + data.length + ")"}
        </h2>
        <div className="relative w-[314px] h-12 flex items-center bg-white border border-gray-200 rounded-lg mr-4">
          <select
            className="appearance-none w-full h-full pl-4 pr-10 text-gray-500 bg-transparent border-none focus:ring-0 focus:outline-none"
            value={currentSort}
            onChange={(e) => onSortChange?.(e.target.value)}
          >
            <option value="default">Sort by</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="name-asc">Name: A-Z</option>
            <option value="name-desc">Name: Z-A</option>
          </select>
          <ChevronDown
            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
            size={24}
          />
        </div>
      </div>
      <div className={`grid ${getGridCols()} gap-4`}>
        {data.map((vessel) => (
          <VesselCard key={vessel.vesselName + (vessel.vesselPosts?.id ?? "")} vessel={vessel} />
        ))}
      </div>
    </div>
  );
}
