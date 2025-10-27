import { ZAddedBooking } from "@client/app/(authed)/bookings/_schemas/z-added-booking";
import { Column as Box } from "@workspace/ui/components/flex";
import { IconHeading } from "@workspace/ui/components/icon-heading";
import { Text } from "@workspace/ui/components/text";
import { MapPin } from "lucide-react";

type Props = {
  booking: ZAddedBooking;
};

export default function PickupDropoff({ booking }: Props) {
  // Helper function to format time from number (minutes since midnight)
  const formatTimeFromNumber = (timeInMinutes: number) => {
    const hours = Math.floor(timeInMinutes / 60);
    const minutes = timeInMinutes % 60;
    const period = hours >= 12 ? "PM" : "AM";
    const displayHours = hours > 12 ? hours - 12 : hours === 0 ? 12 : hours;
    return `${displayHours}:${minutes.toString().padStart(2, "0")} ${period}`;
  };

  return (
    <Box className="gap-4">
      <IconHeading icon={<MapPin />} text={"Pickup & Drop-off"} />

      <Box className="gap-3">
        {/* Preferred Pickup Wharf */}
        <div className="bg-gray-50 p-3 rounded-lg">
          <Text value="Preferred Pickup Wharf:" className="text-gray-600 text-sm" />
          <Text value={booking.pickupWharf?.displayName || "N/A"} className="font-medium" />
        </div>

        {/* Preferred Drop-off Wharf */}
        <div className="bg-gray-50 p-3 rounded-lg">
          <Text value="Preferred Drop-off Wharf:" className="text-gray-600 text-sm" />
          <Text value={booking.dropoffWharf?.displayName || "N/A"} className="font-medium" />
        </div>

        {/* Additional Pickup Wharfs */}
        {booking.wharves?.map((wharf: any, index: number) => (
          <div key={index} className="bg-gray-50 p-3 rounded-lg">
            <Text
              value={`Additional Pickup Wharf ${index + 1}:`}
              className="text-gray-600 text-sm"
            />
            <Text value={wharf.wharf?.displayName || "N/A"} className="font-medium" />
            {wharf.pickupTime && (
              <>
                <Text
                  value={`Additional Pickup Time ${index + 1}:`}
                  className="text-gray-600 text-sm mt-2"
                />
                <Text value={formatTimeFromNumber(wharf.pickupTime)} className="font-medium" />
              </>
            )}
          </div>
        ))}

        {/* Additional Drop-off Wharfs */}
        {booking.wharves?.map(
          (wharf: any, index: number) =>
            wharf.type === "DROPOFF" && (
              <div key={`dropoff-${index}`} className="bg-gray-50 p-3 rounded-lg">
                <Text
                  value={`Additional Drop-off Wharf ${index + 1}:`}
                  className="text-gray-600 text-sm"
                />
                <Text value={wharf.wharf?.displayName || "N/A"} className="font-medium" />
                {wharf.dropoffTime && (
                  <>
                    <Text
                      value={`Additional Drop-off Time ${index + 1}:`}
                      className="text-gray-600 text-sm mt-2"
                    />
                    <Text value={formatTimeFromNumber(wharf.dropoffTime)} className="font-medium" />
                  </>
                )}
              </div>
            )
        )}
      </Box>
    </Box>
  );
}
