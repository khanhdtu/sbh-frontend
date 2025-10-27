"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { type Vessel } from "@workspace/schemas/api-response";
import { Button } from "@workspace/ui/components/button";
import { Calendar } from "@workspace/ui/components/calendar";
import { Column, Row } from "@workspace/ui/components/flex";
import { FormField, HorizontalFormField } from "@workspace/ui/components/form";
import { NumberBox } from "@workspace/ui/components/number";
import { Text } from "@workspace/ui/components/text";
import { cn } from "@workspace/ui/lib/utils";
import { FileText } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { forwardRef, useEffect } from "react";
import { FormProvider, useForm } from "react-hook-form";

import { CreateBookingSchema, createBookingSchema } from "../../schema";
import CharterTime from "../charter-time";
import { PriceList } from "./PriceList";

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

  const onSubmit = (data: CreateBookingSchema) => {
    router.push("/bookings/create");
    console.log(data);
  };

  return (
    <FormProvider {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} ref={ref}>
        <Column className={cn("w-full gap-8", className, "p-4")}>
          <Row className="items-center gap-4">
            <Row className="rounded-full border-2 border-neutral-gray p-1.5">
              <FileText className="size-5 text-neutral-gray" />
            </Row>
            <Text size="xl" value="SCHEDULE" />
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

          <div className="space-y-4 sm:space-y-6">
            <HorizontalFormField
              control={form.control}
              label="Number of guests (Min: 20 - Max: 99)"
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
                    min={20}
                    max={99}
                  />
                );
              }}
            />
            <HorizontalFormField
              control={form.control}
              label="Charter Duration (Min: 4 - Max: 6)"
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
                    min={4}
                    max={6}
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
              <CharterTime
                onTimeSlotSelect={(e) => field.onChange(e.id)}
                selectedTimeSlot={field.value}
                duration={form.watch("charterDuration")}
                minStartTime={selectedPackage?.startTime || 0}
              />
            )}
          />
        </Column>
        <div className="flex flex-col p-4">
          <PriceList
            items={[
              {
                label: `Vessel hourly rate x ${form.watch("charterDuration") || 4}hr`,
                amount: selectedPackage?.price
                  ? (selectedPackage.price * (form.watch("charterDuration") || 4)).toFixed(2)
                  : "0.00",
              },
              {
                label: "Wait Staff",
                amount: "220.00",
              },
              {
                label: "Wharf fees (x2)",
                amount: "100.56",
              },
            ]}
            subtotal="10,660.56"
            currency="AUD"
          />
          <Link href={`/bookings/create`}>
            <Button variant="default" type="submit" className="mt-5 p-4 w-full">
              Book Now
            </Button>
          </Link>
          <p className="text-sm text-gray-500 mt-2">
            Your card will not be charged at this moment, but a credit/debit card is required for
            new customers.*
          </p>
        </div>
      </form>
    </FormProvider>
  );
});
