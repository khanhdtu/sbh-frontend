"use client";

import { LoginCheckAlert } from "@client/app/_components/modal-check-login";
import { RequestAvailability } from "@client/app/_components/modal-request-availability";
import { useToken } from "@client/app/_hooks/session";
import { useFavorites } from "@client/app/_hooks/use-favorites";
import { isVideoUrl } from "@client/app/utils/media";
import { GetVesselAndVesselPost } from "@client/server/api/schemas/vessel/vessel";
import { checkBookingAvailability } from "@client/utils/date";
import { Media } from "@workspace/schemas/media";
import { Button } from "@workspace/ui/components/button";
import { cn } from "@workspace/ui/lib/utils";
import { addDays, eachDayOfInterval, format, parseISO } from "date-fns";
import useEmblaCarousel from "embla-carousel-react";
import { calendar_v3 } from "googleapis";
import { ChevronLeft, ChevronRight, Heart, Moon, Ruler, Sun, Sunrise, Users } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import qs from "qs";
import { useCallback, useMemo, useState } from "react";
import React from "react";

type VesselCardProps = {
  vessel: GetVesselAndVesselPost;
  event?: string | undefined;
  isRequest?: boolean;
};

export function VesselCard({ vessel, event, isRequest }: VesselCardProps) {
  // Filter out videos, only show images in carousel
  const images =
    vessel.vesselPosts?.files?.map((f: Media) => f.url)?.filter((url) => !isVideoUrl(url)) || [];
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true, watchDrag: false });
  const [, setSelectedIndex] = useState(0);

  const scrollPrev = useCallback(() => emblaApi && emblaApi.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi && emblaApi.scrollNext(), [emblaApi]);

  // Track current slide
  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setSelectedIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  // Set up Embla event
  React.useEffect(() => {
    if (!emblaApi) return;
    emblaApi.on("select", onSelect);
    onSelect();
    return () => {
      emblaApi.off("select", onSelect);
    };
  }, [emblaApi, onSelect]);

  // Create placeholder when no images are available
  const displayImages = images.length > 0 ? images : ["/svg/blank_img.svg"];

  //check login before booking
  const [showLoginAlert, setShowLoginAlert] = useState(false);
  const token = useToken();
  const router = useRouter();
  const handleBookNow = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    e.preventDefault();
    if (!token) {
      setShowLoginAlert(true);
      return;
    }
    const queryString = qs.stringify(
      {
        vesselId: vessel.id,
        vesselDocumentId: vessel.documentId,
      },
      {
        addQueryPrefix: true,
        skipNulls: true,
        encode: true,
      }
    );
    router.push(`/bookings/create${queryString}`);
  };

  const [showModalRequest, setShowModalRequest] = useState(false);
  const onRequestAvailability = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    e.preventDefault();
    if (!token) {
      setShowLoginAlert(true);
      return;
    }
    setShowModalRequest(true);
  };

  return (
    <div className="flex-1 border border-gray-200 rounded-2xl hover:shadow-xl hover:scale-105 transition-all duration-200 ease-out hover:border-gray-300 min-w-0 w-full overflow-hidden">
      <div className="relative rounded-t-2xl overflow-hidden w-full">
        <div className="embla" ref={emblaRef}>
          <div className="embla__container flex">
            {displayImages.map((imageSrc, index) => (
              <div
                className="embla__slide flex-[0_0_100%] relative h-[200px] sm:h-[250px] md:h-[300px] lg:h-[350px]"
                key={index}
              >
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
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                scrollPrev();
              }}
              className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white rounded-full p-1.5 shadow-md z-10 transition-colors"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                scrollNext();
              }}
              className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white rounded-full p-1.5 shadow-md z-10 transition-colors"
            >
              <ChevronRight size={20} />
            </button>
          </>
        )}
      </div>
      <div>
        <VesselInfoCard
          vessel={vessel}
          onBookNow={handleBookNow}
          onRequestAvailability={onRequestAvailability}
          event={event}
          isRequest={isRequest}
        />
      </div>
      <LoginCheckAlert open={showLoginAlert} onClose={() => setShowLoginAlert(false)} />
      <RequestAvailability open={showModalRequest} onClose={() => setShowModalRequest(false)} />
    </div>
  );
}

type VesselCarouselProps = {
  data: GetVesselAndVesselPost[];
  title?: string;
  isRequest?: boolean;
};

