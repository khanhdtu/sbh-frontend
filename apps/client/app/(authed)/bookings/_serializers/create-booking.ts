import { hoursToNumber } from "@client/app/utils/time";
import { toast } from "sonner";

import { ZForm } from "../_schemas/z-form";

export class CreateBookingPayloadSerializer {
  private readonly errorToastStyle = {
    style: { backgroundColor: "#ef4444", color: "white", fontSize: "14px" },
  };

  constructor(private readonly payload: ZForm) {}

  /**
   * Serialize form data to create booking payload
   */
  public serialize(
    bookingStatus:
      | "DRAFT"
      | "DONE"
      | "REQUESTED"
      | "POSTPONED"
      | "PENDING_PAYMENT"
      | "PENDING_ADDITIONAL_PAYMENT"
      | "DEPOSITED"
      | "PAID"
      | "EDIT_REQUESTED"
      | "CANCELLATION_REQUESTED"
      | "CANCELLED"
      | "OVERDUE_CANCELLATION",
    bookingLatestStatus?: string,
    oldDocumentId?: string,
    oldTotalFee?: number
  ) {
    const values = this.payload;

    const createBookingValues: any = {
      clients: values?.client?.id,
      vessel: values?.preferredVesselId,
      charterDate: values.charterDate,
      charterType: values.charterTypeId,
      charterDuration: values.charterDuration,
      numberOfGuest: values.guestAmount,
      charterStartTime:
        values.charterTime === "other"
          ? hoursToNumber(values.otherStartTime)
          : hoursToNumber(values.charterStartTime),
      charterEndTime:
        values.charterTime === "other"
          ? hoursToNumber(values.otherEndTime)
          : hoursToNumber(values.charterEndTime),
      pickupWharf: values.preferredPickupWharfId,
      dropoffWharf: values.preferredDropOffWharfId,
      wharves: this.processWharves(),
      // paymentAwaitingDuration: this.processPaymentAwaitingDuration(),
      paymentAwaitingDuration: "H24",
      age: values.age,
      occasion: values.occasionId,
      remarks: values.remarks,
      preTime: values.preTime,
      preLocation: values.preLocation,
      vesselServices: values.charterTypeId != "PRIVATE_CHARTER" ? this.processVesselServices() : [],
      caterings:
        values.charterTypeId != "PRIVATE_CHARTER"
          ? this.processCaterings()
          : this.processCateringsPrivate(),
      beverages: this.processBeverages(),
      additionalServices:
        values.charterTypeId != "PRIVATE_CHARTER"
          ? this.processAdditionalServices()
          : this.processAdditionalServicesPrivate(),
      others:
        values.charterTypeId != "PRIVATE_CHARTER"
          ? this.processOthers()
          : this.processOthersPrivate(),
      totalFee:
        values.charterTypeId === "PACKAGE"
          ? values.subTotal
          : values.charterTypeId === "PRIVATE_CHARTER"
          ? (values.addedSubTotal || 0) + (values.addedVesselServices?.find((service: any) => service.serviceName === "Gender Surcharge Fee")?.price || 0)
            : values.charterTypeId === "TICKETED_CHARTER"
              ? (values?.subTotal || 0) * (values.guestAmount || 1)
              : 0,
      totalFeeMin: values.subTotalMin,
      bookingStatus: bookingStatus,
      documentId: values.documentId,
      refId: "",
      addedByoCaterings: values.addedByoCaterings,
      addedByoBeverages: values.addedByoBeverages,
      eventPackageID: values.eventPackageID || "",
      bookingLatestStatus: bookingLatestStatus,
      oldDocumentId: oldDocumentId,
      oldTotalFee: oldTotalFee,
      isActive: true,
      isApplyDiscount: values.isApplyDiscount || false,
      preDiscountSubTotal:
        values.charterTypeId === "PACKAGE"
          ? values.subTotal
          : values.charterTypeId === "PRIVATE_CHARTER"
            ? values.preDiscountSubTotal
            : values.charterTypeId === "TICKETED_CHARTER"
              ? (values?.subTotal || 0) * (values.guestAmount || 1)
              : 0,
    };

    if (!createBookingValues.occasion) {
      delete createBookingValues.occasion;
    }

    if (!values.preTime) {
      delete createBookingValues.preTime;
    } else {
      createBookingValues.preTime = new Date(values.preTime).toISOString();
    }

    if (values.allowGenderSurcharge) {
      createBookingValues.numberOfMaleGuest = values.numberOfMaleGuest;
      createBookingValues.numberOfFemaleGuest = values.numberOfFemaleGuest;
      createBookingValues.genderSurcharge = values.genderSurcharge;
    }

    if (!this.validate(createBookingValues, values)) {
      return null;
    }

    return createBookingValues;
  }

