"use client";

import { useEventHolidayType, useEvents } from "@admin/app/(authed)/_hooks/events";
import { useExtras } from "@admin/app/(authed)/_hooks/extras";
import { useVesselById } from "@admin/app/(authed)/_hooks/vessel-by-id";
import { useAddBooking } from "@admin/app/(authed)/bookings/_hooks/bookings";
// import { useCommonCode } from "@admin/app/_hooks/common-code";
import { to24HourFormat } from "@admin/app/utils/time";
import { api } from "@admin/trpc/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { type Vessel } from "@workspace/schemas/api-response";
import { EventHoliday } from "@workspace/schemas/event-holiday";
import { Button } from "@workspace/ui/components/button";
import { Column as Page, Row } from "@workspace/ui/components/flex";
import { Form } from "@workspace/ui/components/form";
import { IconHeading } from "@workspace/ui/components/icon-heading";
import { ChevronLeft } from "lucide-react";
import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { useFormTracking } from "../_hooks/form-tracking";
import { zForm, zFormDefault } from "../_schemas/z-form";
import { CreateBookingPayloadSerializer } from "../_serializers/create-booking";
import BookingClientInformation from "./_components/booking-client-information";
import { BookingInformationForm } from "./_components/booking-information-form";
import { BookingServiceForm } from "./_components/booking-service-form";
import { useActivePromotionByVesselId } from "../_hooks/get-promotion-by-vessel-id";

