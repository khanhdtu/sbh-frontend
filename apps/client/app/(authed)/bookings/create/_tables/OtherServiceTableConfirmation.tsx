import { type ZForm } from "@client/app/(authed)/bookings/_schemas/z-form";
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
import { UseFormReturn } from "react-hook-form";

import { PriceColumnTable as PriceColumnContext } from "./_priceColumnTable";

export function OtherServiceTableConfirmation({
  form,
  menus,
  packagePrice,
  charterDuration,
  isPrivateCharter,
}: {
  form: UseFormReturn<ZForm>;
  menus?: any;
  packagePrice?: number;
  charterDuration?: number;
  isPrivateCharter?: boolean;
}) {
  const addedOthers = form.watch("addedOthers");
  const type = form.watch("charterTypeId") || "PRIVATE_CHARTER";
  return (
    <Column className="gap-1">
      <Row className="items-center justify-between gap-4">
        <Text value="Other" />
      </Row>

      <Row className="rounded-xl border-table-divider">
        <Table>
          <TableHeader className="bg-off-white uppercase">
            <TableRow>
              <TableHead>Name/Description</TableHead>
              <TableHead>Price per unit</TableHead>
              <TableHead>Duration</TableHead>
              <TableHead>Subtotal (AUD)</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {/* TICKET & PACKAGE CHARTER */}
            {!isPrivateCharter &&
              menus?.map((menu: any) => (
                <TableRow key={menu.id}>
                  <TableCell>
                    <Text value={menu?.name} />
                  </TableCell>

                  <TableCell>
                    <Text value={menu?.price || packagePrice || 0} />
                  </TableCell>

                  {/* <TableCell>
                  <Text
                    value={menu?.quantity || 0}
                  />
                </TableCell> */}

                  <TableCell>
                    <Text value={charterDuration?.toString() || "1"} />
                  </TableCell>

                  <TableCell>
                    <Row className="items-center justify-between">
                      <Text
                        className="text-red-600"
                        value={
                          type !== "PRIVATE_CHARTER"
                            ? "0"
                            : `${(menu?.price || packagePrice || 0) * (charterDuration || 0)}`
                        }
                      />
                    </Row>
                  </TableCell>
                </TableRow>
              ))}
            {/* PRIVATE CHARTER */}
            {isPrivateCharter &&
              addedOthers?.map((other: any, index: number) => (
                <TableRow key={other.id + index.toString()}>
                  <TableCell>
                    <Column className="gap-1">
                      <Text value={other.name || other.serviceName} />
                      {other.description && <Text value={other.description} className="text-xs" />}
                    </Column>
                  </TableCell>

                  <TableCell>
                    <Column className="flex-1">
                      <PriceColumnContext service={other} />
                    </Column>
                  </TableCell>

                  <TableCell>
                    <Text value={other.duration?.toString() || "0"} />
                  </TableCell>

                  <TableCell>
                    <Row className="items-center justify-between">
                      <Text className="text-red-600" value={other.subTotal?.toString() || "0"} />
                    </Row>
                  </TableCell>
                </TableRow>
              ))}
          </TableBody>
        </Table>
      </Row>
    </Column>
  );
}