  /**
   * Process payment awaiting duration
   */
  // private processPaymentAwaitingDuration() {
  //   const values = this.payload;
  //   return values.paymentAwaitDuration === "OTHER_DURATION"
  //     ? values.otherPaymentAwaitDuration
  //     : values.paymentAwaitDuration;
  // }

  /**
   * Process wharves data
   */
  private processWharves() {
    const values = this.payload;
    return values.addedPickupWharfs
      ?.map((wharf: any) => {
        return {
          wharf: wharf.id,
          time: hoursToNumber(wharf.time),
          type: "PICKUP",
        };
      })
      .concat(
        values.addedDropoffWharfs?.map((wharf: any) => {
          return {
            wharf: wharf.id,
            time: hoursToNumber(wharf.time),
            type: "DROPOFF",
          };
        }) || []
      );
  }

  private processCaterings() {
    const values = this.payload;

    return (values.caterings as any[])
      ?.filter((catering) => catering.quantity && catering.quantity > 0)
      ?.flatMap((catering: any) =>
        catering.menuItems?.map((menuItem: any) => {
          const itemSelect: string[] = [];

          // Always add menuItem uuid first
          if (menuItem?.uuid) {
            itemSelect.push(menuItem.uuid.toString());
          }

          // Add subItems uuids
          menuItem.subItems?.forEach((subItem: any) => {
            if (subItem?.uuid) {
              itemSelect.push(subItem.uuid.toString());
            }

            // Add subCateringMenu menuItems uuids that are selected
            subItem.subCateringMenu?.menuItems?.forEach((subMenuItem: any) => {
              if (subMenuItem?.isSelected && subMenuItem?.uuid) {
                itemSelect.push(subMenuItem.uuid.toString());
              }
            });
          });

          return {
            cateringMenu: Number(catering.id),
            itemSelected:
              (menuItem?.quantity?.toString() || "0") +
              "_" +
              menuItem.uuid +
              "_" +
              itemSelect.join("_") +
              "|deliveryFeeValue=" +
              menuItem.deliveryFeeValue +
              "|additionalFeeValue=" +
              catering.additionalFeeValue +
              "|parentId=" +
              (catering.parentId || "") +
              "|addedSubTotalCatering=" +
              values.addedSubTotalCatering +
              "|addedTotalExtraFee=" +
              values.addedTotalExtraFee,
          };
        })
      );
  }

