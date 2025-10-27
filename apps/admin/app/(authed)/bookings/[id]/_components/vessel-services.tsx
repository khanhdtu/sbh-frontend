import { withCashier } from "@admin/app/(authed)/bookings/_helpers/cashier";
import { type ZAddedService } from "@admin/app/(authed)/bookings/_schemas/z-added-service";
import { PriceColumnTable as PriceColumnContext } from "@admin/app/(authed)/bookings/create/_tables/_priceColumnTable";
import { Row } from "@workspace/ui/components/flex";
import { Column } from "@workspace/ui/components/flex";
import { IconHeading } from "@workspace/ui/components/icon-heading";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@workspace/ui/components/table";
import { Text } from "@workspace/ui/components/text";
import { AlertTriangleIcon, Ship } from "lucide-react";

export function VesselServiceTable({
  vessels,
  services,
  booking,
}: {
  vessels?: ZAddedService[];
  services?: ZAddedService[];
  booking: any;
}) {
  const charterType = booking?.charterType || "PRIVATE_CHARTER";
  const vesselServices = charterType === "PRIVATE_CHARTER" ? vessels : services;

  return (
    <Column className="gap-4 rounded-xl border-table-divider">
      <IconHeading icon={<Ship className="size-5 text-neutral-gray" />} text="Vessel Services" />
      <Table>
        <TableHeader className="bg-off-white uppercase">
          <TableRow>
            <TableHead>Name/Description</TableHead>
            <TableHead>Price per unit</TableHead>
            <TableHead>Additional Hour Rate</TableHead>
            <TableHead>Duration</TableHead>
            <TableHead>Quantity</TableHead>
            <TableHead>Subtotal (AUD)</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {vesselServices?.length ? (
            vesselServices
              ?.sort((a: ZAddedService, b: ZAddedService) => {
                // First priority: Sort required services to the top
                if (a.isRequired && !b.isRequired) return -1;
                if (!a.isRequired && b.isRequired) return 1;

                // Second priority: Sort by order field - lower order number comes first
                const orderA = a.order || 999;
                const orderB = b.order || 999;
                return orderA - orderB;
              })
              ?.map(
                (item: ZAddedService, index: number) =>
                  item && (
                    <TableRow key={item.id + index.toString()}>
                      <TableCell className="min-w-[500px]">
                        <Column className="flex-1">
                          <Text value={item.serviceName} className="text-lg font-medium" />
                          {item.serviceName === "Hourly Rate" ? (
                            <Row className="justify-between gap-2">
                              {/* <Text
                                value={
                                  item.description ||
                                  `No available for ${"guestAmount"} guest(s) and ${"charterDuration"} hour(s)`
                                }
                                className={`text-sm ${!item.description ? "text-red-600" : "text-neutral-gray"}`}
                              /> */}
                              <Text
                                value={item?.description?.trim()}
                                className={`text-sm ${!item.description ? "text-red-600" : "text-neutral-gray"}`}
                              />
                              {!item.description && (
                                <AlertTriangleIcon className="size-4 text-red-600" />
                              )}
                            </Row>
                          ) : (
                            <Text value={item.description} className="text-sm text-neutral-gray" />
                          )}
                        </Column>
                      </TableCell>
                      <TableCell>
                        <PriceColumnContext service={item} />
                      </TableCell>
                      <TableCell>{item.additionalHourRate || "0"}</TableCell>
                      <TableCell>{item.duration || 0}</TableCell>
                      <TableCell>
                        <Text value={item.quantity?.toString() || "0"} />
                      </TableCell>
                      <TableCell>
                        <Row className="items-center justify-between gap-2">
                          <Text
                            value={withCashier(item)?.subTotal?.toString() || "0"}
                            className="text-red-600"
                          />
                        </Row>
                      </TableCell>
                    </TableRow>
                  )
              )
          ) : (
            <TableRow>
              <TableCell colSpan={6} className="text-center">
                <Text value="No vessel services" className="text-sm italic" />
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </Column>
  );
}
