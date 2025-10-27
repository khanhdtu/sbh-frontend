"use client";

import { api } from "@client/trpc/react";
import { Card, CardContent } from "@workspace/ui/components/card";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

function PendingPaymentPageContent({
  retryCount,
  status,
}: {
  retryCount: number;
  status?: string;
}) {
  const shouldShowGoBackMessage = retryCount >= 5 && status === "PENDING_PAYMENT";

  return (
    <Card>
      <CardContent className="flex flex-col items-center justify-center">
        <div className="relative h-[98px] w-[98px]">
          <svg className="h-full w-full" viewBox="0 0 100 100">
            <circle
              className="stroke-orange-500"
              strokeWidth="4"
              fill="white"
              cx="50"
              cy="50"
              r="45"
            />
            <path
              className="stroke-orange-500"
              strokeWidth="4"
              fill="none"
              d="M35 25 H65 L50 45 L65 65 H35 L50 45 Z"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <div className="text-center">
          <p className="text-orange-500 text-lg font-medium">
            {shouldShowGoBackMessage
              ? "Please go back to booking detail"
              : "Waiting for a payment!"}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

export default function PendingPaymentPage() {
  const { documentId } = useParams<{ documentId: string }>();
  const [inactive, setInactive] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [currentStatus, setCurrentStatus] = useState<string | undefined>();
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const router = useRouter();

  const { refetch } = api.bookingTransaction.getById.useQuery({
    documentId: documentId,
  });

  const resetTimer = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setInactive(false);
    timeoutRef.current = setTimeout(() => {
      setInactive(true);
    }, 60 * 1000);
  };

  useEffect(() => {
    const events = ["mousemove", "keydown", "click"];
    events.forEach((e) => window.addEventListener(e, resetTimer));
    resetTimer();

    return () => {
      events.forEach((e) => window.removeEventListener(e, resetTimer));
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;

    const fetchAndRetry = async () => {
      const result = await refetch();
      const status = result.data?.data?.transactionStatus;
      setCurrentStatus(status);

      if (status === "PENDING_PAYMENT") {
        setRetryCount((prev) => {
          const newCount = prev + 1;
          if (newCount >= 5) {
            if (interval) clearInterval(interval);
          }
          return newCount;
        });
      } else {
        if (interval) clearInterval(interval);
        toast.success("Payment successful!");
        router.push(`/bookings`);
      }
    };

    if (inactive) {
      fetchAndRetry();
      interval = setInterval(fetchAndRetry, 30 * 1000);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [inactive, refetch, router]);

  return (
    <div className="flex h-full flex-col gap-7">
      <PendingPaymentPageContent retryCount={retryCount} status={currentStatus} />
    </div>
  );
}