  /**
   * Process caterings private data
   */
  private processCateringsPrivate() {
    const values = this.payload;
    return (values.addedCaterings as any[])
      ?.map((catering) => {
        if (catering.childId) {
          return {
            ...catering,
            id: Number(catering.childId.split("_")[0]),
          };
        }
        return catering;
      })
      ?.filter((catering) => catering.quantity && catering.quantity > 0)
      ?.map((catering: any) => {
        // Create selectedIds from items with isSelected: true
        const itemSelect: string[] = [];

        // Handle the mixed structure from CateringServiceDialog
        // First check if it has the new structure with menuItem.isSelected
        if (catering?.menuItem?.uuid) {
          // Add main menuItem if selected
          itemSelect.push(catering.menuItem.uuid.toString());

          // Check subItems if they exist
          catering.menuItem.subItems?.forEach((subItem: any) => {
            if (subItem.isSelected) {
              // Add subCateringMenu documentId if selected
              if (subItem.subCateringMenu?.documentId) {
                itemSelect.push(subItem.subCateringMenu.documentId.toString());
              }

              // Add subMenuItem uuids if selected
              subItem.subCateringMenu?.menuItems?.forEach((subMenuItem: any) => {
                if (subMenuItem.isSelected && subMenuItem.uuid) {
                  itemSelect.push(subMenuItem.uuid.toString());
                }
              });
            }
          });
        }

        // Also check for selectedMenuItems structure (fallback)
        if (catering?.selectedMenuItems) {
          Object.entries(catering.selectedMenuItems).forEach(([key, isSelected]) => {
            if (isSelected) {
              if (key.startsWith("menuItem-")) {
                // Main menuItem selected
                const menuItem = catering.menuItem;
                if (menuItem?.uuid) {
                  itemSelect.push(menuItem.uuid.toString());
                }
              } else if (key.startsWith("subMenu-")) {
                // SubMenu selected
                const [, subMenuId] = key.split("-");
                const menuItem = catering.menuItem;
                const subItem = menuItem?.subItems?.find(
                  (si: any) => si.subCateringMenu?.id?.toString() === subMenuId
                );
                if (subItem?.subCateringMenu?.documentId) {
                  itemSelect.push(subItem.subCateringMenu.documentId.toString());
                }
              } else if (key.startsWith("subMenuItem-")) {
                // SubMenuItem selected
                const [, subMenuItemId] = key.split("-");
                const menuItem = catering.menuItem;
                const subItem = menuItem?.subItems?.find(
                  (si: any) => si.subCateringMenu?.id?.toString() === subMenuItemId
                );
                const subMenuItem = subItem?.subCateringMenu?.menuItems?.find(
                  (smi: any) => smi.id?.toString() === subMenuItemId
                );
                if (subMenuItem?.uuid) {
                  itemSelect.push(subMenuItem.uuid.toString());
                }
              }
            }
          });
        }

        return {
          cateringMenu: Number(catering.id),
          itemSelected:
            ((catering as any)?.quantity?.toString() || "0") +
            "_" +
            itemSelect.join("_") +
            "_" +
            "|deliveryFeeValue=" +
            catering.deliveryFeeValue +
            "|additionalFeeValue=" +
            catering.additionalFeeValue +
            "|parentId=" +
            (catering.parentId || "") +
            "|addedSubTotalCatering=" +
            values.addedSubTotalCatering +
            "|addedTotalExtraFee=" +
            values.addedTotalExtraFee,
        };
      });
  }

  /**
   * Process beverages data
   */
  private processBeverages() {
    const values = this.payload;

    if (values.charterTypeId !== "PRIVATE_CHARTER") {
      return values.beverages?.flatMap((beverage: any) =>
        beverage.menuItems?.map((menuItem: any) => ({
          beverageMenu: beverage.id,
          itemSelected: (menuItem?.quantity?.toString() || "0") + "_" + menuItem?.id?.toString(),
        }))
      );
    }

    // PRIVATE_CHARTER
    return values.addedBeverages?.map((beverage: any) => {
      return {
        beverageMenu: beverage.rootId || beverage.id,
        itemSelected:
          (beverage?.quantity?.toString() || "0") + "_" + (beverage.menuItem?.id?.toString() || ""),
      };
    });
  }

  /**
   * Process additional services private data
   */
  private processAdditionalServicesPrivate() {
    const values = this.payload;
    const extraVesselServices =
      values.addedVesselServices
      ?.filter((service) => !service.isRequired 
      && !service?.type?.toString()?.includes("others")
      && service.id !== -1
      && service.extraId !== -1
    )
        .map((service) => {
          return {
            extra: service.extraId || service?.id,
            quantity: service.quantity,
          };
        }) || [];

    return extraVesselServices.concat(
      values.addedAdditionalServices?.map((service) => {
        return {
          extra: service.extraId || service?.id,
          quantity: service.quantity,
        };
      }) || []
    );
  }

  private processAdditionalServices() {
    const values: any = this.payload;

    const vesselExtras =
      values.additionalServices
        ?.filter((service: any) => service)
        .map((service: any) => ({
          extra: service?.extraId ?? service?.extra?.id,
          quantity: service?.quantity ?? 0,
        })) || [];

    const additionalExtras: any[] = [];

    return vesselExtras.concat(additionalExtras);
  }

  private processVesselServices() {
    const values: any = this.payload;

    const vesselExtras =
      values.vesselServices
        ?.filter((service: any) => service)
        .map((service: any) => ({
          extra: service?.extraId ?? service?.extra?.id,
          quantity: service?.quantity ?? 0,
        })) || [];

    const additionalExtras: any[] = [];

    return vesselExtras.concat(additionalExtras);
  }

