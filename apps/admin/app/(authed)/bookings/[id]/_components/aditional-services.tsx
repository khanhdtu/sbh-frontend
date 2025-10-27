import { PriceColumnTable as PriceColumnContext } from "@admin/app/(authed)/bookings/create/_tables/_priceColumnTable";
// import { api } from "@admin/trpc/react";
import { Button } from "@workspace/ui/components/button";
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
import { CheckIcon, ClockIcon, XIcon } from "lucide-react";
import { Grid2x2Plus } from "lucide-react";
import { useEffect, useState } from "react";

import { ZAddedService } from "../../_schemas/z-added-service";
import { useApprove } from "../_hooks/approve";
import { useReject } from "../_hooks/reject";

interface AdditionalServiceTableProps {
  services: ZAddedService[];
  bookingId: string;
  extraApprovedStatus: any;
  booking: any;
  currentUser: any;
}

export function AdditionalServiceTable({
  services,
  bookingId,
  extraApprovedStatus,
  booking,
  currentUser,
}: AdditionalServiceTableProps) {
  const charterType = booking?.charterType || "PRIVATE_CHARTER";
  // Get current user
  // const { data: currentUser } = api.user.me.useQuery();

  // Local state to track updated services - sync with props
  const [updatedServices, setUpdatedServices] = useState<ZAddedService[]>(services);

  // Update local state when services prop changes
  useEffect(() => {
    setUpdatedServices(services);
  }, [services]);

  const { approveExtra, isLoading: isApproveLoading } = useApprove();

  const { rejectExtra, isLoading: isRejectLoading } = useReject();

  // Use updated services for rendering
  const displayServices = updatedServices;

  // Remove firstPendingIndex logic - no longer needed
  // const firstPendingIndex = displayServices.findIndex(service =>
  //   service?.status?.toUpperCase() === "PENDING"
  // );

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

  // Check if current item can show action buttons - simplified logic
  const canShowActions = (status: string, extraId: string) => {
    const isPending = status?.toUpperCase() === "PENDING";
    const isBookingStatusAllowed = !["CANCELLED", "OVERDUE_CANCELLATION", "DONE", "DRAFT", "POSTPONED", "CANCELLATION_REQUESTED"].includes(booking?.bookingStatus?.toUpperCase());
    const isValidProvider =
      extraApprovedStatus
        ?.find(
          (extraApprovedStatus: any) =>
            extraApprovedStatus?.extra?.id?.toString() === extraId?.toString()
        )
        ?.provider?.id?.toString() === currentUser?.id?.toString();
    return isPending && isValidProvider && isBookingStatusAllowed;
  };

  // Handle approve action
  const handleApprove = (service: ZAddedService) => {
    const serviceProviderId = currentUser?.id?.toString() || "";
    approveExtra(bookingId as string, service.id.toString(), serviceProviderId);
  };

  // Handle reject action
  const handleReject = (service: ZAddedService) => {
    const serviceProviderId = currentUser?.id?.toString() || "";
    rejectExtra(bookingId as string, service.id.toString(), serviceProviderId);
  };

  return (
    <Column className="gap-4 rounded-xl border-table-divider">
      <IconHeading
        icon={<Grid2x2Plus className="size-5 text-neutral-gray" />}
        text="Additional Services"
      />
      <Table>
        <TableHeader className="bg-off-white uppercase">
          <TableRow>
            <TableHead>Name/Description</TableHead>
            {charterType === "PRIVATE_CHARTER" &&
              currentUser?.role?.name !== "Vessel Manager" &&
              currentUser?.role?.name !== "Service Provider" && (
                <TableHead>Price per unit</TableHead>
              )}
            <TableHead>Duration</TableHead>
            <TableHead>Quantity</TableHead>
            {currentUser?.role?.name !== "Vessel Manager" &&
              currentUser?.role?.name !== "Service Provider" && (
                <TableHead>Subtotal (AUD)</TableHead>
              )}
            <TableHead>Status</TableHead>
            <TableHead className="text-center">Action</TableHead>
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
                          className="font-medium"
                        />
                      </Column>
                    </TableCell>
                    {charterType === "PRIVATE_CHARTER" &&
                      currentUser?.role?.name !== "Vessel Manager" &&
                      currentUser?.role?.name !== "Service Provider" && (
                        <TableCell>
                          <Column className="flex-1">
                            <PriceColumnContext service={menu} />
                          </Column>
                        </TableCell>
                      )}
                    <TableCell>
                      <Text value={menu.duration?.toString() || "0"} className="text-lg" />
                    </TableCell>
                    <TableCell>
                      <Text value={menu.quantity?.toString() || "0"} className="text-lg" />
                    </TableCell>
                    {currentUser?.role?.name !== "Vessel Manager" &&
                      currentUser?.role?.name !== "Service Provider" && (
                        <TableCell>
                          <Row className="items-center justify-between">
                            <Text
                              value={
                                charterType == "PRIVATE_CHARTER" ? menu.subTotal?.toString() : "0"
                              }
                              className="text-lg text-red-600"
                            />
                          </Row>
                        </TableCell>
                      )}
                    <TableCell>{buildStatusContext(menu.status || "Loading...")}</TableCell>
                    <TableCell className="text-center">
                      {canShowActions(menu?.status || "", menu.id.toString()) ? (
                        <Row className="items-center justify-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            className="gap-2"
                            onClick={() => handleReject(menu)}
                            disabled={isRejectLoading}
                          >
                            <XIcon className="size-4" />
                            <Text value={isRejectLoading ? "Rejecting..." : "Reject"} />
                          </Button>
                          <Button
                            variant="default"
                            size="sm"
                            className="gap-2"
                            onClick={() => handleApprove(menu)}
                            disabled={isApproveLoading}
                          >
                            <CheckIcon className="size-4" />
                            <Text value={isApproveLoading ? "Approving..." : "Approve"} />
                          </Button>
                        </Row>
                      ) : menu?.status?.toUpperCase() === "PENDING" ? (
                        <Text
                          value="Awaiting approval from other providers"
                          className="text-center text-sm"
                        />
                      ) : null}
                    </TableCell>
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
    </Column>
  );
}
