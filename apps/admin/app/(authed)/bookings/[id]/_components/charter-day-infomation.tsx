import { ZAddedBooking } from "@admin/app/(authed)/bookings/_schemas/z-added-booking";
import { numberToHours } from "@admin/app/utils/time";
import { Column as Box, Column, Row } from "@workspace/ui/components/flex";
import { IconHeading } from "@workspace/ui/components/icon-heading";
import { Text } from "@workspace/ui/components/text";
import { Calendar } from "lucide-react";

type Props = {
  booking: ZAddedBooking | undefined;
};

export default function CharterDayInformation({ booking }: Props) {
  if (!booking) return null;

  // Helper function to format date
  // const formatDate = (dateString: string) => {
  //   return new Date(dateString).toLocaleDateString("en-US", {
  //     year: "numeric",
  //     month: "short",
  //     day: "numeric",
  //   });
  // };

  // // Helper function to format datetime with time
  // const formatDateTime = (dateString: string) => {
  //   const date = new Date(dateString);
  //   return date.toLocaleDateString("en-US", {
  //     year: "numeric",
  //     month: "short",
  //     day: "numeric",
  //     hour: "2-digit",
  //     minute: "2-digit",
  //     hour12: true,
  //   });
  // };

  // const format = (val?: number | string) =>
  //   val !== undefined && val !== null ? numberToHoursV(Number(val)) : "N/A";

  return (
    <Box className="gap-4">
      <Row className="items-center justify-between">
        <IconHeading icon={<Calendar />} text={"Charter Day Infomation"} />
      </Row>
      <Row className="gap-8">
        {/* Left Column */}
        <Column className="w-1/2 flex-1 gap-4">
          <Row className="items-center">
            <Text value={"Contact Person:"} className="min-w-[220px] text-gray-600" />
            <Text value={`${booking.contactPerson}`} className="font-medium" />
          </Row>
        </Column>
        {/* Right Column */}
        <Column className="w-1/2 flex-1 gap-4">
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
        <Column className="w-full gap-4">
          <Row className="gap-4">
            <Text value="Remarks:" className="w-[205px] text-gray-600" />
            <Text value={booking?.remarksApproveBooking || "N/A"} className="font-medium" />
          </Row>
        </Column>
      </Row>
    </Box>
  );
}
