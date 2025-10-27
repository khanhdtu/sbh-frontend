"use client";

import { isVideoUrl } from "@client/app/utils/media";
import { GetVesselAndVesselPost } from "@client/server/api/schemas/vessel/vessel";
import { Media } from "@workspace/schemas/media";
import { Row } from "@workspace/ui/components/flex";
import useEmblaCarousel from "embla-carousel-react";
import { ChevronLeft, ChevronRight, Moon, Ruler, Sun, Sunrise, Users } from "lucide-react";
import Image from "next/image";
import { useCallback, useState } from "react";
import React from "react";
import { UseFormReturn } from "react-hook-form";

import { ZForm } from "../../bookings/_schemas/z-form";

type VesselCardProps = {
  vessel: GetVesselAndVesselPost;
  form: UseFormReturn<ZForm>;
};

export function VesselCard({ vessel, form }: VesselCardProps) {
  const images = vessel?.vesselPosts?.files?.map((f: Media) => f.url) || [];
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
  React.useEffect(() => {
    if (!emblaApi) return;
    emblaApi.on("select", onSelect);
    onSelect();
    return () => {
      emblaApi.off("select", onSelect);
    };
  }, [emblaApi, onSelect]);

  return (
    <div className="p-4  min-w-0 bg-white rounded-lg shadow-md">
      <div className="relative h-[350px] rounded-md overflow-hidden">
        <div className="embla" ref={emblaRef}>
          <div className="embla__container flex">
            {images.map((img, idx) => {
              const isVideo = isVideoUrl(img);
              // Only render the current slide (or optionally, current +/- 1 for preloading)
              if (idx !== selectedIndex) {
                // Render a placeholder for layout
                return (
                  <div
                    className="embla__slide flex-[0_0_100%] relative h-[350px] bg-gray-100"
                    key={img}
                  />
                );
              }
              return (
                <div className="embla__slide flex-[0_0_100%] relative h-[350px]" key={img}>
                  {isVideo ? null : (
                    <Image
                      src={img}
                      alt={vessel.vesselName}
                      fill
                      className="object-cover"
                      loading="lazy"
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>
        {images.length > 1 && (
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
      <div className="mt-3">
        <VesselInfoCard vessel={vessel} form={form} />
      </div>
    </div>
  );
}

export function VesselInfoCard({ vessel, form }: VesselCardProps) {
  const charterType = form.watch("charterTypeId") || "";
  const subTotal = form.watch("subTotal") || 0;
  const isTicket = charterType?.includes("TICKET");
  const isPackage = charterType?.includes("PACK");
  const guestAmount = form.watch("guestAmount") || 0;

  const vesselPost = vessel?.vesselPosts;
  const capacity = vesselPost?.capacity ?? "-";
  const length = vesselPost?.length ? `${vesselPost.length} ft` : "-";
  const availableDates = getNext3Days();

  return (
    <div className="bg-white rounded-[8px] border border-gray-200 p-4 md:p-6 flex flex-col gap-3 md:gap-4 min-w-0 w-full">
      {/* Header */}
      <div className="flex justify-between items-start border-b border-gray-200 pb-3 md:pb-4 min-w-0">
        <div className="min-w-0">
          <h2 className="text-[var(--color-red)] font-bold text-xl md:text-2xl lg:text-3xl truncate">
            {vessel.vesselName}
          </h2>
          <div className="flex gap-6 md:gap-12 mt-2">
            <div className="flex items-center gap-2">
              <Users className="text-gray-500" size={20} />
              <span className="text-base text-gray-500">{capacity}</span>
            </div>
            <div className="flex items-center gap-2">
              <Ruler className="text-gray-500" size={20} />
              <span className="text-base text-gray-500">{length}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Price Block */}
      <div className="flex flex-col md:flex-row justify-between mt-2 gap-2">
        <div className="mt-2 text-sm text-gray-700 flex-1 min-w-0">
          <div className="mb-2 md:mb-3 text-lg md:text-xl font-normal text-gray-500">
            Available on:
          </div>
          <div className="flex flex-col gap-1">
            {availableDates.map(({ date, day, night, dawn }, i) => (
              <div key={i} className="flex items-center gap-2 mb-1">
                <div className="border border-red-400 rounded px-2 py-1 text-base text-red-600 min-w-[90px] md:min-w-[120px] text-center">
                  {date}
                </div>
                <div className="flex gap-2 md:gap-3 items-center">
                  <Sun size={16} className={day ? "text-red-500" : "text-gray-300"} />
                  <Moon size={16} className={night ? "text-red-500" : "text-gray-300"} />
                  <Sunrise size={16} className={dawn ? "text-red-500" : "text-gray-300"} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <SubTotal
        form={form}
        isTicket={isTicket}
        isPackage={isPackage}
        guestAmount={guestAmount}
        subTotal={subTotal}
      />
    </div>
  );
}

function SubTotal({
  form,
  isTicket,
  isPackage,
  guestAmount,
  subTotal,
}: {
  form: UseFormReturn<ZForm>;
  isTicket?: boolean;
  isPackage?: boolean;
  guestAmount?: number;
  subTotal?: number;
}) {
  // Extract values from form or fallback to 0
  const duration = 1;
  const waitStaff = 0;
  const wharfFees = 0;
  const vesselCost = 0;
  const addedSubTotal = form.watch("addedSubTotal");
  const hourlyRateSubTotal =
    form.watch("addedVesselServices")?.find((service: any) => service.serviceName === "Hourly Rate")
      ?.subTotal || 0;
  const waitStaffSubTotal =
    form.watch("addedVesselServices")?.find((service: any) => service.key === "WAIT_STAFF")
      ?.subTotal || 0;
  let wharfFeesSubTotal = 0;
  wharfFeesSubTotal =
    wharfFeesSubTotal +
    (form.watch("addedVesselServices")?.find((service: any) => service.serviceName === "Wharf Fee")
      ?.subTotal || 0);
  const genderSurchargeSubTotal =
    form
      .watch("addedVesselServices")
      ?.find((service: any) => service.serviceName === "Gender Surcharge Fee")?.subTotal || 0;
  const isApplyDiscount = form.watch("isApplyDiscount");
  const preDiscountSubTotal = form.watch("preDiscountSubTotal");

  if (isPackage) {
    return (
      <div className="mt-4 space-y-4">
        <div className="h-px w-full bg-gray-300" />
        <div className="space-y-2">
          <Row className="items-center justify-between">
            <span className="text-neutral-500">{`Vessel hourly rate x ${duration}hr`}</span>
            <span className="text-black">{`AUD ${(vesselCost * duration).toFixed(2)}`}</span>
          </Row>
          <Row className="items-center justify-between">
            <span className="text-neutral-500">Wait Staff</span>
            <span className="text-black">{`AUD ${waitStaff.toFixed(2)}`}</span>
          </Row>
          <Row className="items-center justify-between">
            <span className="text-neutral-500">Wharf fees (x2)</span>
            <span className="text-black">{`AUD ${wharfFees.toFixed(2)}`}</span>
          </Row>
        </div>
        <div className="h-px w-full bg-gray-300" />
        <Row className="items-center justify-between">
          <div className="flex flex-col">
            <span className="text-black">Sub Total</span>
            <span className="text-sm text-neutral-500">(incl. GST)</span>
          </div>
          <span className="text-2xl text-red font-bold">{`AUD ${subTotal?.toFixed(2) ?? "0.00"}`}</span>
        </Row>
      </div>
    );
  }

  if (isTicket) {
    return (
      <div className="mt-4 space-y-4">
        <div className="h-px w-full bg-gray-300" />
        <div className="space-y-2">
          <Row className="items-center justify-between">
            <span className="text-neutral-500">{`Vessel hourly rate x ${duration}hr`}</span>
            <span className="text-black">{`AUD ${(vesselCost * duration).toFixed(2)}`}</span>
          </Row>
          <Row className="items-center justify-between">
            <span className="text-neutral-500">Wait Staff</span>
            <span className="text-black">{`AUD ${waitStaff.toFixed(2)}`}</span>
          </Row>
          <Row className="items-center justify-between">
            <span className="text-neutral-500">Wharf fees (x2)</span>
            <span className="text-black">{`AUD ${wharfFees.toFixed(2)}`}</span>
          </Row>
        </div>
        <div className="h-px w-full bg-gray-300" />
        <Row className="gap-5 ml-auto">
          <span className="text-lg">Subtotal</span>
          <span className="text-2xl text-red font-bold ml-auto">
            {`AUD ${((subTotal || 0) * (guestAmount || 0)).toFixed(2)}`}
          </span>
        </Row>
      </div>
    );
  }

  // Default return if neither isPackage nor isTicket
  return (
    <div className="mt-4 space-y-4">
      <div className="h-px w-full bg-gray-300" />
      <div className="space-y-2">
        <Row className="items-center justify-between">
          <span className="text-neutral-500">{`Vessel hourly rate x ${duration}hr`}</span>
          <span className="text-black">{`AUD ${hourlyRateSubTotal}`}</span>
        </Row>
        <Row className="items-center justify-between">
          <span className="text-neutral-500">Wait Staff</span>
          <span className="text-black">{`AUD ${waitStaffSubTotal}`}</span>
        </Row>
        <Row className="items-center justify-between">
          <span className="text-neutral-500">Wharf fees (x2)</span>
          <span className="text-black">{`AUD ${wharfFeesSubTotal}`}</span>
        </Row>
        {genderSurchargeSubTotal > 0 && (
          <Row className="items-center justify-between">
            <span className="text-neutral-500">Gender surcharge fee</span>
            <span className="text-black">{`AUD ${genderSurchargeSubTotal}`}</span>
          </Row>
        )}
      </div>
      <div className="h-px w-full bg-gray-300" />
      {isApplyDiscount && (
        <div className="text-sm text-red-600 text-left">
          You received a 5% loyalty discount — original price:{" "}
          <span className="font-semibold text-red">AUD {preDiscountSubTotal ?? "0"}</span>
        </div>
      )}
      <Row className="gap-5 ml-auto">
        <span className="text-lg">Subtotal</span>
        <span className="text-2xl text-red font-bold">{`AUD ${(addedSubTotal ?? 0) + (genderSurchargeSubTotal ?? 0)}`}</span>
      </Row>
    </div>
  );
}

function getNext3Days() {
  const days = [] as { date: string; day: boolean; night: boolean; dawn: boolean }[];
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
