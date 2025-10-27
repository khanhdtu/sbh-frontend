"use client";

import { api } from "@client/trpc/react";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

const FAVORITES_KEY = "sbh_favorite_vessels";

export function useFavorites() {
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [isLoaded, setIsLoaded] = useState(false);

  const utils = api.useUtils();

  // Get user data with favoriteBoats
  const { data: userData } = api.user.me.useQuery();
  const updateUserMutation = api.user.update.useMutation({
    onSuccess: () => {
      // Invalidate and refetch user data after successful update
      utils.user.me.invalidate();
    },
  });

  // Sync favorites from user data
  useEffect(() => {
    if (userData?.favoriteBoats) {
      const favoriteIds = userData.favoriteBoats
        .map((boat: any) => String(boat.id)) // Convert to string
        .filter((id: any): id is string => !!id);
      setFavorites(new Set(favoriteIds));
      // Also save to localStorage as cache
      localStorage.setItem(FAVORITES_KEY, JSON.stringify(favoriteIds));
      setIsLoaded(true);
    } else if (userData === null) {
      // User is logged out - clear favorites
      setFavorites(new Set());
      localStorage.removeItem(FAVORITES_KEY);
      setIsLoaded(true);
    } else if (!userData && !isLoaded) {
      // User data is still loading - try to load from localStorage temporarily
      try {
        const stored = localStorage.getItem(FAVORITES_KEY);
        if (stored) {
          const parsed = JSON.parse(stored);
          setFavorites(new Set(parsed));
        }
      } catch (error) {
        console.error("Error loading favorites:", error);
      } finally {
        setIsLoaded(true);
      }
    }
  }, [userData, isLoaded]);

  // Save favorites to backend
  const saveFavorites = useCallback(
    async (newFavorites: Set<string>, action: "add" | "remove") => {
      try {
        if (!userData) {
          console.error("No user data available");
          toast.error("Please log in to manage favorites");
          return;
        }

        const favoritesArray = Array.from(newFavorites);

        // Update local state immediately for optimistic UI
        setFavorites(newFavorites);
        localStorage.setItem(FAVORITES_KEY, JSON.stringify(favoritesArray));

        // Optimistically update the React Query cache
        utils.user.me.setData(undefined, (oldData: any) => {
          if (!oldData) return oldData;

          // Create new favorite boats array based on the newFavorites Set
          const updatedFavoriteBoats =
            oldData.favoriteBoats?.filter((boat: any) => newFavorites.has(String(boat.id))) || [];

          return {
            ...oldData,
            favoriteBoats: updatedFavoriteBoats,
          };
        });

        // Convert to array of objects with id property as string: [{id: "123"}, {id: "456"}]
        const favoriteBoatsPayload = favoritesArray.map((vesselId) => ({
          id: String(vesselId),
        }));

        // Only send favoriteBoats (no user id)
        await updateUserMutation.mutateAsync({
          favoriteBoats: favoriteBoatsPayload,
        });

        // Show success message
        if (action === "remove") {
          toast.success("Removed from favorites successfully");
        } else {
          toast.success("Added to favorites successfully");
        }
      } catch (error) {
        console.error("Error saving favorites:", error);

        // Show error message
        toast.error("Failed to update favorites. Please try again.");

        // Revert the optimistic update on error
        if (userData?.favoriteBoats) {
          const favoriteIds = userData.favoriteBoats
            .map((boat: any) => String(boat.id)) // Convert to string
            .filter((id: any): id is string => !!id);
          setFavorites(new Set(favoriteIds));
          localStorage.setItem(FAVORITES_KEY, JSON.stringify(favoriteIds));

          // Revert the React Query cache
          utils.user.me.invalidate();
        }
      }
    },
    [updateUserMutation, userData, favorites, utils]
  );

  // Add a vessel to favorites
  const addFavorite = useCallback(
    (vesselId: string | number) => {
      const newFavorites = new Set(favorites);
      newFavorites.add(String(vesselId)); // Convert to string
      saveFavorites(newFavorites, "add");
    },
    [favorites, saveFavorites]
  );

  // Remove a vessel from favorites
  const removeFavorite = useCallback(
    (vesselId: string | number) => {
      const newFavorites = new Set(favorites);
      newFavorites.delete(String(vesselId)); // Convert to string
      saveFavorites(newFavorites, "remove");
    },
    [favorites, saveFavorites]
  );

  // Toggle favorite status
  const toggleFavorite = useCallback(
    (vesselId: string | number) => {
      const stringId = String(vesselId); // Convert to string
      if (favorites.has(stringId)) {
        removeFavorite(stringId);
      } else {
        addFavorite(stringId);
      }
    },
    [favorites, addFavorite, removeFavorite]
  );

  // Check if a vessel is favorited
  const isFavorite = useCallback(
    (vesselId: string | number) => {
      return favorites.has(String(vesselId)); // Convert to string
    },
    [favorites]
  );

  return {
    favorites: Array.from(favorites),
    isLoaded,
    addFavorite,
    removeFavorite,
    toggleFavorite,
    isFavorite,
    isUpdating: updateUserMutation.isPending,
  };
}
