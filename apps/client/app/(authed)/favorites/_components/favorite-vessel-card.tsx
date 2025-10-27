"use client";

import { isVideoUrl } from "@client/app/utils/media";
import { GetVesselAndVesselPost } from "@client/server/api/schemas/vessel/vessel";
import { Media } from "@workspace/schemas/media";
import { Button } from "@workspace/ui/components/button";
import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeft, ChevronRight, Heart, Moon, Ruler, Sun, Sunrise, Users } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useState } from "react";
import React from "react";

type FavoriteVesselCardProps = {
  vessel: GetVesselAndVesselPost;
  onRemoveFavorite?: (vesselId: string) => void;
};

export function FavoriteVesselCard({ vessel, onRemoveFavorite }: FavoriteVesselCardProps) {
  const images =
    vessel.vesselPosts?.files?.map((f: Media) => f.url)?.filter((url) => !isVideoUrl(url)) || [];
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true });
  const [, setSelectedIndex] = useState(0);

  const scrollPrev = useCallback(() => emblaApi && emblaApi.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi && emblaApi.scrollNext(), [emblaApi]);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setSelectedIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  React.useEffect(() => {
    if (!emblaApi) return;
    emblaApi.on("select", onSelect);
    onSelect();
    return () => {
      emblaApi.off("select", onSelect);
    };
  }, [emblaApi, onSelect]);

  const displayImages = images.length > 0 ? images : ["/svg/blank_img.svg"];

  // const vesselPost = vessel.vesselPosts;
  // const capacity = vesselPost?.capacity ?? "-";
  // const length = vesselPost?.length ? `${vesselPost.length} ft` : "-";
  // const rates = (vessel?.hourlyRateRules || [])
  //   .map((r) => r.pricePerHour)
  //   .filter((v): v is number => typeof v === "number");
  // const minPrice = rates.length > 0 ? `AUD ${Math.min(...rates)}` : "-";
  // const price = minPrice ? `${minPrice}` : "-";
  // const availableDates = getNext3Days();

  return (
    <div className="flex-1 border border-gray-200 rounded-2xl hover:shadow-xl hover:scale-105 transition-all duration-200 ease-out hover:border-gray-300">
      <div className="relative h-[350px] rounded-t-2xl overflow-hidden">
        <div className="embla" ref={emblaRef}>
          <div className="embla__container flex">
            {displayImages.map((imageSrc, index) => (
              <div className="embla__slide flex-[0_0_100%] relative h-[350px]" key={index}>
                <Image
                  src={imageSrc}
                  alt={images.length > 0 ? vessel.vesselName : "No image available"}
                  fill
                  className="object-cover"
                  loading="lazy"
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                />
              </div>
            ))}
          </div>
        </div>

        {displayImages.length > 1 && (
          <>
            <button
              onClick={scrollPrev}
              className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/70 rounded-full p-1"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              onClick={scrollNext}
              className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/70 rounded-full p-1"
            >
              <ChevronRight size={20} />
            </button>
          </>
        )}
      </div>

      <div>
        <VesselInfoCard vessel={vessel} onRemoveFavorite={onRemoveFavorite} />
      </div>
    </div>
  );
}

