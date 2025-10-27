import { Column, Row } from "@workspace/ui/components/flex";
import { Text } from "@workspace/ui/components/text";

export function Total({ value, booking }: { value: number; booking: any }) {
  const isApplyDiscount = booking?.isApplyDiscount || false;
  const preDiscountSubTotal = booking?.preDiscountSubTotal || 0;
  return (
    <Column className="!flex-row flex-col gap-3 lg:gap-4">
      {isApplyDiscount && preDiscountSubTotal > 0 && (
        <Row className="justify-between items-center">
          <Text
            className="text-sm lg:text-base text-red-600"
            value={`You've got a 5% discount. Original price: AUD ${preDiscountSubTotal}`}
          />
        </Row>
      )}
      <Row className="gap-2 lg:gap-4 rounded-xl border-table-divider items-center justify-end ml-auto flex-wrap">
        <Text value="Total" className="text-base lg:text-lg font-medium" />
        <Text
          value={`AUD ${value.toString()}`}
          className="text-2xl lg:text-3xl text-red-600 font-medium"
        />
      </Row>
    </Column>
  );
}
