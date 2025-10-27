"use client";

import { VesselCard } from "@client/app/(authed)/_components/boat/vessel";
import { useEventHolidayType, useEvents } from "@client/app/(authed)/_hooks/events";
import { useExtras } from "@client/app/(authed)/_hooks/extras";
import { useAddBooking } from "@client/app/(authed)/bookings/_hooks/bookings";
import { useCommonCode } from "@client/app/_hooks/common-code";
import { useUser } from "@client/app/_hooks/session";
import { useVesselById } from "@client/app/_hooks/vessel-by-id";
import { to24HourFormat } from "@client/app/utils/time";
import { api } from "@client/trpc/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { CommonCodeType, type Vessel } from "@workspace/schemas/api-response";
import { EventHoliday } from "@workspace/schemas/event-holiday";
import { Button } from "@workspace/ui/components/button";
import { Column as Page, Row } from "@workspace/ui/components/flex";
import { Form } from "@workspace/ui/components/form";
import { IconHeading } from "@workspace/ui/components/icon-heading";
import { Building2, ChevronLeft, Phone } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { UseFormReturn, useForm } from "react-hook-form";
import { toast } from "sonner";
import { useActivePromotionByVesselId } from "../_hooks/get-promotion-by-vessel-id";

import { useFormTracking } from "../_hooks/form-tracking";
import { type ZForm, zForm, zFormDefault } from "../_schemas/z-form";
import { CreateBookingPayloadSerializer } from "../_serializers/create-booking";
import { BookingInformationForm } from "./_components/booking-information-form";
import { BookingServiceForm } from "./_components/booking-service-form";
import { ConfirmationContent } from "./_components/confirmation-content";
import { StepProgress } from "./_components/step-progress";

function CreateBookingContent() {
  const { commonCodes: holidayTypes } = useCommonCode(CommonCodeType.HOLIDAY_TYPE);
  const { commonCodes: eventTypes } = useCommonCode(CommonCodeType.EVENT_TYPE);
  const { events: occasionTypes } = useEventHolidayType("OCCASION");
  const router = useRouter();
  const searchParams = useSearchParams();
  const step = Number(searchParams.get("step") || 1);
  const form = useForm({
    resolver: zodResolver(zForm),
    defaultValues: {
      ...zFormDefault,
      preferredVesselId: Number(searchParams.get("vesselId")),
      preferredVesselDocumentId: searchParams.get("vesselDocumentId") || "",
      //   occasions: occasionTypes?.map((o) => ({
      //   id: String(o.id ?? ""),
      //   name: o.name ?? "",
      //   event_name: o.name ?? "",
      //   event: o.type ?? "",
      //   value: o.name ?? "",
      //   key: o.documentId ?? "",
      // })) || [],
      charterDate: searchParams.get("charterDate") || "",
      // charterTypeId: searchParams.get("charterTypeId") || "PRIVATE_CHARTER",
      charterDuration: searchParams.get("charterDuration")
        ? Number(searchParams.get("charterDuration"))
        : 1,
      guestAmount: searchParams.get("guestAmount") ? Number(searchParams.get("guestAmount")) : 1,
    },
    mode: "onSubmit",
  });
  const documentId = form.watch("preferredVesselDocumentId");
  const { vessel } = useVesselById({ documentId });
  const { extras } = useExtras();
  const { events: rawEvents } = useEvents();

  const { addBooking, isLoading: isAddingBooking } = useAddBooking();
  const { data: blockDates } = api.calendar.listEvents.useQuery({
    url: vessel?.googleCalendarURL || "",
  });
  const charterDate = form.watch("charterDate");
    const { data: promotions } = useActivePromotionByVesselId({
    vesselId: vessel?.id as string,
    charterDate: new Date(charterDate),
  });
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
    isUpdateMode: true,
    isUpdateModeLoading: false,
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

    if (!form.getValues("termAndConditions")) {
      toast.error("You must agree to the terms and conditions to proceed with booking", {
        style: { backgroundColor: "#ef4444", color: "white", fontSize: "14px" },
      });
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
    <Page className="gap-9 px-16 py-20">
      <IconHeading
        icon={<ChevronLeft className="size-6" />}
        isIconRounded={false}
        text="Add Booking"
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
                    onClick={() => router.push("?step=2")}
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
                      onClick={() => router.push("?step=1")}
                    >
                      Back
                    </Button>
                    <Button variant="outline" type="button" className="border-red text-red">
                      Cancel
                    </Button>
                  </Row>
                  <Row className="gap-4">
                    <Button
                      variant="outline"
                      className="border-red text-red"
                      onClick={onSaveDraft}
                      disabled={isAddingBooking}
                    >
                      Save Draft
                    </Button>
                    <Button
                      className="bg-red text-white"
                      type="button"
                      onClick={() => router.push("?step=3")}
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
                      onClick={() => router.push("?step=2")}
                    >
                      Back
                    </Button>
                    <Button variant="outline" type="button" className="border-red text-red">
                      Cancel
                    </Button>
                  </Row>
                  <Row className="gap-4">
                    <Button
                      variant="outline"
                      className="border-red text-red"
                      type="button"
                      disabled={isAddingBooking}
                    >
                      Save Draft
                    </Button>
                    <Button className="bg-red text-white" type="submit" disabled={isAddingBooking}>
                      Confirm
                    </Button>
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

export default function CreateBookingPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <CreateBookingContent />
    </Suspense>
  );
}
