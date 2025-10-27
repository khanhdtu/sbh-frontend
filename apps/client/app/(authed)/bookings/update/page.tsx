"use client";

import { VesselCard } from "@client/app/(authed)/_components/boat/vessel";
import { useEventHolidayType, useEvents } from "@client/app/(authed)/_hooks/events";
import { useExtras } from "@client/app/(authed)/_hooks/extras";
import { useVesselById } from "@client/app/(authed)/_hooks/vessel-by-id";
import { useCommonCode } from "@client/app/_hooks/common-code";
import { useUser } from "@client/app/_hooks/session";
import { ignoreDuplicateKeyWarnings } from "@client/app/utils/ignore-duplicate-key-warnings";
import { numberToHoursV, to24HourFormat } from "@client/app/utils/time";
import { api } from "@client/trpc/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { CommonCodeType, type Vessel } from "@workspace/schemas/api-response";
import { EventHoliday } from "@workspace/schemas/event-holiday";
import { Button, LoadingButton } from "@workspace/ui/components/button";
import { Column as Page, Row } from "@workspace/ui/components/flex";
import { Form } from "@workspace/ui/components/form";
import { IconHeading } from "@workspace/ui/components/icon-heading";
import { isEqual } from "lodash";
import { Building2, ChevronLeft, Phone } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect } from "react";
import { use } from "react";
import { Suspense } from "react";
import { UseFormReturn, useForm } from "react-hook-form";
import { toast } from "sonner";

import { BookingGetter } from "../[id]/_helpers/booking-getter";
import { useUpdateBooking } from "../_hooks/bookings";
import { useFormTracking } from "../_hooks/form-tracking";
import { useGetBookingByID } from "../_hooks/get-booking-id";
import { useActivePromotionByVesselId } from "../_hooks/get-promotion-by-vessel-id";
import { type ZForm, zForm, zFormDefault } from "../_schemas/z-form";
import { CreateBookingPayloadSerializer } from "../_serializers/create-booking";
import { BookingInformationForm } from "../create/_components/booking-information-form";
import { BookingServiceForm } from "../create/_components/booking-service-form";
import { ConfirmationContent } from "../create/_components/confirmation-content";
import { StepProgress } from "../create/_components/step-progress";

// Ignore duplicate key warnings for this component
ignoreDuplicateKeyWarnings();

type Props = {
  params: Promise<{
    id: string;
  }>;
};

