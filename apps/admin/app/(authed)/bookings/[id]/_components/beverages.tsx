import { PriceColumnTable as PriceColumnContext } from "@admin/app/(authed)/bookings/create/_tables/_priceColumnTable";
import { Row } from "@workspace/ui/components/flex";
import { Column } from "@workspace/ui/components/flex";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@workspace/ui/components/table";
import { Text } from "@workspace/ui/components/text";
import { useCallback } from "react";

import { ZAddedBeverageService, ZAddedService } from "../../_schemas/z-added-service";

export function BeverageServiceTable({
  services,
  booking,
}: {
  services: ZAddedService[];
  booking: any;
}) {
  const calculateBeveragePrice = useCallback((beverage: any) => {
    // Handle structure with menuItem object (current structure)
    if (beverage.menuItem && typeof beverage.menuItem === "object") {
      return beverage.menuItem.price || 0;
    }

    // Handle structure with menuItems array (fallback)
    if (beverage.menuItems && Array.isArray(beverage.menuItems)) {
      return beverage.menuItems.reduce((total: number, item: any) => total + (item.price || 0), 0);
    }

    return beverage.price || 0;
  }, []);

  const charterType = booking?.charterType || "PRIVATE_CHARTER";
  return (
    <Column className="gap-1">
      <Row className="gap-4">
        <Text value="Beverage" />
      </Row>

      <Row className="rounded-xl border-table-divider">
        <Table>
          <TableHeader className="bg-off-white uppercase">
            <TableRow>
              <TableHead>Menu</TableHead>
              <TableHead>Name/Description</TableHead>
              <TableHead>Price</TableHead>
              <TableHead>Duration</TableHead>
              <TableHead>Quantity</TableHead>
              <TableHead>Subtotal (AUD)</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {services.length ? (
              services?.map((item: ZAddedBeverageService, index: number) => {
                return (
                  <TableRow key={item.id + index.toString()}>
                    <TableCell>
                      <Column className="items-start">
                        <Text value={item.menuName} className="font-medium" />
                      </Column>
                    </TableCell>
                    <TableCell>
                      <Text value={(item as any).menuItem?.name || item.name} />
                    </TableCell>
                    <TableCell>
                      {charterType !== "PRIVATE_CHARTER" ? (
                        <Text value={"0"} className="text-lg" />
                      ) : (
                        <PriceColumnContext service={item} />
                      )}
                    </TableCell>
                    <TableCell>
                      <Text value={booking.charterDuration?.toString() || "1"} />
                    </TableCell>
                    <TableCell>
                      <Text value={item.quantity?.toString() || "1"} />
                    </TableCell>
                    <TableCell>
                      <Row className="items-center justify-between">
                        <Text
                          value={
                            charterType !== "PRIVATE_CHARTER"
                              ? "0"
                              : (
                                  calculateBeveragePrice(item) *
                                  (item.quantity || 0) *
                                  Number(booking?.charterDuration || 0)
                                ).toString()
                          }
                          className="text-lg text-red-600"
                        />
                      </Row>
                    </TableCell>
                  </TableRow>
                );
              })
            ) : (
              <TableRow>
                <TableCell colSpan={6} className="text-center">
                  <Text value="No beverages" className="text-sm italic" />
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Row>
    </Column>
  );
}
