"use client";

import { Checkbox } from "@workspace/ui/components/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@workspace/ui/components/dialog";
import { Label } from "@workspace/ui/components/label";
import { cn } from "@workspace/ui/lib/utils";
import { FileText } from "lucide-react";
import type { ReactNode } from "react";
import { UseFormReturn } from "react-hook-form";

import { type ZForm } from "../../_schemas/z-form";
import { AdditionalServiceTableConfirmation } from "../_tables/AdditionServiceTableConfirmation";
import { BeverageServiceTableConfirmation } from "../_tables/BeverageServiceTableConfirmation";
import { CateringServiceTableConfirmation } from "../_tables/CateringServiceTableConfirmation";
import { OtherServiceTableConfirmation } from "../_tables/OtherServiceTableConfirmation";
import { VesselServiceTableConfirmation } from "../_tables/VesselServiceTableConfirmation";

export function ConfirmationContent({ form }: { form: UseFormReturn<ZForm> }) {
  const vesselServices = form.watch("vesselServices") || [];
  const charterType = form.watch("charterTypeId") || "";
  const caterings = form.watch("caterings") || [];
  const beverages = form.watch("beverages") || [];
  const packagePrice = form.watch("packagePrice") || 0;
  const guestAmount = form.watch("guestAmount") || 0;
  const charterDuration = form.watch("charterDuration") || 0;
  const isPrivateCharter = charterType?.includes("PRI");
  const others = form.watch("others") || [];
  const isTicket = charterType?.includes("TICKET");

  return (
    <div className="flex flex-col gap-20 bg-white p-6">
      <div className="flex flex-col gap-4">
        <div className="flex items-center gap-4">
          <div className="rounded-full border-2 border-neutral-gray p-1.5">
            <FileText className="size-5 text-neutral-gray" />
          </div>
          <span className="text-xl">Booking Information</span>
        </div>

        <BookingInformationSummary form={form.getValues()} />
      </div>

      <div className="flex flex-col gap-4">
        <VesselServiceTableConfirmation
          form={form}
          isTicket={isTicket}
          guestAmount={guestAmount}
          charterDuration={charterDuration}
          vesselServices={vesselServices}
          packagePrice={packagePrice}
          isPrivateCharter={isPrivateCharter}
        />
      </div>

      <div className="flex flex-col gap-4">
        <CateringServiceTableConfirmation
          form={form}
          menus={caterings}
          isPrivateCharter={isPrivateCharter}
        />
        <div className="mt-5"></div>
        <BeverageServiceTableConfirmation
          form={form}
          packagePrice={packagePrice}
          menus={beverages as any}
          charterDuration={charterDuration}
          isPrivateCharter={isPrivateCharter}
        />
        <OtherServiceTableConfirmation
          form={form}
          packagePrice={packagePrice}
          menus={others}
          charterDuration={charterDuration}
          isPrivateCharter={isPrivateCharter}
        />
      </div>

      <div className="flex flex-col gap-4">
        <AdditionalServiceTableConfirmation
          form={form}
          isPrivateCharter={isPrivateCharter}
          isTicket={isTicket}
          packagePrice={packagePrice}
        />
      </div>

      <div className="flex gap-2">
        <Checkbox
          id="tos"
          checked={form.watch("termAndConditions")}
          onCheckedChange={(checked) => form.setValue("termAndConditions", !!checked)}
        />
        <Label htmlFor="tos">
          By ticking, you are confirming that you have read, understood and agreed to Sydney Boat
          Hire&apos;s
          <TosDialog className="cursor-pointer text-red underline">terms and conditions.</TosDialog>
        </Label>
      </div>
    </div>
  );
}

