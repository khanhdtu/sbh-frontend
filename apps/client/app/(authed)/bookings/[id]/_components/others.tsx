import { ZAddedService } from "@client/app/(authed)/bookings/_schemas/z-added-service";
import { PriceColumnTable as PriceColumnContext } from "@client/app/(authed)/bookings/create/_tables/_priceColumnTable";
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

      <div className="rounded-xl border-table-divider overflow-x-auto -mx-4 px-4 lg:mx-0 lg:px-0">
        {charterType === "PRIVATE_CHARTER" ? (
          <Table>
            <TableHeader className="bg-off-white uppercase">
              <TableRow>
                <TableHead className="min-w-[200px]">Name/Description</TableHead>
                <TableHead className="min-w-[120px]">Price per unit</TableHead>
                <TableHead className="min-w-[100px]">Guest</TableHead>
                <TableHead className="min-w-[100px]">Duration</TableHead>
                <TableHead className="min-w-[140px]">Subtotal (AUD)</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {services.length ? (
                services?.map((other, index: number) => (
                  <TableRow key={other.id + index.toString()}>
                    <TableCell>
                      <Column className="gap-1">
                        <Text
                          value={other.name || other.serviceName}
                          className="text-sm lg:text-base font-medium"
                        />
                        {other.description && (
                          <Text
                            value={other.description}
                            className="text-xs lg:text-sm text-gray-600"
                          />
                        )}
                      </Column>
                    </TableCell>

                    <TableCell>
                      <Column className="flex-1">
                        <PriceColumnContext service={other} />
                      </Column>
                    </TableCell>

                    <TableCell>
                      <Text
                        value={other.guestAmount?.toString() || "0"}
                        className="text-sm lg:text-base"
                      />
                    </TableCell>

                    <TableCell>
                      <Text
                        value={other.duration?.toString() || "0"}
                        className="text-sm lg:text-base"
                      />
                    </TableCell>

                    <TableCell>
                      <Row className="items-center justify-between">
                        <Text
                          className="text-sm lg:text-base text-red-600 font-medium"
                          value={other.subTotal?.toString() || "0"}
                        />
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
                <TableHead className="min-w-[200px]">Name/ </TableHead>
                <TableHead className="min-w-[120px]">Price</TableHead>
                <TableHead className="min-w-[140px]">Subtotal (AUD)</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {services.length ? (
                services.map((other, index: number) => (
                  <TableRow key={other.id + index.toString()}>
                    <TableCell>
                      <Column className="gap-1">
                        <Text value={other.name} className="text-sm lg:text-base font-medium" />
                        {other.description && (
                          <Text
                            value={other.description}
                            className="text-xs lg:text-sm text-gray-600"
                          />
                        )}
                      </Column>
                    </TableCell>
                    <TableCell>
                      <Column className="flex-1">
                        <Text value={"0"} className="text-sm lg:text-base" />
                      </Column>
                    </TableCell>

                    <TableCell>
                      <Row className="items-center justify-between">
                        <Text
                          className="text-sm lg:text-base text-red-600 font-medium"
                          value={"0"}
                        />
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
      </div>
    </Column>
  );
}
