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
import { ClockIcon, XIcon } from "lucide-react";
import { Grid2x2Plus } from "lucide-react";
import { useEffect, useState } from "react";

import { ZAddedService } from "../../_schemas/z-added-service";

interface AdditionalServiceTableProps {
  services: ZAddedService[];
  booking: any;
}

export function AdditionalServiceTable({ services, booking }: AdditionalServiceTableProps) {
  console.log(":::SERVICES:::", services);

  const charterType = booking?.charterType || "PRIVATE_CHARTER";

  // Local state to track updated services - sync with props
  const [updatedServices, setUpdatedServices] = useState<ZAddedService[]>(services);

  // Update local state when services prop changes
  useEffect(() => {
    setUpdatedServices(services);
  }, [services]);

  // Use updated services for rendering
  const displayServices = updatedServices;

  const buildStatusContext = (status: string) => {
    const getStatusConfig = (status: string) => {
      switch (status?.toUpperCase()) {
        case "PENDING":
          return {
            bgColor: "bg-red-700",
            textColor: "text-white",
            icon: <ClockIcon className="size-4" />,
          };
        case "APPROVED":
          return {
            bgColor: "bg-teal-500",
            textColor: "text-white",
            icon: "✓", // Checkmark icon
          };
        case "REJECTED":
          return {
            bgColor: "bg-gray-600",
            textColor: "text-white",
            icon: <XIcon className="size-4" />,
          };
        default:
          return {
            bgColor: "bg-gray-400",
            textColor: "text-white",
            icon: "?",
          };
      }
    };

    const config = getStatusConfig(status);

    return (
      <Row className={`items-center gap-2 rounded-md px-3 py-1 ${config.bgColor} w-fit`}>
        <Text value={config.icon as any} className={`${config.textColor} text-sm`} />
        <Text value={status} className={`${config.textColor} text-[12px] font-medium`} />
      </Row>
    );
  };

  return (
    <Column className="gap-4 rounded-xl border-table-divider">
      <IconHeading
        icon={<Grid2x2Plus className="size-5 text-neutral-gray" />}
        text="Additional Services"
      />
      <div className="overflow-x-auto -mx-4 px-4 lg:mx-0 lg:px-0">
        <Table>
          <TableHeader className="bg-off-white uppercase">
            <TableRow>
              <TableHead className="min-w-[200px]">Name/Description</TableHead>
              {charterType === "PRIVATE_CHARTER" && (
                <TableHead className="min-w-[120px]">Price per unit</TableHead>
              )}
              <TableHead className="min-w-[100px]">Duration</TableHead>
              <TableHead className="min-w-[100px]">Quantity</TableHead>
              <TableHead className="min-w-[140px]">Subtotal (AUD)</TableHead>
              <TableHead className="min-w-[120px]">Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {displayServices.length ? (
              displayServices?.map(
                (menu, index: number) =>
                  menu && (
                    <TableRow key={menu.id + index.toString()}>
                      <TableCell>
                        <Column className="gap-1">
                          <Text
                            value={menu.extra_name || menu.serviceName || menu.name}
                            className="text-sm lg:text-base font-medium"
                          />
                        </Column>
                      </TableCell>
                      {charterType === "PRIVATE_CHARTER" && (
                        <TableCell>
                          <Column className="flex-1">
                            <PriceColumnContext service={menu} />
                          </Column>
                        </TableCell>
                      )}
                      <TableCell>
                        <Text
                          value={menu.duration?.toString() || "0"}
                          className="text-sm lg:text-base"
                        />
                      </TableCell>
                      <TableCell>
                        <Text
                          value={menu.quantity?.toString() || "0"}
                          className="text-sm lg:text-base"
                        />
                      </TableCell>
                      <TableCell>
                        <Row className="items-center justify-between">
                          <Text
                            value={
                              charterType == "PRIVATE_CHARTER" ? menu.subTotal?.toString() : "0"
                            }
                            className="text-sm lg:text-base text-red-600 font-medium"
                          />
                        </Row>
                      </TableCell>
                      <TableCell>{buildStatusContext(menu.status || "Loading...")}</TableCell>
                    </TableRow>
                  )
              )
            ) : (
              <TableRow>
                <TableCell colSpan={7} className="text-center">
                  <Text value="No additional services" className="text-sm italic" />
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </Column>
  );
}
