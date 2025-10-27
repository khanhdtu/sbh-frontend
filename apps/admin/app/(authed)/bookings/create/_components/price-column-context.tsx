import { ZAddedService } from "../../_schemas/z-added-service";
import { Text } from "@workspace/ui/components/text";

export function PriceColumnContext(item: ZAddedService) {
  return (
    <>
      <Text value={item.subTotal?.toString() || '0'} className="text-lg text-red-600" />
    </>
  );
}