function BookingInformationSummary({ form }: { form: ZForm | undefined }) {
  const preferredWharfs = (form as any)?.preferredWharfs || [];
  const occasions = (form as any)?.occasions || [];

  const getWharfName = (id?: number | string) => {
    if (!id) return "";

    // Try to find in preferredWharfs first
    const match = preferredWharfs.find((w: any) => String(w.id) === String(id));
    if (match) {
      return match?.displayName || match?.wharf || match?.name || String(id);
    }

    // If not found, try to find in additionalPickupWharfs or additionalDropoffWharfs
    const additionalPickupWharfs = (form as any)?.additionalPickupWharfs || [];
    const additionalDropoffWharfs = (form as any)?.additionalDropoffWharfs || [];

    const pickupMatch = additionalPickupWharfs.find((w: any) => String(w.id) === String(id));
    if (pickupMatch) {
      return pickupMatch?.displayName || pickupMatch?.wharf || pickupMatch?.name || String(id);
    }

    const dropoffMatch = additionalDropoffWharfs.find((w: any) => String(w.id) === String(id));
    if (dropoffMatch) {
      return dropoffMatch?.displayName || dropoffMatch?.wharf || dropoffMatch?.name || String(id);
    }

    // If still not found, return the ID as fallback
    return String(id);
  };

  const getOccasionName = (occasionId?: number | string) => {
    if (!occasionId) return "";
    const match = occasions.find((o: any) => String(o.id) === String(occasionId));
    return match?.name || match?.event_name || match?.event || match?.value || "";
  };

  const getPaymentAwaitDuration = (duration?: string) => {
    if (!duration) return "";

    switch (duration) {
      case "H24":
        return "24 hours";
      case "H48":
        return "48 hours";
      case "H72":
        return "72 hours";
      case "OTHER_DURATION":
        return form?.otherPaymentAwaitDuration || "Other";
      default:
        return duration;
    }
  };

  const kvsTop = [
    { label: "Preferred Vessel", get: () => form?.preferredVesselId },
    { label: "Number of Guests", get: () => form?.guestAmount },
    { label: "Charter Date", get: () => form?.charterDate },
    { label: "Charter Time", get: () => form?.charterStartTime + " - " + form?.charterEndTime },
  ];

  const kvsBottom = [
    { label: "Occasion", get: () => getOccasionName(form?.occasionId) },
    { label: "Age", get: () => form?.age },
    {
      label: "Payment Awaiting Duration",
      get: () => getPaymentAwaitDuration(form?.paymentAwaitDuration),
    },
    { label: "Remarks", get: () => form?.remarks },
    { label: "Pre Time", get: () => form?.preTime },
    { label: "Pre Location", get: () => form?.preLocation },
  ];

  // const getWharfListNames = (wharfs?: any[]) => {
  //   if (!wharfs || wharfs.length === 0) return "";
  //   return wharfs.map((w: any) => w.displayName || w.wharf || w.name || w.id).join(", ");
  // };

  const getAdditionalPickupWharfs = () => {
    const wharfs = (form as any)?.addedPickupWharfs || [];
    const result: any[] = [];

    wharfs.forEach((w: any, index: number) => {
      result.push({
        label: `Additional Pickup Wharf ${index + 1}`,
        get: () => getWharfName(w.id),
      });

      if (w.time) {
        result.push({
          label: `Additional Pickup Time ${index + 1}`,
          get: () => w.time,
        });
      }
    });

    return result;
  };

  const getAdditionalDropoffWharfs = () => {
    const wharfs = (form as any)?.addedDropoffWharfs || [];
    const result: any[] = [];

    wharfs.forEach((w: any, index: number) => {
      result.push({
        label: `Additional Drop-off Wharf ${index + 1}`,
        get: () => getWharfName(w.id),
      });

      if (w.time) {
        result.push({
          label: `Additional Drop-off Time ${index + 1}`,
          get: () => w.time,
        });
      }
    });

    return result;
  };

  const preferredWharfsKvs = [
    {
      label: "Preferred Pickup Wharf",
      get: () => getWharfName(form?.preferredPickupWharfId as any),
    },
    {
      label: "Preferred Drop-off Wharf",
      get: () => getWharfName(form?.preferredDropOffWharfId as any),
    },
  ];

  const additionalPickupWharfs = getAdditionalPickupWharfs();
  const additionalDropoffWharfs = getAdditionalDropoffWharfs();

  if (!form) return null;

  return (
    <div className="flex flex-col gap-5">
      {kvsTop.map((kv) => (
        <BookingInformationSummaryRow label={kv.label} value={kv.get()} key={kv.label} />
      ))}

      <div className="text-dark-grey">Pickup & Drop-off</div>

      {/* Preferred Wharfs Section */}
      <div className="flex flex-col gap-3 bg-light-gray-300 p-6 rounded-lg">
        {preferredWharfsKvs.map((staticBlock) => (
          <BookingInformationSummaryRow
            key={staticBlock.label}
            label={staticBlock.label}
            value={staticBlock.get()}
          />
        ))}
      </div>

      {/* Additional Pickup Wharfs Section */}
      {additionalPickupWharfs.length > 0 && (
        <div className="flex flex-col gap-3 bg-light-gray-300 p-6 rounded-lg">
          {additionalPickupWharfs.map((staticBlock) => (
            <BookingInformationSummaryRow
              key={staticBlock.label}
              label={staticBlock.label}
              value={staticBlock.get()}
            />
          ))}
        </div>
      )}

      {/* Additional Dropoff Wharfs Section */}
      {additionalDropoffWharfs.length > 0 && (
        <div className="flex flex-col gap-3 bg-light-gray-300 p-6 rounded-lg">
          {additionalDropoffWharfs.map((staticBlock) => (
            <BookingInformationSummaryRow
              key={staticBlock.label}
              label={staticBlock.label}
              value={staticBlock.get()}
            />
          ))}
        </div>
      )}

      {kvsBottom.map((kv) => (
        <BookingInformationSummaryRow label={kv.label} value={kv.get()} key={kv.label} />
      ))}
    </div>
  );
}

