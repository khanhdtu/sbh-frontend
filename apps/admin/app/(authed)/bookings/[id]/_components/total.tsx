import { Column, Row } from "@workspace/ui/components/flex";
import { Text } from "@workspace/ui/components/text";

import { BookingGetter } from "../_helpers/booking-getter";

export function Total({ value, booking }: { value: number; booking: any }) {
  const getter = new BookingGetter(booking);
  const isApplyDiscount = booking?.isApplyDiscount || false;
  const preDiscountSubTotal = booking?.preDiscountSubTotal || 0;
  const addedVesselServices = getter.vessels();
  const addedGenderSurcharge =
    addedVesselServices.find((service: any) => service.serviceName === "Gender Surcharge Fee")
      ?.price || 0;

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
        <Row className="gap-4 rounded-xl border-table-divider items-center justify-end">
          <Text value="Total" className="text-lg font-medium" />
          <Text value={`AUD ${value.toString()}`} className="text-3xl text-red-600 font-medium" />
        </Row>
        {addedGenderSurcharge > 0 && (
          <>
            <Row className="gap-2 mt-1">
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
                value={`${value + addedGenderSurcharge}`}
              />
            </Row>
          </>
        )}
      </Column>
    </Column>
  );
}
