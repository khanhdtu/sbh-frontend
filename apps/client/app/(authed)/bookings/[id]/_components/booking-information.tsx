import { ZAddedBooking } from "@client/app/(authed)/bookings/_schemas/z-added-booking";
import { numberToHours, numberToHoursV } from "@client/app/utils/time";
import { Column as Box, Column, Row } from "@workspace/ui/components/flex";
import { IconHeading } from "@workspace/ui/components/icon-heading";
import { Text } from "@workspace/ui/components/text";
import { Calendar } from "lucide-react";

type Props = {
  booking: ZAddedBooking | undefined;
};

export default function BookingInformation({ booking }: Props) {
  // Get current user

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
      </Row>

      <div className="flex flex-col lg:flex-row gap-4 lg:gap-8">
        {/* Left Column */}
        <Column className="w-full lg:w-1/2 flex-1 gap-3 lg:gap-4 min-w-0">
          <Row className="items-start flex-col sm:flex-row sm:items-center min-w-0">
            <Text
              value={"Preferred Vessel:"}
              className="min-w-[150px] sm:w-[150px] lg:w-[180px] shrink-0 text-sm lg:text-base text-gray-600"
            />
            <Text
              value={booking.vessel?.vesselName || "N/A"}
              className="font-medium text-sm lg:text-base break-words min-w-0"
            />
          </Row>

          <Row className="items-start flex-col sm:flex-row sm:items-center min-w-0">
            <Text
              value={"Number of Guests:"}
              className="min-w-[150px] sm:w-[150px] lg:w-[180px] shrink-0 text-sm lg:text-base text-gray-600"
            />
            <Text
              value={booking.numberOfGuest?.toString() || "N/A"}
              className="font-medium text-sm lg:text-base min-w-0"
            />
          </Row>

          <Row className="items-start flex-col sm:flex-row sm:items-center min-w-0">
            <Text
              value={"Charter Duration:"}
              className="min-w-[150px] sm:w-[150px] lg:w-[180px] shrink-0 text-sm lg:text-base text-gray-600"
            />
            <Text
              value={`${booking.charterDuration || "N/A"} hours`}
              className="font-medium text-sm lg:text-base min-w-0"
            />
          </Row>
          <Row className="items-start flex-col sm:flex-row sm:items-center min-w-0">
            <Text
              value={"Contact Person:"}
              className="min-w-[150px] sm:w-[150px] lg:w-[180px] shrink-0 text-sm lg:text-base text-gray-600"
            />
            <Text
              value={`${booking.contactPerson}`}
              className="font-medium text-sm lg:text-base break-words min-w-0"
            />
          </Row>
        </Column>

        {/* Right Column */}
        <Column className="w-full lg:w-1/2 flex-1 gap-3 lg:gap-4 min-w-0">
          <Row className="items-start flex-col sm:flex-row sm:items-center min-w-0">
            <Text
              value={"Charter Type:"}
              className="min-w-[150px] sm:w-[150px] lg:w-[180px] shrink-0 text-sm lg:text-base text-gray-600"
            />
            <Text
              value={booking.charterType.replace("_", " ") || "N/A"}
              className="font-medium text-sm lg:text-base min-w-0"
            />
          </Row>

          <Row className="items-start flex-col sm:flex-row sm:items-center min-w-0">
            <Text
              value={"Charter Date:"}
              className="min-w-[150px] sm:w-[150px] lg:w-[180px] shrink-0 text-sm lg:text-base text-gray-600"
            />
            <Text
              value={booking.charterDate ? formatDate(booking.charterDate) : "N/A"}
              className="font-medium text-sm lg:text-base min-w-0"
            />
          </Row>

          <Row className="items-start flex-col sm:flex-row sm:items-center min-w-0">
            <Text
              value={"Charter Time:"}
              className="min-w-[150px] sm:w-[150px] lg:w-[180px] shrink-0 text-sm lg:text-base text-gray-600"
            />
            <Text
              value={`${format(booking.charterStartTime)} - ${format(booking.charterEndTime)}`}
              className="font-medium text-sm lg:text-base min-w-0"
            />
          </Row>
          <Row className="items-start flex-col sm:flex-row sm:items-center min-w-0">
            <Text
              value={"Contact Phone:"}
              className="min-w-[150px] sm:w-[150px] lg:w-[180px] shrink-0 text-sm lg:text-base text-gray-600"
            />
            <Text
              value={`${booking.contactPhone}`}
              className="font-medium text-sm lg:text-base break-all min-w-0"
            />
          </Row>
        </Column>
      </div>

      <Column className="gap-3">
        <div className="flex flex-col gap-3 lg:gap-4 bg-gray-50 rounded-lg p-4 lg:p-5">
          {/* Preferred Pickup Wharf */}
          <Row className="gap-3 lg:gap-5 items-start flex-col sm:flex-row sm:items-center min-w-0">
            <Text
              value="Preferred Pickup Wharf:"
              className="w-full sm:w-[200px] shrink-0 text-gray-600 text-xs lg:text-sm"
            />
            <Text
              value={booking.pickupWharf?.displayName || "N/A"}
              className="font-medium text-sm lg:text-base break-words overflow-hidden min-w-0 flex-1"
            />
          </Row>

          {/* Preferred Drop-off Wharf */}
          <Row className="gap-3 lg:gap-5 items-start flex-col sm:flex-row sm:items-center min-w-0">
            <Text
              value="Preferred Drop-off Wharf:"
              className="w-full sm:w-[200px] shrink-0 text-gray-600 text-xs lg:text-sm"
            />
            <Text
              value={booking.dropoffWharf?.displayName || "N/A"}
              className="font-medium text-sm lg:text-base break-words overflow-hidden min-w-0 flex-1"
            />
          </Row>
        </div>

        {/* Additional Pickup Wharfs */}
        {booking.wharves?.length ? (
          <Column className="gap-3 lg:gap-4 bg-gray-50 rounded-lg p-4 lg:p-5">
            {booking.wharves
              ?.filter((wharf: any) => wharf.type === "PICKUP")
              .map((wharf: any, index: number) => (
                <div
                  key={wharf.wharf?.id + index}
                  className="flex flex-col lg:flex-row gap-3 lg:gap-8"
                >
                  <Row className="w-full lg:w-1/2 gap-3 lg:gap-5 items-start flex-col sm:flex-row sm:items-center min-w-0">
                    <Text
                      value={`Additional Pickup Wharf ${index + 1}:`}
                      className="text-gray-600 text-xs lg:text-sm w-full sm:w-[200px] shrink-0"
                    />
                    <Text
                      value={wharf.wharf?.displayName || "N/A"}
                      className="font-medium text-sm lg:text-base break-words min-w-0"
                    />
                  </Row>

                  <Row className="w-full lg:w-1/2 gap-3 lg:gap-5 items-start flex-col sm:flex-row sm:items-center min-w-0">
                    <Text
                      value={`Additional Pickup Time ${index + 1}:`}
                      className="w-full sm:w-[200px] shrink-0 text-gray-600 text-xs lg:text-sm"
                    />
                    <Text
                      value={numberToHours(wharf.time, true)}
                      className="font-medium text-sm lg:text-base min-w-0"
                    />
                  </Row>
                </div>
              ))}
          </Column>
        ) : (
          <></>
        )}

        {/* Additional Drop-off Wharfs */}
        {booking.wharves?.length ? (
          <Column className="gap-3 lg:gap-4 bg-gray-50 rounded-lg p-4 lg:p-5">
            {booking.wharves
              ?.filter((wharf: any) => wharf.type === "DROPOFF")
              .map((wharf: any, index: number) => (
                <div
                  key={wharf.wharf?.id + index}
                  className="flex flex-col lg:flex-row gap-3 lg:gap-8"
                >
                  <Row className="w-full lg:w-1/2 gap-3 lg:gap-5 items-start flex-col sm:flex-row sm:items-center min-w-0">
                    <Text
                      value={`Additional Drop-off Wharf ${index + 1}:`}
                      className="text-gray-600 text-xs lg:text-sm w-full sm:w-[200px] shrink-0"
                    />
                    <Text
                      value={wharf.wharf?.displayName || "N/A"}
                      className="font-medium text-sm lg:text-base break-words min-w-0"
                    />
                  </Row>

                  <Row className="w-full lg:w-1/2 gap-3 lg:gap-5 items-start flex-col sm:flex-row sm:items-center min-w-0">
                    <Text
                      value={`Additional Drop-off Time ${index + 1}:`}
                      className="w-full sm:w-[200px] shrink-0 text-gray-600 text-xs lg:text-sm"
                    />
                    <Text
                      value={numberToHours(wharf.time, true)}
                      className="font-medium text-sm lg:text-base min-w-0"
                    />
                  </Row>
                </div>
              ))}
          </Column>
        ) : (
          <></>
        )}
      </Column>

      <div className="flex flex-col lg:flex-row gap-4 lg:gap-8">
        <Column className="w-full lg:w-1/2 gap-3 lg:gap-4 min-w-0">
          <Row className="gap-3 lg:gap-4 items-start flex-col sm:flex-row sm:items-center min-w-0">
            <Text
              value="Occasion:"
              className="w-full sm:w-[150px] lg:w-[180px] shrink-0 text-sm lg:text-base text-gray-600"
            />
            <Text
              value={booking?.occasion?.name || "N/A"}
              className="font-medium text-sm lg:text-base break-words min-w-0"
            />
          </Row>

          <Row className="gap-3 lg:gap-4 items-start flex-col sm:flex-row sm:items-center min-w-0">
            <Text
              value="Age:"
              className="w-full sm:w-[150px] lg:w-[180px] shrink-0 text-sm lg:text-base text-gray-600"
            />
            <Text
              value={booking.age === 0 || booking.age == null ? "N/A" : booking.age.toString()}
              className="font-medium text-sm lg:text-base min-w-0"
            />
          </Row>

          <Row className="gap-3 lg:gap-4 items-start flex-col sm:flex-row sm:items-center min-w-0">
            <Text
              value="Remarks:"
              className="w-full sm:w-[150px] lg:w-[180px] shrink-0 text-sm lg:text-base text-gray-600"
            />
            <Text
              value={booking.remarks || "N/A"}
              className="font-medium text-sm lg:text-base break-words min-w-0"
            />
          </Row>
        </Column>

        <Column className="w-full lg:w-1/2 gap-3 lg:gap-4 min-w-0">
          <Row className="gap-3 lg:gap-4 items-start flex-col sm:flex-row sm:items-center min-w-0">
            <Text
              value="Payment Await Duration:"
              className="w-full sm:w-[150px] lg:w-[180px] shrink-0 text-sm lg:text-base text-gray-600"
            />
            <Text
              value={booking.paymentAwaitingDuration || "N/A"}
              className="font-medium text-sm lg:text-base min-w-0"
            />
          </Row>

          <Row className="gap-3 lg:gap-4 items-start flex-col sm:flex-row sm:items-center min-w-0">
            <Text
              value="Pre Time:"
              className="w-full sm:w-[150px] lg:w-[180px] shrink-0 text-sm lg:text-base text-gray-600"
            />
            <Text
              value={booking.preTime ? formatDateTime(booking.preTime) : "N/A"}
              className="font-medium text-sm lg:text-base break-words min-w-0"
            />
          </Row>

          <Row className="gap-3 lg:gap-4 items-start flex-col sm:flex-row sm:items-center min-w-0">
            <Text
              value="Pre Location:"
              className="w-full sm:w-[150px] lg:w-[180px] shrink-0 text-sm lg:text-base text-gray-600"
            />
            <Text
              value={booking.preLocation || "N/A"}
              className="font-medium text-sm lg:text-base break-words min-w-0"
            />
          </Row>
        </Column>
      </div>
    </Box>
  );
}