function BookingInformationSummaryRow({
  label,
  value,
  className,
}: {
  label: string;
  value: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex gap-2", className)}>
      <div className="min-w-[220px] text-dark-grey">{label}</div>
      <div>{value}</div>
    </div>
  );
}

function TosDialog({
  children,
  className,
  asChild,
}: {
  children: ReactNode;
  className?: string;
  asChild?: boolean;
}) {
  return (
    <Dialog>
      <DialogTrigger className={cn("", className)} asChild={asChild}>
        {children}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader className="gap-0">
          <DialogTitle>Terms and Conditions</DialogTitle>
          <DialogDescription aria-describedby={undefined} />
        </DialogHeader>
        <div className="max-h-[70vh] overflow-y-auto pr-2.5 text-justify">
          <p>
            1. Acceptance of Terms
            <br />
            These Terms and Conditions &quot;Terms&quot; are an agreement between you (&quot;
            User,&quot; &quot;You,&quot; or &quot;Your&quot;) and [Your Company Name]
            (&quot;We,&quot; &quot;Us,&quot; or &quot;Our&quot;). By accessing or using our website,
            mobile application, or any other service we provide (collectively, the
            &quot;Service&quot;), you agree to be bound by these Terms and our Privacy Policy. If
            you do not agree with any part of these Terms, you must not access or use the Service.
            We may update or modify these Terms at any time, and your continued use of the Service
            after such modifications will be deemed as your acceptance of the new terms. We
            encourage you to review these Terms regularly to stay informed about any changes.
          </p>
          <p>
            2. Use of the Service
            <br />
            By using the Service, you agree to use it only for lawful purposes and in a manner that
            does not violate the rights of others or restrict their use of the Service. You may not:
            Use the Service to transmit harmful, obscene, or unlawful content. Attempt to gain
            unauthorized access to any part of the Service, including servers, systems, or user
            accounts. Engage in any activity that disrupts or interferes with the proper functioning
            of the Service or its infrastructure. Use automated scripts or bots to interact with the
            Service. You may use the Service only for personal, non-commercial purposes unless you
            have received explicit permission from us for commercial use. We reserve the right to
            suspend or terminate your access to the Service if we believe you are violating any of
            these conditions.
          </p>
          <p>
            3. Privacy Policy
            <br />
            Your privacy is very important to us, and we are committed to protecting your personal
            data. Our Privacy Policy [link to Privacy Policy] outlines the types of information we
            collect, how we use it, and the measures we take to protect it. By using the Service,
            you consent to our collection and use of your information in accordance with our Privacy
            Policy. Please review our Privacy Policy carefully to understand our practices regarding
            your personal data. This includes the information you provide to us (such as your name,
            email, etc.), as well as how we may use cookies and similar technologies to enhance your
            user experience.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
