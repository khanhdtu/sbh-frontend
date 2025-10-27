import { ZAddedService } from "@admin/app/(authed)/bookings/_schemas/z-added-service";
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

export function OtherServiceTable({
  services,
  booking,
}: {
  services: ZAddedService[];
  booking: any;
}) {
  const charterType = booking?.charterType || "PRIVATE_CHARTER";

  return (
    <Column className="gap-1">
      <Row className="items-center justify-between gap-4">
        <Text value="Other" />
      </Row>

      <Row className="rounded-xl border-table-divider">
        {charterType === "PRIVATE_CHARTER" ? (
          <Table>
            <TableHeader className="bg-off-white uppercase">
              <TableRow>
                <TableHead>Name/Description</TableHead>
                <TableHead>Price per unit</TableHead>
                <TableHead>Guest</TableHead>
                <TableHead>Duration</TableHead>
                <TableHead>Subtotal (AUD)</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {services.length ? (
                services?.map((other, index: number) => (
                  <TableRow key={other.id + index.toString()}>
                    <TableCell>
                      <Column className="gap-1">
                        <Text value={other.name || other.serviceName} className="font-medium" />
                        {other.description && (
                          <Text value={other.description} className="text-xs" />
                        )}
                      </Column>
                    </TableCell>

                    <TableCell>
                      <Column className="flex-1">
                        <PriceColumnContext service={other} />
                      </Column>
                    </TableCell>

                    <TableCell>
                      <Text value={other.guestAmount?.toString() || "0"} />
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
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={6} className="text-center">
                    <Text value="No other services" className="text-sm italic" />
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        ) : (
          <Table>
            <TableHeader className="bg-off-white uppercase">
              <TableRow>
                <TableHead>Name/ </TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Subtotal (AUD)</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {services.length ? (
                services.map((other, index: number) => (
                  <TableRow key={other.id + index.toString()}>
                    <TableCell>
                      <Column className="gap-1">
                        <Text value={other.name} className="font-medium" />
                        {other.description && (
                          <Text value={other.description} className="text-xs" />
                        )}
                      </Column>
                    </TableCell>
                    <TableCell>
                      <Column className="flex-1">
                        <Text value={"0"} className="text-lg" />
                      </Column>
                    </TableCell>

                    <TableCell>
                      <Row className="items-center justify-between">
                        <Text className="text-red-600" value={"0"} />
                      </Row>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={3} className="text-center">
                    <Text value="No other services" className="text-sm italic" />
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        )}
      </Row>
    </Column>
  );
}