export default function CreateBookingPage() {
  const { events: holidayTypes } = useEventHolidayType("HOLIDAY");
  const { events: eventTypes } = useEventHolidayType("EVENT");
  const { events: occasionTypes } = useEventHolidayType("OCCASION");
  const form = useForm({
    resolver: zodResolver(zForm),
    defaultValues: zFormDefault,
    mode: "onSubmit",
  });
  const documentId = form.watch("preferredVesselDocumentId");
  const { vessel } = useVesselById({ documentId });
  const { extras } = useExtras();
  const { events: rawEvents } = useEvents();
  const { addBooking, isLoading: isAddingBooking } = useAddBooking();
  const { data: blockDates } = api.calendar.listEvents.useQuery({
    url: vessel?.googleCalendarURL || "",
    // || CALENDAR_URL
  });
  const charterDate = form.watch("charterDate");
  const { data: promotions } = useActivePromotionByVesselId({ vesselId: vessel?.id as string, charterDate: new Date(charterDate) });
  const [draftMode, setDraftMode] = useState(false);

  useEffect(() => {
    form.setValue("blockDates", blockDates as any);
  }, [blockDates, charterDate, form]);

  const otherEvents: EventHoliday[] = rawEvents.map((ev) => ({
    ...ev,
    datetimes: ev.datetimes?.map((dt) => ({
      startDate: new Date(dt.startDate),
      endDate: new Date(dt.endDate),
    })),
  }));

  useFormTracking({
    form,
    vessel: vessel as Vessel,
    events: [...(holidayTypes || []), ...(eventTypes || [])] as any[],
    extras: extras as any[],
    otherEvents,
    occasions: occasionTypes || [],
    promotions,
  });

  useEffect(() => {
    if (occasionTypes && occasionTypes.length > 0) {
      const mappedOccasions = occasionTypes.map((o) => ({
        id: String(o.id ?? ""),
        name: o.name ?? "",
        event_name: o.name ?? "",
        event: o.type ?? "",
        value: o.name ?? "",
        key: o.documentId ?? "",
      }));

      form.setValue("occasions", mappedOccasions);
    }
  }, [occasionTypes, form]);


  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (draftMode) {
      onSaveDraft();
      return;
    }
    const charterDate = form.watch("charterDate");
    const charterTime = form.watch("charterTime");

    // Combine date and time into a single Date object
    const selectedStartDateTime = new Date(
      `${charterDate}T${
        charterTime === "other"
          ? to24HourFormat(form.watch("otherStartTime"))
          : to24HourFormat(form.watch("charterStartTime"))
      }+10:00`
    );

    const turnaroundTimeMinutes = Number(vessel?.turnaroundTime || 0);

    let selectedEndDateTime = new Date(
      `${charterDate}T${
        charterTime === "other"
          ? to24HourFormat(form.watch("otherEndTime"))
          : to24HourFormat(form.watch("charterEndTime"))
      }+10:00`
    );

    // Cộng thêm turnaroundTime (phút)
    selectedEndDateTime = new Date(
      selectedEndDateTime.getTime() + turnaroundTimeMinutes * 60 * 1000
    );

    // Parse time from ISO string, ignoring timezone completely (same logic as charter-time.tsx)
    const parseIsoToMinutes = (iso: string): number | null => {
      const match = iso.match(/T(\d{2}):(\d{2})/);
      if (!match) return null;
      return parseInt(match[1], 10) * 60 + parseInt(match[2], 10);
    };

    // Convert selected times to minutes for comparison
    const selectedStartMinutes =
      selectedStartDateTime.getHours() * 60 + selectedStartDateTime.getMinutes();
    const selectedEndMinutes =
      selectedEndDateTime.getHours() * 60 + selectedEndDateTime.getMinutes();

    const getYmd = (iso: string) => (iso?.includes("T") ? iso.slice(0, 10) : iso);
    const filtered = (form?.watch("blockDates") as any[])?.filter((b: any) => {
      if (!b?.start || !b?.end) return false;
      const sY = getYmd(String(b.start));
      const eY = getYmd(String(b.end));
      return sY === form?.watch("charterDate") || eY === form?.watch("charterDate");
    });
    const isBlocked = filtered?.some((block: any) => {
      if (!block.start || !block.end) return false;

      const blockStartMinutes = parseIsoToMinutes(block.start);
      const blockEndMinutes = parseIsoToMinutes(block.end);

      if (blockStartMinutes === null || blockEndMinutes === null) return false;

      // Check if block crosses midnight
      let normalizedBlockEnd = blockEndMinutes;
      if (blockEndMinutes <= blockStartMinutes) {
        normalizedBlockEnd += 24 * 60;
      }

      // Ignore all-day or 24h+ events
      const blockDuration = normalizedBlockEnd - blockStartMinutes;
      if (blockDuration >= 24 * 60 || blockDuration <= 0) return false;

      // Check overlap: selected [start, end) overlaps block [blockStart, blockEnd)
      // Include turnaround time in the comparison as it's a real operational requirement
      const selectedEndWithTurnaround = selectedEndMinutes + turnaroundTimeMinutes;

      return (
        selectedStartMinutes < normalizedBlockEnd && selectedEndWithTurnaround > blockStartMinutes
      );
    });

    if (isBlocked) {
      toast.error("This date and time are blocked. Please choose another time.");
      return;
    }

    const payload = new CreateBookingPayloadSerializer(form.getValues());
    const serializedPayload = payload.serialize("REQUESTED");
    if (serializedPayload) {
      addBooking(serializedPayload);
    }
  }

  const onSaveDraft = async () => {
    setDraftMode(true);
    const payload = new CreateBookingPayloadSerializer(form.getValues());
    const serializedPayload = payload.serialize("DRAFT");
    if (serializedPayload) {
      addBooking(serializedPayload);
    }
  };

  return (
    <Page className="gap-9 px-16 py-10">
      <IconHeading
        icon={<ChevronLeft className="size-6" />}
        isIconRounded={false}
        text="Add Booking"
        textClassName="text-2xl font-semibold"
      />
      <Form {...form}>
        <form
          onSubmit={onSubmit}
          className="flex flex-1 flex-col gap-8 rounded-md border border-white-stroke bg-white p-6"
        >
          <BookingClientInformation form={form} className="mb-8" />
          <BookingInformationForm form={form} vessel={vessel as Vessel} className="mb-8" />
          <BookingServiceForm form={form} className="mb-8" />
          <Row className="justify-between items-center pt-6 border-t border-gray-200">
            <Button variant="outline" type="button" className="border-red text-red">
              Cancel
            </Button>
            <Row className="gap-4">
              <Button
                variant="outline"
                className="border-red text-red"
                onClick={onSaveDraft}
                disabled={isAddingBooking}
              >
                {isAddingBooking ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin [animation-duration:0.5s]" />
                    Saving...
                  </>
                ) : (
                  "Save Draft"
                )}
              </Button>
              <Button className="bg-red text-white" type="submit" disabled={isAddingBooking}>
                {isAddingBooking ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin [animation-duration:0.5s]" />
                    Requesting...
                  </>
                ) : (
                  "Request Booking"
                )}
              </Button>
            </Row>
          </Row>
        </form>
      </Form>
    </Page>
  );
}
