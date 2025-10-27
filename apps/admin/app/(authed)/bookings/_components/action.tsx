import { Booking } from "@workspace/schemas/booking";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@workspace/ui/components/dropdown-menu";
import { CheckCircle, Clock, EllipsisVerticalIcon, SquarePenIcon } from "lucide-react";
import Link from "next/link";
import { ComponentPropsWithRef, useState } from "react";

import { CancellationApprovalDialog } from "./cancellation-approval-dialog";
import { EditApprovalDialog } from "./edit-approval-dialog";
import { PostponeBookingDialog } from "./postpone-booking-dialog";

type Props = ComponentPropsWithRef<"div"> & {
  booking: Booking;
  isAdmin: boolean;
};

export const BookingAction = ({ booking, isAdmin }: Props) => {
  // const [active, setActive] = useState(false);
  // const [deactivate, setDeactivate] = useState(false);
  const [isCancellationDialogOpen, setIsCancellationDialogOpen] = useState(false);
  const [isPostponeDialogOpen, setIsPostponeDialogOpen] = useState(false);
  const [isEditRequestDialogOpen, setIsEditRequestDialogOpen] = useState(false);
  // const booking_status = useMemo(() => computeBookingStatus(booking), [booking]);

  return (
    <>
      {/* <ActivateBookingDialog booking={booking} open={active} onOpenChange={setActive} /> */}

      {/* <DeactivateBookingDialog booking={booking} open={deactivate} onOpenChange={setDeactivate} /> */}

      <CancellationApprovalDialog
        booking={booking}
        open={isCancellationDialogOpen}
        onOpenChange={setIsCancellationDialogOpen}
      />

      <PostponeBookingDialog
        booking={booking}
        open={isPostponeDialogOpen}
        onOpenChange={setIsPostponeDialogOpen}
      />

      <EditApprovalDialog
        booking={booking}
        open={isEditRequestDialogOpen}
        onOpenChange={setIsEditRequestDialogOpen}
        isAdmin={isAdmin}
      />

      <DropdownMenu>
        <DropdownMenuTrigger>
          <EllipsisVerticalIcon className="h-4 w-4 cursor-pointer" />
        </DropdownMenuTrigger>
        <DropdownMenuContent side="bottom" align="end">
          {/* {booking_status === "activated" && (
            <DropdownMenuItem onSelect={() => setDeactivate(true)}>
              <Ban className="size-4" />
              Deactivate
            </DropdownMenuItem>
          )}

          {booking_status === "deactivated" && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={() => setActive(true)}>
                <Check className="size-4" />
                Activate
              </DropdownMenuItem>
            </>
          )}

          {booking_status !== "deactivated" && (
            <>
              <DropdownMenuSeparator />
              <Link href={`/booking/${booking.documentId}/edit`}>
                <DropdownMenuItem>
                  <SquarePenIcon className="mr-2" />
                  Edit
                </DropdownMenuItem>
              </Link>
            </>
          )} */}

          <DropdownMenuSeparator />
          <Link href={`/bookings/${booking.documentId}`}>
            <DropdownMenuItem>
              <SquarePenIcon className="mr-2" />
              Detail
            </DropdownMenuItem>
          </Link>

          <DropdownMenuSeparator />
          <Link href={`/bookings/update?id=${booking.documentId}`}>
            <DropdownMenuItem>
              <SquarePenIcon className="mr-2" />
              Update
            </DropdownMenuItem>
          </Link>

          {booking.bookingStatus === "EDIT_REQUESTED" && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={() => setIsEditRequestDialogOpen(true)}>
                <CheckCircle className="mr-2" />
                Review Edit Request
              </DropdownMenuItem>
            </>
          )}

          {booking.bookingStatus === "CANCELLATION_REQUESTED" && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={() => setIsCancellationDialogOpen(true)}>
                <CheckCircle className="mr-2" />
                Review Cancellation
              </DropdownMenuItem>
            </>
          )}

          {booking.bookingStatus !== "POSTPONED" &&
            booking.bookingStatus !== "REQUESTED" &&
            booking.bookingStatus !== "CANCELLATION_REQUESTED" &&
            booking.bookingStatus !== "CANCELLED" &&
            booking.bookingStatus !== "OVERDUE_CANCELLATION" &&
            booking.bookingStatus !== "DONE" &&
            booking.bookingStatus !== "EDIT_REQUESTED" &&
            booking.bookingStatus !== "DRAFT" && (
              <>
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={() => setIsPostponeDialogOpen(true)}>
                  <Clock className="mr-2" />
                  Postpone Booking
                </DropdownMenuItem>
              </>
            )}
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  );
};
