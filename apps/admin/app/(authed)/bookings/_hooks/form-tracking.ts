import { api } from "@admin/trpc/react";
import { Promotion, type Vessel } from "@workspace/schemas/api-response";
import { EventHoliday } from "@workspace/schemas/event-holiday";
import { type Extra } from "@workspace/schemas/extra";
import { type Wharf } from "@workspace/schemas/wharf";
import { parse } from "date-fns";
import { isEqual } from "lodash";
import { useCallback, useEffect, useState } from "react";
import { type UseFormReturn } from "react-hook-form";

import { buildFriendlyDays } from "../../../utils/friendlyDays";
import { hoursToNumber, numberToHours } from "../../../utils/time";
import { isMatchedAvailability } from "../_helpers/availabler";
import { calculateSubTotal } from "../_helpers/cashier";
import { withCashier } from "../_helpers/cashier";
import { ZAddedService } from "../_schemas/z-added-service";
import { type ZAvailableService } from "../_schemas/z-available-service";
// import { ZEvent } from "../_schemas/z-event";
import { ZFabService } from "../_schemas/z-fab-service";
import { type ZForm } from "../_schemas/z-form";
import { BeverageSerializer } from "../_serializers/beverages";
import { CateringSerializer } from "../_serializers/caterings";

interface UseFormTrackingProps {
  form: UseFormReturn<ZForm>;
  vessel: Vessel;
  events: any[]; // TODO: Change to Event type
  otherEvents: EventHoliday[];
  extras: Extra[];
  occasions: any[];
  promotions: Promotion[];
  isUpdateMode?: boolean;
  isUpdateModeLoading?: boolean;
}

