// import { PriceColumnTable as PriceColumnContext } from "@client/app/(authed)/bookings/create/_tables/_priceColumnTable";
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

      <div className="rounded-xl border-table-divider overflow-x-auto -mx-4 px-4 lg:mx-0 lg:px-0">
        <Table>
          <TableHeader className="bg-off-white uppercase">
            <TableRow>
              <TableHead className="min-w-[150px]">Menu</TableHead>
              <TableHead className="min-w-[150px]">Name/Description</TableHead>
              <TableHead className="min-w-[120px]">Price</TableHead>
              <TableHead className="min-w-[100px]">Duration</TableHead>
              <TableHead className="min-w-[100px]">Quantity</TableHead>
              <TableHead className="min-w-[140px]">Subtotal (AUD)</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {services.length ? (
              services?.map((item: ZAddedBeverageService, index: number) => {
                return (
                  <TableRow key={item.id + index.toString()}>
                    <TableCell>
                      <Column className="items-start">
                        <Text value={item.menuName} className="text-sm lg:text-base font-medium" />
                      </Column>
                    </TableCell>
                    <TableCell>
                      <Text
                        value={(item as any).menuItem?.name || item.name}
                        className="text-sm lg:text-base"
                      />
                    </TableCell>
                    <TableCell>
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
                        className="text-sm lg:text-base text-red-600 font-medium"
                      />
                    </TableCell>
                    <TableCell>
                      <Text
                        value={booking.charterDuration?.toString() || "1"}
                        className="text-sm lg:text-base"
                      />
                    </TableCell>
                    <TableCell>
                      <Text
                        value={item.quantity?.toString() || "1"}
                        className="text-sm lg:text-base"
                      />
                    </TableCell>
                    <TableCell>
                      <Row className="items-center justify-between">
                        <Text
                          value={
                            charterType !== "PRIVATE_CHARTER" ? "0" : item.subTotal?.toString()
                          }
                          className="text-sm lg:text-base text-red-600 font-medium"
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
      </div>
    </Column>
  );
}
