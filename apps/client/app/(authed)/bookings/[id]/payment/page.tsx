"use client";

import PageTitle from "@client/app/(authed)/_components/page/title";
// import Forbidden from "@client/app/_components/forbidden";
import { FormHeader } from "@client/app/_components/form-header";
// import PermissionGuard from "@client/app/_guard/permission";
import { api } from "@client/trpc/react";
import { computeBookingStatus } from "@workspace/schemas/extra";
import { Button } from "@workspace/ui/components/button";
import { Card, CardContent } from "@workspace/ui/components/card";
import { LoadingSpinner } from "@workspace/ui/components/loading-spinner";
import { BookingStatus } from "@workspace/ui/components/status";
import { ChevronLeft, LayoutGrid } from "lucide-react";
import { useParams, useSearchParams } from "next/navigation";
import { useRouter } from "next/navigation";

import BookingPayment from "../../_components/payment";
import { useUser } from "@client/app/_hooks/session";

function BookingPaymentPageContent({ documentId }: { documentId: string }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const transactionId = searchParams.get("transactionId");

  const { data: booking, isLoading } = api.booking.getById.useQuery({
    documentId: documentId,
  });

  const { data: bookingTransactionResponse, isLoading: isTransactionLoading } =
    api.bookingTransaction.getById.useQuery(
      { documentId: transactionId! },
      { enabled: !!transactionId }
    );
  
  const { user, isLoading: isLoadingUser } = useUser();
  const bookingTransaction = bookingTransactionResponse?.data;

  const back = () => {
    router.replace("/bookings");
  };

  return (
    <div className="flex flex-col gap-4">
      <Card>
        <CardContent>
          {isLoading || isTransactionLoading || isLoadingUser ? (
            <LoadingSpinner size="lg" />
          ) : booking ? (
            <div className="flex flex-col gap-4">
              <FormHeader title="Booking Information" icon={<LayoutGrid />} />
              <BookingPayment booking={booking} transaction={bookingTransaction} user={user}/>
            </div>
          ) : null}
        </CardContent>
      </Card>
      <div className="flex justify-end">
        <Button variant="outline" onClick={back} className="w-fit">
          <ChevronLeft className="size-4" />
          Back To List
        </Button>
      </div>
    </div>
  );
}

function Status({ documentId }: { documentId: string }) {
  const { data: booking } = api.booking.getById.useQuery({
    documentId,
  });

  if (!booking) return null;

  return <BookingStatus status={computeBookingStatus(booking)} />;
}

export default function ClientDetailPage() {
  const { id: documentId } = useParams<{ id: string }>();

  const router = useRouter();

  const back = () => {
    router.back();
  };

  return (
    <div className="flex flex-col gap-7">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <PageTitle title="Booking Payment" onBack={back} />
          {/* <PermissionGuard requirement={findOnePermission}> */}
          <Status documentId={documentId} />
          {/* </PermissionGuard> */}
        </div>

        {/* <PermissionGuard requirement={updatePermission}> */}
        {/* </PermissionGuard> */}
      </div>
      {/* <PermissionGuard requirement={findOnePermission} fallback={}> */}
      <BookingPaymentPageContent documentId={documentId} />
      {/* </PermissionGuard> */}
    </div>
  );
}
