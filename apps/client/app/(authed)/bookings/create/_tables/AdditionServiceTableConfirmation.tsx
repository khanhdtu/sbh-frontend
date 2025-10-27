import { type ZForm } from "@client/app/(authed)/bookings/_schemas/z-form";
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
import { Grid2x2Plus } from "lucide-react";
import { UseFormReturn } from "react-hook-form";

import { PriceColumnTable as PriceColumnContext } from "./_priceColumnTable";

export function AdditionalServiceTableConfirmation({
  form,
  isTicket,
  packagePrice,
  isPrivateCharter,
}: {
  form: UseFormReturn<ZForm>;
  isTicket?: boolean;
  packagePrice?: number;
  isPrivateCharter?: boolean;
}) {
  const additionalServices = form.watch("additionalServices");
  const addedAdditionalServices = form.watch("addedAdditionalServices");
  const charterDuration = form.watch("charterDuration");

  return (
    <>
      <Row className="gap-4 relative">
        <IconHeading
          icon={<Grid2x2Plus className="size-5 text-neutral-gray" />}
          text="Additional Services"
        />
      </Row>
      <Row className="rounded-xl border-table-divider">
        <Table>
          <TableHeader className="bg-off-white uppercase">
            <TableRow>
              <TableHead>Name/Description</TableHead>
              <TableHead>Price per unit</TableHead>
              <TableHead>Duration</TableHead>
              <TableHead>{isTicket ? "Ticket(s)" : "Quantity"}</TableHead>
              <TableHead>Subtotal (AUD)</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {/* TICKET & PACKAGE CHARTER */}
            {!isPrivateCharter &&
              additionalServices?.map((menu: any) => (
                <TableRow key={menu.id}>
                  <TableCell>
                    <Text value={menu.extra.extra_name} />
                  </TableCell>

                  <TableCell>
                    <Text value={menu.extra.priceByText || menu.extra.price || packagePrice || 0} />
                  </TableCell>

                  <TableCell>
                    <Text value={String(charterDuration) || "0"} className="text-lg" />
                  </TableCell>

                  <TableCell>
                    <Text value={menu.quantity || 0} className="text-lg" />
                  </TableCell>

                  <TableCell>
                    <Row className="items-center justify-between">
                      <Text
                        className="text-red-600"
                        value={
                          menu.extra.priceByText || `${0 * (menu.extra.price || packagePrice || 0)}`
                        }
                      />
                    </Row>
                  </TableCell>
                </TableRow>
              ))}
            {/* PRIVATE CHARTER */}
            {isPrivateCharter &&
              addedAdditionalServices?.map(
                (menu) =>
                  menu && (
                    <TableRow key={menu.id}>
                      <TableCell>
                        <Column className="gap-1">
                          <Text value={menu.extra_name || menu.serviceName || menu.name} />
                        </Column>
                      </TableCell>
                      <TableCell>
                        <Column className="flex-1">
                          <PriceColumnContext service={menu} />
                        </Column>
                      </TableCell>
                      <TableCell>
                        <Text value={menu.duration?.toString() || "0"} className="text-lg" />
                      </TableCell>
                      <TableCell>
                        <Text value={menu.quantity?.toString() || "0"} className="text-lg" />
                      </TableCell>
                      <TableCell>
                        <Row className="items-center justify-between">
                          <Text
                            value={menu.subTotal?.toString() || "0"}
                            className="text-lg text-red-600"
                          />
                        </Row>
                      </TableCell>
                    </TableRow>
                  )
              )}
          </TableBody>
        </Table>
      </Row>
    </>
  );
}
