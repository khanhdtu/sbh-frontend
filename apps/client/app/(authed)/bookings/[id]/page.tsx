"use client";

import { Card as PageContainer } from "@workspace/ui/components/card";
import { Send } from "lucide-react";
import { useRouter } from "next/navigation";
import { use } from "react";

import { withSuitedMode } from "../_hocs/withSuitedMode";
import { useGetBookingByID } from "../_hooks/get-booking-id";
import { AdditionalServiceTable } from "./_components/aditional-services";
import { BeverageServiceTable } from "./_components/beverages";
import BookingInformation from "./_components/booking-information";
import { BookingPostCharterTable } from "./_components/booking-post-charter-table";
import { BookingSummarySidebar } from "./_components/booking-summary-sidebar";
import { BookingTransactionTable } from "./_components/booking-transaction";
import { CateringServiceTable } from "./_components/caterings";
import { ChangeHistoryTable } from "./_components/change-history-table";
import Loading from "./_components/loading";
import { OtherServiceTable } from "./_components/others";
import { PageHeader } from "./_components/page-header";
import { Total } from "./_components/total";
import { VesselServiceTable } from "./_components/vessel-services";
import { BookingGetter } from "./_helpers/booking-getter";

type Props = {
  params: Promise<{
    id: string;
  }>;
};

function BookingDetailPage({ params }: Props) {
  const { id: documentId } = use(params);
  const { booking, isLoading } = useGetBookingByID({ documentId });
  const getter = new BookingGetter(booking);
  const router = useRouter();
  //postpone booking
  // const [isPostponeDialogOpen, setIsPostponeDialogOpen] = useState(false);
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
          // postpone: {
          //   onClick: () => setIsPostponeDialogOpen(true),
          // },
          edit: {
            onClick: () => router.push(`/bookings/update?id=${documentId}`),
          },
          export: {
            onClick: () => console.log("Export clicked"),
            variant: "destructive",
          },
        }}
      />

      <div className="mx-0 lg:mx-6 gap-4 lg:gap-6 relative grid grid-cols-1 lg:grid-cols-3 xl:grid-cols-4 lg:px-0 pb-6">
        {/* Sidebar - Shows first on mobile */}
        <aside className="col-span-1 lg:order-2">
          <BookingSummarySidebar booking={booking} totalPaid={getter.total()} />
        </aside>

        {/* Main Content */}
        <PageContainer className="col-span-1 lg:col-span-2 xl:col-span-3 lg:order-1 gap-6 lg:gap-12 px-4 lg:px-10 py-4 lg:py-6">
          <BookingInformation booking={getter.self()} />
          <VesselServiceTable
            vessels={getter.vessels()}
            services={getter.service()}
            booking={booking}
          />
          <CateringServiceTable services={getter.caterings()} booking={booking} />
          <BeverageServiceTable services={getter.beverages()} booking={booking} />
          <OtherServiceTable services={getter.others()} booking={booking} />
          <AdditionalServiceTable services={getter.extras()} booking={booking} />
          <ChangeHistoryTable changeHistories={getter.changeHistories()} />
          {/* <RatingTable
            rating={booking?.rating}
            feedback={booking?.feedback}
            bookingId={booking?.documentId.toString() || ""}
          /> */}
          <BookingPostCharterTable postCharterData={getter.postCharterCheck() || null} />
          <BookingTransactionTable
            bookingTransaction={getter.bookingTransactions()}
            bookingDocumentId={documentId || ""}
            bookingStatus={booking?.bookingStatus || ""}
          />

          <Total value={getter.total()} booking={booking} />
          <Loading isLoading={isLoading} />
        </PageContainer>
      </div>
    </>
  );
}

// Export with HOC
export default withSuitedMode(BookingDetailPage);