export function VesselInfoCard({
  vessel,
  onRemoveFavorite,
}: {
  vessel: GetVesselAndVesselPost;
  onRemoveFavorite?: (vesselId: string) => void;
}) {
  const vesselPost = vessel.vesselPosts;
  const capacity = vesselPost?.capacity ?? "-";
  const length = vesselPost?.length ? `${vesselPost.length} ft` : "-";
  const rates = (vessel?.hourlyRateRules || [])
    .map((r) => r.pricePerHour)
    .filter((v): v is number => typeof v === "number");
  const minPrice = rates.length > 0 ? `AUD ${Math.min(...rates)}` : "-";
  const price = minPrice ? `${minPrice}` : "-";
  const availableDates = getNext3Days();

  return (
    <div className="bg-white rounded-b-2xl p-4 lg:p-6 flex flex-col gap-3 lg:gap-4 min-w-fit">
      {/* Header */}
      <Link href={`/boat/${vessel.documentId}/detail`}>
        <div className="flex justify-between items-start border-b border-gray-200 pb-3 lg:pb-4 min-w-0">
          <div className="min-w-0 flex-1 pr-2">
            <h2 className="text-[var(--color-red)] font-bold text-lg md:text-xl lg:text-2xl xl:text-3xl truncate">
              {vessel.vesselName}
            </h2>
            <div className="flex flex-col sm:flex-row gap-2 sm:gap-4 md:gap-6 lg:gap-12 mt-2">
              <div className="flex items-center gap-2">
                <Users className="text-gray-500 flex-shrink-0" size={16} />
                <span className="text-sm md:text-base text-gray-500">{capacity}</span>
              </div>
              <div className="flex items-center gap-2">
                <Ruler className="text-gray-500 flex-shrink-0" size={16} />
                <span className="text-sm md:text-base text-gray-500">{length}</span>
              </div>
            </div>
          </div>
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              if (onRemoveFavorite && vessel.id) {
                console.log("Removing favorite:", vessel.id);
                onRemoveFavorite(vessel.id);
              }
            }}
            className="w-8 h-8 lg:w-10 lg:h-10 rounded-full border border-gray-200 flex items-center justify-center flex-shrink-0 hover:bg-gray-50 transition-colors"
          >
            <Heart className="text-[var(--color-red)] fill-[var(--color-red)]" size={16} />
          </button>
        </div>

        {/* Price Block */}
        <div className="flex flex-col xl:flex-row justify-between mt-3 lg:mt-4 gap-3 lg:gap-4 xl:gap-6">
          <div className="text-sm md:text-base text-gray-700 flex-1">
            <div className="mb-2 sm:mb-3 lg:mb-3 text-xs sm:text-sm md:text-base lg:text-lg xl:text-xl font-normal text-gray-500">
              Available on:
            </div>
            <div className="flex flex-col gap-1 sm:gap-1.5">
              {availableDates.map(({ date, day, night, dawn }, i) => (
                <div
                  key={i}
                  className="flex flex-row xs:flex-row items-center xs:items-center gap-1.5 xs:gap-2 sm:gap-2.5 md:gap-3"
                >
                  <div className="border border-red-400 rounded px-1.5 sm:px-2 py-0.5 sm:py-1 text-xs sm:text-sm md:text-base text-red-600 min-w-[70px] xs:min-w-[80px] sm:min-w-[90px] lg:min-w-[120px] text-center flex-shrink-0">
                    {date}
                  </div>
                  <div className="flex gap-1.5 sm:gap-2 lg:gap-3 items-center">
                    <Sun
                      size={12}
                      className={`sm:w-3.5 sm:h-3.5 flex-shrink-0 ${day ? "text-red-500" : "text-gray-300"}`}
                    />
                    <Moon
                      size={12}
                      className={`sm:w-3.5 sm:h-3.5 flex-shrink-0 ${night ? "text-red-500" : "text-gray-300"}`}
                    />
                    <Sunrise
                      size={12}
                      className={`sm:w-3.5 sm:h-3.5 flex-shrink-0 ${dawn ? "text-red-500" : "text-gray-300"}`}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="flex flex-col justify-between items-center xl:items-end gap-2 sm:gap-2.5 lg:gap-3 xl:gap-4">
            <div className="text-xs sm:text-sm md:text-base lg:text-lg xl:text-xl font-normal text-gray-500 text-center">
              Starting from
            </div>
            <span className="text-red-600 font-normal text-base sm:text-lg md:text-xl lg:text-2xl text-center">
              {price}{" "}
              <span className="text-sm sm:text-base md:text-lg lg:text-xl font-normal text-gray-400">
                /hr
              </span>
            </span>
            <Link href={`/bookings/create`} className="w-full xl:w-auto">
              <Button
                variant="default"
                type="button"
                className="w-full xl:w-auto text-xs sm:text-sm md:text-base px-3 sm:px-4 py-1.5 sm:py-2"
              >
                Book Now
              </Button>
            </Link>
          </div>
        </div>
      </Link>
    </div>
  );
}

function getNext3Days() {
  const days = [];
  const today = new Date();
  for (let i = 0; i < 3; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    days.push({
      date: d.toLocaleDateString("en-GB"),
      day: true,
      night: true,
      dawn: true,
    });
  }
  return days;
}
