import { ZAddedBooking } from "@admin/app/(authed)/bookings/_schemas/z-added-booking";
import { ZAddedService } from "@admin/app/(authed)/bookings/_schemas/z-added-service";
import { numberTo24Hours } from "@admin/app/utils/time";

import { withCashier } from "../../_helpers/cashier";
import { BeverageSerializer } from "../_serializers/beverages";
import { CateringSerializer } from "../_serializers/caterings";

export class BookingGetter {
  constructor(public booking?: ZAddedBooking) {}

  client() {
    return this.booking?.clients[0];
  }

  vessels() {
    if (!this.booking?.others?.length) return [];

    const others: ZAddedService[] =
      JSON.parse(
        (this.booking?.others?.length ? (this.booking.others[0] as any).json : []) || "[]"
      ) || [];

    return others
      .filter(
        (o) =>
          !o.serviceName?.includes("BYO Catering") &&
          !o.serviceName?.includes("BYO Beverage") &&
          !o.serviceName?.includes("Catering Chef") &&
          !o.serviceName?.includes("Catering Staff")
      )
      .sort((a, b) => {
        // First sort by order (descending)
        const orderA = a.order || 0;
        const orderB = b.order || 0;
        if (orderA !== orderB) {
          return orderB - orderA;
        }
        // If order is the same, sort by serviceName (ascending)
        return (a.serviceName || "").localeCompare(b.serviceName || "");
      });
  }

  service(): any[] {
    if (this.booking?.charterType !== "PRIVATE_CHARTER") {
      const defaultServices: any[] = [
        {
          id: 0,
          serviceName: "Hourly Rate",
          quantity: 1,
          description: "Thursdays to Sundays in December includes Captain, Crew & Wait Staff",
        },
        {
          id: 0,
          serviceName: "Wharf Fees",
          quantity: 1,
          description: "Thursdays to Sundays in December includes Captain, Crew & Wait Staff",
        },
      ];

      const vesselServices = ((this.booking?.vesselServices as any[]) || []).map((item: any) => ({
        id: item.id,
        quantity: item.quantity,
        serviceName: item.extra?.extra_name ?? "",
        description: "",
      }));

      return [...defaultServices, ...vesselServices];
    }

    return [];
  }

  caterings() {
    return new CateringSerializer(
      this.booking?.caterings || [],
      this.booking?.numberOfGuest || 0,
      this.booking?.charterType
    ).serialize();
  }

  beverages() {
    return new BeverageSerializer(
      this.booking?.beverages || [],
      this.booking?.charterDuration || 1
    ).serialize();
  }

  others() {
    if (!this.booking?.others?.length) return [];

    const others: ZAddedService[] =
      JSON.parse(
        (this.booking?.others?.length ? (this.booking.others[0] as any).json : []) || "[]"
      ) || [];

    if (this.booking?.charterType !== "PRIVATE_CHARTER") {
      return others;
    }

    return others.filter(
      (o) =>
        o.serviceName?.includes("BYO Catering") ||
        o.serviceName?.includes("BYO Beverage") ||
        o.serviceName?.includes("Catering Chef") ||
        o.serviceName?.includes("Catering Staff")
    );
  }

  extras() {
    return (
      this.booking?.additionalServices?.map((service: any) => {
        service.extra.quantity = service.quantity;
        service.extra.status = service.additionalServiceStatus;
        service.extra.priceType = service.extra.price_model;
        service.extra.duration = this.booking?.charterDuration;
        service.extra.guestAmount = this.booking?.numberOfGuest;
        return withCashier(service.extra);
      }) || []
    );
  }

  self() {
    return this.booking;
  }

  total() {
    return this.booking?.totalFee || 0;
  }

  bookingTransactions() {
    return this.booking?.bookingTransactions || [];
  }

  postCharterCheck() {
    return this.booking?.postCharterCheck || null;
  }

  changeHistories() {
    const history = (this.booking as any)?.changeHistories || [];
    const sorted = history.sort((a: any, b: any) => Number(a?.id ?? 0) - Number(b?.id ?? 0));
    return sorted.map((entry: any) => ({
      ...entry,
      changedBy: {
        id: entry.changedBy[0]?.id || 0,
        name: entry.changedBy[0]?.name || "",
      },
    }));
  }

  // For update form
  pickupWharfs() {
    return (
      this.booking?.wharves
        ?.filter((wharf: any) => wharf.type === "PICKUP")
        .map((wharf: any) => ({
          id: wharf.wharf?.id,
          time: numberTo24Hours(wharf.time),
          displayName: wharf.wharf?.displayName || wharf.wharf?.name || wharf.wharf?.wharf,
          wharf: wharf.wharf?.name || wharf.wharf?.wharf,
          name: wharf.wharf?.name || wharf.wharf?.wharf,
        })) || []
    );
  }

  dropoffWharfs() {
    return (
      this.booking?.wharves
        ?.filter((wharf: any) => wharf.type === "DROPOFF")
        .map((wharf: any) => ({
          id: wharf.wharf?.id,
          time: numberTo24Hours(wharf.time),
          displayName: wharf.wharf?.displayName || wharf.wharf?.name || wharf.wharf?.wharf,
          wharf: wharf.wharf?.name || wharf.wharf?.wharf,
          name: wharf.wharf?.name || wharf.wharf?.wharf,
        })) || []
    );
  }

  addedVesselServices() {
    return (
      this.booking?.vesselServices
        ?.map((service: any) => ({
          id: service.extra?.id,
          serviceName: service.extra?.extra_name,
          quantity: service.quantity,
        }))
        .sort((a: any, b: any) => {
          // First sort by order (descending)
          const orderA = a.order || 0;
          const orderB = b.order || 0;
          if (orderA !== orderB) {
            return orderB - orderA;
          }
          // If order is the same, sort by serviceName (ascending)
          return (a.serviceName || "").localeCompare(b.serviceName || "");
        }) || []
    );
  }
}