  /**
   * Process others data
   */
  private processOthersPrivate() {
    const values = this.payload;
    const otherVesselServices =
      values.addedVesselServices?.filter(
        (service) => !service.isRequired && service?.type?.toString()?.includes("others")
      ) || [];

    const requiredVesselServices =
      values.addedVesselServices?.filter((service) => service.isRequired) || [];

    const addedOthers = values.addedOthers || [];

    const allOthers = [...requiredVesselServices, ...otherVesselServices, ...addedOthers];

    return [
      {
        json: JSON.stringify(allOthers),
      },
    ];
  }

  private processOthers() {
    const values = this.payload;
    const otherVesselServices = values.others || [];

    return [
      {
        json: JSON.stringify(otherVesselServices),
      },
    ];
  }

  /**
   * Validate booking payload data
   */
  private validate(payload: any, formValue: any): boolean {
    if (!payload.clients) {
      toast.error("Client is required", this.errorToastStyle);
      return false;
    }

    if (!payload.vessel) {
      toast.error("Preferred Vessel is required", this.errorToastStyle);
      return false;
    }

    if (!payload.charterDate) {
      toast.error("Charter Date is required", this.errorToastStyle);
      return false;
    }

    if (!payload.charterDuration || payload.charterDuration <= 0) {
      toast.error("Charter Duration must be greater than 0", this.errorToastStyle);
      return false;
    }

    if (!payload.numberOfGuest || payload.numberOfGuest <= 0) {
      toast.error("Number of Guests must be greater than 0", this.errorToastStyle);
      return false;
    }

    if (
      !Number(payload.charterStartTime) &&
      payload.charterStartTime < 0 &&
      payload.charterStartTime > 24
    ) {
      toast.error("Charter Start Time is required", this.errorToastStyle);
      return false;
    }

    if (
      !Number(payload.charterEndTime) &&
      payload.charterEndTime < 0 &&
      payload.charterEndTime > 24
    ) {
      toast.error("Charter End Time is required", this.errorToastStyle);
      return false;
    }

    if (!payload.pickupWharf) {
      toast.error("Preferred Pickup Wharf is required", this.errorToastStyle);
      return false;
    }

    if (!payload.dropoffWharf) {
      toast.error("Preferred Drop-off Wharf is required", this.errorToastStyle);
      return false;
    }

    // if (!payload.paymentAwaitingDuration) {
    //   toast.error("Payment Awaiting Duration is required", this.errorToastStyle);
    //   return false;
    // }

    // Validate additional wharves
    if (payload.wharves) {
      for (const [index, wharf] of payload.wharves.entries()) {
        if (!wharf.wharf || wharf.wharf === -1) {
          if (wharf.type === "PICKUP") {
            toast.error(
              `The name of Additional Pickup Wharf ${index + 1} cannot be blank`,
              this.errorToastStyle
            );
          } else if (wharf.type === "DROPOFF") {
            toast.error(
              `The name of Additional Drop-off Wharf ${index + 1} cannot be blank`,
              this.errorToastStyle
            );
          }
          return false;
        }
      }
    }

    if (
      payload.beverages?.length === 0 &&
      !formValue.addedOthers?.find((other: any) => other.serviceName === "BYO Beverage")
    ) {
      toast.error("BYO Beverage or Beverage Services is required", this.errorToastStyle);
      return false;
    }

    if (
      payload.caterings?.length === 0 &&
      !formValue.addedOthers?.find((other: any) => other.serviceName === "BYO Catering")
    ) {
      toast.error("BYO Catering or Catering Services is required", this.errorToastStyle);
      return false;
    }

    if (payload.addedSubTotalCatering < payload.subTotalMinCatering) {
      toast.error(
        `Subtotal Catering must be greater than AUD ${payload.subTotalMinCatering}`,
        this.errorToastStyle
      );
      return false;
    }

    if (payload.totalFee < payload.totalFeeMin) {
      toast.error(`Subtotal must be greater than AUD ${payload.totalFeeMin}`, this.errorToastStyle);
      return false;
    }

    return true;
  }
}