export function useFormTracking({
  form,
  vessel,
  extras,
  events,
  otherEvents,
  occasions,
  promotions,
  isUpdateMode = false,
  isUpdateModeLoading = false,
}: UseFormTrackingProps) {
  console.log(":::FORM:::", form.getValues());
  console.log(`:::VESSEL ${vessel?.vesselName}:::`, vessel);
  console.log(":::EVENTS:::", events);
  // Get selected packages and package
  const wharves: Wharf[] = vessel?.wharf?.map((w: any) => w.wharf) || [];
  const charterDate = form.watch("charterDate");
  const parsedCharterDate = parse(charterDate, "yyyy-MM-dd", new Date());
  const guestAmount = form.watch("guestAmount") || 0;
  const startTime = form.watch("charterStartTime") || form.watch("otherStartTime");
  const endTime = form.watch("charterEndTime") || form.watch("otherEndTime");
  const currentEventPackageID = form.watch("eventPackageID");
  const charterDuration = form.watch("charterDuration");
  const selectedCharterType = form.watch("charterTypeId").slice(0, 3);
  const addedVesselServices = form.watch("addedVesselServices") || [];
  const addedAdditionalServices = form.watch("addedAdditionalServices");
  const selectedPackages = vessel?.packagesAndTickets?.filter((pk) =>
    pk.type?.includes(selectedCharterType)
  );
  const selectedPackage: any =
    selectedPackages?.length === 1
      ? selectedPackages[0]
      : selectedPackages?.find((pkg) => pkg.uuid === form.watch("eventPackageID"));
  const preferredPickupWharfId = form.watch("preferredPickupWharfId");
  const preferredDropOffWharfId = form.watch("preferredDropOffWharfId");
  const addedPickupWharfs = form.watch("addedPickupWharfs");
  const addedDropoffWharfs = form.watch("addedDropoffWharfs");
  const addedCaterings = form.watch("addedCaterings");
  const addedBeverages = form.watch("addedBeverages");
  const addedOthers = form.watch("addedOthers");
  const addedEvents = form.watch("addedEvents");
  const occasionId = form.watch("occasionId");
  const age = form.watch("age");
  const isAddedByoCaterings = form.watch("addedByoCaterings");
  const isAddedByoBeverages = form.watch("addedByoBeverages");
  const availableVesselServices = form.watch("availableVesselServices");
  const availableCaterings = form.watch("availableCaterings");
  const availableBeverages = form.watch("availableBeverages");
  const availableAdditionalServices = form.watch("availableAdditionalServices");
  const isAllowGenderSurcharge = form.watch("allowGenderSurcharge");
  const numberOfMaleGuest = form.watch("numberOfMaleGuest");
  const numberOfFemaleGuest = form.watch("numberOfFemaleGuest");
  const addedSubTotal = form.watch("addedSubTotal");
  // Added SubTotal
  const client = form.watch("client");
  const { data: averageRating } = api.booking.list_by_rating.useQuery(
    { clientId: client?.id?.toString() || "" },
    { enabled: !!client?.id }
  );
  const [matchedHourlyRateRule, setMatchedHourlyRateRule] = useState<any>(null);
  const [isLocalUpdateMode, setIsLocalUpdateMode] = useState<boolean>(isUpdateMode);

  // Available services - from vessel by id
  useEffect(() => {
    if (!selectedCharterType.includes("PRI") || !charterDate || !charterDuration) return;

    // Check if already set to avoid re-render loop
    const currentAvailableVesselServices = form.getValues("availableVesselServices");
    const currentAvailableCaterings = form.getValues("availableCaterings");
    const currentAvailableBeverages = form.getValues("availableBeverages");
    const currentAvailableAdditionalServices = form.getValues("availableAdditionalServices");
    const currentSubTotalMinCatering = form.getValues("subTotalMinCatering");

    // Required Additional Fees
    const nonRequiredAdditionalFees: ZAddedService[] =
      vessel?.additionalFees
        ?.filter((i) => !i.required)
        ?.map((i) =>
          withCashier({
            ...i,
            key: "others",
            type: "others",
            serviceType: "additional-fees",
            id: i.id?.toString() || "",
            extraId: parseInt(i.id.toString()),
            serviceName: i.type.value,
            description: i.description,
            price: i.price,
            priceType: i.priceType, // priceType: 'hourly'
            minQuantity: 1,
            quantity: 0,
            duration: 0,
            isRequired: false,
          })
        ) || [];

    // Required Additional Services
    const requiredAdditionalServices =
      (vessel?.additionalServices
        ?.map((service) => {
          if (isMatchedAvailability(service, parsedCharterDate)) {
            return withCashier({
              ...service,
              id: service.extra?.id || 0,
              extraId: service.extra?.id,
              serviceName: service.extra?.extra_name,
              serviceType: "extra-service",
              price: Number(service.extra?.price || 0),
              priceType: service.extra?.price_model,
              minQuantity: 1,
              quantity: 0,
              duration: 0,
            });
          }
          return undefined;
        })
        .filter(Boolean) as any) || [];

    const newAvailableVesselServices = nonRequiredAdditionalFees.concat(requiredAdditionalServices);

    // Only set if different
    if (!isEqual(currentAvailableVesselServices, newAvailableVesselServices)) {
      form.setValue("availableVesselServices", newAvailableVesselServices as any);
    }

    // Available Catering Services
    const serializedCaterings = new CateringSerializer(
      vessel?.foodAndBeverages?.cateringMenus || [],
      guestAmount,
      parsedCharterDate,
      charterDuration
    ).serialize();

    if (!isEqual(currentAvailableCaterings, serializedCaterings)) {
      form.setValue("availableCaterings", serializedCaterings);

      if (addedCaterings?.length) {
        addedCaterings.forEach((addedCatering) => {
          const found = serializedCaterings?.find((c) => c.documentId === addedCatering.documentId);
          if (found) {
            addedCatering.chefPrice = found.chefPrice;
            addedCatering.staffPrice = found.staffPrice;
            addedCatering.staff = found.staff;
            addedCatering.qtyOrSpendingRule = found.qtyOrSpendingRule;
          }
        });
        form.setValue("addedCaterings", addedCaterings);
      }
    }

    // Available Beverage Services
    const serializedBeverages = new BeverageSerializer(
      vessel?.foodAndBeverages?.beverageMenus || [],
      guestAmount,
      parsedCharterDate
    ).serialize();

    if (!isEqual(currentAvailableBeverages, serializedBeverages)) {
      form.setValue("availableBeverages", serializedBeverages);
    }

    // Available Additional Services
    const newAvailableAdditionalServices = extras.map((extra) =>
      withCashier({
        ...extra,
        price: Number(extra.price || 0),
        priceType: extra.price_model || "flatPrice",
      })
    );

    if (!isEqual(currentAvailableAdditionalServices, newAvailableAdditionalServices)) {
      form.setValue("availableAdditionalServices", newAvailableAdditionalServices);
    }

    // Minimun subtotal catering
    const newSubTotalMinCatering = vessel?.minimumSpendCatering || 0;
    if (currentSubTotalMinCatering !== newSubTotalMinCatering) {
      form.setValue("subTotalMinCatering", newSubTotalMinCatering);
    }

    // Gender Surcharge Rule
    const newAllowGenderSurcharge = vessel?.allowGenderSurcharge || false;
    if (newAllowGenderSurcharge !== form.getValues("allowGenderSurcharge")) {
      form.setValue("allowGenderSurcharge", newAllowGenderSurcharge);
    }

    const newGenderSurcharge = vessel?.genderSurcharge || 0;
    if (newGenderSurcharge !== form.getValues("genderSurcharge")) {
      form.setValue("genderSurcharge", newGenderSurcharge);
    }

    const newMaleRatio = vessel?.maleRatio || 0;
    if (newMaleRatio !== form.getValues("maleRatio")) {
      form.setValue("maleRatio", newMaleRatio);
    }

    const newFemaleRatio = vessel?.femaleRatio || 0;
    if (newFemaleRatio !== form.getValues("femaleRatio")) {
      form.setValue("femaleRatio", newFemaleRatio);
    }
  }, [vessel, charterDuration, selectedCharterType, charterDate, otherEvents]);

  // Hourly Rate Rule Matching
  useEffect(() => {
    if (isLocalUpdateMode) return;

    const found = vessel?.hourlyRateRules?.find((rule) => {
      const isValidDate = isMatchedAvailability(rule, parsedCharterDate);
      const isValidGuestAmount =
        (rule.maxGuest || 999) >= guestAmount && guestAmount >= (rule.minGuest || 0);
      const isValidCharterDuration =
        (rule.maxCharter || 999) >= charterDuration && charterDuration >= (rule.minCharter || 0);
      return isValidDate && isValidGuestAmount && isValidCharterDuration;
    });
    setMatchedHourlyRateRule(found);
  }, [charterDate, guestAmount, charterDuration]);

  // Charter Date
  useEffect(() => {
    if (isLocalUpdateMode) return;

    // Reset charterType when charterDate changes // TODO: Try to replace by form.reset()
    if (charterDate) {
      form.setValue("charterTypeId", "");
      form.setValue("eventPackageID", "");
      // Don't reset charterTime in update mode to preserve existing selection
      if (!isUpdateMode) {
        form.setValue("charterTime", "");
        form.setValue("charterStartTime", "");
        form.setValue("charterEndTime", "");
        form.setValue("otherStartTime", "00:00");
        form.setValue("otherEndTime", "00:00");
      }
      form.setValue("preferredPickupWharfId", 0);
      form.setValue("preferredDropOffWharfId", 0);
      form.setValue("occasionId", 0);
      form.setValue("occasion", "");
      form.setValue("age", 0);
      // form.setValue("paymentAwaitDuration", "");
      form.setValue("otherPaymentAwaitDuration", "");
      form.setValue("remarks", "");
      // Clear all service-related fields
      form.setValue("vessels", []);
      form.setValue("caterings", []);
      form.setValue("beverages", []);
      form.setValue("additionalServices", []);
      form.setValue("others", []);
      form.setValue("preferredWharfs", []);
      form.setValue("addedPickupWharfs", []);
      form.setValue("addedDropoffWharfs", []);
      form.setValue("preferredPickupWharf", 0);
      form.setValue("preferredDropOffWharf", 0);
      form.setValue("additionalPickupWharfs", []);
      form.setValue("additionalDropoffWharfs", []);
      form.setValue("vesselServices", []);
      form.setValue("availableVesselServices", []);
      form.setValue("availableCaterings", []);
      form.setValue("availableBeverages", []);
      form.setValue("addedCaterings", []);
      form.setValue("addedBeverages", []);
      form.setValue("addedOthers", []);
      form.setValue("availableAdditionalServices", []);
      form.setValue("addedAdditionalServices", []);
      form.setValue("addedAditionalFees", []);
      form.setValue("addedServiceRules", []);
      form.setValue("addedExtraSurchargeRules", []);
      // form.setValue("occasions", []);
      form.setValue("isByoCateringsAllowed", false);
      form.setValue("isByoBeveragesAllowed", false);
      form.setValue("addedByoCaterings", false);
      form.setValue("addedByoBeverages", false);
      form.setValue("subTotal", 0);
      form.setValue("addedSubTotal", 0);
      form.setValue("addedSubTotalCatering", 0);
      form.setValue("packagePrice", 0);

      // Get min/max values from all rules in one pass
      const { minCharter, maxCharter, minGuest, maxGuest, isEveningService } =
        vessel?.hourlyRateRules?.reduce(
          (acc, rule) => {
            return {
              minCharter: Math.min(acc.minCharter, rule.minCharter),
              maxCharter: Math.max(acc.maxCharter, rule.maxCharter),
              minGuest: Math.min(acc.minGuest, rule.minGuest),
              maxGuest: Math.max(acc.maxGuest, rule.maxGuest),
              isEveningService: rule.evening || false,
            };
          },
          { minCharter: 999, maxCharter: 0, minGuest: 999, maxGuest: 0, isEveningService: true }
        ) || { minCharter: 1, maxCharter: 999, minGuest: 1, maxGuest: 999, isEveningService: true };

      form.setValue("guestAmountMin", minGuest);
      form.setValue("guestAmount", minGuest);
      form.setValue("guestAmountMax", maxGuest);
      form.setValue("charterDuration", minCharter);
      form.setValue("charterDurationMin", minCharter);
      form.setValue("charterDurationMax", maxCharter);
      form.setValue("isEveningService", isEveningService);
    }

    // Check if charterDate falls within any otherEvents and set addedEvents
    if (charterDate && otherEvents?.length) {
      const charterDateObj = parse(charterDate, "yyyy-MM-dd", new Date());

      const matchedEvent = otherEvents.find((event) => {
        if (!event.datetimes?.length) return false;

        return event.datetimes.some((dt) => {
          const eventStartDate = new Date(dt.startDate);
          eventStartDate.setHours(0, 0, 0, 0);

          const eventEndDate = new Date(dt.endDate);
          eventEndDate.setHours(23, 59, 59, 999);

          return charterDateObj >= eventStartDate && charterDateObj <= eventEndDate;
        });
      });

      if (matchedEvent) {
        form.setValue("addedEvents", [matchedEvent]);
      } else {
        form.setValue("addedEvents", []);
      }
    }

    if (promotions?.length && charterDate) {
      const hourlyRateFound = addedVesselServices?.find(
        (service) => service.serviceName === "Hourly Rate"
      );
      if (hourlyRateFound) {
        hourlyRateFound.promotion = promotions[0];
        Object.assign(hourlyRateFound, withCashier(hourlyRateFound));
      } else {
        const newHourlyRate = withCashier({
          id: -1,
          serviceName: "Hourly Rate",
          description: buildFriendlyDays(
            matchedHourlyRateRule?.days || "",
            matchedHourlyRateRule?.months || ""
          ),
          price: 0,
          priceType: "pricePerHour",
          promotion: promotions[0],
          guestAmount: 1,
          duration: 1,
          quantity: 1,
        });
        addedVesselServices.push(newHourlyRate);
      }
      form.setValue("addedVesselServices", [...(addedVesselServices as any)]);
    } else if (charterDate) {
      const hourlyRateFound = addedVesselServices?.find(
        (service) => service.serviceName === "Hourly Rate"
      );
      if (hourlyRateFound) {
        hourlyRateFound.promotion = undefined;
        Object.assign(hourlyRateFound, withCashier(hourlyRateFound));
      }
    }
  }, [charterDate]);

  // Charter Type
  useEffect(() => {
    if (isLocalUpdateMode) return;
    // FOR PRIVATE CHARTER ONLY
    if (selectedCharterType === "PRI") {
      // form.setValue("occasions", events);
      form.setValue("preferredWharfs", wharves || []);
      form.setValue("additionalPickupWharfs", wharves || []);
      form.setValue("additionalDropoffWharfs", wharves || []);
    }
    // FOR BOTH PACKAGES & TICKETS

    if (selectedCharterType !== "PRI" && selectedPackage) {
      form.setValue("packagePrice", 0);
      form.setValue("preferredPickupWharfId", selectedPackage?.pickupWharf?.id || "");
      form.setValue(
        "preferredPickupWharf",
        wharves.find((w: any) => w.id === selectedPackage?.pickupWharf?.id)?.displayName as any
      );
      form.setValue("preferredDropOffWharfId", selectedPackage?.dropoffWharf?.id || "");
      form.setValue(
        "preferredDropOffWharf",
        wharves.find((w: any) => w.id === selectedPackage?.dropoffWharf?.id)?.displayName as any
      );
      form.setValue(
        "additionalPickupWharfs",
        selectedPackage?.wharfs
          ?.filter((w: any) => w.type === "PICKUP")
          ?.map((w: any) => w.wharf ?? w) || []
      );

      form.setValue(
        "additionalDropoffWharfs",
        selectedPackage?.wharfs
          ?.filter((w: any) => w.type === "DROPOFF")
          ?.map((w: any) => w.wharf ?? w) || []
      );
      // form.setValue("occasions", occasions);
      form.setValue("vesselServices", selectedPackage.services || []);
      // form.setValue(
      //   "caterings",
      //   selectedPackage.caterings.map((c: any) => c.cateringMenu)
      // );
      // form.setValue(
      //   "beverages",
      //   selectedPackage.beverages.map((b: any) => b.beverageMenu)
      // );

      form.setValue(
        "caterings",
        selectedPackage.caterings.map((c: any) => {
          const parsed = JSON.parse(c.itemSelected || "{}");
          const selectedItems = parsed.items || {};

          const menuItems = c.cateringMenu.menuItems
            .filter((menuItem: any) => selectedItems[menuItem.uuid])
            .map((menuItem: any) => {
              const selectedData = selectedItems[menuItem.uuid] || {};
              const selectedKeys: string[] = selectedData.selectedKeys ?? [];
              const quantity: number = selectedData.quantity ?? 1;

              return {
                ...menuItem,
                price: 0,
                quantity,
                subItems: menuItem.subItems?.map((sub: any) => ({
                  ...sub,
                  subCateringMenu: {
                    ...sub.subCateringMenu,
                    menuItems: sub.subCateringMenu.menuItems.filter((subItem: any) =>
                      selectedKeys.some((key) => key.includes(subItem.uuid))
                    ),
                  },
                })),
              };
            });

          const totalQty = menuItems.reduce((s: number, mi: any) => s + (mi.quantity ?? 1), 0);

          return {
            ...c.cateringMenu,
            menuItems,
            quantity: totalQty,
            deliveryFee: 0,
          };
        })
      );

      form.setValue(
        "beverages",
        selectedPackage.beverages.map((b: any) => {
          const parsed = JSON.parse(b.itemSelected || "{}");
          const selectedItems = parsed.items || {};

          const menuItems = b.beverageMenu.menuItems
            .filter((item: any) => selectedItems[item.id])
            .map((item: any) => {
              const selectedData = selectedItems[item.id] || {};
              const quantity: number = selectedData.quantity ?? 0;

              return {
                ...item,
                quantity,
                duration: charterDuration,
                price: 0,
              };
            });

          const totalQty = menuItems.reduce((sum: number, mi: any) => sum + (mi.quantity ?? 0), 0);

          return {
            ...b.beverageMenu,
            menuItems,
            quantity: totalQty,
          };
        })
      );
      // Set all additionalServices extra.price to 0
      const additionalServicesWithZeroPrice = (selectedPackage.additionalServices || []).map(
        (service: any) => ({
          ...service,
          extra: {
            ...service.extra,
            price: 0,
          },
        })
      );
      form.setValue("additionalServices", additionalServicesWithZeroPrice);
      // form.setValue("others", selectedPackage.others || []);
      //other
      // const otherPackages =
      //   vessel?.additionalFees
      //     ?.filter((fee) => fee.required === true)
      //     .map((fee) => ({
      //       id: String(fee.id),
      //       name: fee.type?.value ?? "",
      //       quantity: 1,
      //       price: fee.price ?? 0,
      //       description: fee.description || "",
      //     })) ?? [];

      // form.setValue("others", otherPackages || []);
      if (selectedCharterType === "TIC") {
        form.setValue(
          "subTotal",
          (selectedPackage.price || 0) * (form.getValues("guestAmount") || 1)
        );
      } else {
        if (selectedPackage?.allowAdditionalGuest) {
          const basePrice = selectedPackage?.price || 0;
          const maxGuests = selectedPackage?.maximumNoOfGuest || 0;
          const additionalPrice = selectedPackage?.additionalGuestPrice || 0;
          const guestAmount = form.getValues("guestAmount") || 1;

          let total = basePrice;

          if (Number(guestAmount) > maxGuests) {
            total += (Number(guestAmount) - maxGuests) * additionalPrice;
          }

          form.setValue("subTotal", total);
        } else {
          form.setValue("subTotal", selectedPackage?.price || 0);
        }
      }
      form.setValue("isEveningService", selectedPackage?.evening || true);

      if (selectedCharterType && currentEventPackageID) {
        const isValidPackage = selectedPackages?.some((pkg) => pkg.uuid === currentEventPackageID);
        if (!isValidPackage) {
          form.setValue("eventPackageID", "");
        }
      }

      // Auto-set eventPackageID when there's only one package
      // if (selectedPackages?.length === 1 && !currentEventPackageID && charterDate) {
      //   form.setValue("eventPackageID", selectedPackages[0].id.toString());
      // }
    }

    // // FOR ALL CHARTER TYPES
    form.setValue("isByoCateringsAllowed", vessel?.foodAndBeverages?.byoBeveragesAllowed);
    form.setValue("isByoBeveragesAllowed", vessel?.foodAndBeverages?.byoBeveragesAllowed);
  }, [selectedCharterType, selectedPackage]);

  // Charter Package
  useEffect(() => {
    if (isLocalUpdateMode) return;

    if (currentEventPackageID) {
      form.setValue("guestAmount", 1);
      const charterDuration = selectedPackage.duration || 1;
      const endHour = (selectedPackage.startTime + charterDuration) % 24;
      if (selectedCharterType === "TIC") {
        form.setValue(
          "subTotal",
          (selectedPackage.price || 0) * (form.getValues("guestAmount") || 1)
        );
      } else {
        form.setValue("subTotal", selectedPackage.price || 0);
      }
      // Only set charterTime if not in update mode or if it's empty
      if (!isUpdateMode || !form.getValues("charterTime")) {
        form.setValue("charterTime", "slot-0");
      }
      form.setValue("charterStartTime", `${selectedPackage.startTime}:00`);
      form.setValue("charterEndTime", `${endHour}:00`);
      form.setValue("charterDuration", charterDuration);
      form.setValue("charterDurationMin", charterDuration);
      form.setValue("charterDurationMax", charterDuration);
      form.setValue("guestAmountMax", selectedPackage.maximumNoOfGuest);
      form.setValue("guestAmountMin", 1);
      form.setValue(
        "beverages",
        selectedPackage.beverages.map((b: any) => {
          const parsed = JSON.parse(b.itemSelected || "{}");
          const selectedItems = parsed.items || {};

          const menuItems = b.beverageMenu.menuItems
            .filter((item: any) => selectedItems[item.id])
            .map((item: any) => {
              const selectedData = selectedItems[item.id] || {};
              const quantity: number = selectedData.quantity ?? 0;

              return {
                ...item,
                quantity,
                duration: charterDuration,
                price: 0,
              };
            });

          const totalQty = menuItems.reduce((sum: number, mi: any) => sum + (mi.quantity ?? 0), 0);

          return {
            ...b.beverageMenu,
            menuItems,
            quantity: totalQty,
          };
        })
      );

      form.setValue(
        "caterings",
        selectedPackage.caterings.map((c: any) => {
          const parsed = JSON.parse(c.itemSelected || "{}");
          const selectedItems = parsed.items || {};

          const menuItems = c.cateringMenu.menuItems
            .filter((menuItem: any) => selectedItems[menuItem.uuid])
            .map((menuItem: any) => {
              const selectedData = selectedItems[menuItem.uuid] || {};
              const selectedKeys: string[] = selectedData.selectedKeys ?? [];
              const quantity: number = selectedData.quantity ?? 1;

              return {
                ...menuItem,
                price: 0,
                quantity,
                subItems: menuItem.subItems?.map((sub: any) => ({
                  ...sub,
                  isSelected: true,
                  subCateringMenu: {
                    ...sub.subCateringMenu,
                    isSelected: true,
                    menuItems: sub.subCateringMenu.menuItems
                      .filter((subItem: any) =>
                        selectedKeys.some((key) => key.includes(subItem.uuid))
                      )
                      .map((subItem: any) => ({
                        ...subItem,
                        isSelected: true,
                      })),
                  },
                })),
              };
            });

          const totalQty = menuItems.reduce((s: number, mi: any) => s + (mi.quantity ?? 1), 0);

          return {
            ...c.cateringMenu,
            menuItems,
            quantity: totalQty,
            deliveryFee: 0,
          };
        })
      );

      if (selectedPackage?.allowAdditionalGuest) {
        form.setValue("guestAmountMax", 999999);
      }

      //other
      const otherPackages =
        vessel?.additionalFees
          ?.filter((fee) => fee.required === true)
          .map((fee) => ({
            id: String(fee.id),
            name: fee.type?.value ?? "",
            quantity: 1,
            price: fee.price ?? 0,
            description: fee.description || "",
          })) ?? [];

      form.setValue("others", otherPackages || []);
    }

    if (selectedPackage?.wharfs?.length) {
      const addedPickupWharfs = (selectedPackage.wharfs as any[])
        .filter((w) => w.type === "PICKUP")
        .map((w) => ({
          id: w.wharf.id,
          time: w.Time ? numberToHours(w.Time, true) : "08:00 AM",
        }));

      const addedDropoffWharfs = (selectedPackage.wharfs as any[])
        .filter((w) => w.type === "DROPOFF")
        .map((w) => ({
          id: w.wharf.id,
          time: w.Time ? numberToHours(w.Time, true) : "08:00 AM",
        }));

      form.setValue("addedPickupWharfs", addedPickupWharfs);
      form.setValue("addedDropoffWharfs", addedDropoffWharfs);

      const pickupWharfs = (selectedPackage.wharfs as any[])
        .filter((w) => w.type === "PICKUP")
        .map((w) => ({
          id: w.wharf.id,
          displayName: w.wharf.displayName,
          lat: w.wharf.lat,
          lon: w.wharf.lon,
        }));

      const dropoffWharfs = (selectedPackage.wharfs as any[])
        .filter((w) => w.type === "DROPOFF")
        .map((w) => ({
          id: w.wharf.id,
          displayName: w.wharf.displayName,
          lat: w.wharf.lat,
          lon: w.wharf.lon,
        }));

      form.setValue("additionalPickupWharfs", pickupWharfs);
      form.setValue("additionalDropoffWharfs", dropoffWharfs);
    }
  }, [currentEventPackageID]);

  // Charter Duration // TODO: Remove this if not needed
  useEffect(() => {
    if (isLocalUpdateMode) return;

    const subscription = form.watch((value, { name }) => {
      if (name === "charterDuration" && value.otherStartTime && value.charterDuration) {
        // Trigger endTime update by calling onEndTimeChange
        const startTime = value.otherStartTime;
        const duration = value.charterDuration;

        // Parse startTime to get hours, minutes, period
        const timeMatch = startTime.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
        if (timeMatch) {
          const [, hours, minutes, period] = timeMatch;
          const hourNum = parseInt(hours);
          const isPM = period.toUpperCase() === "PM";

          // Convert to 24h
          let startHour24 = hourNum;
          if (isPM && hourNum !== 12) startHour24 += 12;
          if (!isPM && hourNum === 12) startHour24 = 0;

          // Calculate end time
          const endHour24 = startHour24 + duration;
          const adjustedEndHour = endHour24 > 23 ? endHour24 - 24 : endHour24;

          // Convert back to 12h format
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

          const endTimeString = `${endHour12}:${minutes.padStart(2, "0")} ${endPeriod}`;
          form.setValue("otherEndTime", endTimeString);
        }
      }
    });

    return () => subscription.unsubscribe();
  }, [form]);

  // Wharfs
  useEffect(() => {
    if (!selectedCharterType.includes("PRI") || isLocalUpdateMode) return;

    const addedVesselServices = form.getValues("addedVesselServices");
    const filteredAddedVesselServices = addedVesselServices?.filter(
      (service) =>
        !service?.ids?.includes("pickup-wharfs") &&
        !service?.ids?.includes("dropoff-wharfs") &&
        !service?.ids?.includes("preferred-wharfs") &&
        !service?.ids?.includes("additional-pickup-wharfs") &&
        !service?.ids?.includes("additional-dropoff-wharfs") &&
        !service?.ids?.includes("additional-wharfs")
    );
    const vesselWharfs = vessel?.wharf || [];

    const finalServices: any = [...(filteredAddedVesselServices || [])];

    // Handle Preferred Pickup Wharf
    let preferredPickupWharf: any = null;
    if (preferredPickupWharfId) {
      preferredPickupWharf = vesselWharfs.find((wharf) => {
        const wharfId = typeof wharf?.wharf === "string" ? wharf?.wharf : (wharf?.wharf as any)?.id;
        return Number(wharfId) === preferredPickupWharfId;
      });
    }

    // Handle Preferred Dropoff Wharf
    let preferredDropoffWharf: any = null;
    if (preferredDropOffWharfId) {
      preferredDropoffWharf = vesselWharfs.find((wharf) => {
        const wharfId = typeof wharf?.wharf === "string" ? wharf?.wharf : (wharf?.wharf as any)?.id;
        return Number(wharfId) === preferredDropOffWharfId;
      });
    }

    // Check if preferred pickup and dropoff are the same wharf
    const isSamePreferredWharf =
      preferredPickupWharf &&
      preferredDropoffWharf &&
      preferredPickupWharf.id === preferredDropoffWharf.id;

    if (isSamePreferredWharf) {
      // Combine pickup and dropoff for same preferred wharf
      const combinedPreferredWharf = {
        id: preferredPickupWharf.id,
        ids: "preferred-wharfs_" + preferredPickupWharf.id,
        serviceName: "Wharf Fee",
        description: "Preferred pickup & dropoff by " + preferredPickupWharf.wharf?.displayName,
        price: preferredPickupWharf.price,
        priceType: "flatPriceService",
        quantity: 2, // 1 for pickup + 1 for dropoff
        minQuantity: 2,
        subTotal: preferredPickupWharf.price * 2,
        isAllowedEdit: false,
        isRequired: true,
        order: 2,
      };
      finalServices.push(combinedPreferredWharf);
    } else {
      // Add separate preferred wharf services if they exist
      if (preferredPickupWharf) {
        const pickupWharfService = {
          id: preferredPickupWharf.id,
          ids: "pickup-wharfs_" + preferredPickupWharf.id,
          serviceName: "Wharf Fee",
          description: "Preferred pickup by " + preferredPickupWharf.wharf?.displayName,
          price: preferredPickupWharf.price,
          priceType: "flatPriceService",
          quantity: 1,
          minQuantity: 1,
          subTotal: preferredPickupWharf.price,
          isAllowedEdit: false,
          isRequired: true,
          order: 3,
        };
        finalServices.push(pickupWharfService);
      }

      if (preferredDropoffWharf) {
        const dropoffWharfService = {
          id: preferredDropoffWharf.id,
          ids: "dropoff-wharfs_" + preferredDropoffWharf.id,
          serviceName: "Wharf Fee",
          description: "Preferred dropoff by " + preferredDropoffWharf.wharf?.displayName,
          price: preferredDropoffWharf.price,
          priceType: "flatPriceService",
          quantity: 1,
          minQuantity: 1,
          subTotal: preferredDropoffWharf.price,
          isAllowedEdit: false,
          isRequired: true,
          order: 4,
        };
        finalServices.push(dropoffWharfService);
      }
    }

    // Handle Additional Pickup Wharfs
    const addedPickupWharfs = form.getValues("addedPickupWharfs");
    const addedDropoffWharfs = form.getValues("addedDropoffWharfs");

    // Create a map to group wharfs by ID
    const wharfMap = new Map();

    // Process pickup wharfs
    if (addedPickupWharfs?.length) {
      addedPickupWharfs.forEach((wharf) => {
        const foundWharf: any = vesselWharfs.find((vesselWharf) => {
          const wharfId =
            typeof vesselWharf?.wharf === "string"
              ? vesselWharf?.wharf
              : (vesselWharf?.wharf as any)?.id;
          return Number(wharfId) === wharf.id;
        });
        if (foundWharf) {
          if (!wharfMap.has(foundWharf.id)) {
            wharfMap.set(foundWharf.id, {
              wharf: foundWharf,
              hasPickup: true,
              hasDropoff: false,
              pickupCount: 1,
              dropoffCount: 0,
            });
          } else {
            const existing = wharfMap.get(foundWharf.id);
            existing.hasPickup = true;
            existing.pickupCount += 1;
          }
        }
      });
    }

    // Process dropoff wharfs
    if (addedDropoffWharfs?.length) {
      addedDropoffWharfs.forEach((wharf) => {
        const foundWharf: any = vesselWharfs.find((vesselWharf) => {
          const wharfId =
            typeof vesselWharf?.wharf === "string"
              ? vesselWharf?.wharf
              : (vesselWharf?.wharf as any)?.id;
          return Number(wharfId) === wharf.id;
        });
        if (foundWharf) {
          if (!wharfMap.has(foundWharf.id)) {
            wharfMap.set(foundWharf.id, {
              wharf: foundWharf,
              hasPickup: false,
              hasDropoff: true,
              pickupCount: 0,
              dropoffCount: 1,
            });
          } else {
            const existing = wharfMap.get(foundWharf.id);
            existing.hasDropoff = true;
            existing.dropoffCount += 1;
          }
        }
      });
    }

    // Create services based on wharf map
    wharfMap.forEach((wharfInfo, wharfId) => {
      const { wharf, hasPickup, hasDropoff, pickupCount, dropoffCount } = wharfInfo;

      if (hasPickup && hasDropoff) {
        // Combine pickup and dropoff for same wharf
        const combinedAdditionalWharf = {
          id: wharfId,
          ids: "additional-wharfs_" + wharfId,
          serviceName: "Wharf Fee",
          description: "Additional pickup & dropoff by " + wharf.wharf?.displayName,
          price: wharf.price,
          priceType: "flatPriceService",
          quantity: pickupCount + dropoffCount,
          minQuantity: pickupCount + dropoffCount,
          subTotal: wharf.price * (pickupCount + dropoffCount),
          isAllowedEdit: false,
          isRequired: true,
          order: 5,
        };
        finalServices.push(combinedAdditionalWharf);
      } else if (hasPickup) {
        // Only pickup wharf
        const pickupWharfService = {
          id: wharfId,
          ids: "additional-pickup-wharfs_" + wharfId,
          serviceName: "Wharf Fee",
          description: "Additional pickup by " + wharf.wharf?.displayName,
          price: wharf.price,
          priceType: "flatPriceService",
          quantity: pickupCount,
          minQuantity: pickupCount,
          subTotal: wharf.price * pickupCount,
          isAllowedEdit: false,
          isRequired: true,
          order: 6,
        };
        finalServices.push(pickupWharfService);
      } else if (hasDropoff) {
        // Only dropoff wharf
        const dropoffWharfService = {
          id: wharfId,
          ids: "additional-dropoff-wharfs_" + wharfId,
          serviceName: "Wharf Fee",
          description: "Additional dropoff by " + wharf.wharf?.displayName,
          price: wharf.price,
          priceType: "flatPriceService",
          quantity: dropoffCount,
          minQuantity: dropoffCount,
          subTotal: wharf.price * dropoffCount,
          isAllowedEdit: false,
          isRequired: true,
          order: 7,
        };
        finalServices.push(dropoffWharfService);
      }
    });
    form.setValue("addedVesselServices", finalServices);
  }, [
    preferredPickupWharfId,
    preferredDropOffWharfId,
    addedPickupWharfs,
    addedDropoffWharfs,
    selectedCharterType,
  ]);

  // Catering Chefs & Catering Staffs of Other Table
  useEffect(() => {
    if (!selectedCharterType.includes("PRI") || isLocalUpdateMode) return;
    const otherServices =
      addedOthers?.filter(
        (o) =>
          !o.serviceName?.includes("Catering Staff") && !o.serviceName?.includes("Catering Chef")
      ) || [];

    const cateringStaffs =
      addedOthers?.filter((o) => o.serviceName?.includes("Catering Staff")) || [];
    const cateringChefs =
      addedOthers?.filter((o) => o.serviceName?.includes("Catering Chef")) || [];

    addedCaterings?.forEach((catering) => {
      // Catering Staffs
      if (catering.staff && catering.staff.isActive) {
        // Find staff rate rules based on service key
        const found = cateringStaffs?.find((o) => o.name === catering.menuName);
        if (!found) {
          const newCateringStaff = withCashier({
            id: `${catering.id}-${catering.menuItem.id}`,
            name: catering.menuName,
            serviceName: "Catering Staff",
            description: `Catering staff(s) required for ${catering.menuName} menu`,
            quantity: 1,
            duration: charterDuration,
            price: catering.staffPrice || 0,
            priceType: "perHour",
          });

          cateringStaffs.push(newCateringStaff);
        }
      } else {
        const found = cateringStaffs?.find((o) => o.name === catering.menuName);
        if (found) {
          cateringStaffs.splice(cateringStaffs.indexOf(found), 1);
        }
      }
      // End Catering Staffs

      // Catering Chefs
      let _chefQuantity = 0;
      if (catering.chefRequired && catering.chefPrice) {
        const found: any = cateringChefs?.find((o) => o.name === catering.menuName);

        const quantity = guestAmount;
        if (quantity >= (catering?.requireOneChef || 0)) {
          _chefQuantity = 1;
        }
        if (quantity >= (catering?.requireTwoChef || 0)) {
          _chefQuantity = 2;
        }
        if (!found && _chefQuantity > 0) {
          const newCateringChef = withCashier({
            id: `${catering.id}-${catering.menuItem.id}`,
            name: catering.menuName,
            serviceName: "Catering Chef",
            description: `${_chefQuantity} chef(s) required for ${catering.menuName} menu`,
            quantity: _chefQuantity,
            duration: charterDuration,
            price: catering.chefPrice.price || 0,
            priceType: "perGuestxDuration__chef",
          });
          cateringChefs.push(newCateringChef);
        } else if (found && _chefQuantity > 0) {
          found.description = `${_chefQuantity} chef(s) required for ${catering.menuName} menu`;
          found.quantity = _chefQuantity;
          found.price = catering.chefPrice.price || 0;
          found.duration = charterDuration;
          Object.assign(found, withCashier(found));
        }
      } else {
        const found = cateringChefs?.find((o) => o.name === catering.menuName);
        if (found) {
          cateringChefs.splice(cateringChefs.indexOf(found), 1);
        }
      }
      // End Catering Chefs
    });

    // kiểm tra lại list cateringStaffs, nếu có item nào ko nằm trong addedCaterings thì xóa
    cateringStaffs.forEach((staff) => {
      if (!addedCaterings?.find((catering) => catering.menuName === staff.name)) {
        cateringStaffs.splice(cateringStaffs.indexOf(staff), 1);
      }
    });

    cateringStaffs.forEach((staff) => {
      staff.duration = charterDuration;
    });

    // kiểm tra lại list cateringChefs, nếu có item nào ko nằm trong addedCaterings thì xóa
    cateringChefs.forEach((chef) => {
      if (!addedCaterings?.find((catering) => catering.menuName === chef.name)) {
        cateringChefs.splice(cateringChefs.indexOf(chef), 1);
      }
    });
    cateringChefs.forEach((chef) => {
      chef.duration = charterDuration;
    });

    // kiểm tra lại list cateringChefs, nếu có item nào ko nằm trong availableCaterings thì xóa
    cateringChefs.forEach((chef) => {
      if (
        !availableCaterings?.find(
          (catering) =>
            catering.menuName === chef.name && catering.chefRequired && catering.chefPrice
        )
      ) {
        cateringChefs.splice(cateringChefs.indexOf(chef), 1);
      }
    });

    cateringChefs.forEach((chef) => {
      chef.duration = charterDuration;
    });

    setTimeout(() => {
      form.setValue("addedOthers", [...cateringStaffs, ...cateringChefs, ...otherServices]);
    }, 500);
  }, [availableCaterings, addedCaterings, selectedCharterType, guestAmount, charterDuration]);

  // Occasion & New Price
  useEffect(() => {
    if (isLocalUpdateMode) return;

    if (occasionId && selectedCharterType.includes("PRI")) {
      // === NEW LOGIC ===
      const currentAddedVesselServices: ZAddedService[] = [...addedVesselServices];
      let isVesselUpdated = false;
      const _baseStaffRule = vessel?.staffRateRules?.find((rule) => {
        return rule.type.key === "WAIT_STAFF";
      });

      const extraSurchargeRules = vessel?.extraSurchargeRules;
      currentAddedVesselServices?.forEach((service) => {
        // Hourly Rate
        if (service.serviceName === "Hourly Rate") {
          const hourlyRateRuleEvent = vessel?.serviceRules?.find((rule) => {
            const isKeyMatched = rule.service.key === "HOURLY_RATE";
            const isEventMatched = rule.event?.id === occasionId || rule.event.id === occasionId;
            const isDurationMatched =
              charterDuration >= (rule.minHour || 0) && charterDuration <= (rule.maxHour || 999);
            const isGuestAmountMatched =
              guestAmount >= (rule.minGuest || 0) && guestAmount <= (rule.maxGuest || 999);
            return isKeyMatched && isEventMatched && isDurationMatched && isGuestAmountMatched;
          });

          if (hourlyRateRuleEvent) {
            const newPrice = hourlyRateRuleEvent.amountInNumber || 0;
            if (service.newPrice !== newPrice) {
              service.newPrice = newPrice;
              service.newPriceType = hourlyRateRuleEvent.surchargeModel.value;
              Object.assign(service, withCashier(service));
              isVesselUpdated = true;
            }
          } else if (service.newPrice) {
            service.newPrice = 0;
            service.newPriceType = "";
            Object.assign(service, withCashier(service));
            isVesselUpdated = true;
          }
        }

        // Extra Services
        if (service.serviceType?.includes("extra-service")) {
          const extraSurchargeFound = extraSurchargeRules?.find((rule) => {
            const isEventMatched =
              rule.allowed && rule.service.id === service.extraId && rule.event?.id === occasionId;
            const isAgeMatched = age >= (rule.minAge || 0) && age <= (rule.maxAge || 999);
            return isEventMatched && isAgeMatched;
          });
          if (extraSurchargeFound) {
            service.newPrice = extraSurchargeFound.amount;
            service.newPriceType = extraSurchargeFound.surchargeModel.key;
            Object.assign(service, withCashier(service));
            isVesselUpdated = true;
          } else {
            if (service.newPrice) {
              service.newPrice = 0;
              service.newPriceType = "";
              Object.assign(service, withCashier(service));
              isVesselUpdated = true;
            }
          }
        }

        // Wait Staff & Security
        if (service.serviceType?.includes("staff-rate-rules")) {
          const staffRateFound = vessel?.serviceRules?.find((rule) => {
            const isEventMatched = rule.event?.id === occasionId || rule.event.id === occasionId;
            const isServiceRuleMatched = service.serviceName === rule.service.name;
            const isDurationMatched =
              charterDuration >= (rule.minHour || 0) && charterDuration <= (rule.maxHour || 999);
            const isGuestAmountMatched =
              guestAmount >= (rule.minGuest || 0) && guestAmount <= (rule.maxGuest || 999);
            const isAgeMatched = age >= (rule.minAge || 0) && age <= (rule.maxAge || 999);
            return (
              isEventMatched &&
              isServiceRuleMatched &&
              isDurationMatched &&
              isGuestAmountMatched &&
              isAgeMatched
            );
          });

          if (staffRateFound) {
            service.newPriceType = staffRateFound.surchargeModel.value + "-perStaff";
            service.newPrice = staffRateFound.amountInNumber;
            service.newPriceByText =
              staffRateFound.amountInNumber + ` per ${_baseStaffRule?.time || 0} hours`;
            service.duration = charterDuration;
            service.subTotal = calculateSubTotal(service);
            Object.assign(service, withCashier(service));
            isVesselUpdated = true;
          } else {
            if (service.newPrice) {
              service.newPrice = 0;
              service.newPriceByText = ``;
              service.newPriceType = "";
              Object.assign(service, withCashier(service));
              isVesselUpdated = true;
            }
          }
        }
      });

      if (isVesselUpdated) {
        form.setValue("addedVesselServices", currentAddedVesselServices);
      }

      const currentAvailableVesselServices: ZAvailableService[] = [
        ...(availableVesselServices || []),
      ];
      let isAvailableVesselUpdated = false;
      currentAvailableVesselServices?.forEach((service: any) => {
        // Hourly Rate
        if (service.serviceName === "Hourly Rate") {
          const hourlyRateRuleEvent = vessel?.serviceRules?.find((rule) => {
            const isKeyMatched = rule.service.key === "HOURLY_RATE";
            const isEventMatched = rule.event?.id === occasionId || rule.event.id === occasionId;
            const isDurationMatched =
              charterDuration >= (rule.minHour || 0) && charterDuration <= (rule.maxHour || 999);
            const isGuestAmountMatched =
              guestAmount >= (rule.minGuest || 0) && guestAmount <= (rule.maxGuest || 999);
            const isAgeMatched = age >= (rule.minAge || 0) && age <= (rule.maxAge || 999);
            return (
              isKeyMatched &&
              isEventMatched &&
              isDurationMatched &&
              isGuestAmountMatched &&
              isAgeMatched
            );
          });
          if (hourlyRateRuleEvent) {
            service.newPrice = hourlyRateRuleEvent.amountInNumber || 0;
            Object.assign(service, withCashier(service));
            isAvailableVesselUpdated = true;
          } else {
            if (service.newPrice) {
              service.newPrice = 0;
              Object.assign(service, withCashier(service));
              isAvailableVesselUpdated = true;
            }
          }
        }

        // Extra Services
        if (service.serviceType?.includes("extra-service")) {
          const extraSurchargeFound = extraSurchargeRules?.find((rule) => {
            const isEventMatched =
              rule.allowed && rule.service.id === service.extraId && rule.event?.id === occasionId;
            const isAgeMatched = age >= (rule.minAge || 0) && age <= (rule.maxAge || 999);
            return isEventMatched && isAgeMatched;
          });
          if (extraSurchargeFound) {
            service.newPrice = extraSurchargeFound.amount;
            service.newPriceType = extraSurchargeFound.surchargeModel.key;
            Object.assign(service, withCashier(service));
            isAvailableVesselUpdated = true;
          } else {
            if (service.newPrice) {
              service.newPrice = 0;
              service.newPriceType = "";
              Object.assign(service, withCashier(service));
              isAvailableVesselUpdated = true;
            }
          }
        }

        // Staff Rate Rules
        if (service.serviceType?.includes("staff-rate-rules")) {
          const staffRateFound = vessel?.serviceRules?.find((rule) => {
            const isEventMatched = rule.event?.id === occasionId || rule.event.id === occasionId;
            const isServiceRuleMatched = service.serviceName === rule.service.name;
            const isDurationMatched =
              charterDuration >= (rule.minHour || 0) && charterDuration <= (rule.maxHour || 999);
            const isGuestAmountMatched =
              guestAmount >= (rule.minGuest || 0) && guestAmount <= (rule.maxGuest || 999);
            const isAgeMatched = age >= (rule.minAge || 0) && age <= (rule.maxAge || 999);
            return (
              isEventMatched &&
              isServiceRuleMatched &&
              isDurationMatched &&
              isGuestAmountMatched &&
              isAgeMatched
            );
          });
          if (staffRateFound) {
            service.priceType = staffRateFound.surchargeModel.value + "-perStaff";
            service.newPrice = staffRateFound.amountInNumber;
            service.newPriceByText = staffRateFound.amountInNumber + ` per ${service.time} hours`;
            Object.assign(service, withCashier(service));
            isAvailableVesselUpdated = true;
          } else {
            if (service.newPrice) {
              service.newPrice = 0;
              service.newPriceType = "";
              service.newPriceByText = "";
              Object.assign(service, withCashier(service));
              isAvailableVesselUpdated = true;
            }
          }
        }
      });

      if (isAvailableVesselUpdated) {
        form.setValue("availableVesselServices", currentAvailableVesselServices);
      }

      // Added Caterings
      const currentAddedCaterings: ZFabService[] = [...(addedCaterings || [])];
      let isCateringUpdated = false;
      currentAddedCaterings?.forEach((catering: ZAddedService) => {
        const cateringSurchargeFound = vessel?.fabSurchargeRules?.find((rule) => {
          const isAllowed = rule.allowed;
          const isServiceMatched = rule.service.key === "CATERING_SERVICE";
          const isEventMatched = rule.event?.id === occasionId;
          const isAgeMatched = age >= (rule.minAge || 0) && age <= (rule.maxAge || 999);
          return isAllowed && isServiceMatched && isEventMatched && isAgeMatched;
        });
        if (cateringSurchargeFound) {
          catering.newPrice = cateringSurchargeFound.amount;
          catering.newPriceType = cateringSurchargeFound.surchargeModel.key; // ONLY PERCENTAGE
          Object.assign(catering, withCashier(catering));
          isCateringUpdated = true;
        } else {
          if (catering.newPrice) {
            catering.newPrice = 0;
            catering.newPriceType = "";
            Object.assign(catering, withCashier(catering));
            isCateringUpdated = true;
          }
        }
      });

      if (isCateringUpdated) {
        form.setValue("addedCaterings", currentAddedCaterings);
      }

      // Available Caterings
      const currentAvailableCaterings: ZFabService[] = [...(availableCaterings || [])];
      let isAvailableCateringUpdated = false;
      currentAvailableCaterings?.forEach((catering: any) => {
        const cateringSurchargeFound = vessel?.fabSurchargeRules?.find((rule) => {
          const isServiceMatched = rule.service.key === "CATERING_SERVICE";
          const isEventMatched = rule.event?.id === occasionId;

          if (!rule.allowed || !isServiceMatched || !isEventMatched) return false;

          if (rule.event?.name === "Birthday") {
            const isAgeMatched = age >= (rule.minAge || 0) && age <= (rule.maxAge || 0);
            return isAgeMatched;
          }

          return true;
        });
        if (cateringSurchargeFound) {
          catering.newPrice = cateringSurchargeFound.amount;
          catering.newPriceType = cateringSurchargeFound.surchargeModel.key;
          Object.assign(catering, withCashier(catering));
          isAvailableCateringUpdated = true;
        } else {
          if (catering.newPrice) {
            catering.newPrice = 0;
            catering.newPriceType = "";
            Object.assign(catering, withCashier(catering));
            isAvailableCateringUpdated = true;
          }
        }
      });

      if (isAvailableCateringUpdated) {
        form.setValue("availableCaterings", currentAvailableCaterings);
      }

      // Added Beverages
      const currentAddedBeverages: ZFabService[] = [...(addedBeverages || [])];
      let isBeverageUpdated = false;
      currentAddedBeverages?.forEach((beverage: ZAddedService) => {
        const beverageSurchargeFound = vessel?.fabSurchargeRules?.find((rule) => {
          const isAllowed = rule.allowed;
          const isServiceMatched = rule.service.key === "BEVERAGE_SERVICE";
          const isEventMatched = rule.event?.id === occasionId;
          const isAgeMatched = age >= (rule.minAge || 0) && age <= (rule.maxAge || 999);
          return isAllowed && isServiceMatched && isEventMatched && isAgeMatched;
        });

        if (beverageSurchargeFound) {
          beverage.newPrice = beverageSurchargeFound.amount;
          beverage.newPriceType = beverageSurchargeFound.surchargeModel.key;
          Object.assign(beverage, withCashier(beverage));
          isBeverageUpdated = true;
        } else {
          if (beverage.newPrice) {
            beverage.newPrice = 0;
            beverage.newPriceType = "";
            Object.assign(beverage, withCashier(beverage));
            isBeverageUpdated = true;
          }
        }
      });

      if (isBeverageUpdated) {
        form.setValue("addedBeverages", currentAddedBeverages);
      }

      // Available Beverages
      const currentAvailableBeverages: ZFabService[] = [...(availableBeverages || [])];
      let isAvailableBeverageUpdated = false;
      currentAvailableBeverages?.forEach((beverage: any) => {
        const beverageSurchargeFound = vessel?.fabSurchargeRules?.find((rule) => {
          const isAllowed = rule.allowed;
          const isServiceMatched = rule.service.key === "BEVERAGE_SERVICE";
          const isEventMatched = rule.event?.id === occasionId;
          const isAgeMatched = age >= (rule.minAge || 0) && age <= (rule.maxAge || 999);
          return isAllowed && isServiceMatched && isEventMatched && isAgeMatched;
        });
        if (beverageSurchargeFound) {
          beverage.newPrice = beverageSurchargeFound.amount;
          beverage.newPriceType = beverageSurchargeFound.surchargeModel.key;
          Object.assign(beverage, withCashier(beverage));
          isAvailableBeverageUpdated = true;
        } else {
          if (beverage.newPrice) {
            beverage.newPrice = 0;
            beverage.newPriceType = "";
            Object.assign(beverage, withCashier(beverage));
            isAvailableBeverageUpdated = true;
          }
        }
      });

      if (isAvailableBeverageUpdated) {
        form.setValue("availableBeverages", currentAvailableBeverages);
      }

      // Added Additional Services
      const currentAddedAdditionalServices: ZAddedService[] = [...(addedAdditionalServices || [])];
      let isAdditionalServicesUpdated = false;
      currentAddedAdditionalServices?.forEach((extra) => {
        const extraSurchargeFound = vessel?.extraSurchargeRules?.find((rule) => {
          const isAllowed = rule.allowed;
          const isServiceMatched = rule?.service?.id === extra?.extraId;
          const isEventMatched = rule.event?.id === occasionId;

          const isAgeMatched = age >= (rule.minAge || 0) && age <= (rule.maxAge || 999);

          return isAllowed && isServiceMatched && isEventMatched && isAgeMatched;
        });

        if (extraSurchargeFound) {
          extra.newPrice = extraSurchargeFound.amount;
          extra.newPriceType = extraSurchargeFound.surchargeModel.key;
          Object.assign(extra, withCashier(extra));
          isAdditionalServicesUpdated = true;
        } else {
          if (extra.newPrice) {
            extra.newPrice = 0;
            extra.newPriceType = "";
            Object.assign(extra, withCashier(extra));
            isAdditionalServicesUpdated = true;
          }
        }
      });

      if (isAdditionalServicesUpdated) {
        form.setValue("addedAdditionalServices", currentAddedAdditionalServices);
      }

      // Available Additional Services
      const currentAvailableAdditionalServices: ZAvailableService[] = [
        ...(availableAdditionalServices || []),
      ];
      let isAvailableAdditionalServicesUpdated = false;
      currentAvailableAdditionalServices?.forEach((extra: any) => {
        const extraSurchargeFound = vessel?.extraSurchargeRules?.find((rule) => {
          const isAllowed = rule.allowed;
          const isServiceMatched = rule.service.id === extra.id;
          const isEventMatched = rule.event?.id === occasionId;

          const isAgeMatched = age >= (rule.minAge || 0) && age <= (rule.maxAge || 999);

          return isAllowed && isServiceMatched && isEventMatched && isAgeMatched;
        });

        if (extraSurchargeFound) {
          extra.newPrice = extraSurchargeFound.amount;
          extra.newPriceType = extraSurchargeFound.surchargeModel.key;
          Object.assign(extra, withCashier(extra));
          isAvailableAdditionalServicesUpdated = true;
        } else {
          if (extra.newPrice) {
            extra.newPrice = 0;
            extra.newPriceType = "";
            Object.assign(extra, withCashier(extra));
            isAvailableAdditionalServicesUpdated = true;
          }
        }
      });

      if (isAvailableAdditionalServicesUpdated) {
        form.setValue("availableAdditionalServices", currentAvailableAdditionalServices);
      }

      // Added Other Services ( Byo )
      const currentAddedOtherServices: ZAddedService[] = [...(addedOthers || [])];
      let isOtherServicesUpdated = false;
      currentAddedOtherServices?.forEach((other) => {
        if (other.serviceName?.includes("BYO Catering")) {
          const byoCateringFound = vessel?.fabSurchargeRules?.find((rule) => {
            const isAllowed = rule.allowed;
            const isServiceMatched = rule.service.key === "BYO_CATERING";
            const isEventMatched = rule.event?.id === occasionId;
            return isAllowed && isServiceMatched && isEventMatched;
          });

          if (byoCateringFound) {
            other.newPrice = byoCateringFound.amount;
            other.newPriceType = byoCateringFound.surchargeModel.key;
            Object.assign(other, withCashier(other));
            isOtherServicesUpdated = true;
          } else if (other.newPrice) {
            other.newPrice = 0;
            other.newPriceType = "";
            Object.assign(other, withCashier(other));
            isOtherServicesUpdated = true;
          }
        }
      });

      if (isOtherServicesUpdated) {
        form.setValue("addedOthers", currentAddedOtherServices);
      }
    }
  }, [occasionId, selectedCharterType, charterDuration, guestAmount, age]);

  // Added Events & Event Price
  useEffect(() => {
    if (isLocalUpdateMode) return;

    if (selectedCharterType.includes("PRI")) {
      const addedEvent = addedEvents?.[0] || null;
      const currentAddedVesselServices: ZAddedService[] = [...addedVesselServices];
      let isVesselUpdated = false;
      const extraSurchargeRules = vessel?.extraSurchargeRules;

      currentAddedVesselServices?.forEach((service) => {
        // Hourly Rate
        if (service.serviceName === "Hourly Rate") {
          const hourlyRateRuleEvent = vessel?.serviceRules?.find((rule) => {
            const isKeyMatched = rule?.service?.key === "HOURLY_RATE";
            const isEventMatched =
              rule.event?.name === addedEvent?.name || rule.event?.id === addedEvent?.id;
            const isDurationMatched =
              charterDuration >= (rule.minHour || 0) && charterDuration <= (rule.maxHour || 999);
            const isGuestAmountMatched =
              guestAmount >= (rule.minGuest || 0) && guestAmount <= (rule.maxGuest || 999);
            return isKeyMatched && isEventMatched && isDurationMatched && isGuestAmountMatched;
          });

          if (hourlyRateRuleEvent) {
            const newEventPrice = hourlyRateRuleEvent.amountInNumber || 0;
            if (service.eventPrice !== newEventPrice) {
              service.eventPrice = newEventPrice;
              service.eventPriceType = hourlyRateRuleEvent.surchargeModel.value;
              Object.assign(service, withCashier(service));
              isVesselUpdated = true;
            }
          } else if (service.eventPrice) {
            service.eventPrice = 0;
            service.eventPriceType = "";
            Object.assign(service, withCashier(service));
            isVesselUpdated = true;
          }
        }

        // Extra Services
        if (service.serviceType?.includes("extra-service")) {
          const extraSurchargeFound = extraSurchargeRules?.find((rule) => {
            const isEventMatched =
              (rule.allowed &&
                rule.service.id === service.extraId &&
                rule.event?.id === addedEvent?.id) ||
              rule.event?.id === addedEvent?.id;

            const isAgeMatched = age >= (rule.minAge || 0) && age <= (rule.maxAge || 999);

            return isEventMatched && isAgeMatched;
          });

          if (extraSurchargeFound) {
            const newEventPrice = extraSurchargeFound.amount;
            const newEventPriceType = extraSurchargeFound.surchargeModel.key;
            const newSubTotal = calculateSubTotal({
              ...service,
              eventPrice: newEventPrice,
              eventPriceType: newEventPriceType,
            });

            if (
              service.eventPrice !== newEventPrice ||
              service.eventPriceType !== newEventPriceType ||
              service.subTotal !== newSubTotal
            ) {
              service.eventPrice = newEventPrice;
              service.eventPriceType = newEventPriceType;
              Object.assign(service, withCashier(service));
              isVesselUpdated = true;
            }
          } else if (service.eventPrice || service.eventPriceType) {
            service.eventPrice = 0;
            service.eventPriceType = "";
            Object.assign(service, withCashier(service));
            isVesselUpdated = true;
          }
        }

        // Wait Staff & Security
        if (service.serviceType?.includes("staff-rate-rules")) {
          const staffRateFound = vessel?.serviceRules?.find((rule) => {
            const isEventMatched =
              rule.event?.id === addedEvent?.id || rule.event?.id === addedEvent?.id;
            const isServiceRuleMatched = service.serviceName === rule?.service?.name;
            const isDurationMatched =
              (service?.duration || 0) >= (rule.minHour || 0) &&
              (service?.duration || 0) <= (rule.maxHour || 999);
            const isAgeMatched = age >= (rule.minAge || 0) && age <= (rule.maxAge || 999);

            return isEventMatched && isServiceRuleMatched && isDurationMatched && isAgeMatched;
          });

          if (staffRateFound) {
            const newEventPrice = staffRateFound.amountInNumber;
            const newEventPriceType = staffRateFound.surchargeModel.value + "-perStaff";
            const newSubTotal = calculateSubTotal({
              ...service,
              eventPrice: newEventPrice,
              eventPriceType: newEventPriceType,
            });

            if (
              service.eventPrice !== newEventPrice ||
              service.eventPriceType !== newEventPriceType ||
              service.subTotal !== newSubTotal
            ) {
              service.eventPrice = newEventPrice;
              service.eventPriceByText = newEventPrice + " per " + service.time + " hours";
              service.eventPriceType = newEventPriceType;
              Object.assign(service, withCashier(service));
              isVesselUpdated = true;
            }
          } else if (service.eventPrice || service.eventPriceType) {
            service.eventPrice = 0;
            service.eventPriceByText = `${service.price} per ${service.time} hours`;
            service.eventPriceType = "";
            Object.assign(service, withCashier(service));
            isVesselUpdated = true;
          }
        }
      });

      // Only update form if there are actual changes
      if (isVesselUpdated) {
        // Use setTimeout to batch updates and prevent immediate re-renders
        setTimeout(() => {
          form.setValue("addedVesselServices", currentAddedVesselServices);
        }, 0);
      }

      // Available Vessel Services
      const currentAvailableVesselServices: ZAvailableService[] = [
        ...(availableVesselServices || []),
      ];
      let isAvailableVesselUpdated = false;
      currentAvailableVesselServices?.forEach((service: any) => {
        // Hourly Rate
        if (service.serviceName === "Hourly Rate") {
          const hourlyRateRuleEvent = vessel?.serviceRules?.find((rule) => {
            const isKeyMatched = rule.service.key === "HOURLY_RATE";
            const isEventMatched =
              rule.event?.id === addedEvent?.id || rule.event?.id === addedEvent?.id;
            const isDurationMatched =
              charterDuration >= (rule.minHour || 0) && charterDuration <= (rule.maxHour || 999);
            const isGuestAmountMatched =
              guestAmount >= (rule.minGuest || 0) && guestAmount <= (rule.maxGuest || 999);
            const isAgeMatched = age >= (rule.minAge || 0) && age <= (rule.maxAge || 999);

            return (
              isKeyMatched &&
              isEventMatched &&
              isDurationMatched &&
              isGuestAmountMatched &&
              isAgeMatched
            );
          });
          if (hourlyRateRuleEvent) {
            service.eventPrice = hourlyRateRuleEvent.amountInNumber || 0;
            Object.assign(service, withCashier(service));
            isAvailableVesselUpdated = true;
          } else {
            if (service.eventPrice) {
              service.eventPrice = 0;
              Object.assign(service, withCashier(service));
              isAvailableVesselUpdated = true;
            }
          }
        }
        // Extra Services
        if (service.serviceType?.includes("extra-service")) {
          const extraSurchargeFound = extraSurchargeRules?.find((rule) => {
            const isEventMatched =
              (rule.allowed &&
                rule.service.id === service.extraId &&
                rule.event?.id === addedEvent?.id) ||
              rule.event?.id === addedEvent?.id;

            const isAgeMatched = age >= (rule.minAge || 0) && age <= (rule.maxAge || 999);

            return isEventMatched && isAgeMatched;
          });
          if (extraSurchargeFound) {
            service.eventPrice = extraSurchargeFound.amount;
            service.eventPriceType = extraSurchargeFound.surchargeModel.key;
            Object.assign(service, withCashier(service));
            isAvailableVesselUpdated = true;
          } else {
            if (service.eventPrice) {
              service.eventPrice = 0;
              service.eventPriceType = "";
              Object.assign(service, withCashier(service));
              isAvailableVesselUpdated = true;
            }
          }
        }

        // Staff Rate Rules
        if (service.serviceType?.includes("staff-rate-rules")) {
          const staffRateFound = vessel?.serviceRules?.find((rule) => {
            const isEventMatched =
              rule.event?.id === addedEvent?.id || rule.event?.id === addedEvent?.id;
            const isServiceRuleMatched = service.serviceName === rule.service.name;
            const isDurationMatched =
              charterDuration >= (rule.minHour || 0) && charterDuration <= (rule.maxHour || 999);
            const isAgeMatched = age >= (rule.minAge || 0) && age <= (rule.maxAge || 999);

            return isEventMatched && isServiceRuleMatched && isDurationMatched && isAgeMatched;
          });
          if (staffRateFound) {
            service.eventPrice = staffRateFound.amountInNumber;
            service.eventPriceType = staffRateFound.surchargeModel.value + "-perStaff";
            service.eventPriceByText = staffRateFound.amountInNumber + ` per ${service.time} hours`;
            Object.assign(service, withCashier(service));
            isAvailableVesselUpdated = true;
          } else {
            if (service.eventPrice) {
              service.eventPrice = 0;
              service.eventPriceType = "";
              service.eventPriceByText = "";
              Object.assign(service, withCashier(service));
              isAvailableVesselUpdated = true;
            }
          }
        }
      });

      if (isAvailableVesselUpdated) {
        form.setValue("availableVesselServices", currentAvailableVesselServices);
      }

      // Added Caterings
      const currentAddedCaterings: ZFabService[] = [...(addedCaterings || [])];
      let isCateringUpdated = false;
      currentAddedCaterings?.forEach((catering: ZAddedService) => {
        const cateringSurchargeFound = vessel?.fabSurchargeRules?.find((rule) => {
          const isAllowed = rule.allowed;
          const isServiceMatched = rule.service.key === "CATERING_SERVICE";
          const isEventMatched =
            rule.event?.id === addedEvent?.id || rule.event?.id === addedEvent?.id;
          const isAgeMatched = age >= (rule.minAge || 0) && age <= (rule.maxAge || 999);

          return isAllowed && isServiceMatched && isEventMatched && isAgeMatched;
        });
        if (cateringSurchargeFound) {
          catering.eventPrice = cateringSurchargeFound.amount;
          catering.eventPriceType = cateringSurchargeFound.surchargeModel.key; // ONLY PERCENTAGE
          Object.assign(catering, withCashier(catering));
          isCateringUpdated = true;
        } else {
          if (catering.eventPrice) {
            catering.eventPrice = 0;
            catering.eventPriceType = "";
            Object.assign(catering, withCashier(catering));
            isCateringUpdated = true;
          }
        }
      });

      if (isCateringUpdated) {
        form.setValue("addedCaterings", currentAddedCaterings);
      }

      // Available Caterings
      const currentAvailableCaterings: ZFabService[] = [...(availableCaterings || [])];
      let isAvailableCateringUpdated = false;
      currentAvailableCaterings?.forEach((catering: any) => {
        const cateringSurchargeFound = vessel?.fabSurchargeRules?.find((rule) => {
          const isAllowed = rule.allowed;
          const isServiceMatched = rule.service.key === "CATERING_SERVICE";
          const isEventMatched =
            rule.event?.id === addedEvent?.id || rule.event?.id === addedEvent?.id;
          const isAgeMatched = age >= (rule.minAge || 0) && age <= (rule.maxAge || 999);

          return isAllowed && isServiceMatched && isEventMatched && isAgeMatched;
        });
        if (cateringSurchargeFound) {
          catering.eventPrice = cateringSurchargeFound.amount;
          catering.eventPriceType = cateringSurchargeFound.surchargeModel.key;
          Object.assign(catering, withCashier(catering));
          isAvailableCateringUpdated = true;
        } else {
          if (catering.eventPrice) {
            catering.eventPrice = 0;
            catering.eventPriceType = "";
            Object.assign(catering, withCashier(catering));
            isAvailableCateringUpdated = true;
          }
        }
      });

      if (isAvailableCateringUpdated) {
        form.setValue("availableCaterings", currentAvailableCaterings);
      }

      // Added Beverages
      const currentAddedBeverages: ZFabService[] = [...(addedBeverages || [])];
      let isBeverageUpdated = false;
      currentAddedBeverages?.forEach((beverage: ZAddedService) => {
        const beverageSurchargeFound = vessel?.fabSurchargeRules?.find((rule) => {
          const isAllowed = rule.allowed;
          const isServiceMatched = rule.service.key === "BEVERAGE_SERVICE";
          const isEventMatched =
            rule.event?.id === addedEvent?.id || rule.event?.id === addedEvent?.id;
          const isAgeMatched = age >= (rule.minAge || 0) && age <= (rule.maxAge || 999);

          return isAllowed && isServiceMatched && isEventMatched && isAgeMatched;
        });
        if (beverageSurchargeFound) {
          beverage.eventPrice = beverageSurchargeFound.amount;
          beverage.eventPriceType = beverageSurchargeFound.surchargeModel.key;
          Object.assign(beverage, withCashier(beverage));
          isBeverageUpdated = true;
        } else {
          if (beverage.eventPrice) {
            beverage.eventPrice = 0;
            beverage.eventPriceType = "";
            Object.assign(beverage, withCashier(beverage));
            isBeverageUpdated = true;
          }
        }
      });

      if (isBeverageUpdated) {
        form.setValue("addedBeverages", currentAddedBeverages);
      }

      // Available Beverages
      const currentAvailableBeverages: ZFabService[] = [...(availableBeverages || [])];
      let isAvailableBeverageUpdated = false;
      currentAvailableBeverages?.forEach((beverage: any) => {
        const beverageSurchargeFound = vessel?.fabSurchargeRules?.find((rule) => {
          const isAllowed = rule.allowed;
          const isServiceMatched = rule.service.key === "BEVERAGE_SERVICE";
          const isEventMatched =
            rule.event?.id === addedEvent?.id || rule.event?.id === addedEvent?.id;
          const isAgeMatched = age >= (rule.minAge || 0) && age <= (rule.maxAge || 999);

          return isAllowed && isServiceMatched && isEventMatched && isAgeMatched;
        });

        if (beverageSurchargeFound) {
          beverage.newPrice = beverageSurchargeFound.amount;
          beverage.newPriceType = beverageSurchargeFound.surchargeModel.key;
          Object.assign(beverage, withCashier(beverage));
          isAvailableBeverageUpdated = true;
        } else {
          if (beverage.newPrice) {
            beverage.newPrice = 0;
            beverage.newPriceType = "";
            Object.assign(beverage, withCashier(beverage));
            isAvailableBeverageUpdated = true;
          }
        }
      });

      if (isAvailableBeverageUpdated) {
        form.setValue("availableBeverages", currentAvailableBeverages);
      }

      // Added Additional Services
      const currentAddedAdditionalServices: ZAddedService[] = [...(addedAdditionalServices || [])];
      let isAdditionalServicesUpdated = false;
      currentAddedAdditionalServices?.forEach((extra: ZAddedService) => {
        const extraSurchargeFound = extra?.extraSurchargeRules?.find((rule: any) => {
          const isEventMatched =
            rule.event?.name === addedEvent?.name || rule.event?.id === addedEvent?.id;
          const isAgeMatched = age >= (rule.minAge || 0) && age <= (rule.maxAge || 999);

          return isEventMatched && isAgeMatched;
        });

        if (extraSurchargeFound) {
          extra.eventPrice = extraSurchargeFound.amount;
          extra.eventPriceType = extraSurchargeFound.surchargeModel.key;
          Object.assign(extra, withCashier(extra));
          isAdditionalServicesUpdated = true;
        } else {
          if (extra.eventPrice) {
            extra.eventPrice = 0;
            extra.eventPriceType = "";
            Object.assign(extra, withCashier(extra));
            isAdditionalServicesUpdated = true;
          }
        }
      });

      if (isAdditionalServicesUpdated) {
        form.setValue("addedAdditionalServices", currentAddedAdditionalServices);
      }

      // Available Additional Services
      const currentAvailableAdditionalServices: ZAvailableService[] = [
        ...(availableAdditionalServices || []),
      ];
      let isAvailableAdditionalServicesUpdated = false;
      currentAvailableAdditionalServices?.forEach((extra: any) => {
        const extraSurchargeFound = extra?.extraSurchargeRules?.find((rule: any) => {
          const isEventMatched =
            rule.event?.name === addedEvent?.name || rule.event?.id === addedEvent?.id;
          const isAgeMatched = age >= (rule.minAge || 0) && age <= (rule.maxAge || 999);
          return isEventMatched && isAgeMatched;
        });

        if (extraSurchargeFound) {
          extra.eventPrice = extraSurchargeFound.amount;
          extra.eventPriceType = extraSurchargeFound.surchargeModel.key;
          Object.assign(extra, withCashier(extra));
          isAvailableAdditionalServicesUpdated = true;
        } else {
          if (extra.eventPrice) {
            extra.eventPrice = 0;
            extra.eventPriceType = "";
            Object.assign(extra, withCashier(extra));
            isAvailableAdditionalServicesUpdated = true;
          }
        }
      });

      if (isAvailableAdditionalServicesUpdated) {
        form.setValue("availableAdditionalServices", currentAvailableAdditionalServices);
      }
    }
  }, [selectedCharterType, addedEvents, addedVesselServices, charterDuration, guestAmount]);

  // BYO Catering
  useEffect(() => {
    if (!selectedCharterType.includes("PRI") || isLocalUpdateMode) return;

    const matchedByoCateringRule = vessel?.foodAndBeverages?.cateringAvailability?.find((rule) => {
      const isDateMatched = isMatchedAvailability(rule, parsedCharterDate);
      const isGuestAmountMatched = guestAmount >= rule.min && guestAmount <= rule.max;
      return isDateMatched && isGuestAmountMatched;
    });

    const eventFound = vessel?.fabSurchargeRules?.find((rule) => {
      const isAllowed = rule.allowed;
      const isServiceMatched = rule.service.key === "BYO_CATERING";
      const isEventMatched = rule.event?.id === occasionId;
      return isAllowed && isServiceMatched && isEventMatched;
    });

    if (matchedByoCateringRule && isAddedByoCaterings) {
      let isFounded = false;
      addedOthers?.forEach((service) => {
        if (service.serviceName?.includes("BYO Catering")) {
          service.duration = charterDuration;
          service.quantity = guestAmount;
          service.guestAmount = guestAmount;
          service.newPrice = eventFound?.amount || 0;
          service.newPriceType = eventFound?.surchargeModel.key || "";
          Object.assign(service, withCashier(service));
          isFounded = true;
        }
      });

      if (!isFounded) {
        const byoCateringService = withCashier({
          id: 0,
          serviceName: "BYO Catering",
          description: matchedByoCateringRule.description,
          newPrice: eventFound?.amount || 0,
          newPriceType: eventFound?.surchargeModel.key || "",
          price: matchedByoCateringRule.price,
          priceType: matchedByoCateringRule.priceType,
          minQuantity: guestAmount,
          quantity: guestAmount,
          guestAmount: guestAmount,
          duration: charterDuration,
          isAllowedEdit: false,
          isRequired: true,
          subTotal: 0,
        });
        console.log("byoCateringService", byoCateringService);
        form.setValue("addedOthers", [...(addedOthers || []), byoCateringService]);
      } else {
        form.setValue("addedOthers", [...(addedOthers || [])]);
      }
    } else {
      form.setValue(
        "addedOthers",
        addedOthers?.filter((service) => !service.serviceName?.includes("BYO Catering"))
      );
    }
  }, [isAddedByoCaterings, addedCaterings, charterDuration, guestAmount, occasionId]);

  // BYO Beverage
  useEffect(() => {
    if (!selectedCharterType.includes("PRI") || isLocalUpdateMode) return;

    const addedOthers = form.getValues("addedOthers");
    if (isAddedByoBeverages) {
      const matchedByoBeverageRule = vessel?.foodAndBeverages?.beverageAvailability?.find(
        (rule) => {
          const isDateMatched = isMatchedAvailability(rule, parsedCharterDate);
          const isGuestAmountMatched = guestAmount >= rule.min && guestAmount <= rule.max;
          return isDateMatched && isGuestAmountMatched;
        }
      );

      const eventFound = vessel?.fabSurchargeRules?.find((rule) => {
        const isAllowed = rule.allowed;
        const isServiceMatched = rule.service.key === "BYO_BEVERAGE";
        const isEventMatched = rule.event?.id === occasionId;
        return isAllowed && isServiceMatched && isEventMatched;
      });

      if (matchedByoBeverageRule) {
        let isFounded = false;
        addedOthers?.forEach((service) => {
          if (service.serviceName?.includes("BYO Beverage")) {
            service.duration = charterDuration;
            service.quantity = guestAmount;
            service.guestAmount = guestAmount;
            service.newPrice = eventFound?.amount || 0;
            service.newPriceType = eventFound?.surchargeModel.key || "";
            Object.assign(service, withCashier(service));
            isFounded = true;
          }
        });
        if (!isFounded) {
          const byoBeverageService = withCashier({
            id: 0,
            serviceName: "BYO Beverage",
            description: matchedByoBeverageRule.description,
            quantity: guestAmount,
            guestAmount: guestAmount,
            duration: charterDuration,
            price: matchedByoBeverageRule.price,
            priceType: matchedByoBeverageRule.priceType,
            newPrice: eventFound?.amount || 0,
            newPriceType: eventFound?.surchargeModel.key || "",
            subTotal: 0,
          });
          form.setValue("addedOthers", [...(addedOthers || []), byoBeverageService]);
        } else {
          form.setValue("addedOthers", [...(addedOthers || [])]);
        }
      }
    } else {
      form.setValue(
        "addedOthers",
        addedOthers?.filter((service) => !service?.serviceName?.includes("BYO Beverage"))
      );
    }
  }, [isAddedByoBeverages, addedBeverages, charterDuration, guestAmount, occasionId]);

  // Guest Amount & Charter Duration Changes
  useEffect(() => {
    if (!selectedCharterType.includes("PRI") || isLocalUpdateMode) return;

    const updatedOthers = addedOthers?.map((other) =>
      withCashier({
        ...other,
        guestAmount,
        duration: charterDuration,
      })
    );

    const updatedAdditionalServices = addedAdditionalServices?.map((extra) =>
      withCashier({
        ...extra,
        guestAmount,
        duration: charterDuration,
      })
    );

    form.setValue("addedOthers", updatedOthers);
    form.setValue("addedAdditionalServices", updatedAdditionalServices);
  }, [guestAmount, charterDuration, selectedCharterType]);

  // Added Vessel Services
  useEffect(() => {
    if (!charterDate || isLocalUpdateMode) return;
    // === NEW LOGIC ===
    const currentAddedVesselServices: ZAddedService[] = [...addedVesselServices];
    let isVesselUpdated = false;
    // 1. Update Hourly Rate
    const hourlyRateIndex = currentAddedVesselServices.findIndex(
      (service) => service.serviceName === "Hourly Rate"
    );
    if (hourlyRateIndex !== -1) {
      const currentHourlyRate = currentAddedVesselServices[hourlyRateIndex];
      const newSubTotal = (matchedHourlyRateRule?.pricePerHour || 0) * charterDuration;

      // Check if there are actual changes
      if (
        currentHourlyRate.description !==
          buildFriendlyDays(
            matchedHourlyRateRule?.days || "",
            matchedHourlyRateRule?.months || ""
          ) ||
        currentHourlyRate.price !== matchedHourlyRateRule?.pricePerHour ||
        currentHourlyRate.guestAmount !== guestAmount ||
        currentHourlyRate.duration !== charterDuration ||
        currentHourlyRate.subTotal !== newSubTotal
      ) {
        currentAddedVesselServices[hourlyRateIndex] = withCashier({
          ...currentAddedVesselServices[hourlyRateIndex],
          id: currentAddedVesselServices[hourlyRateIndex].id || -1,
          description: buildFriendlyDays(
            matchedHourlyRateRule?.days || "",
            matchedHourlyRateRule?.months || ""
          ),
          price: matchedHourlyRateRule?.pricePerHour,
          guestAmount: guestAmount,
          duration: charterDuration,
          quantity: 1, // only 1
        });
        isVesselUpdated = true;
      }
    } else {
      // Add new hourly rate if not exists
      const hourlyRate = withCashier({
        id: matchedHourlyRateRule?.id || 0,
        serviceName: "Hourly Rate",
        description: buildFriendlyDays(
          matchedHourlyRateRule?.days || "",
          matchedHourlyRateRule?.months || ""
        ),
        serviceId: matchedHourlyRateRule?.id,
        price: matchedHourlyRateRule?.pricePerHour,
        priceType: "pricePerHour",
        pricePerHour: matchedHourlyRateRule?.pricePerHour,
        guestAmount: guestAmount,
        duration: charterDuration,
        quantity: 1, // only 1
        isRequired: true,
        order: 1,
      });
      currentAddedVesselServices.push(hourlyRate);
      isVesselUpdated = true;
    }

    // 2. Add & Update Required Extra Services
    const requiredExtraServices: ZAddedService[] =
      vessel?.additionalFees
        ?.filter((i) => i.required)
        ?.map((i) =>
          withCashier({
            ...i,
            key: "others",
            type: "others",
            serviceType: "additional-fees",
            id: i.id?.toString() || "",
            extraId: parseInt(i.id.toString()),
            quantity: 1,
            guestAmount: guestAmount,
            duration: charterDuration,
            serviceName: i.type.value,
            description: i.description,
            price: i.price,
            priceType: i.priceType,
            isRequired: true,
            order: 2,
          })
        ) || [];

    // 2.1 Add & Update Required Extra Services
    if (requiredExtraServices?.length) {
      requiredExtraServices.forEach((service) => {
        const foundRequiredExtraService = currentAddedVesselServices.find(
          (s) => s.isRequired && s.serviceType === "additional-fees" && s.id === service.id
        );
        if (!foundRequiredExtraService) {
          currentAddedVesselServices.push(service);
          isVesselUpdated = true;
        } else {
          const foundAddedExtraIndex = currentAddedVesselServices.findIndex(
            (s) => s.id === service.id
          );
          if (foundAddedExtraIndex !== -1) {
            currentAddedVesselServices[foundAddedExtraIndex].guestAmount = guestAmount;
            currentAddedVesselServices[foundAddedExtraIndex].duration = charterDuration;
            Object.assign(
              currentAddedVesselServices[foundAddedExtraIndex],
              withCashier(currentAddedVesselServices[foundAddedExtraIndex])
            );
            isVesselUpdated = true;
          }
        }
      });
    }

    // 2.2  Update Optional Extra Services
    const addedExtraServices = currentAddedVesselServices.filter(
      (service) => !service.isRequired && service.serviceType === "extra-service"
    );
    if (addedExtraServices?.length) {
      addedExtraServices.forEach((service) => {
        const foundAddedExtraIndex = currentAddedVesselServices.findIndex(
          (s) => s.id === service.id
        );
        if (foundAddedExtraIndex !== -1) {
          currentAddedVesselServices[foundAddedExtraIndex].guestAmount = guestAmount;
          currentAddedVesselServices[foundAddedExtraIndex].duration = charterDuration;
          currentAddedVesselServices[foundAddedExtraIndex].order = 3;
          Object.assign(
            currentAddedVesselServices[foundAddedExtraIndex],
            withCashier(currentAddedVesselServices[foundAddedExtraIndex])
          );
          isVesselUpdated = true;
        }
      });
    }

    // 3. Add & Update Staff Rate Rules
    const updatedStaffServices = _trackingStaffRateRules();
    if (updatedStaffServices?.length) {
      // Remove existing staff services and add new ones
      const nonStaffServices = currentAddedVesselServices.filter(
        (service) => service.serviceType !== "staff-rate-rules"
      );
      const currentStaffServices = currentAddedVesselServices.filter(
        (service) => service.serviceType === "staff-rate-rules"
      );

      // Check if there are actual changes
      const hasStaffChanges = !isEqual(
        currentStaffServices.map((s: any) => ({
          id: s.id,
          quantity: s.quantity,
          description: s.description,
        })),
        updatedStaffServices.map((s: any) => ({
          id: s.id,
          quantity: s.quantity,
          description: s.description,
        }))
      );

      if (hasStaffChanges) {
        currentAddedVesselServices.splice(
          0,
          currentAddedVesselServices.length,
          ...nonStaffServices,
          ...updatedStaffServices
        );
        isVesselUpdated = true;
      }
    } else {
      // Remove staff services if none required
      const hasStaffServices = currentAddedVesselServices.some(
        (service) => service.serviceType === "staff-rate-rules"
      );
      if (hasStaffServices) {
        const nonStaffServices = currentAddedVesselServices.filter(
          (service) => service.serviceType !== "staff-rate-rules"
        );
        currentAddedVesselServices.splice(
          0,
          currentAddedVesselServices.length,
          ...nonStaffServices
        );
        isVesselUpdated = true;
      }
    }

    // 4. Add & Update Gender Surcharge rule
    const maleRatio = vessel?.maleRatio || 0;
    const currentMaleRatio = guestAmount > 0 ? (numberOfMaleGuest || 0 / guestAmount) * 100 : 0;
    const shouldApplyGenderSurcharge = isAllowGenderSurcharge && currentMaleRatio === maleRatio;
    if (shouldApplyGenderSurcharge) {
      const ratio = form.getValues("genderSurcharge") || 1;
      const newTotal = ((addedSubTotal || 0) * ratio) / 100;
      const genderSurchargeIndex = currentAddedVesselServices.findIndex(
        (service) => service.serviceName === "Gender Surcharge Fee"
      );

      if (genderSurchargeIndex !== -1) {
        const currentGenderSurcharge = currentAddedVesselServices[genderSurchargeIndex];
        // Check if there are actual changes
        if (currentGenderSurcharge.subTotal !== newTotal) {
          currentAddedVesselServices[genderSurchargeIndex] = withCashier({
            ...currentAddedVesselServices[genderSurchargeIndex],
            description: `Gender ratio surcharge applied (${currentMaleRatio}% male) - ${ratio}% of total`,
            price: parseFloat(newTotal.toFixed(0)),
            guestAmount: guestAmount,
            duration: charterDuration,
            quantity: 1, // only 1
          });
          isVesselUpdated = true;
        }
      } else {
        // Add new gender surcharge if not exists
        const genderSurcharge = withCashier({
          id: -99,
          serviceName: `Gender Surcharge Fee`,
          description: `Gender ratio surcharge applied (${currentMaleRatio}% male) - ${ratio}% of total`,
          price: parseFloat(newTotal.toFixed(0)),
          priceType: "flatPrice",
          pricePerHour: 0,
          guestAmount: guestAmount,
          duration: charterDuration,
          quantity: 1, // only 1
          isRequired: true,
          order: 99,
        });
        currentAddedVesselServices.push(genderSurcharge);
        isVesselUpdated = true;
      }
    } else {
      // Remove gender surcharge if not allowed
      const hasGenderSurcharge = currentAddedVesselServices.some(
        (service) => service.serviceName === "Gender Surcharge Fee"
      );
      if (hasGenderSurcharge) {
        currentAddedVesselServices.splice(currentAddedVesselServices.length - 1, 1);
        isVesselUpdated = true;
      }
    }
    // Finally, update addedVesselServices
    if (isVesselUpdated) {
      form.setValue("addedVesselServices", [...currentAddedVesselServices]);
    }
  }, [
    matchedHourlyRateRule,
    charterDate,
    charterDuration,
    guestAmount,
    numberOfMaleGuest,
    numberOfFemaleGuest,
    selectedCharterType,
    occasionId,
    age,
    // addedSubTotal,
  ]);

  useEffect(() => {
    if (!selectedCharterType.includes("PRI") || isLocalUpdateMode) return;

    const allServices = [
      ...(addedVesselServices.filter((service) => service.serviceName !== "Gender Surcharge Fee") ||
        []),
      ...(addedCaterings || []),
      ...(addedBeverages || []),
      ...(addedOthers || []),
      ...(addedAdditionalServices || []),
    ];

    const newSubTotal = allServices.reduce((sum: number, service) => {
      // Use subTotal if available, otherwise calculate price * quantity
      const serviceTotal = calculateSubTotal(service);
      return sum + serviceTotal;
    }, 0);

    // Only update if the value actually changed to prevent loops
    const currentSubTotal = form.getValues("addedSubTotal");
    if (currentSubTotal !== newSubTotal) {
      form.setValue("addedSubTotal", newSubTotal);
      form.setValue("preDiscountSubTotal", newSubTotal);
    }

    // check discount
    const toDateOnly = (date: Date) => {
      const d = new Date(date);
      d.setHours(0, 0, 0, 0);
      return d.getTime();
    };
    const charterDateOnly = toDateOnly(parsedCharterDate);
    const isInHoliday = otherEvents?.some((event) =>
      event?.datetimes?.some((range) => {
        const startDateOnly = toDateOnly(range.startDate);
        const endDateOnly = toDateOnly(range.endDate);
        return charterDateOnly >= startDateOnly && charterDateOnly <= endDateOnly;
      })
    );

    if (!isInHoliday && averageRating == 5) {
      const discount = newSubTotal * 0.05;
      form.setValue("addedSubTotal", newSubTotal - discount);
      form.setValue("isApplyDiscount", true);
    } else {
      form.setValue("isApplyDiscount", false);
    }

    // re-calculate gender surcharge
    const ratio = form.getValues("genderSurcharge") || 1;
    const newTotal = ((newSubTotal || 0) * ratio) / 100;
    const genderSurchargeIndex = addedVesselServices?.findIndex(
      (service) => service.serviceName === "Gender Surcharge Fee"
    );
    if (genderSurchargeIndex !== -1) {
      addedVesselServices[genderSurchargeIndex].price = parseFloat(newTotal.toFixed(0));
      Object.assign(
        addedVesselServices[genderSurchargeIndex],
        withCashier(addedVesselServices[genderSurchargeIndex])
      );
    }
  }, [
    addedVesselServices,
    addedOthers,
    addedAdditionalServices,
    addedCaterings,
    addedBeverages,
    averageRating,
  ]);

  // Minimum Sub Total Rule Matching
  useEffect(() => {
    if (!charterDate || !startTime || !endTime || isLocalUpdateMode) return;

    const subTotalMinFound = vessel?.minimumSubTotals?.find((rule) => {
      const isValidDate = isMatchedAvailability(rule, parsedCharterDate);
      const ruleStartTime = rule.startTime;
      const ruleEndTime = rule.endTime;
      const isValidStartTime = hoursToNumber(startTime) >= ruleStartTime;
      const isValidEndTime = hoursToNumber(endTime) <= ruleEndTime;
      return isValidDate && isValidStartTime && isValidEndTime;
    });

    form.setValue("subTotalMin", subTotalMinFound?.minimumSubTotal || 0);
  }, [startTime, endTime]);

  // Reset form
  const _resetFormFields = useCallback(() => {
    if (isLocalUpdateMode) return;

    form.setValue("charterTypeId", "");
    form.setValue("eventPackageID", "");
    form.setValue("charterDate", "");
    form.setValue("charterDuration", 0);
    form.setValue("charterDurationMin", 0);
    form.setValue("charterDurationMax", 999);
    form.setValue("guestAmount", 1);
    form.setValue("guestAmountMin", 1);
    form.setValue("guestAmountMax", 999);
    form.setValue("charterTime", "");
    form.setValue("charterStartTime", "");
    form.setValue("charterEndTime", "");
    form.setValue("otherStartTime", "00:00");
    form.setValue("otherEndTime", "00:00");
    form.setValue("preferredPickupWharfId", 0);
    form.setValue("preferredDropOffWharfId", 0);
    form.setValue("occasionId", 0);
    form.setValue("occasion", "");
    form.setValue("age", 0);
    // form.setValue("paymentAwaitDuration", "");
    form.setValue("otherPaymentAwaitDuration", "");
    form.setValue("remarks", "");
    // Clear all service-related fields
    form.setValue("vessels", []);
    form.setValue("caterings", []);
    form.setValue("beverages", []);
    form.setValue("additionalServices", []);
    form.setValue("others", []);
    form.setValue("preferredWharfs", []);
    form.setValue("addedPickupWharfs", []);
    form.setValue("addedDropoffWharfs", []);
    form.setValue("preferredPickupWharf", 0);
    form.setValue("preferredDropOffWharf", 0);
    form.setValue("additionalPickupWharfs", []);
    form.setValue("additionalDropoffWharfs", []);
    form.setValue("vesselServices", []);
    form.setValue("availableVesselServices", []);
    form.setValue("addedVesselServices", []);
    form.setValue("availableCaterings", []);
    form.setValue("availableBeverages", []);
    form.setValue("addedCaterings", []);
    form.setValue("addedBeverages", []);
    form.setValue("addedOthers", []);
    form.setValue("addedEvents", []);
    form.setValue("occasionId", -1);
    form.setValue("availableAdditionalServices", []);
    form.setValue("addedAdditionalServices", []);
    form.setValue("addedAditionalFees", []);
    form.setValue("addedServiceRules", []);
    form.setValue("addedExtraSurchargeRules", []);
    // form.setValue("occasions", []);
    form.setValue("isByoCateringsAllowed", false);
    form.setValue("isByoBeveragesAllowed", false);
    form.setValue("addedByoCaterings", false);
    form.setValue("addedByoBeverages", false);
    form.setValue("addedSubTotalCatering", 0);
    form.setValue("subTotalMinCatering", 0);
    form.setValue("subTotal", 0);
    form.setValue("addedSubTotal", 0);
    form.setValue("packagePrice", 0);
  }, [form]);

  // Reset form when charterType or vessel changes
  useEffect(() => {
    const subscription = form.watch((_, { name }) => {
      if (name === "charterTypeId") {
        // Clear occasion when charterType changes
        form.setValue("occasionId", 0);
        // Clear age when charterType changes (since it's related to occasion)
        form.setValue("age", 0);
        // Clear all service-related fields when charterType changes
        form.setValue("vessels", []);
        form.setValue("caterings", []);
        form.setValue("beverages", []);
        form.setValue("additionalServices", []);
        form.setValue("others", []);
      }

      if (name === "preferredVesselId") {
        // Use the reset function to avoid infinite loops
        _resetFormFields();
      }
    });

    return () => subscription.unsubscribe();
  }, [form, vessel, _resetFormFields]);

  // Tracking Staff Rate Rules when guestAmount or charterDuration changes
  const _trackingStaffRateRules = useCallback(() => {
    if (!guestAmount || !charterDuration || !selectedCharterType.includes("PRI")) return;
    const _waitStaffs: any = [];

    // Process each staff rate rule
    vessel?.staffRateRules?.forEach((rule) => {
      // Find the requirement with highest guestsExceed that guestAmount meets
      const matchedRequirement = rule.requiresStaffs
        ?.filter((requirement) => guestAmount >= requirement.guestsExceed)
        ?.sort((a, b) => b.guestsExceed - a.guestsExceed)[0];

      // Only add staff if there's a matching requirement
      if (matchedRequirement) {
        const _staffRateRule: ZAddedService = withCashier({
          id: rule.id,
          serviceName: rule.type.name,
          type: "others",
          serviceType: "staff-rate-rules",
          extraId: rule.id,
          documentId: rule.type.documentId,
          key: rule.type.key,
          name: rule.type.name,
          description: `${matchedRequirement.requiresStaff} staff required for ${matchedRequirement.guestsExceed} guests`,
          price: rule.price,
          priceType: "perStaff",
          priceByText: rule.price + ` per ${rule.time} hours`,
          time: rule.time,
          duration: charterDuration,
          additionalHourRate: rule.additionalHourRate,
          quantity: matchedRequirement.requiresStaff,
          minQuantity: matchedRequirement.requiresStaff,
          staffAmount: matchedRequirement.requiresStaff,
          subTotal: 0,
          isAllowedEdit: false,
          isRequired: rule.required,
          order: 4,
        });
        const found = addedVesselServices?.find(
          (service) => service?.documentId === _staffRateRule?.documentId
        );
        if (!found) {
          _waitStaffs.push(_staffRateRule);
        } else {
          found.duration = charterDuration;
          found.quantity = _staffRateRule.quantity;
          found.minQuantity = _staffRateRule.quantity;
          found.isRequired = _staffRateRule.isRequired;
          found.description = `${matchedRequirement.requiresStaff} staff required for ${matchedRequirement.guestsExceed} guests`;
          found.staffAmount = matchedRequirement.requiresStaff;
          found.price = rule.price;
          found.priceByText = rule.price + ` per ${rule.time} hours`;
          found.additionalHourRate = rule.additionalHourRate;
          Object.assign(found, withCashier(found));
          _waitStaffs.push(found);
        }
      }
    });

    if (!_waitStaffs.length) {
      const _baseStaffRule = vessel?.staffRateRules?.find((rule) => {
        return rule.type.key === "WAIT_STAFF";
      });

      if (!_waitStaffs.find((service: any) => service.serviceName == "Wait Staff")) {
        const occasion = occasions.find((o) => o.id.toString() === String(occasionId));
        const _staffRateRule = vessel?.serviceRules?.find(
          (rule) => rule.event?.name?.toLowerCase() === occasion?.name?.toLowerCase()
        );
        if (
          _staffRateRule &&
          _staffRateRule?.required &&
          (_staffRateRule?.minAge || 0) <= age &&
          (_staffRateRule?.maxAge || 99) >= age
        ) {
          const _waitStaffRule: ZAddedService = {
            id: _staffRateRule.service.id,
            serviceName: _staffRateRule.service.name,
            type: "others",
            serviceType: "staff-rate-rules",
            extraId: _staffRateRule.service.id,
            documentId: _staffRateRule.service.documentId,
            key: _staffRateRule.service.key,
            name: _staffRateRule.service.name,
            description: `Staff required for ${_staffRateRule.event?.name} occasion`,
            price: _baseStaffRule?.price,
            priceType: "perStaff",
            priceByText: _baseStaffRule?.price + ` per ${_baseStaffRule?.time || 0} hours`,
            time: _baseStaffRule?.time || 0,
            duration: charterDuration,
            additionalHourRate: _baseStaffRule?.additionalHourRate || 0,
            quantity: 1,
            minQuantity: 1,
            staffAmount: 1,
            subTotal: 0,
            isAllowedEdit: false,
            isRequired: _staffRateRule.required,
            order: 4,
          };
          const staffRateFound = vessel?.serviceRules?.find((rule) => {
            const isEventMatched = rule.event?.id === occasionId || rule.event.id === occasionId;
            const isServiceRuleMatched = _waitStaffRule.serviceName === rule.service.name;
            const isDurationMatched =
              charterDuration >= (rule.minHour || 0) && charterDuration <= (rule.maxHour || 999);
            const isGuestAmountMatched =
              guestAmount >= (rule.minGuest || 0) && guestAmount <= (rule.maxGuest || 999);
            const isAgeMatched = age >= (rule.minAge || 0) && age <= (rule.maxAge || 999);
            return (
              isEventMatched &&
              isServiceRuleMatched &&
              isDurationMatched &&
              isGuestAmountMatched &&
              isAgeMatched
            );
          });

          if (staffRateFound) {
            _waitStaffRule.priceType = staffRateFound.surchargeModel.value + "-perStaff";
            _waitStaffRule.newPriceType = staffRateFound.surchargeModel.value + "-perStaff";
            _waitStaffRule.newPrice = staffRateFound.amountInNumber;
            _waitStaffRule.newPriceByText =
              staffRateFound.amountInNumber + ` per ${_baseStaffRule?.time || 0} hours`;
            _waitStaffRule.subTotal = calculateSubTotal(_waitStaffRule);
          } else {
            if (_waitStaffRule.newPrice) {
              _waitStaffRule.newPrice = 0;
              _waitStaffRule.newPriceByText = ``;
              _waitStaffRule.newPriceType = "";
              _waitStaffRule.subTotal = calculateSubTotal(_waitStaffRule);
            }
          }
          _waitStaffRule.subTotal = calculateSubTotal(_waitStaffRule);
          _waitStaffs.push(_waitStaffRule);
        }
      }
    }

    return _waitStaffs;
  }, [guestAmount, charterDuration, selectedCharterType, occasionId, age]);

  // Set default values
  useEffect(() => {
    if (isUpdateMode && isLocalUpdateMode && !isUpdateModeLoading) {
      setTimeout(() => {
        setIsLocalUpdateMode(false);
      }, 1500); // TODO: Remove this delay
    }
  }, [isUpdateModeLoading, isLocalUpdateMode]);
}
