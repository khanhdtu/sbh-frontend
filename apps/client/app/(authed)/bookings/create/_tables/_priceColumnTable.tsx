import { getPriceTypeLabel } from "@client/app/(authed)/bookings/_helpers/cashier";
import { ZAddedService } from "@client/app/(authed)/bookings/_schemas/z-added-service";
import { Column, Row } from "@workspace/ui/components/flex";
import { Text } from "@workspace/ui/components/text";

export function PriceColumnTable({
  service,
  defaultPrice = 0,
}: {
  service: ZAddedService;
  defaultPrice?: number;
}) {
  const getPriceContext = () => {
    // Use defaultPrice if provided, otherwise use service.price
    const basePrice = defaultPrice || service.price || 0;

    const hasEventPricePercentage =
      service.eventPrice && service.eventPriceType?.toLowerCase().includes("percentage");
    const hasNewPricePercentage =
      service.newPrice && service.newPriceType?.toLowerCase().includes("percentage");
    const hasEventPriceFlat =
      service.eventPrice && service.eventPriceType?.toLowerCase().includes("flat");
    const hasNewPriceFlat =
      service.newPrice && service.newPriceType?.toLowerCase().includes("flat");

    // Handle both eventPrice and newPrice with percentage
    if (hasEventPricePercentage && hasNewPricePercentage) {
      const extraEventPrice = (basePrice * (service?.eventPrice || 0)) / 100;
      const extraNewPrice = (basePrice * (service?.newPrice || 0)) / 100;
      return (
        <Row className="gap-1 items-center">
          <Text value={basePrice.toString()} />
          <Text value={`(+${extraEventPrice.toString()})`} className="text-red-500 text-[11px]" />
          <Text value={`(+${extraNewPrice.toString()})`} className="text-red-500 text-[11px]" />
        </Row>
      );
    }

    // Handle both eventPrice and newPrice with flat
    if (hasEventPriceFlat && hasNewPriceFlat) {
      return (
        <Row className="gap-1 items-center">
          <Text value={basePrice.toString()} className="line-through" />
          <Text value={service.eventPrice?.toString()} className="text-red-500 text-[11px]" />
          <Text value={`(+${service.newPrice?.toString()})`} className="text-red-500 text-[11px]" />
        </Row>
      );
    }

    // Handle eventPrice percentage + newPrice flat
    if (hasEventPricePercentage && hasNewPriceFlat) {
      const extraEventPrice = (basePrice * (service?.eventPrice || 0)) / 100;
      const extraNewPrice = service.newPrice || 0;
      return (
        <Row className="gap-1 items-center">
          <Text value={basePrice.toString()} className="line-through" />
          <Text value={`${extraNewPrice.toString()}`} className="text-red-500" />
          <Text value={`(+${extraEventPrice.toString()})`} className="text-red-500 text-[11px]" />
        </Row>
      );
    }

    // Handle eventPrice flat + newPrice percentage
    if (hasEventPriceFlat && hasNewPricePercentage) {
      const extraPrice = (basePrice * (service?.newPrice || 0)) / 100;
      return (
        <Row className="gap-1 items-center">
          <Text value={basePrice.toString()} className="line-through" />
          <Text value={service.eventPrice?.toString()} className="text-red-500 text-[11px]" />
          <Text value={`(+${extraPrice.toString()})`} className="text-red-500 text-[11px]" />
        </Row>
      );
    }

    // Handle newPrice with percentage only
    if (hasNewPricePercentage) {
      const extraPrice = (basePrice * (service?.newPrice || 0)) / 100;
      return (
        <Row className="gap-1 items-center">
          <Text value={basePrice.toString()} />
          <Text value={`(+${extraPrice.toString()})`} className="text-red-500 text-[11px]" />
        </Row>
      );
    }

    // Handle newPrice with flat only
    if (hasNewPriceFlat) {
      return (
        <Row className="gap-1 items-center">
          <Text value={basePrice.toString()} className="line-through" />
          <Text value={service.newPrice?.toString()} className="text-red-500 text-[11px]" />
        </Row>
      );
    }

    // Handle eventPrice with percentage only
    if (hasEventPricePercentage) {
      return (
        <Row className="gap-1 items-center">
          <Text value={basePrice.toString()} />
          <Text
            value={`(+${(((service?.eventPrice || 0) * basePrice) / 100).toString()})`}
            className="text-red-500 text-[11px]"
          />
        </Row>
      );
    }

    // Handle eventPrice with flat only
    if (hasEventPriceFlat) {
      return (
        <Row className="gap-1 items-center">
          <Text value={basePrice.toString()} className="line-through" />
          <Text value={service.eventPrice?.toString()} className="text-red-500 text-[11px]" />
        </Row>
      );
    }

    if (service.promotion) {
      const promotionType = service.promotion?.discount_type?.toLowerCase();
      let promotionValue = 0;
      if (promotionType.includes("percentage")) {
        promotionValue = basePrice - (basePrice * (service.promotion?.discount_value || 0)) / 100;
      }
      if (promotionType.includes("new")) {
        promotionValue = service.promotion?.discount_value || 0;
      }
      return (
        <Row className="gap-1 items-center">
          <Text value={basePrice.toString()} className="line-through" />
          <Text value={promotionValue.toString()} className="text-red-500" />
        </Row>
      );
    }

    // Default case
    return <Text value={basePrice.toString()} />;
  };

  return (
    <Column>
      {getPriceContext()}
      <Text value={getPriceTypeLabel(service)} className="text-[10px] text-gray-500" />
    </Column>
  );
}
