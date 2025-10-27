"use client";

import { api } from "@admin/trpc/react";
import { Card as PageContainer } from "@workspace/ui/components/card";
import { Send } from "lucide-react";
import { useRouter } from "next/navigation";
import { use } from "react";
import { useState } from "react";

import { PostponeBookingDialog } from "../_components/postpone-booking-dialog";
import { withSuitedMode } from "../_hocs/withSuitedMode";
import { useGetBookingByID } from "../_hooks/get-booking-id";
import { AdditionalServiceTable } from "./_components/aditional-services";
import { BeverageServiceTable } from "./_components/beverages";
import BookingInformation from "./_components/booking-information";
import { BookingPostCharterTable } from "./_components/booking-post-charter-table";
import { BookingTransactionTable } from "./_components/booking-transaction";
import { CateringServiceTable } from "./_components/caterings";
import { ChangeHistoryTable } from "./_components/change-history-table";
import CharterDayInformation from "./_components/charter-day-infomation";
import ClientInformation from "./_components/client-information";
import Loading from "./_components/loading";
import { OtherServiceTable } from "./_components/others";
import { PageHeader } from "./_components/page-header";
import { PostCharterModal } from "./_components/post-charter";
import { RatingTable } from "./_components/rating-table";
import { Total } from "./_components/total";
import { VesselServiceTable } from "./_components/vessel-services";
import { BookingGetter } from "./_helpers/booking-getter";
import { useGetExtraApprovedStatus } from "./_hooks/get-extra-approved-status";

type Props = {
  params: Promise<{
    id: string;
  }>;
};

function BookingDetailPage({ params }: Props) {
  const { id: documentId } = use(params);
  const { booking, isLoading } = useGetBookingByID({ documentId });
  const { extraApprovedStatus, isLoading: isExtraApprovedStatusLoading } =
    useGetExtraApprovedStatus({ bookingId: booking?.id.toString() || "" });
  const getter = new BookingGetter(booking);
  const router = useRouter();
  //post charter
  const [openPostCharter, setOpenPostCharter] = useState(false);
  //postpone booking
  const [isPostponeDialogOpen, setIsPostponeDialogOpen] = useState(false);
  const { data: currentUser } = api.user.me.useQuery();
  return (
    <>
      <PageHeader
        booking={
          booking
            ? {
                documentId: booking.documentId,
                bookingStatus: booking.bookingStatus,
                refId: booking.refId,
                postCharterCheck: booking.postCharterCheck,
              }
            : undefined
        }
        title="Booking Details"
        backHref="/bookings"
        badge={{
          label: `ID: #${booking?.refId || "N/A"}`,
          variant: "secondary",
        }}
        statusBadge={{
          label: booking?.bookingStatus || "Loading...",
          icon: <Send className="h-3 w-3" />,
        }}
        actions={{
          postpone: {
            onClick: () => setIsPostponeDialogOpen(true),
          },
          edit: {
            onClick: () => router.push(`/bookings/update?id=${documentId}`),
          },
          export: {
            onClick: async () => {
              if (booking?.id) {
                try {
                  // Call the Xero invoice PDF API endpoint
                  const response = await fetch(
                    `https://dev-sbh-be.yellowocean-92ab1503.australiaeast.azurecontainerapps.io/api/xero/invoice/${booking.id}/pdf`,
                    {
                      method: "GET",
                      headers: {
                        "Content-Type": "application/json",
                      },
                    }
                  );

                  if (response.ok) {
                    // Get the PDF blob from the response
                    const blob = await response.blob();

                    // Create a download link and trigger download
                    const url = window.URL.createObjectURL(blob);
                    const link = document.createElement("a");
                    link.href = url;
                    link.download = `invoice-${booking.refId || booking.id}.pdf`;
                    document.body.appendChild(link);
                    link.click();

                    // Clean up
                    document.body.removeChild(link);
                    window.URL.revokeObjectURL(url);
                  } else {
                    console.error("Failed to download PDF:", response.statusText);
                    alert("Failed to download PDF. Please try again.");
                  }
                } catch (error) {
                  console.error("Error downloading PDF:", error);
                  alert("An error occurred while downloading the PDF. Please try again.");
                }
              }
            },
            variant: "destructive",
          },
          postCharter: {
            onClick: () => setOpenPostCharter(true),
          },
        }}
      />

      <PageContainer className="mx-6 px-10 gap-12 relative">
        <ClientInformation client={getter.client()} currentUser={currentUser} />
        <BookingInformation booking={getter.self()} />

        {currentUser?.role?.name !== "Service Provider" && (
          <>
            <VesselServiceTable
              vessels={getter.vessels()}
              services={getter.service()}
              booking={booking}
            />
            <CateringServiceTable services={getter.caterings()} booking={booking} />
            <BeverageServiceTable services={getter.beverages()} booking={booking} />
            <OtherServiceTable services={getter.others()} booking={booking} />
          </>
        )}
        <AdditionalServiceTable
          services={getter.extras()}
          bookingId={booking?.id.toString() || ""}
          extraApprovedStatus={extraApprovedStatus}
          booking={booking}
          currentUser={currentUser}
        />
        <CharterDayInformation booking={getter.self()} />
        <ChangeHistoryTable changeHistories={getter.changeHistories()} />
        <RatingTable
          rating={booking?.rating}
          feedback={booking?.feedback}
          bookingId={booking?.documentId.toString() || ""}
        />
        {currentUser?.role?.name !== "Service Provider" && (
          <>
            <BookingPostCharterTable postCharterData={getter.postCharterCheck() || null} />
          </>
        )}
        {currentUser?.role?.name !== "Vessel Manager" &&
          currentUser?.role?.name !== "Service Provider" && (
            <BookingTransactionTable
              bookingTransactions={getter.bookingTransactions()}
              booking={booking}
              postCharterData={getter.postCharterCheck() || null}
            />
          )}

        {currentUser?.role?.name !== "Vessel Manager" &&
          currentUser?.role?.name !== "Service Provider" && (
            <Total value={getter.total()} booking={booking} />
          )}
        <Loading isLoading={isLoading || isExtraApprovedStatusLoading} />
      </PageContainer>

      <PostCharterModal
        open={openPostCharter}
        onOpenChange={setOpenPostCharter}
        bookingId={booking?.id || 0}
        bookingDocumentId={documentId}
        bookingTransaction={getter.bookingTransactions()}
        bookingStatus={booking?.bookingStatus || ""}
      />

      {/* Postpone Booking Dialog */}
      {booking && (
        <PostponeBookingDialog
          booking={booking as any}
          open={isPostponeDialogOpen}
          onOpenChange={setIsPostponeDialogOpen}
        />
      )}
    </>
  );
}

// Export with HOC
export default withSuitedMode(BookingDetailPage);
