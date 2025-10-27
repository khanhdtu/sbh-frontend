"use client";

import { Column, Row } from "@workspace/ui/components/flex";
import { Text } from "@workspace/ui/components/text";
import { cn } from "@workspace/ui/lib/utils";
import { AlertTriangle } from "lucide-react";
import { useCallback } from "react";
import { type UseFormReturn } from "react-hook-form";

import { type ZForm } from "../../_schemas/z-form";
import { AdditionalServiceTable } from "../_tables/AdditionServiceTable";
import { BeverageServiceTable } from "../_tables/BeverageServiceTable";
import { CateringServiceTable } from "../_tables/CateringServiceTable";
import { OtherServiceTable } from "../_tables/OtherServiceTable";
import { VesselServiceTable } from "../_tables/VesselServiceTable";

export function BookingServiceForm({
  form,
  className,
}: {
  form: UseFormReturn<ZForm>;
  className?: string;
}) {
  const charterType = form.watch("charterTypeId") || "";
  const vesselServices = form.watch("vesselServices") || [];
  const caterings = form.watch("caterings") || [];
  const beverages = form.watch("beverages") || [];
  const packagePrice = form.watch("packagePrice") || 0;
  const others = form.watch("others") || [];
  const guestAmount = form.watch("guestAmount") || 0;
  const charterDuration = form.watch("charterDuration") || 0;
  const isPrivateCharter = charterType?.includes("PRI");
  const isTicket = charterType?.includes("TICKET");
  const isPackage = charterType?.includes("PACK");
  const subTotal = form.watch("subTotal") || 0;
  const subTotalMin = form.watch("subTotalMin") || 0;

  const SubTotal = useCallback(
    ({
      form,
      isTicket,
      isPackage,
      guestAmount,
    }: {
      form: UseFormReturn<ZForm>;
      isTicket?: boolean;
      isPackage?: boolean;
      guestAmount?: number;
    }) => {
      if (isPackage) {
        return (
          <Row className="gap-5 ml-auto">
            <Text className="text-lg" value="Subtotal" />
            <Text className="text-2xl text-red font-bold" value={`AUD ${subTotal}`} />
          </Row>
        );
      }

      if (isTicket) {
        return (
          <Row className="gap-5 ml-auto">
            <Text className="text-lg" value="Subtotal" />
            <Text
              className="text-2xl text-red-700"
              value={`AUD ${(() => {
                return (subTotal || 0) * (guestAmount || 0);
              })()}`}
            />
          </Row>
        );
      }

      const addedSubTotal = form.watch("addedSubTotal") || 0;
      const isApplyDiscount = form.watch("isApplyDiscount");
      const preDiscountSubTotal = form.watch("preDiscountSubTotal") || 0;
      const addedVesselServices = form.watch("addedVesselServices") || [];
      const addedGenderSurcharge =
        addedVesselServices.find((service) => service.serviceName === "Gender Surcharge Fee")
          ?.price || 0;
      // Is Private Charter
      return (
        <Column className="!flex-row">
          {isApplyDiscount && preDiscountSubTotal > 0 && (
            <Row className="justify-between items-center">
              <Text
                className="text-base text-red-600"
                value={`You've got a 5% discount. Original price: AUD ${preDiscountSubTotal}`}
              />
            </Row>
          )}
          <Column className="items-end ml-auto">
            <Row className="gap-5">
              <Text className="text-lg" value="Subtotal" />
              <Text className="text-2xl text-red font-bold" value={`AUD ${addedSubTotal}`} />
            </Row>
            {addedGenderSurcharge > 0 && (
              <>
                <Row className="gap-2 mb-1">
                  <Text className="text-[11px] text-gray-600" value="" />
                  <Text
                    className="text-sm text-red font-semibold"
                    value={`+ ${addedGenderSurcharge}`}
                  />
                </Row>
                <div className="w-1/3 h-px bg-gray-300" />
                <Row className="gap-2 items-center">
                  <Text className="text-[11px] text-gray-600" value="" />
                  <Text
                    className="text-2xl text-red font-bold"
                    value={`${addedSubTotal + addedGenderSurcharge}`}
                  />
                </Row>
              </>
            )}
          </Column>
          {subTotalMin > addedSubTotal ? (
            <Row className="items-center justify-end gap-1">
              <AlertTriangle className="w-4 h-4 text-red-700" />
              <Text className="text-sm text-red-700" value={`From ${subTotalMin}`} />
            </Row>
          ) : null}
        </Column>
      );
    },
    [subTotal, subTotalMin]
  );

  return (
    <Column className={cn("flex-1 gap-8 rounded-md border-neutral-gray bg-white p-6", className)}>
      <VesselServiceTable
        form={form}
        isTicket={isTicket}
        guestAmount={guestAmount}
        charterDuration={charterDuration}
        vesselServices={vesselServices}
        packagePrice={packagePrice}
        isPrivateCharter={isPrivateCharter}
      />

      <CateringServiceTable
        form={form}
        menus={caterings}
        guestAmount={guestAmount}
        isPrivateCharter={isPrivateCharter}
      />

      <BeverageServiceTable
        form={form}
        packagePrice={packagePrice}
        menus={beverages as any}
        guestAmount={guestAmount}
        charterDuration={charterDuration}
        isPrivateCharter={isPrivateCharter}
      />

      <OtherServiceTable
        form={form}
        packagePrice={packagePrice}
        menus={others}
        charterDuration={charterDuration}
        isPrivateCharter={isPrivateCharter}
      />

      <AdditionalServiceTable
        form={form}
        isPrivateCharter={isPrivateCharter}
        isTicket={isTicket}
        packagePrice={packagePrice}
      />

      <SubTotal form={form} isTicket={isTicket} isPackage={isPackage} guestAmount={guestAmount} />
    </Column>
  );
}