export default function VesselCarousel({ data, title, isRequest }: VesselCarouselProps) {
  const [emblaRef, emblaApi] = useEmblaCarousel({
    align: "start",
    dragFree: true,
    containScroll: "trimSnaps",
  });

  const scrollPrev = useCallback(() => emblaApi && emblaApi.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi && emblaApi.scrollNext(), [emblaApi]);

  const [canScrollPrev, setCanScrollPrev] = useState(false);
  const [canScrollNext, setCanScrollNext] = useState(false);

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setCanScrollPrev(emblaApi.canScrollPrev());
    setCanScrollNext(emblaApi.canScrollNext());
  }, [emblaApi]);

  React.useEffect(() => {
    if (!emblaApi) return;
    emblaApi.on("select", onSelect);
    emblaApi.on("reInit", onSelect);
    onSelect();
    return () => {
      emblaApi.off("select", onSelect);
      emblaApi.off("reInit", onSelect);
    };
  }, [emblaApi, onSelect]);

  return (
    <div className="p-3 sm:p-4 md:p-6 rounded-xl">
      <div className="flex justify-between items-center mb-3 sm:mb-4">
        <h2 className="ml-2 sm:ml-4 text-sm sm:text-base md:text-lg lg:text-xl xl:text-2xl font-semibold text-gray-500">
          {title ?? "SIMILAR BOATS YOU MAY LIKE"}
        </h2>
        <div className="flex gap-1 sm:gap-2">
          <button
            onClick={scrollPrev}
            disabled={!canScrollPrev}
            className={cn(
              "rounded-full p-1.5 sm:p-2 transition-colors",
              canScrollPrev
                ? "bg-gray-200 hover:bg-gray-300 text-gray-800"
                : "bg-gray-100 text-gray-400 cursor-not-allowed"
            )}
          >
            <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6" />
          </button>
          <button
            onClick={scrollNext}
            disabled={!canScrollNext}
            className={cn(
              "rounded-full p-1.5 sm:p-2 transition-colors",
              canScrollNext
                ? "bg-gray-200 hover:bg-gray-300 text-gray-800"
                : "bg-gray-100 text-gray-400 cursor-not-allowed"
            )}
          >
            <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5 md:w-6 md:h-6" />
          </button>
        </div>
      </div>
      <div
        className="overflow-x-auto pb-6 pt-2.5 px-4 [&::-webkit-scrollbar]:h-2 [&::-webkit-scrollbar-track]:bg-gray-200 [&::-webkit-scrollbar-track]:rounded-full [&::-webkit-scrollbar-thumb]:bg-button-red [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:hover:bg-button-red"
        ref={emblaRef}
        style={{
          scrollbarWidth: "thin",
          scrollbarColor: "bg-button-red",
        }}
      >
        <div className="flex gap-3 sm:gap-4 md:gap-6 py-2">
          {data.map((vessel) => (
            <div
              key={vessel.vesselName + (vessel.vesselPosts?.id ?? "")}
              className="flex-[0_0_100%] min-w-0 md:flex-[0_0_calc(50%-12px)] lg:flex-[0_0_calc(33.333%-16px)]"
            >
              <VesselCard vessel={vessel} isRequest={isRequest} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function VesselInfoCard({
  vessel,
  onBookNow,
  event,
  isRequest,
  onRequestAvailability,
}: {
  vessel: GetVesselAndVesselPost;
  onBookNow: (e: React.MouseEvent<HTMLButtonElement>) => void;
  event?: string | undefined;
  isRequest?: boolean;
  onRequestAvailability: (e: React.MouseEvent<HTMLButtonElement>) => void;
}) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const vesselPost = vessel.vesselPosts;
  const capacity = vesselPost?.capacity ?? "-";
  const length = vesselPost?.length ? `${vesselPost.length} ft` : "-";
  const rates = (vessel?.hourlyRateRules || [])
    .map((r) => r.pricePerHour)
    .filter((v): v is number => typeof v === "number");
  const minPrice = rates.length > 0 ? `AUD ${Math.min(...rates)}` : "-";
  const price = minPrice ? `${minPrice}` : "-";
  const packagePrice = event
    ? (vessel.packagesAndTickets?.find(
        (p) => p.type === "PACKAGE" && p.eventAndHoliday?.id === Number(event)
      )?.price ?? "-")
    : price;
  const packageDuration = event
    ? (vessel.packagesAndTickets?.find(
        (p) => p.type === "PACKAGE" && p.eventAndHoliday?.id === Number(event)
      )?.duration ?? "-")
    : "-";

  // Memoize the expensive getNext3Days calculation
  const availableDates = useMemo(() => {
    return getNext3Days(vessel);
  }, [vessel]);

  const isVesselFavorite = vessel.id ? isFavorite(vessel.id) : false;

  return (
    <div className="bg-white rounded-b-2xl p-2 sm:p-2 lg:p-6 flex flex-col gap-3 lg:gap-4 min-w-0 w-full">
      {/* Header */}
      <Link href={`/boat/${vessel.documentId}/detail`} className="min-w-0 w-full">
        <div className="flex justify-between items-start border-b border-gray-200 pb-3 lg:pb-4 min-w-0 w-full">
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
              if (vessel.id) {
                toggleFavorite(vessel.id);
              }
            }}
            className="w-8 h-8 lg:w-10 lg:h-10 rounded-full border border-gray-200 flex items-center justify-center flex-shrink-0 hover:bg-gray-50 transition-colors"
          >
            <Heart
              className={cn(
                "transition-all",
                isVesselFavorite
                  ? "text-[var(--color-red)] fill-[var(--color-red)]"
                  : "text-gray-400 hover:text-[var(--color-red)]"
              )}
              size={16}
            />
          </button>
        </div>

        {/* Price Block */}
        <div className="flex flex-col xl:flex-row justify-between mt-3 lg:mt-4 gap-3 lg:gap-4 xl:gap-6 min-w-0">
          <div className="text-sm md:text-base text-gray-700 flex-1 min-w-0">
            <div className="mb-2 sm:mb-3 lg:mb-3 text-xs sm:text-sm md:text-base lg:text-lg xl:text-xl font-normal text-gray-500">
              {event ? "Event Package:" : "Available on:"}
            </div>
            {!isRequest && (
              <div className="flex flex-col gap-1 sm:gap-1.5">
                {availableDates.map(({ date, day, night, morning }, i) => (
                  <div
                    key={i}
                    className="flex flex-row items-center gap-1.5 xs:gap-2 sm:gap-2.5 md:gap-3"
                  >
                    <div className="border border-red-400 rounded px-1.5 sm:px-2 py-0.5 sm:py-1 text-xs sm:text-sm md:text-base text-red-600 min-w-[70px] sm:min-w-[90px] lg:min-w-[120px] text-center flex-shrink-0">
                      {format(date, "dd/MM/yyyy")}
                    </div>
                    <div className="flex gap-1 sm:gap-2 lg:gap-3 items-center">
                      <Sun
                        size={14}
                        className={`sm:w-4 sm:h-4 flex-shrink-0 transition-colors ${
                          day ? "text-red-500" : "text-gray-300 opacity-50"
                        }`}
                      />
                      <Moon
                        size={14}
                        className={`sm:w-4 sm:h-4 flex-shrink-0 transition-colors ${
                          night ? "text-red-500" : "text-gray-300 opacity-50"
                        }`}
                      />
                      <Sunrise
                        size={14}
                        className={`sm:w-4 sm:h-4 flex-shrink-0 transition-colors ${
                          morning ? "text-red-500" : "text-gray-300 opacity-50"
                        }`}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="flex flex-col justify-between items-center xl:items-end gap-2 sm:gap-2.5 lg:gap-3 xl:gap-4 flex-shrink-0">
            <div className="text-xs sm:text-sm md:text-base lg:text-lg xl:text-xl font-normal text-gray-500 text-center">
              Starting from
            </div>
            <span className="text-red-600 font-normal text-base sm:text-lg md:text-xl lg:text-2xl text-center whitespace-nowrap">
              {event ? packagePrice : price}{" "}
              <span className="text-sm sm:text-base md:text-lg lg:text-xl font-normal text-gray-400">
                {event ? `/${packageDuration} hours` : "/hr"}
              </span>
            </span>
            {!isRequest && (
              <Button
                onClick={onBookNow}
                variant="default"
                type="button"
                className="w-full xl:w-auto text-xs sm:text-sm md:text-base px-3 sm:px-4 py-1.5 sm:py-2"
              >
                Book Now
              </Button>
            )}
          </div>
        </div>
        {isRequest && (
          <div className="flex items-center justify-between w-full xl:w-auto text-xs sm:text-sm md:text-base mt-4 gap-3">
            <Button
              onClick={onRequestAvailability}
              variant="outline"
              type="button"
              className="w-2/3 border-red-500 text-red-500 bg-white hover:bg-red-50 text-xs sm:text-sm md:text-base px-3 sm:px-4 py-1.5 sm:py-2"
            >
              Request Availability
            </Button>
            <Button
              variant="default"
              type="button"
              className="w-1/3 text-xs sm:text-sm md:text-base px-3 sm:px-4 py-1.5 sm:py-2"
            >
              View Boat
            </Button>
          </div>
        )}
      </Link>
    </div>
  );
}

function getMinimumCharterDuration(vessel: GetVesselAndVesselPost): number {
  const hourlyRateRules = vessel.hourlyRateRules || [];
  if (hourlyRateRules.length === 0) return 4;

  const minDurations = hourlyRateRules.map((rule) => rule.minCharter);
  return Math.min(...minDurations);
}

function getNext3Days(vessel: GetVesselAndVesselPost) {
  const now = new Date();
  const daysToCheck = 3;
  const days = eachDayOfInterval({
    start: now,
    end: addDays(now, daysToCheck - 1),
  });

  const calendarEventsIn3Days = (
    vessel as unknown as GetVesselAndVesselPost & {
      calendarEventsIn3Days: calendar_v3.Schema$Event[];
    }
  ).calendarEventsIn3Days;

  const takenTimes =
    calendarEventsIn3Days?.map((event) => ({
      start: parseISO(event.start?.dateTime || ""),
      end: parseISO(event.end?.dateTime || ""),
    })) || [];

  const minCharterDuration = getMinimumCharterDuration(vessel);

  return days.map((date) => {
    const availability = checkBookingAvailability(date, takenTimes, minCharterDuration);

    return {
      date: date,
      ...availability,
    };
  });
}