// Create a separate component for the search params logic
function BookingUpdateContent({ params }: Props) {
  const { id: paramDocumentId } = use(params); // Get documentId from params
  const documentId = useSearchParams().get("id") || paramDocumentId; // Get documentId from search params
  const { booking, isLoading } = useGetBookingByID({ documentId });
  const { updateBooking, isLoading: isUpdating } = useUpdateBooking();
  const router = useRouter();
  const searchParams = useSearchParams();
  const step = Number(searchParams.get("step") || 1);
  // Initialize form with default values - ALWAYS call hooks
  const form = useForm({
    resolver: zodResolver(zForm),
    defaultValues: zFormDefault,
    mode: "onSubmit",
  });

  // Get form tracking dependencies - ALWAYS call hooks
  const { commonCodes: holidayTypes } = useCommonCode(CommonCodeType.HOLIDAY_TYPE);
  const { commonCodes: eventTypes } = useCommonCode(CommonCodeType.EVENT_TYPE);
  const vesselDocumentId = form.watch("preferredVesselDocumentId");
  const { vessel } = useVesselById({ documentId: vesselDocumentId });
  const { extras } = useExtras();
  const { data: promotions } = useActivePromotionByVesselId({
    vesselId: booking?.vessel?.id as unknown as string,
    charterDate: new Date((booking?.charterDate as string) || ""),
  });
  const { events: occasionTypes } = useEventHolidayType("OCCASION");
  const { events: rawEvents } = useEvents();
  const { data: blockDates } = api.calendar.listEvents.useQuery({
    url: vessel?.googleCalendarURL || "",
  });

  // Process events for form tracking
  const otherEvents: EventHoliday[] = rawEvents.map((ev) => ({
    ...ev,
    datetimes: ev.datetimes?.map((dt) => ({
      startDate: new Date(dt.startDate),
      endDate: new Date(dt.endDate),
    })),
  }));

  // Populate form with existing booking data when loaded
  useEffect(() => {
    if (booking) {
      const getter = new BookingGetter(booking);
      const _defaultValues = { ...zFormDefault } as any;
      // Set client information using getter
      const client = getter.client();
      if (client) {
        _defaultValues.client = {
          id: client.id || 0,
          name: client.name || "",
          email: client.email || "",
          phone: client.phone || "",
        };
      }

      // Set vessel information
      if (booking.vessel?.documentId) {
        _defaultValues.preferredVesselId = booking.vessel.id;
        _defaultValues.preferredVesselDocumentId = booking.vessel.documentId;
      }

      // Set charter information
      if (booking.charterDate) {
        _defaultValues.charterDate = booking.charterDate;
      }

      if (booking.charterDuration) {
        _defaultValues.charterDuration = booking.charterDuration;
      }

      if (booking.charterType) {
        _defaultValues.charterTypeId = booking.charterType;
      }

      if (booking.charterStartTime) {
        _defaultValues.charterStartTime = numberToHoursV(booking.charterStartTime);
      }

      if (booking.charterEndTime) {
        _defaultValues.charterEndTime = numberToHoursV(booking.charterEndTime);
      }

      if (booking?.addedByoBeverages) {
        _defaultValues.addedByoBeverages = booking?.addedByoBeverages || false;
      }

      if (booking?.addedByoCaterings) {
        _defaultValues.addedByoCaterings = booking?.addedByoCaterings || false;
        form.setValue("addedByoCaterings", booking?.addedByoCaterings || false);
      }

      if (booking.preTime) {
        // Convert ISO timestamp to date + time format for PreTime component
        const date = new Date(booking.preTime.toString());
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, "0");
        const day = String(date.getDate()).padStart(2, "0");

        // Convert to decimal hours and use numberToHoursV for time formatting
        const hours24 = date.getHours();
        const minutes = date.getMinutes();
        const decimalHours = hours24 + minutes / 60;
        const timeString = numberToHoursV(decimalHours);

        _defaultValues.preTime = `${year}-${month}-${day} ${timeString}`;
      }

      if (booking.preLocation) {
        _defaultValues.preLocation = booking.preLocation;
      }

      // Set charterTime based on charterStartTime and charterDuration
      if (booking.charterStartTime && booking.charterDuration) {
        const startTimeDecimal = parseFloat(booking.charterStartTime.toString());
        const endTimeDecimal = parseFloat(booking.charterEndTime.toString());
        const duration = booking.charterDuration;

        // Convert decimal hours to 24-hour format for comparison
        const startHour24 = Math.floor(startTimeDecimal);
        const startMinute = Math.round((startTimeDecimal - startHour24) * 60);
        const endHour24 = Math.floor(endTimeDecimal);
        const endMinute = Math.round((endTimeDecimal - endHour24) * 60);

        // Check if this matches any predefined time slot
        // Predefined slots are typically on the hour (no minutes) and have standard durations
        const isOnTheHour = startMinute === 0 && endMinute === 0;

        // Get minStartTime from vessel or use default
        const minStartTime = 9;
        const maxStartHour = 23;
        const maxSlots = 13;

        let timeSlotId = "other"; // Default to "other"

        // Only try to match predefined slots if it's on the hour
        if (isOnTheHour) {
          let slotCount = 0;

          // Generate slots the same way as CharterTime component
          for (let hour = minStartTime; hour <= maxStartHour && slotCount < maxSlots; hour++) {
            if (hour === startHour24) {
              // Check if the duration matches - handle overnight bookings
              let expectedEndHour = hour + duration;

              // If the booking crosses midnight, adjust the expected end hour
              if (expectedEndHour >= 24) {
                expectedEndHour = expectedEndHour % 24; // Convert to next day hour
              }

              // For overnight bookings, check if endHour24 matches the adjusted expectedEndHour
              if (expectedEndHour === endHour24) {
                timeSlotId = `slot-${slotCount}`;
                break;
              }
            }
            slotCount++;
          }
        }

        _defaultValues.charterTime = timeSlotId;

        // If the time slot is "other", set the other start and end times
        if (timeSlotId === "other") {
          // Use the actual decimal values from booking data
          const startTimeDecimal = parseFloat(booking.charterStartTime.toString());
          const endTimeDecimal = parseFloat(booking.charterEndTime.toString());

          // Use the existing utility function to convert decimal hours to 12-hour format
          _defaultValues.otherStartTime = numberToHoursV(startTimeDecimal);
          _defaultValues.otherEndTime = numberToHoursV(endTimeDecimal);
        }
      }

      // set service forms
      if (getter.vessels()) {
        _defaultValues.addedVesselServices = getter.vessels();
      }

      if (getter.others()) {
        _defaultValues.addedOthers = getter.others();
      }

      // Set guest information
      if (booking.numberOfGuest) {
        _defaultValues.guestAmount = booking.numberOfGuest;
      }

      if (booking.age) {
        _defaultValues.age = booking.age;
      }

      // Set occasion information
      if (booking.occasion?.id) {
        _defaultValues.occasionId = booking.occasion.id;
      }

      if (booking.occasion?.name) {
        _defaultValues.occasion = booking.occasion.name;
      }

      if (_defaultValues.occasions.length === 0) {
        const mappedOccasions = occasionTypes.map((o) => ({
          id: String(o.id ?? ""),
          name: o.name ?? "",
          event_name: o.name ?? "",
          event: o.type ?? "",
          value: o.name ?? "",
          key: o.documentId ?? "",
        }));
        _defaultValues.occasions = mappedOccasions;
      }

      // Set payment information
      if (booking.paymentAwaitingDuration) {
        _defaultValues.paymentAwaitDuration = booking.paymentAwaitingDuration;
      }

      if (booking.otherPaymentAwaitingDuration) {
        _defaultValues.otherPaymentAwaitDuration = booking.otherPaymentAwaitingDuration;
      }

      // Set wharf information
      if (booking.pickupWharf?.id) {
        _defaultValues.preferredPickupWharfId = booking.pickupWharf.id;
        if (booking.charterType === "PACKAGE" || booking.charterType === "TICKETED_CHARTER") {
          _defaultValues.preferredPickupWharf = booking.pickupWharf.displayName;
        } else {
          _defaultValues.preferredPickupWharf = booking.pickupWharf.id;
        }
      }

      if (booking.dropoffWharf?.id) {
        _defaultValues.preferredDropOffWharfId = booking.dropoffWharf.id;
        if (booking.charterType === "PACKAGE" || booking.charterType === "TICKETED_CHARTER") {
          _defaultValues.preferredDropOffWharf = booking.dropoffWharf.displayName;
        } else {
          _defaultValues.preferredDropOffWharf = booking.dropoffWharf.id;
        }
      }

      const rawWharfs = vessel?.wharf || [];
      const wharfs = rawWharfs.map((w: any) => {
        if (w?.wharf) return w.wharf;
        return w;
      });

      _defaultValues.preferredWharfs = wharfs;
      _defaultValues.additionalPickupWharfs = wharfs;
      _defaultValues.additionalDropoffWharfs = wharfs;
      _defaultValues.addedPickupWharfs = getter.pickupWharfs();
      _defaultValues.addedDropoffWharfs = getter.dropoffWharfs();

      // Set remarks
      if (booking.remarks) {
        _defaultValues.remarks = booking.remarks;
      }

      // Set booking status and flags
      if (booking.bookingStatus) {
        _defaultValues.isAvailable = booking.bookingStatus !== "UNAVAILABLE";
      }

      // Set services from getter
      const vessels = getter.vessels();
      if (vessels && vessels.length > 0) {
        _defaultValues.vessels = vessels.map((v) => ({
          name: v.serviceName || "",
          quantity: v.quantity || 0,
          price: v.price || 0,
        }));
      }

      const caterings = getter.caterings();
      if (caterings?.length) {
        const totalAddedSubTotalCatering = caterings.reduce((sum, catering) => {
          const value = catering?.subTotal || 0;
          return sum + value;
        }, 0);

        _defaultValues.addedCaterings = caterings;
        _defaultValues.addedTotalExtraFee = caterings[0]?.addedTotalExtraFee || 0;
        _defaultValues.addedSubTotalCatering = totalAddedSubTotalCatering;

        form.setValue("addedTotalExtraFee", caterings[0]?.addedTotalExtraFee || 0);
      }

      const beverages = getter.beverages();
      if (beverages?.length) {
        _defaultValues.addedBeverages = beverages;
      }

      const others = getter.others();

      if (others?.length) {
        _defaultValues.addedOthers = others;
      }

      const extras = getter.extras();
      if (extras?.length) {
        _defaultValues.addedAdditionalServices = extras;
      }

      // Set total fee
      const total = getter.total();
      if (total) {
        _defaultValues.addedSubTotal = total;
      }

      _defaultValues.documentId = documentId;

      if (booking.charterType === "PACKAGE" || booking.charterType === "TICKETED_CHARTER") {
        form.setValue("subTotal", total);
        form.setValue("charterDurationMin", booking.charterDuration || 1);
        form.setValue("charterDurationMax", booking.charterDuration || 1);

        _defaultValues.charterDurationMin = booking.charterDuration;
        _defaultValues.charterDurationMax = booking.charterDuration;
        _defaultValues.subTotal = total;

        const packagesAndTickets = booking.vessel?.packagesAndTickets || [];
        const matchedPackage = packagesAndTickets.find(
          (p) => p.uuid == String(booking.eventPackageID)
        );

        if (matchedPackage) {
          if (matchedPackage?.allowAdditionalGuest) {
            form.setValue("guestAmountMax", 999999);
          } else {
            form.setValue("guestAmountMax", matchedPackage.maximumNoOfGuest || 1);
            _defaultValues.guestAmountMax = matchedPackage.maximumNoOfGuest || 1;
          }
          form.setValue("eventPackageID", String(booking.eventPackageID));
          _defaultValues.eventPackageID = String(booking.eventPackageID);
        }
      }

      // Only update if values have actually changed
      if (!isEqual(_defaultValues, form.getValues())) {
        Object.keys(_defaultValues).forEach((key) => {
          form.setValue(key as keyof ZForm, _defaultValues[key as keyof ZForm]);
        });
      }
    }
  }, [booking, vessel, documentId]);

  // Use form tracking for dynamic form behaviorƯ
  useFormTracking({
    form,
    vessel: vessel as Vessel,
    events: [...(holidayTypes || []), ...(eventTypes || [])] as any[],
    extras: extras as any[],
    otherEvents,
    occasions: occasionTypes || [],
    promotions: promotions || [],
    isUpdateMode: true,
    isUpdateModeLoading: isLoading,
  });

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const charterDate = form.getValues("charterDate");
    const charterTime = form.getValues("charterTime");

    // Get time values with fallbacks
    const startTime =
      charterTime === "other"
        ? form.getValues("otherStartTime")
        : form.getValues("charterStartTime");
    const endTime =
      charterTime === "other" ? form.getValues("otherEndTime") : form.getValues("charterEndTime");

    // Ensure time values are strings and have fallbacks

    // Combine date and time into a single Date object
    const selectedStartDateTime = new Date(
      `${charterDate}T${to24HourFormat(String(startTime))}+10:00`
    );

    const turnaroundTimeMinutes = Number(vessel?.turnaroundTime || 0);

    let selectedEndDateTime = new Date(`${charterDate}T${to24HourFormat(String(endTime))}+10:00`);

    // Cộng thêm turnaroundTime (phút)
    selectedEndDateTime = new Date(
      selectedEndDateTime.getTime() + turnaroundTimeMinutes * 60 * 1000
    );

    const isBlocked = blockDates?.some((block: any) => {
      if (!block.start || !block.end) return false;
      const blockStart = new Date(block.start);
      const blockEnd = new Date(block.end);
      return blockStart < selectedEndDateTime && blockEnd > selectedStartDateTime;
    });

    if (isBlocked) {
      toast.error("This date and time are blocked. Please choose another time.");
      return;
    }

    if (!form.getValues("termAndConditions")) {
      toast.error("You must agree to the terms and conditions to proceed with booking", {
        style: { backgroundColor: "#ef4444", color: "white", fontSize: "14px" },
      });
      return;
    }

    const payload = new CreateBookingPayloadSerializer(form.getValues());
    const serializedPayload = payload.serialize(
      "EDIT_REQUESTED",
      booking?.bookingStatus || "",
      booking?.documentId || "",
      booking?.totalFee || 0
    );
    // check if the new total fee is less than the old total fee
    if (serializedPayload) {
      if (serializedPayload.totalFee <= serializedPayload.oldTotalFee) {
        if (serializedPayload.bookingLatestStatus === "PAID") {
          toast.error("The booking is paid, the new Subtotal must be greater than the Paid Amount");
          return;
        }
        if (
          serializedPayload.bookingLatestStatus === "DEPOSITED" &&
          serializedPayload.totalFee <= serializedPayload.oldTotalFee / 2
        ) {
          toast.error(
            "The booking is deposited, the new Subtotal must be greater than the Deposited Amount"
          );
          return;
        }
        if (
          serializedPayload.totalFee <= serializedPayload.oldTotalFee &&
          serializedPayload.bookingLatestStatus === "PENDING_PAYMENT" &&
          booking?.bookingTransactions?.find(
            (t) => t.transactionStatus === "DONE" && t.category === "BOOKING_PAYMENT"
          )
        ) {
          toast.error(
            "The booking is full payment, the new Subtotal must be greater than the Paid Amount"
          );
          return;
        }
        if (
          serializedPayload.totalFee <= serializedPayload.oldTotalFee / 2 &&
          serializedPayload.bookingLatestStatus === "PENDING_PAYMENT" &&
          booking?.bookingTransactions?.find(
            (t) => t.transactionStatus === "PENDING_PAYMENT" && t.category === "BOOKING_PAYMENT"
          ) &&
          booking?.bookingTransactions?.find(
            (t) => t.transactionStatus === "DEPOSITED" && t.category === "BOOKING_PAYMENT"
          )
        ) {
          toast.error(
            "The booking is deposited, the new Subtotal must be greater than the Deposited Amount"
          );
          return;
        }
      }
      serializedPayload.refId = booking?.refId || "";
      updateBooking({
        ...serializedPayload,
        documentId,
      });
    }
  }
  return (
    <Page className="gap-9 px-16 py-20">
      <IconHeading
        icon={<ChevronLeft className="size-6" />}
        isIconRounded={false}
        text="Update Booking"
      />
      <StepProgress currentStep={step} />
      <div className="flex items-stretch gap-5 min-h-0 h-full">
        <Form {...form}>
          <form
            onSubmit={onSubmit}
            className="flex flex-1 flex-col gap-8 rounded-md border border-white-stroke bg-white p-6 h-full"
          >
            {step === 1 && (
              <>
                <BookingInformationForm form={form} vessel={vessel as Vessel} className="mb-8" />
                <Row className="justify-end pt-6 border-t border-gray-200">
                  <Button
                    type="button"
                    className="bg-red text-white"
                    onClick={() => {
                      const currentParams = new URLSearchParams(searchParams.toString());
                      currentParams.set("step", "2");
                      router.push(`?${currentParams.toString()}`);
                    }}
                  >
                    Next
                  </Button>
                </Row>
              </>
            )}

            {step === 2 && (
              <>
                <BookingServiceForm form={form} className="mb-8" />
                <Row className="justify-between items-center pt-6 border-t border-gray-200">
                  <Row className="gap-4">
                    <Button
                      variant="outline"
                      type="button"
                      className="border-gray-300"
                      onClick={() => {
                        const currentParams = new URLSearchParams(searchParams.toString());
                        currentParams.set("step", "1");
                        router.push(`?${currentParams.toString()}`);
                      }}
                    >
                      Back
                    </Button>
                    <Button variant="outline" type="button" className="border-red text-red">
                      Cancel
                    </Button>
                  </Row>
                  <Row className="gap-4">
                    {/* <Button
                      variant="outline"
                      className="border-red text-red"
                      onClick={onSaveDraft}
                      disabled={isUpdating}
                    >
                      Save Draft
                    </Button> */}
                    <Button
                      className="bg-red text-white"
                      type="button"
                      onClick={() => {
                        const currentParams = new URLSearchParams(searchParams.toString());
                        currentParams.set("step", "3");
                        router.push(`?${currentParams.toString()}`);
                      }}
                    >
                      Next
                    </Button>
                  </Row>
                </Row>
              </>
            )}

            {step === 3 && (
              <>
                <ConfirmationContent form={form} />
                <Row className="justify-between items-center pt-6 border-t border-gray-200">
                  <Row className="gap-4">
                    <Button
                      variant="outline"
                      type="button"
                      className="border-gray-300"
                      onClick={() => {
                        const currentParams = new URLSearchParams(searchParams.toString());
                        currentParams.set("step", "2");
                        router.push(`?${currentParams.toString()}`);
                      }}
                    >
                      Back
                    </Button>
                    <Button variant="outline" type="button" className="border-red text-red">
                      Cancel
                    </Button>
                  </Row>
                  <Row className="gap-4">
                    {/* <Button
                      variant="outline"
                      className="border-red text-red"
                      type="button"
                      disabled={isUpdating}
                    >
                      Save Draft
                    </Button> */}
                    <LoadingButton variant="default" type="submit" isLoading={isUpdating}>
                      Confirm
                    </LoadingButton>
                  </Row>
                </Row>
              </>
            )}
          </form>
        </Form>
        <BookingSidebar vessel={vessel as Vessel} form={form} />
      </div>
    </Page>
  );
}
interface BookingSidebarProps {
  vessel: Vessel;
  form: UseFormReturn<ZForm>;
}

