"use client";

import { useFavorites } from "@client/app/_hooks/use-favorites";
import { GetVesselAndVesselPost } from "@client/server/api/schemas/vessel/vessel";
import { api } from "@client/trpc/react";
import { LoadingSpinner } from "@workspace/ui/components/loading-spinner";
import { cn } from "@workspace/ui/lib/utils";
import { ChevronDown, Heart } from "lucide-react";
import { useMemo, useState } from "react";

import { FavoriteVesselCard } from "./_components/favorite-vessel-card";

type BoatType = "ALL" | "LUXURY" | "BUDGET";

export default function FavoritesPage() {
  const [selectedType, setSelectedType] = useState<BoatType>("ALL");
  const [sortBy, setSortBy] = useState<string>("default");
  const { removeFavorite } = useFavorites();

  // Fetch user data with favoriteBoats
  const { data: userData, isLoading } = api.user.me.useQuery();

  // Filter vessels by boat type and sort
  const filteredVessels = useMemo(() => {
    if (!userData?.favoriteBoats) return [];

    let vessels = userData.favoriteBoats as GetVesselAndVesselPost[];

    // Filter by boat type
    if (selectedType !== "ALL") {
      vessels = vessels.filter((vessel) => vessel.type === selectedType);
    }

    // Sort vessels
    if (sortBy !== "default") {
      vessels = [...vessels].sort((a, b) => {
        if (sortBy === "price-asc" || sortBy === "price-desc") {
          const aRates = (a?.hourlyRateRules || [])
            .map((r: any) => r.pricePerHour)
            .filter((v: any): v is number => typeof v === "number");
          const bRates = (b?.hourlyRateRules || [])
            .map((r: any) => r.pricePerHour)
            .filter((v: any): v is number => typeof v === "number");

          const aMin = aRates.length > 0 ? Math.min(...aRates) : 0;
          const bMin = bRates.length > 0 ? Math.min(...bRates) : 0;

          return sortBy === "price-asc" ? aMin - bMin : bMin - aMin;
        }

        if (sortBy === "name-asc") {
          return a.vesselName.localeCompare(b.vesselName);
        }

        if (sortBy === "name-desc") {
          return b.vesselName.localeCompare(a.vesselName);
        }

        return 0;
      });
    }

    return vessels;
  }, [userData?.favoriteBoats, selectedType, sortBy]);

  const savedCount = filteredVessels.length;

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Page Title */}
      <h1 className="text-[var(--color-red)] font-bold text-2xl md:text-3xl lg:text-4xl mb-6 md:mb-8">
        MY WISHLISTS
      </h1>

      {/* Filter Buttons */}
      <div className="flex gap-1 sm:gap-2 mb-4 overflow-x-auto pb-2">
        <button
          onClick={() => setSelectedType("ALL")}
          className={cn(
            "px-2 sm:px-4 md:px-5 py-1.5 sm:py-2 rounded-full font-medium transition-colors whitespace-nowrap text-[11px] sm:text-sm md:text-base",
            selectedType === "ALL"
              ? "bg-[var(--color-red)] text-white"
              : "bg-white text-black border border-gray-300 hover:bg-gray-50"
          )}
        >
          All Boats
        </button>
        <button
          onClick={() => setSelectedType("LUXURY")}
          className={cn(
            "px-2 sm:px-4 md:px-5 py-1.5 sm:py-2 rounded-full font-medium transition-colors whitespace-nowrap text-[11px] sm:text-sm md:text-base",
            selectedType === "LUXURY"
              ? "bg-[var(--color-red)] text-white"
              : "bg-white text-black border border-gray-300 hover:bg-gray-50"
          )}
        >
          Luxury Boats
        </button>
        <button
          onClick={() => setSelectedType("BUDGET")}
          className={cn(
            "px-2 sm:px-4 md:px-5 py-1.5 sm:py-2 rounded-full font-medium transition-colors whitespace-nowrap text-[11px] sm:text-sm md:text-base",
            selectedType === "BUDGET"
              ? "bg-[var(--color-red)] text-white"
              : "bg-white text-black border border-gray-300 hover:bg-gray-50"
          )}
        >
          Budget Boats
        </button>
      </div>

      {/* Saved Count and Sort Dropdown */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        {/* Saved Count */}
        <div className="flex items-center gap-2 text-gray-600">
          <Heart className="text-[var(--color-red)] fill-[var(--color-red)]" size={18} />
          <span className="font-medium text-sm uppercase">{savedCount} SAVED BOATS</span>
        </div>

        {/* Sort Dropdown */}
        <div className="relative w-full sm:w-[314px] h-12 flex items-center bg-white border border-gray-300 rounded-lg">
          <select
            className="appearance-none w-full h-full pl-4 pr-10 text-gray-500 bg-transparent border-none focus:ring-0 focus:outline-none cursor-pointer text-sm md:text-base"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
          >
            <option value="default">Sort by</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="name-asc">Name: A-Z</option>
            <option value="name-desc">Name: Z-A</option>
          </select>
          <ChevronDown
            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
            size={20}
          />
        </div>
      </div>

      {/* Vessel Grid */}
      {filteredVessels.length === 0 ? (
        <div className="text-center py-12">
          <Heart className="mx-auto text-gray-300 mb-4" size={64} />
          <p className="text-gray-500 text-lg">No favorite boats yet</p>
          <p className="text-gray-400 mt-2">Start adding boats to your wishlist!</p>
        </div>
      ) : (
        <div className="flex flex-col gap-6 md:grid md:grid-cols-2 lg:grid-cols-3">
          {filteredVessels.map((vessel) => (
            <FavoriteVesselCard
              key={vessel.id ?? vessel.vesselName}
              vessel={vessel}
              onRemoveFavorite={removeFavorite}
            />
          ))}
        </div>
      )}
    </div>
  );
}
