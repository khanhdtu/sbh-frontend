"use client";

import { useVesselById } from "@client/app/(authed)/_hooks/vessel-by-id";
import type { Media } from "@workspace/schemas/media";
import { Card } from "@workspace/ui/components/card";
import { Column, Row } from "@workspace/ui/components/flex";
import { Text } from "@workspace/ui/components/text";
import useEmblaCarousel from "embla-carousel-react";
import { Ban, Building, ChevronLeft, ChevronRight, Phone, Star, User, XCircle } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useState } from "react";

import type { ZAddedBooking } from "../../_schemas/z-added-booking";

type Props = {
  booking: ZAddedBooking | undefined;
  totalPaid: number;
};

export function BookingSummarySidebar({ booking, totalPaid }: Props) {
  // Fetch full vessel details including images
  const { vessel: vesselDetails } = useVesselById({
    documentId: booking?.vessel?.documentId || "",
  });

  // Get vessel images from the fetched vessel details
  const images =
    vesselDetails?.vesselPosts?.files?.map((f: Media) => f.url).filter((url) => url) || [];
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true });
  const [selectedIndex, setSelectedIndex] = useState(0);

  const scrollPrev = useCallback(() => emblaApi && emblaApi.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi && emblaApi.scrollNext(), [emblaApi]);

  // Track current slide
  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setSelectedIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  // Set up Embla event
  useEffect(() => {
    if (!emblaApi) return;
    emblaApi.on("select", onSelect);
    onSelect();
    return () => {
      emblaApi.off("select", onSelect);
    };
  }, [emblaApi, onSelect]);

  if (!booking) return null;

  const client = booking.clients[0];
  const vessel = booking.vessel;
  const rating = booking.rating || 0;

  const renderStars = (ratingValue: number) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        <Star
          key={i}
          className={`size-4 lg:size-5 ${
            i <= ratingValue ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
          }`}
        />
      );
    }
    return stars;
  };

  // Format date and time
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const month = date.toLocaleString("en-US", { month: "short" });
    const day = date.getDate();
    const year = date.getFullYear();
    return `${month} ${day} ${year}`;
  };

  const formatTime = (timeDecimal: number) => {
    const hours = Math.floor(timeDecimal);
    const minutes = Math.round((timeDecimal - hours) * 60);
    const period = hours >= 12 ? "PM" : "AM";
    const displayHours = hours > 12 ? hours - 12 : hours === 0 ? 12 : hours;
    return `${displayHours}:${minutes.toString().padStart(2, "0")} ${period}`;
  };

  // Calculate pricing breakdown based on actual booking data
  // Vessel services calculation
  const vesselServices = booking.vesselServices || [];

  const waitStaffService = vesselServices.find(
    (s) =>
      s.serviceName?.toLowerCase().includes("wait staff") ||
      s.extra_name?.toLowerCase().includes("wait staff") ||
      s.key === "WAIT_STAFF"
  );
  const waitStaff = waitStaffService
    ? (waitStaffService.quantity || 0) * (waitStaffService.price || 0)
    : 220.0;

  const wharfFeeService = vesselServices.find(
    (s) =>
      s.serviceName?.toLowerCase().includes("wharf fee") ||
      s.extra_name?.toLowerCase().includes("wharf fee")
  );
  const wharfFees = wharfFeeService
    ? (wharfFeeService.quantity || 0) * (wharfFeeService.price || 0)
    : booking.wharfFessQuantity * 50.28;

  // Catering and beverages
  const cateringTotal =
    booking.caterings?.reduce((sum, c) => sum + (c.quantity || 0) * (c.price || 0), 0) || 0;
  const beverageTotal =
    booking.beverages?.reduce(
      (sum, b) => sum + (b.quantity || 0) * (b.beverageMenu?.price || 0),
      0
    ) || 0;
  const cateringBeverages = cateringTotal + beverageTotal;

  // Additional services
  const additionalServices =
    booking.additionalServices?.reduce((sum, s) => sum + (s.quantity || 0) * (s.price || 0), 0) ||
    0;

  //
  const rejectionReason = booking.rejectionReason || "";
  const cancellationReason = booking.cancellationReason || "";

  return (
    <Column className="gap-4 lg:gap-6">
      <div className="space-y-3">
        {rejectionReason && (
          <Card className="p-4 lg:p-6">
            <Row className="justify-between items-center">
              <Row className="items-center gap-2">
                <Ban className="w-6 h-6 text-red-600" />
                <Text
                  value="REJECTION REASON"
                  className="text-base lg:text-sm font-semibold text-gray-600"
                />
              </Row>
            </Row>

            <Row className="mt-0">
              <Text
                value={rejectionReason}
                className="text-base lg:text-base text-red-700 font-medium"
              />
            </Row>
          </Card>
        )}

        {cancellationReason && (
          <Card className="p-4 lg:p-6">
            <Row className="justify-between items-center">
              <Row className="items-center gap-2">
                <XCircle className="w-6 h-6 text-yellow-600" />
                <Text
                  value="CANCELLATION REASON"
                  className="text-xs lg:text-sm font-semibold text-gray-600"
                />
              </Row>
            </Row>

            <Row className="mt-0">
              <Text
                value={cancellationReason}
                className="text-xs lg:text-base text-yellow-700 font-medium"
              />
            </Row>
          </Card>
        )}
      </div>
      {/* Rating Section */}
      {booking?.rating && (
        <Card className="p-4 lg:p-6">
          <Row className="justify-between items-center">
            <Text value="RATING" className="text-xs lg:text-sm font-semibold text-gray-600" />
            <Row className="gap-1 items-center">{renderStars(rating)}</Row>
          </Row>
          <Row className="mt-2 gap-1 justify-end">
            <a
              href={`https://www.google.com/search?q=${vessel.vesselName}+review`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs lg:text-sm text-red-600 underline"
            >
              Google Review
            </a>
          </Row>
        </Card>
      )}

      {/* Client Information */}
      <Card className="p-4 lg:p-6">
        <Column className="gap-3 lg:gap-4">
          <Row className="items-center gap-3">
            <div className="w-8 h-8 lg:w-10 lg:h-10 rounded-full bg-gray-300 flex items-center justify-center flex-shrink-0">
              <User className="size-4 lg:size-5 text-gray-600" />
            </div>
            <Column className="gap-0.5 min-w-0 flex-1">
              <Text
                value={client?.name || "N/A"}
                className="font-semibold text-sm lg:text-base truncate"
              />
              <Text
                value={client?.email || "N/A"}
                className="text-xs lg:text-sm text-gray-500 truncate"
              />
            </Column>
          </Row>

          <Row className="items-center gap-2">
            <Building className="size-6 flex-shrink-0 text-gray-400" />
            <Text
              value={client?.companyName || "N/A"}
              className="text-xs lg:text-sm truncate font-semibold text-black"
            />
          </Row>

          <Row className="items-center gap-2">
            <Phone className="size-6 flex-shrink-0 text-gray-400" />
            <Text
              value={client?.phone || "N/A"}
              className="text-xs lg:text-sm text-black font-semibold"
            />
          </Row>
        </Column>
      </Card>

      {/* Vessel & Price Summary */}
      <Card className="p-4 lg:p-6 gap-3 lg:gap-4">
        <Text
          value="VESSEL & PRICE SUMMARY"
          className="text-sm lg:text-lg font-semibold text-gray-600 border-b border-gray-200 pb-3 lg:pb-4"
        />

        {/* Image Carousel */}
        <div className="relative h-[160px] lg:h-[200px] rounded-md overflow-hidden bg-gray-100">
          {images.length > 0 ? (
            <>
              <div className="embla" ref={emblaRef}>
                <div className="embla__container flex">
                  {images.map((img: string, idx: number) => (
                    <div
                      className="embla__slide flex-[0_0_100%] relative h-[160px] lg:h-[200px]"
                      key={img}
                    >
                      {idx === selectedIndex && (
                        <Image
                          src={img}
                          alt={vessel.vesselName}
                          fill
                          className="object-cover"
                          loading="lazy"
                        />
                      )}
                    </div>
                  ))}
                </div>
              </div>
              {images.length > 1 && (
                <>
                  <button
                    onClick={scrollPrev}
                    className="absolute left-1 lg:left-2 top-1/2 -translate-y-1/2 bg-white/70 rounded-full p-1.5 lg:p-2 hover:bg-white transition-colors"
                    type="button"
                  >
                    <ChevronLeft size={16} className="lg:w-5 lg:h-5" />
                  </button>
                  <button
                    onClick={scrollNext}
                    className="absolute right-1 lg:right-2 top-1/2 -translate-y-1/2 bg-white/70 rounded-full p-1.5 lg:p-2 hover:bg-white transition-colors"
                    type="button"
                  >
                    <ChevronRight size={16} className="lg:w-5 lg:h-5" />
                  </button>
                </>
              )}
            </>
          ) : (
            <div className="flex items-center justify-center h-full">
              <Text value="No image available" className="text-xs lg:text-sm text-gray-400" />
            </div>
          )}
        </div>

        {/* Vessel Name */}
        <Text value={vessel.vesselName} className="text-lg lg:text-xl font-semibold text-red-600" />

        {/* Charter Details */}
        <Column className="gap-2 lg:gap-3 pb-3 lg:pb-4 border-b border-gray-200">
          <Row className="justify-between gap-2">
            <Text value="Charter on" className="text-xs lg:text-sm text-gray-600 flex-shrink-0" />
            <Text
              value={`${formatDate(booking.charterDate)} ${formatTime(booking.charterStartTime)} – ${formatTime(booking.charterEndTime)}`}
              className="text-xs lg:text-sm font-medium text-right"
            />
          </Row>

          <Row className="justify-between gap-2">
            <Text value="Pickup" className="text-xs lg:text-sm text-gray-600 flex-shrink-0" />
            <Text
              value={booking.pickupWharf?.displayName || "N/A"}
              className="text-xs lg:text-sm font-medium text-right truncate"
            />
          </Row>

          <Row className="justify-between gap-2">
            <Text value="Dropoff" className="text-xs lg:text-sm text-gray-600 flex-shrink-0" />
            <Text
              value={booking.dropoffWharf?.displayName || "N/A"}
              className="text-xs lg:text-sm font-medium text-right truncate"
            />
          </Row>
        </Column>

        {/* Pricing Breakdown */}
        <Column className="gap-2 pb-3 lg:pb-4 border-b border-gray-200">
          <Row className="justify-between gap-2">
            <Text
              value={`Vessel hourly rate x ${booking.charterDuration}hr`}
              className="text-xs lg:text-sm text-gray-500"
            />
            <Text
              value={`AUD ${(totalPaid * 0.4).toFixed(2)}`}
              className="text-xs lg:text-sm flex-shrink-0"
            />
          </Row>

          <Row className="justify-between gap-2">
            <Text value="Wait Staff" className="text-xs lg:text-sm text-gray-500" />
            <Text
              value={`AUD ${waitStaff.toFixed(2)}`}
              className="text-xs lg:text-sm flex-shrink-0"
            />
          </Row>

          <Row className="justify-between gap-2">
            <Text
              value={`Wharf fees (x${booking.wharfFessQuantity})`}
              className="text-xs lg:text-sm text-gray-500"
            />
            <Text
              value={`AUD ${wharfFees.toFixed(2)}`}
              className="text-xs lg:text-sm flex-shrink-0"
            />
          </Row>

          <Row className="justify-between gap-2">
            <Text value="Catering & Beverages" className="text-xs lg:text-sm text-gray-500" />
            <Text
              value={`AUD ${cateringBeverages.toFixed(2)}`}
              className="text-xs lg:text-sm flex-shrink-0"
            />
          </Row>

          <Row className="justify-between gap-2">
            <Text value="Additional Services" className="text-xs lg:text-sm text-gray-500" />
            <Text
              value={`AUD ${additionalServices.toFixed(2)}`}
              className="text-xs lg:text-sm flex-shrink-0"
            />
          </Row>
        </Column>

        {/* Total Paid */}
        <Row className="flex-col gap-1">
          <Row className="items-center gap-2 xs:gap-4 justify-between">
            <Text value="Total Paid" className="text-lg lg:text-2xl font-semibold" />
            <Text
              value={`AUD ${totalPaid.toFixed(2)}`}
              className="text-lg lg:text-2xl font-bold text-red-600 xs:justify-end lg:text-right"
            />
          </Row>
          <Text value="(Incl. GST)" className="text-xs text-gray-500 justify-start" />
        </Row>
      </Card>
    </Column>
  );
}
