import { ApprovalBookingDialog } from "@admin/app/(authed)/bookings/_components/dialog";
import { ZAddedBooking } from "@admin/app/(authed)/bookings/_schemas/z-added-booking";
import { numberToHours, numberToHoursV } from "@admin/app/utils/time";
import { api } from "@admin/trpc/react";
import { Button } from "@workspace/ui/components/button";
import { Column as Box, Column, Row } from "@workspace/ui/components/flex";
import { IconHeading } from "@workspace/ui/components/icon-heading";
import { Text } from "@workspace/ui/components/text";
import { Calendar, Check } from "lucide-react";
import { useState } from "react";

type Props = {
  booking: ZAddedBooking | undefined;
};

export default function BookingInformation({ booking }: Props) {
  const [isApprovalDialogOpen, setIsApprovalDialogOpen] = useState(false);
  // Get current user
  const { data: currentUser } = api.user.me.useQuery();

  if (!booking) return null;

  // Helper function to format date
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  // Helper function to format datetime with time
  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  const format = (val?: number | string) =>
    val !== undefined && val !== null ? numberToHoursV(Number(val)) : "N/A";

  return (
    <Box className="gap-4">
      <Row className="items-center justify-between">
        <IconHeading icon={<Calendar />} text={"Booking Information"} />
        {booking.bookingStatus === "REQUESTED" &&
          booking.charterApprovalStatus !== "APPROVED" &&
          (currentUser?.role?.name === "Admin" ||
            currentUser?.role?.name === "Super Admin" ||
            currentUser?.id === booking.vessel?.vesselManager?.id) && (
            <Button size="sm" variant="secondary" onClick={() => setIsApprovalDialogOpen(true)}>
              <Check className="h-4 w-4 mr-1" />
              <Text value="Approve" />
            </Button>
          )}
      </Row>

      <Row className="gap-8">
        {/* Left Column */}
        <Column className="w-1/2 flex-1 gap-4">
          <Row className="items-center">
            <Text value={"Preferred Vessel:"} className="min-w-[220px] text-gray-600" />
            <Text value={booking.vessel?.vesselName || "N/A"} className="font-medium" />
          </Row>

          <Row className="items-center">
            <Text value={"Number of Guests:"} className="min-w-[220px] text-gray-600" />
            <Text value={booking.numberOfGuest?.toString() || "N/A"} className="font-medium" />
          </Row>

          <Row className="items-center">
            <Text value={"Charter Duration:"} className="min-w-[220px] text-gray-600" />
            <Text value={`${booking.charterDuration || "N/A"} hours`} className="font-medium" />
          </Row>

          <Row className="items-center">
            <Text value={"Contact Person:"} className="min-w-[220px] text-gray-600" />
            <Text value={`${booking.contactPerson}`} className="font-medium" />
          </Row>
        </Column>

        {/* Right Column */}
        <Column className="w-1/2 flex-1 gap-4">
          <Row className="items-center">
            <Text value={"Charter Type:"} className="min-w-[220px] text-gray-600" />
            <Text value={booking.charterType.replace("_", " ") || "N/A"} className="font-medium" />
          </Row>

          <Row className="items-center">
            <Text value={"Charter Date:"} className="min-w-[220px] text-gray-600" />
            <Text
              value={booking.charterDate ? formatDate(booking.charterDate) : "N/A"}
              className="font-medium"
            />
          </Row>

          <Row className="items-center">
            <Text value={"Charter Time:"} className="min-w-[220px] text-gray-600" />
            <Text
              value={`${format(booking.charterStartTime)} - ${format(booking.charterEndTime)}`}
              className="font-medium"
            />
          </Row>
          <Row className="items-center">
            <Text value={"Contact Phone:"} className="min-w-[220px] text-gray-600" />
            <Text value={`${booking.contactPhone}`} className="font-medium" />
          </Row>
        </Column>
      </Row>

      <Column className="gap-3">
        <Row className="gap-8 bg-gray-50 rounded-lg p-5">
          {/* Preferred Pickup Wharf */}
          <Row className="w-1/2 gap-5 items-center">
            <Text value="Preferred Pickup Wharf:" className="w-[180px] text-gray-600 text-sm" />
            <Text value={booking.pickupWharf?.displayName || "N/A"} className="font-medium" />
          </Row>

          {/* Preferred Drop-off Wharf */}
          <Row className="w-1/2 gap-5 items-center">
            <Text value="Preferred Drop-off Wharf:" className="w-[200px] text-gray-600 text-sm" />
            <Text value={booking.dropoffWharf?.displayName || "N/A"} className="font-medium" />
          </Row>
        </Row>

        {/* Additional Pickup Wharfs */}
        {booking.wharves?.length ? (
          <Column className="gap-4 bg-gray-50 rounded-lg p-5">
            {booking.wharves
              ?.filter((wharf: any) => wharf.type === "PICKUP")
              .map((wharf: any, index: number) => (
                <Row key={wharf.wharf?.id + index} className="gap-8">
                  <Row className="bg-gray-50 rounded-lg w-1/2">
                    <Text
                      value={`Additional Pickup Wharf ${index + 1}:`}
                      className="text-gray-600 text-sm w-[200px]"
                    />
                    <Text value={wharf.wharf?.displayName || "N/A"} className="font-medium" />
                  </Row>

                  <Row className="w-1/2 gap-5 items-center w-1/2">
                    <Text
                      value={`Additional Pickup Time ${index + 1}:`}
                      className="w-[200px] text-gray-600 text-sm w-[200px]"
                    />
                    <Text value={numberToHours(wharf.time, true)} className="font-medium" />
                  </Row>
                </Row>
              ))}
          </Column>
        ) : (
          <></>
        )}

        {/* Additional Drop-off Wharfs */}
        {booking.wharves?.length ? (
          <Column className="gap-4 bg-gray-50 rounded-lg p-5">
            {booking.wharves
              ?.filter((wharf: any) => wharf.type === "DROPOFF")
              .map((wharf: any, index: number) => (
                <Row key={wharf.wharf?.id + index} className="gap-8">
                  <Row className="bg-gray-50 rounded-lg w-1/2">
                    <Text
                      value={`Additional Drop-off Wharf ${index + 1}:`}
                      className="text-gray-600 text-sm w-[200px]"
                    />
                    <Text value={wharf.wharf?.displayName || "N/A"} className="font-medium" />
                  </Row>

                  <Row className="w-1/2 gap-5 items-center w-1/2">
                    <Text
                      value={`Additional Drop-off Time ${index + 1}:`}
                      className="w-[200px] text-gray-600 text-sm w-[200px]"
                    />
                    <Text value={numberToHours(wharf.time, true)} className="font-medium" />
                  </Row>
                </Row>
              ))}
          </Column>
        ) : (
          <></>
        )}
      </Column>

      <Row className="gap-8">
        <Column className="w-1/2 gap-4">
          <Row className="gap-4">
            <Text value="Occasion:" className="w-[205px] text-gray-600" />
            <Text value={booking?.occasion?.name || "N/A"} className="font-medium" />
          </Row>

          <Row className="gap-4">
            <Text value="Age:" className="w-[205px] text-gray-600" />
            <Text
              value={booking.age === 0 || booking.age == null ? "N/A" : booking.age.toString()}
              className="font-medium"
            />
          </Row>

          <Row className="gap-4">
            <Text value="Remarks:" className="w-[205px] text-gray-600" />
            <Text value={booking.remarks || "N/A"} className="font-medium" />
          </Row>
        </Column>

        <Column className="w-1/2 gap-4">
          <Row className="gap-4">
            <Text value="Payment Await Duration:" className="w-[205px] text-gray-600" />
            <Text value={booking.paymentAwaitingDuration || "N/A"} className="font-medium" />
          </Row>

          <Row className="gap-4">
            <Text value="Pre Time:" className="w-[205px] text-gray-600" />
            <Text
              value={booking.preTime ? formatDateTime(booking.preTime) : "N/A"}
              className="font-medium"
            />
          </Row>

          <Row className="gap-4">
            <Text value="Pre Location:" className="w-[205px] text-gray-600" />
            <Text value={booking.preLocation || "N/A"} className="font-medium" />
          </Row>
        </Column>
      </Row>

      {/* Approval Booking Dialog */}
      <ApprovalBookingDialog
        booking={booking as any}
        open={isApprovalDialogOpen}
        onOpenChange={setIsApprovalDialogOpen}
      />
    </Box>
  );
}
