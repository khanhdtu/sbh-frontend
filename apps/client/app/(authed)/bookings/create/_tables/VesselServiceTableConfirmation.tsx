import { type ZAddedService } from "@client/app/(authed)/bookings/_schemas/z-added-service";
import { type ZForm } from "@client/app/(authed)/bookings/_schemas/z-form";
import { PriceColumnTable as PriceColumnContext } from "@client/app/(authed)/bookings/create/_tables/_priceColumnTable";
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
import { UseFormReturn } from "react-hook-form";

type ServiceForm = {
  extra: { id: number; extra_name: string };
  serviceName: string;
  quantity: number;
  description: string;
};
export function VesselServiceTableConfirmation({
  form,
  isTicket,
  vesselServices,
  packagePrice,
  guestAmount,
  charterDuration,
  isPrivateCharter,
}: {
  form: UseFormReturn<ZForm>;
  isTicket?: boolean;
  vesselServices?: any;
  packagePrice?: number;
  guestAmount?: number;
  charterDuration?: number;
  isPrivateCharter?: boolean;
}) {
  const addedVessels = form.watch("addedVesselServices");

  // merge default
  const defaultServices: ServiceForm[] = [
    {
      extra: { id: 0, extra_name: "Hourly Rate" },
      serviceName: "Hourly Rate",
      quantity: 1,
      description: "Thursdays to Sundays in December includes Captain, Crew & Wait Staff",
    },
    {
      extra: { id: 0, extra_name: "Wharf Fees" },
      serviceName: "Wharf Fees",
      quantity: 1,
      description: "Thursdays to Sundays in December includes Captain, Crew & Wait Staff",
    },
  ];

  const allServices = [...defaultServices, ...vesselServices];

  return (
    <>
      <Row className="items-center gap-4 mb-4 relative">
        <IconHeading icon={<Ship className="size-5 text-neutral-gray" />} text="Vessel Services" />
      </Row>

      <Row className="rounded-xl border-table-divider -mt-5">
        <Table>
          <TableHeader className="bg-off-white uppercase">
            <TableRow>
              <TableHead>Name/Description</TableHead>
              <TableHead>Price per unit</TableHead>
              <TableHead>Additional Hour Rate</TableHead>
              <TableHead>Duration</TableHead>
              <TableHead>{isTicket ? "Ticket(s)" : "Quantity"}</TableHead>
              <TableHead>Subtotal (AUD)</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {/* TICKET & PACKAGE CHARTER */}
            {!isPrivateCharter &&
              allServices?.map((item: ZAddedService, index: number) => (
                <TableRow key={item.id + index.toString()}>
                  <TableCell>
                    <Column className="flex-1">
                      <Text value={item.serviceName} className="text-lg" />
                      {/* <Text
                        value={
                          item.description?.trim()
                          ? item.description
                          : `No available for ${guestAmount} guest(s) and ${charterDuration} hour(s)`
                        }
                        className="text-sm text-red-600"
                      /> */}
                      <Text value={item.description?.trim()} className="text-sm text-red-600" />
                    </Column>
                  </TableCell>
                  <TableCell>{isPrivateCharter ? packagePrice || 0 : packagePrice || 0}</TableCell>
                  <TableCell>{item.additionalHourRate || "0"}</TableCell>
                  <TableCell>{charterDuration || 0}</TableCell>
                  <TableCell>{item.quantity || 0}</TableCell>
                  <TableCell>
                    <Text
                      className="text-red-600"
                      value={(
                        (packagePrice || 0) *
                        (isPrivateCharter ? guestAmount || 0 : charterDuration || 0)
                      ).toString()}
                    />
                  </TableCell>
                </TableRow>
              ))}
            {/* PRIVATE CHARTER */}
            {isPrivateCharter && addedVessels?.length
              ? addedVessels
                  ?.sort((a: ZAddedService, b: ZAddedService) => {
                    // First priority: Sort required services to the top
                    if (a.isRequired && !b.isRequired) return -1;
                    if (!a.isRequired && b.isRequired) return 1;

                    // Second priority: Sort by order field - lower order number comes first
                    const orderA = a.order || 999;
                    const orderB = b.order || 999;
                    return orderA - orderB;
                  })
                  ?.map((item: ZAddedService, index: number) => (
                    <TableRow key={item.id + index.toString()}>
                      <TableCell className="min-w-[500px]">
                        <Column className="flex-1">
                          <Text value={item.serviceName} className="text-lg" />
                          {item.serviceName === "Hourly Rate" ? (
                            <Row className="justify-between gap-2">
                              <Text
                                value={
                                  item.description ||
                                  `No available for ${guestAmount} guest(s) and ${charterDuration} hour(s)`
                                }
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
                          <Text className="text-red-600" value={item.subTotal?.toString() || "0"} />
                        </Row>
                      </TableCell>
                    </TableRow>
                  ))
              : null}
          </TableBody>
        </Table>
      </Row>
    </>
  );
}
