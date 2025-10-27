"use client";

import { LoginCheckAlert } from "@client/app/_components/modal-check-login";
import { useToken } from "@client/app/_hooks/session";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@workspace/ui/components/button";
import { Calendar } from "@workspace/ui/components/calendar";
import { Column, Row } from "@workspace/ui/components/flex";
import { FormField, HorizontalFormField } from "@workspace/ui/components/form";
import { NumberBox } from "@workspace/ui/components/number";
import { Text } from "@workspace/ui/components/text";
import { cn } from "@workspace/ui/lib/utils";
import { format } from "date-fns";
import { FileText } from "lucide-react";
// import Link from "next/link";
import { useRouter } from "next/navigation";
import qs from "qs";
import { forwardRef, useEffect, useState } from "react";
import { FormProvider, useForm } from "react-hook-form";

import { useDebounce } from "../../_hooks/use-debounce";
import { CreateBookingSchema, createBookingSchema } from "../../schema";
import CharterTime from "../charter-time";
import { PriceList } from "./PriceList";
import { Vessel } from "@workspace/schemas/api-response";

interface PriceBookingProps {
  className?: string;
  vessel: Vessel;
}

export const PriceBooking = forwardRef<HTMLFormElement, PriceBookingProps>(function PriceBooking(
  { className, vessel },
  ref
) {
  const router = useRouter();
  const form = useForm<CreateBookingSchema>({
    resolver: zodResolver(createBookingSchema),
    defaultValues: {
      charterTypeId: "",
      charterDuration: 1,
      charterTime: "",
      guestAmount: 1,
      charterDate: new Date().toISOString(),
    },
  });

  const defaultFee = 0;

  // Watch form values for advanced search
  const watchedValues = form.watch();
  const guestAmount = watchedValues.guestAmount;
  const charterDuration = watchedValues.charterDuration;
  const charterDate = watchedValues.charterDate;

  // Debounce guestAmount and charterDuration to avoid too many API calls
  const debouncedGuestAmount = useDebounce(guestAmount, 500);
  const debouncedCharterDuration = useDebounce(charterDuration, 500);

  // Loading state for price calculation
  const [isCalculatingPrice, setIsCalculatingPrice] = useState(false);

  const [searchParams, setSearchParams] = useState({
    status: "ACTIVATED",
    day: undefined as number | undefined,
    month: undefined as number | undefined,
    charterDuration: undefined as number | undefined,
    guestAmount: undefined as number | undefined,
  });

  // Advanced search hook

  // Get all valid hourly rate rules for selected date (day/month only)
  const validHourlyRateRules =
    vessel?.hourlyRateRules?.filter((rule) => {
      if (!searchParams.day || !searchParams.month) return false;

      const date = new Date(2025, searchParams.month - 1, searchParams.day);
      const dayNames = [
        "sunday",
        "monday",
        "tuesday",
        "wednesday",
        "thursday",
        "friday",
        "saturday",
      ];
      const dayName = dayNames[date.getDay()];
      const monthNames = [
        "january",
        "february",
        "march",
        "april",
        "may",
        "june",
        "july",
        "august",
        "september",
        "october",
        "november",
        "december",
      ];
      const monthName = monthNames[searchParams.month - 1];

      return rule.days.includes(dayName) && rule.months.includes(monthName);
    }) || [];

  // Check if any valid rules exist for the selected date
  const hasValidRulesForDate = validHourlyRateRules.length > 0;

  // Calculate min/max values from valid hourly rate rules
  const guestLimits = hasValidRulesForDate
    ? {
        min: Math.min(...validHourlyRateRules.map((rule) => rule.minGuest)),
        max: Math.max(...validHourlyRateRules.map((rule) => rule.maxGuest)),
      }
    : { min: 1, max: 99 };

  const charterLimits = hasValidRulesForDate
    ? {
        min: Math.min(...validHourlyRateRules.map((rule) => rule.minCharter)),
        max: Math.max(...validHourlyRateRules.map((rule) => rule.maxCharter)),
      }
    : { min: 1, max: 6 };

  // Get matching vessel from search results (only 1 item returned) - now with additional constraints
  const matchingHourlyRate = validHourlyRateRules.find((rule) => {
    return (
      rule.minCharter <= (searchParams.charterDuration || 1) &&
      (searchParams.charterDuration || 1) <= rule.maxCharter &&
      rule.minGuest <= (searchParams.guestAmount || 1) &&
      (searchParams.guestAmount || 1) <= rule.maxGuest
    );
  });

  // Calculate wharf fees - use first wharf price as default
  const calculateWharfFee = (vesselData: any) => {
    if (!vesselData?.wharf || vesselData.wharf.length === 0) return defaultFee; // Default fee

    // Use the first wharf's price as the base wharf fee
    const firstWharf = vesselData.wharf[0];
    const wharfPrice = firstWharf.wharf?.price || firstWharf.price;

    return wharfPrice && !isNaN(wharfPrice) ? wharfPrice : defaultFee;
  };

  const wharfFee = calculateWharfFee(vessel) || defaultFee;
  const wharfFeesTotal = wharfFee * 2; // x2 for pickup and dropoff

  // Calculate wait staff fee from serviceRules or staffRateRules
  const calculateWaitStaffFee = (vesselData: any, guestAmount: number) => {
    // First check serviceRules for WAIT_STAFF
    if (vesselData?.serviceRules && vesselData.serviceRules.length > 0) {
      const waitStaffService = vesselData.serviceRules.find((service: any) =>
        service.service?.key === "WAIT_STAFF" || service.service?.name === "Wait Staff"
      );

      if (waitStaffService && waitStaffService.amountInNumber) {
        return waitStaffService.amountInNumber;
      }
    }

    // Fallback to staffRateRules if no serviceRules found
    if (!vesselData?.staffRateRules || vesselData.staffRateRules.length === 0) return 0;

    let totalWaitStaffFee = 0;

    // Process each staff rate rule
    vesselData.staffRateRules.forEach((rule: any) => {
      // Find the requirement with highest guestsExceed that guestAmount meets
      const matchedRequirement = rule.requiresStaffs
        ?.filter((requirement: any) => guestAmount >= requirement.guestsExceed)
        ?.sort((a: any, b: any) => b.guestsExceed - a.guestsExceed)[0];

      if (matchedRequirement) {
        totalWaitStaffFee += matchedRequirement.staffCount * rule.pricePerStaff;
      }
    });

    return totalWaitStaffFee; // Return calculated fee or 0 if no match
  };

  const waitStaffFee = calculateWaitStaffFee(vessel, debouncedGuestAmount || 1);

  // Update search params when form values change (with debounce for guestAmount and charterDuration)
  useEffect(() => {
    let day: number | undefined;
    let month: number | undefined;

    if (charterDate) {
      const date = new Date(charterDate);
      day = date.getDate();
      month = date.getMonth() + 1; // JavaScript months are 0-based
    }

    setSearchParams({
      status: "ACTIVATED",
      day,
      month,
      charterDuration: debouncedCharterDuration,
      guestAmount: debouncedGuestAmount,
    });
  }, [charterDate, debouncedGuestAmount, debouncedCharterDuration]);

  // Set loading state when form values change
  useEffect(() => {
    setIsCalculatingPrice(true);

    // Clear loading state after a delay to show the loading effect
    const timer = setTimeout(() => {
      setIsCalculatingPrice(false);
    }, 500);

    return () => clearTimeout(timer);
  }, [charterDate, guestAmount, charterDuration]);

  // Update form values when valid rules change
  useEffect(() => {
    if (hasValidRulesForDate) {
      const currentGuestAmount = form.getValues("guestAmount");
      const currentCharterDuration = form.getValues("charterDuration");

      // Update guest amount if current value is outside valid range
      if (currentGuestAmount < guestLimits.min || currentGuestAmount > guestLimits.max) {
        form.setValue("guestAmount", guestLimits.min);
      }

      // Update charter duration if current value is outside valid range
      if (
        currentCharterDuration < charterLimits.min ||
        currentCharterDuration > charterLimits.max
      ) {
        form.setValue("charterDuration", charterLimits.min);
      }
    }
  }, [hasValidRulesForDate, guestLimits, charterLimits, form]);

  // Set default values when valid rules are first found
  useEffect(() => {
    if (hasValidRulesForDate) {
      // Only set default values if current values are at default (1, 1)
      const currentGuestAmount = form.getValues("guestAmount");
      const currentCharterDuration = form.getValues("charterDuration");

      if (currentGuestAmount === 1 && currentCharterDuration === 1) {
        form.setValue("guestAmount", guestLimits.min);
        form.setValue("charterDuration", charterLimits.min);
      }
    }
  }, [hasValidRulesForDate, guestLimits, charterLimits, form]);

  // Filter unique events by event name to avoid duplicates
  const selectedCharterType = form.watch("charterTypeId").slice(0, 3);
  const selectedPackage = vessel?.packagesAndTickets?.find((v) =>
    v.type?.includes(selectedCharterType)
  );

  // Watch for charterTime changes and update additional pickup times
  useEffect(() => {
    const subscription = form.watch((value, { name }) => {
      // Only trigger on specific field changes to avoid infinite loop
      if (name === "charterTime" || name === "charterDuration") {
        const charterTime = value.charterTime;

        // Get the new default pickup time (start time)
        let defaultPickupTime = "08:00 AM";

        if (charterTime && charterTime !== "other") {
          const charterTimeSlots = [
            { id: "9", startTime: "9AM" },
            { id: "10", startTime: "10AM" },
            { id: "11", startTime: "11AM" },
            { id: "12", startTime: "12PM" },
            { id: "13", startTime: "1PM" },
            { id: "14", startTime: "2PM" },
            { id: "15", startTime: "3PM" },
            { id: "16", startTime: "4PM" },
            { id: "17", startTime: "5PM" },
            { id: "18", startTime: "6PM" },
            { id: "19", startTime: "7PM" },
            { id: "20", startTime: "8PM" },
            { id: "21", startTime: "9PM" },
            { id: "22", startTime: "10PM" },
          ];

          const selectedSlot = charterTimeSlots.find((slot) => slot.id === charterTime);
          if (selectedSlot) {
            const timeMatch = selectedSlot.startTime.match(/(\d+)(AM|PM)/i);
            if (timeMatch) {
              const [, hour, period] = timeMatch;
              const hourNum = parseInt(hour);
              const formattedHour = hourNum.toString().padStart(2, "0");
              defaultPickupTime = `${formattedHour}:00 ${period.toUpperCase()}`;
            }
          }
        }

        // Get the new default drop-off time (end time)
        let defaultDropoffTime = "08:00 AM";

        if (charterTime && charterTime !== "other") {
          const charterTimeSlots = [
            { id: "9", startTime: "9AM" },
            { id: "10", startTime: "10AM" },
            { id: "11", startTime: "11AM" },
            { id: "12", startTime: "12PM" },
            { id: "13", startTime: "1PM" },
            { id: "14", startTime: "2PM" },
            { id: "15", startTime: "3PM" },
            { id: "16", startTime: "4PM" },
            { id: "17", startTime: "5PM" },
            { id: "18", startTime: "6PM" },
            { id: "19", startTime: "7PM" },
            { id: "20", startTime: "8PM" },
            { id: "21", startTime: "9PM" },
            { id: "22", startTime: "10PM" },
          ];

          const selectedSlot = charterTimeSlots.find((slot) => slot.id === charterTime);
          if (selectedSlot) {
            const timeMatch = selectedSlot.startTime.match(/(\d+)(AM|PM)/i);
            if (timeMatch) {
              const [, hour, period] = timeMatch;
              const hourNum = parseInt(hour);
              const isPM = period.toUpperCase() === "PM";

              let startHour24 = hourNum;
              if (isPM && hourNum !== 12) startHour24 += 12;
              if (!isPM && hourNum === 12) startHour24 = 0;

              const duration = value.charterDuration || 4;
              const endHour24 = startHour24 + duration;
              const adjustedEndHour = endHour24 > 23 ? endHour24 - 24 : endHour24;

              let endHour12 = adjustedEndHour;
              let endPeriod = "AM";
              if (adjustedEndHour === 0) {
                endHour12 = 12;
              } else if (adjustedEndHour > 12) {
                endHour12 = adjustedEndHour - 12;
                endPeriod = "PM";
              } else if (adjustedEndHour === 12) {
                endPeriod = "PM";
              }

              defaultDropoffTime = `${endHour12.toString().padStart(2, "0")}:00 ${endPeriod}`;
            }
          }
        }

        // Update additional pickup times only if they exist
        const additionalPickups = value.additionalPickups || [];
        if (additionalPickups.length > 0) {
          additionalPickups.forEach((_, index) => {
            const currentValue = form.getValues(`additionalPickups.${index}.additionalDropOffTime`);
            if (currentValue !== defaultPickupTime) {
              form.setValue(`additionalPickups.${index}.additionalDropOffTime`, defaultPickupTime);
            }
          });
        }

        // Update additional drop-off times only if they exist
        const additionalDropoffs = value.additionalDropoffs || [];
        if (additionalDropoffs.length > 0) {
          additionalDropoffs.forEach((_, index) => {
            const currentValue = form.getValues(
              `additionalDropoffs.${index}.additionalDropOffTime`
            );
            if (currentValue !== defaultDropoffTime) {
              form.setValue(
                `additionalDropoffs.${index}.additionalDropOffTime`,
                defaultDropoffTime
              );
            }
          });
        }
      }
    });

    return () => subscription.unsubscribe();
  }, [form]);

  //check login before booking
  const [showLoginAlert, setShowLoginAlert] = useState(false);
  const token = useToken();

  const onSubmit = () => {
    router.push("/bookings/create");
  };

  const handleBookNow = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    e.preventDefault();
    if (!token) {
      setShowLoginAlert(true);
      return;
    }
    const formData = form.getValues();
    const queryString = qs.stringify(
      {
        vesselId: vessel.id,
        vesselDocumentId: vessel.documentId,
        charterTypeId: "PRIVATE_CHARTER",
        charterDuration: formData.charterDuration,
        charterTime: formData.charterTime,
        guestAmount: formData.guestAmount,
        charterDate: format(formData.charterDate, "yyyy-MM-dd"),
      },
      {
        addQueryPrefix: true,
        skipNulls: true,
        encode: true,
      }
    );
    router.push(`/bookings/create${queryString}`);
  };

  return (
    <>
      <LoginCheckAlert open={showLoginAlert} onClose={() => setShowLoginAlert(false)} />
      <FormProvider {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} ref={ref}>
          <div className="relative">
            <Column className={cn("w-full gap-8", className, "p-4")}>
              <Row className="items-center gap-4">
                <Row className="rounded-full border-2 border-neutral-gray p-1.5">
                  <FileText className="size-5 text-neutral-gray" />
                </Row>
                <Text size="xl" value="SCHEDULE" />
                {/* Availability indicator */}
                {searchParams.day && searchParams.month && (
                  <div
                    className={cn(
                      "px-3 py-1 rounded-full text-sm font-medium",
                      hasValidRulesForDate && vessel?.vesselStatus === "ACTIVATED"
                        ? "bg-green-100 text-green-800"
                        : "bg-red-100 text-red-800"
                    )}
                  >
                    {hasValidRulesForDate && vessel?.vesselStatus === "ACTIVATED"
                      ? "Available"
                      : "Not Available"}
                  </div>
                )}
                {/* Debug info for matching hourly rate */}
                {matchingHourlyRate && (
                  <div className="px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                    ${matchingHourlyRate.pricePerHour}/hour
                  </div>
                )}
                {/* Debug info for wharf data */}
                {vessel && (
                  <div className="px-3 py-1 rounded-full text-sm font-medium bg-yellow-100 text-yellow-800 whitespace-nowrap">
                    Wharf: {vessel?.wharf?.length || 0} items
                  </div>
                )}
                {/* Debug info for wait staff fee */}
                {waitStaffFee && (
                  <div className="px-3 py-1 rounded-full text-sm font-medium bg-purple-100 text-purple-800 whitespace-nowrap">
                    Staff: ${waitStaffFee.toFixed(2)}
                  </div>
                )}
              </Row>
              <FormField
                control={form.control}
                name="charterDate"
                render={({ field }) => (
                  <div className="flex w-full gap-2">
                    <div className="relative flex-1">
                      {/* <DatePicker
                      placeholder="Start Date"
                      value={field.value as unknown as Date}
                      onSelect={(date) => {
                        field.onChange(date);
                      }}
                    /> */}
                      <Calendar
                        mode="single"
                        selected={field.value as unknown as Date}
                        onSelect={field.onChange}
                      />
                    </div>
                  </div>
                )}
              />

              {/* Show message when no valid rules for selected date */}
              {searchParams.day && searchParams.month && !hasValidRulesForDate && (
                <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <Text
                    size="sm"
                    value="No available time slots for the selected date. Please choose a different date."
                    className="text-yellow-800"
                  />
                </div>
              )}

              <div className="space-y-4 sm:space-y-6">
                <HorizontalFormField
                  control={form.control}
                  label={`Number of guests (Min: ${guestLimits.min} - Max: ${guestLimits.max})`}
                  name="guestAmount"
                  required
                  className="flex flex-col"
                  render={({ field }) => {
                    return (
                      <NumberBox
                        value={field.value}
                        onChange={(value) => {
                          return field.onChange(value);
                        }}
                        inputClassName="flex-1"
                        inputContainerClassName="flex flex-1"
                        min={guestLimits.min}
                        max={guestLimits.max}
                        disabled={!hasValidRulesForDate}
                      />
                    );
                  }}
                />
                <HorizontalFormField
                  control={form.control}
                  label={`Charter Duration (Min: ${charterLimits.min} - Max: ${charterLimits.max})`}
                  name="charterDuration"
                  required
                  className="flex flex-col"
                  render={({ field }) => {
                    return (
                      <NumberBox
                        value={field.value}
                        onChange={(value) => {
                          return field.onChange(value);
                        }}
                        inputClassName="flex-1"
                        inputContainerClassName="flex flex-1"
                        min={charterLimits.min}
                        max={charterLimits.max}
                        disabled={!hasValidRulesForDate}
                      />
                    );
                  }}
                />
              </div>

              <HorizontalFormField
                control={form.control}
                label="Charter Time"
                name="charterTime"
                required
                className="flex flex-col"
                render={({ field }) => (
                  <div
                    className={cn(
                      "opacity-50 pointer-events-none",
                      hasValidRulesForDate && "opacity-100 pointer-events-auto"
                    )}
                  >
                    <CharterTime
                      onTimeSlotSelect={(e) => field.onChange(e.id)}
                      selectedTimeSlot={field.value}
                      duration={debouncedCharterDuration}
                      minStartTime={selectedPackage?.startTime || 0}
                    />
                  </div>
                )}
              />
            </Column>

            <div className="flex flex-col p-4 relative">
              {isCalculatingPrice ? (
                <div className="flex flex-col space-y-4 p-6 bg-gray-50 rounded-lg">
                  <div className="flex justify-between items-center">
                    <div className="h-4 bg-gray-200 rounded animate-pulse w-32"></div>
                    <div className="h-4 bg-gray-200 rounded animate-pulse w-20"></div>
                  </div>
                  <div className="flex justify-between items-center">
                    <div className="h-4 bg-gray-200 rounded animate-pulse w-24"></div>
                    <div className="h-4 bg-gray-200 rounded animate-pulse w-16"></div>
                  </div>
                  <div className="flex justify-between items-center">
                    <div className="h-4 bg-gray-200 rounded animate-pulse w-28"></div>
                    <div className="h-4 bg-gray-200 rounded animate-pulse w-16"></div>
                  </div>
                  <div className="border-t pt-4">
                    <div className="flex justify-between items-center">
                      <div className="h-5 bg-gray-300 rounded animate-pulse w-24"></div>
                      <div className="h-5 bg-gray-300 rounded animate-pulse w-20"></div>
                    </div>
                  </div>
                </div>
              ) : (
                <PriceList
                  items={[
                    {
                      label: `Vessel hourly rate x ${debouncedCharterDuration || 1}hr`,
                      amount: matchingHourlyRate?.pricePerHour
                        ? (matchingHourlyRate.pricePerHour * (debouncedCharterDuration || 1)).toFixed(
                            2
                          )
                        : "0.00",
                    },
                    {
                      label: "Wait Staff",
                      amount: waitStaffFee.toFixed(2),
                    },
                    {
                      label: `Wharf Fee (${wharfFee.toFixed(2)} x2)`,
                      amount: wharfFeesTotal.toFixed(2),
                    },
                  ]}
                  subtotal={(() => {
                    const vesselRate = matchingHourlyRate?.pricePerHour || 0;
                    const duration = debouncedCharterDuration || 1;
                    const vesselTotal = vesselRate * duration;
                    const subtotal = vesselTotal + waitStaffFee + wharfFeesTotal;
                    return subtotal.toFixed(2);
                  })()}
                  currency="AUD"
                />
              )}
              <Button
                onClick={handleBookNow}
                variant="default"
                type="submit"
                className="mt-5 p-4 w-full"
                disabled={!hasValidRulesForDate || isCalculatingPrice}
              >
                {isCalculatingPrice ? "Calculating..." : "Book Now"}
              </Button>
              <p className="text-sm text-gray-500 mt-2">
                Your card will not be charged at this moment, but a credit/debit card is required
                for new customers.*
              </p>
            </div>
          </div>
        </form>
      </FormProvider>
    </>
  );
});