function BookingSidebar({ vessel, form }: BookingSidebarProps) {
  const { user } = useUser();
  form.setValue("client", user as any);
  const formatPhone = (raw?: string) => {
    if (!raw) return "-";
    const cleaned = String(raw).trim();
    // If it already looks like (+CC) number, normalize spacing
    const pre = cleaned.match(/^\(\+\d{1,3}\)\s*([\d\s-]+)$/);
    if (pre)
      return cleaned
        .replace(/^\(\+(\d{1,3})\)\s*([\d\s-]+)$/, "(+$1) $2")
        .replace(/\s+/g, (m, i) => (i === 0 ? m : " "))
        .trim();

    if (cleaned.startsWith("+")) {
      const digits = cleaned.replace(/[^\d]/g, ""); // strip non-digits
      // Heuristic: default to 2-digit CC, except +1 (US/CA)
      const ccLen = digits.startsWith("1") ? 1 : 2;
      if (digits.length <= ccLen) return `(+${digits})`;
      const local = digits.slice(ccLen);
      const cc = digits.slice(0, ccLen);
      return `(+${cc}) ${local}`;
    }
    // Fallback: return digits only
    return cleaned.replace(/[^\d]/g, "");
  };
  return (
    <div className="flex w-96 flex-col gap-5">
      <div className="rounded-md border border-white-stroke bg-white p-6">
        <div className="flex items-center gap-4">
          <div className="flex h-11 w-11 items-center justify-center rounded-full bg-neutral-800/20 text-white">
            {(user?.name?.[0] || "?").toUpperCase()}
          </div>
          <div className="flex flex-col">
            <span className="text-base font-semibold leading-none text-black">
              {user?.name ?? "-"}
            </span>
            <span className="mt-0.5 text-sm text-neutral-500">{user?.email ?? "-"}</span>
          </div>
        </div>
        <div className="mt-4 space-y-3">
          <div className="flex items-center gap-2">
            <Building2 className="h-4 w-4 text-muted-foreground" />
            <span className="text-base font-medium text-black">{user?.companyName ?? "-"}</span>
          </div>
          <div className="flex items-center gap-2">
            <Phone className="h-4 w-4 text-muted-foreground" />
            <span className="text-base text-black">{formatPhone(user?.phone)}</span>
          </div>
        </div>
      </div>
      {vessel && (
        <>
          <VesselCard vessel={vessel} form={form} />
        </>
      )}
    </div>
  );
}

export default function BookingUpdatePage({ params }: Props) {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <BookingUpdateContent params={params} />
    </Suspense>
  );
}
