"use client";

import { numberToHoursV } from "@client/app/utils/time";
import { api } from "@client/trpc/react";
import { computeBookingStatus } from "@workspace/schemas/booking";
import { List } from "@workspace/ui/components/list";
import { BookingStatus } from "@workspace/ui/components/status";
import { format } from "date-fns";
import { CircleAlert, Star } from "lucide-react";
import { type ComponentPropsWithRef, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { useShallow } from "zustand/shallow";

import { RatingModal } from "../[id]/_components/rating-modal";
import { useBookingsTableStore } from "../_store/bookings-provider";
import { BookingAction } from "./action";
import { FiveStarModal } from "./five-star-modal";

type Props = ComponentPropsWithRef<"div">;

export default function BookingTable({ className, ...props }: Props) {
  const queryParams = useBookingsTableStore(
    useShallow((state) => ({
      pagination: state.pagination,
      filters: state.filters,
      sort: state.sort,
      setPagination: state.setPagination,
      setSort: state.setSort,
    }))
  );

  const { data, isLoading, error } = api.booking.list.useQuery(queryParams);
  const utils = api.useUtils();

  // State to track ratings for each booking
  const [bookingRatings, setBookingRatings] = useState<Record<string, number>>({});
  // State to track which rating modal is open
  const [openRatingModal, setOpenRatingModal] = useState<{
    bookingId: string;
    rating: number;
  } | null>(null);
  // State to track 5-star modal
  const [openFiveStarModal, setOpenFiveStarModal] = useState<{ bookingId: string } | null>(null);

  const { mutate: updateRating } = api.booking.rating.useMutation({
    onSuccess: (_data, variables) => {
      if (variables.feedback) {
        toast.success("Rating and feedback saved successfully!");
        setOpenRatingModal(null);
      } else {
        toast.success("5-star rating saved successfully!");
      }
      // Reset local rating state to show actual data from database
      setBookingRatings((prev) => {
        const newRatings = { ...prev };
        delete newRatings[variables.documentId];
        return newRatings;
      });
      // Invalidate the booking list and the specific booking to refresh the data
      utils.booking.getById.invalidate({ documentId: variables.documentId });
      utils.booking.list.invalidate();
    },
    onError: (error) => {
      console.error("Failed to save rating:", error);
      toast.error("Failed to save rating and feedback");
    },
  });

  const handleRatingChange = (bookingId: string, rating: number) => {
    // If rating is below 5 stars, show the feedback modal (don't update local state yet)
    if (rating < 5) {
      setOpenRatingModal({ bookingId, rating });
    } else if (rating === 5) {
      // For 5 stars, immediately save the rating and show confirmation modal
      setBookingRatings((prev) => ({
        ...prev,
        [bookingId]: rating,
      }));
      updateRating({
        documentId: bookingId,
        rating: 5,
        feedback: undefined,
      });
      setOpenFiveStarModal({ bookingId });
    }
  };

  const handleFeedbackSubmit = (feedback: string) => {
    if (openRatingModal) {
      // Update local state to show the rating
      setBookingRatings((prev) => ({
        ...prev,
        [openRatingModal.bookingId]: openRatingModal.rating,
      }));

      updateRating({
        documentId: openRatingModal.bookingId,
        rating: openRatingModal.rating,
        feedback: feedback,
      });
    }
  };

  const memoData = useMemo(() => data?.data ?? [], [data]);
  const paginationMeta = data?.meta?.pagination;

  useEffect(() => {
    if (error) {
      toast.error(error?.message);
    }
  }, [error]);

  return (
    <>
      <List
        className={className}
        data={memoData as any}
        isLoading={isLoading}
        pageIndex={queryParams.pagination.pageIndex}
        pageSize={queryParams.pagination.pageSize}
        totalItems={paginationMeta?.total}
        totalPages={paginationMeta?.pageCount}
        onPageChange={(pageIndex) => {
          queryParams.setPagination({ ...queryParams.pagination, pageIndex });
        }}
        onPageSizeChange={(pageSize) => {
          const newPagination = { ...queryParams.pagination, pageSize: pageSize, pageIndex: 0 };
          queryParams.setPagination(newPagination);
        }}
        renderItem={(item: any) => {
          const booking = item;
          const isRefund = booking.bookingTransactions.find(
            (transaction: any) => transaction.category == "BOOKING_REFUND"
          );

          const remainingFee = isRefund
            ? 0
            : booking.bookingTransactions
                .filter((transaction: any) => transaction.transactionStatus === "PENDING_PAYMENT")
                .reduce(
                  (sum: number, transaction: any) => sum + (transaction.remainingAmount || 0),
                  0
                );
          return (
            <div className="flex flex-col md:flex-row justify-between lg:items-center lg:justify-start gap-2 lg:gap-6 h-auto h-[130px] ">
              {/* Vessel Image */}
              <div className="w-full md:w-[200px] lg:w-[270px] h-[170px] bg-gray-200 rounded overflow-hidden flex-shrink-0 flex items-center ">
                {booking.vessel?.vesselPosts?.files[0]?.url ? (
                  <img
                    src={booking.vessel?.vesselPosts?.files[0]?.url}
                    alt={booking.vessel.vesselName || "Vessel"}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gray-300 flex items-center justify-center text-gray-500 text-sm">
                    No Image
                  </div>
                )}
              </div>

              {/* Booking Details */}
              <div className="flex-1 space-y-3">
                {/* Vessel Name */}
                <h3 className="text-xl font-semibold text-black">
                  {booking.vessel?.vesselName || "Unknown Vessel"}
                </h3>

                {/* Status Row */}
                <div className="flex flex-col items-start lg:flex-row lg:items-center gap-2">
                  {/* ID Badge */}
                  <div className="px-3 py-1 bg-white border border-gray-200 rounded text-sm text-gray-600 w-auto h-auto">
                    ID: #{booking.refId}
                  </div>

                  {/* Status Badge */}
                  <div className="flex items-center gap-2">
                    <BookingStatus
                      status={computeBookingStatus(booking)}
                      className="h-auto"
                      textClass="overflow-hidden text-ellipsis whitespace-nowrap lg:max-w-none"
                    />
                    {booking.bookingTransactions.find(
                      (transaction: any) => transaction.transactionStatus === "PENDING_PAYMENT"
                    ) && <CircleAlert className="text-gray-500" />}
                  </div>
                </div>

                {/* Information Grid */}
                <div className="space-y-2">
                  <div className="flex justify-between lg:justify-start items-center gap-2">
                    <span className="text-sm text-gray-600 w-24">Request on:</span>
                    <span className="text-sm text-gray-800 text-right lg:text-left">
                      {booking.createdAt ? format(new Date(booking.createdAt), "MMM dd yyyy") : "-"}
                    </span>
                  </div>

                  <div className="flex justify-between lg:justify-start items-center gap-2">
                    <span className="text-sm text-gray-600 w-24">Charter on:</span>
                    <span className="text-sm text-gray-800 text-right lg:text-left">
                      {format(booking.charterDate, "MMM dd yyyy")}{" "}
                      {booking.charterStartTime && booking.charterEndTime
                        ? `${numberToHoursV(booking.charterStartTime)} - ${numberToHoursV(booking.charterEndTime)}`
                        : ""}
                    </span>
                  </div>

                  {booking.bookingStatus === "CANCELLED" ? (
                    <div className="flex justify-between lg:justify-start items-center gap-2">
                      <span className="text-sm text-gray-600 w-24">Reason:</span>
                      <span className="text-sm text-gray-800 text-right lg:text-left">
                        {booking.rejectionReason || "-"}
                      </span>
                    </div>
                  ) : (
                    <div className="flex justify-between lg:justify-start items-center gap-2">
                      <span className="text-sm text-gray-600 w-24">Remaining fee:</span>
                      <span className="text-lg font-semibold text-red-600 text-right lg:text-left">
                        AUD {remainingFee}
                      </span>
                    </div>
                  )}
                  {booking.bookingStatus === "DONE" ? (
                    <div className="flex justify-between lg:justify-start items-center gap-2">
                      <RatingField
                        label="Rating"
                        value={bookingRatings[booking.documentId] ?? booking.rating}
                        onChange={(rating) => handleRatingChange(booking.documentId, rating)}
                        feedback={booking.feedback}
                        onAddFeedback={() => {
                          // Open rating modal for adding feedback
                          const currentRating =
                            bookingRatings[booking.documentId] ?? booking.rating ?? 0;
                          if (currentRating > 0) {
                            setOpenRatingModal({
                              bookingId: booking.documentId,
                              rating: currentRating,
                            });
                          }
                        }}
                      />
                    </div>
                  ) : null}
                </div>
              </div>

              {/* Price Display */}
              <div className="text-left flex items-center">
                <div className="text-xl font-semibold text-black">AUD {booking.totalFee}</div>
              </div>

              {/* Action Menu */}
              <div className="flex items-center gap-2 ml-auto">
                <BookingAction booking={booking} />
              </div>
            </div>
          );
        }}
        {...props}
      />

      {/* Rating Modal */}
      {openRatingModal && (
        <RatingModal
          open={!!openRatingModal}
          onOpenChange={(open) => {
            if (!open) {
              // If modal is closed without submitting, reset the rating
              setBookingRatings((prev) => {
                const newRatings = { ...prev };
                delete newRatings[openRatingModal.bookingId];
                return newRatings;
              });
              setOpenRatingModal(null);
            }
          }}
          rating={openRatingModal?.rating || 0}
          onSubmitFeedback={handleFeedbackSubmit}
        />
      )}

      {/* 5-Star Modal */}
      {openFiveStarModal && (
        <FiveStarModal
          open={!!openFiveStarModal}
          onOpenChange={(open) => !open && setOpenFiveStarModal(null)}
        />
      )}
    </>
  );

  //rating field
  function RatingField({
    label,
    value,
    onChange,
    feedback,
    onAddFeedback,
  }: {
    label: string;
    value?: number;
    onChange: (val: number) => void;
    feedback?: string;
    onAddFeedback?: () => void;
  }) {
    const stars = [1, 2, 3, 4, 5];
    const hasRating = Boolean(value && value > 0);

    const getStarType = (star: number) => {
      if (!value) return "empty";
      if (value >= star) return "full";
      if (value + 0.5 === star) return "half";
      return "empty";
    };

    return (
      <div className="flex items-center space-x-3">
        <span className="w-24 text-base font-normal text-input-label">{label}</span>
        <div className="flex">
          {stars.map((star) => {
            const type = getStarType(star);
            return (
              <button
                key={star}
                type="button"
                onClick={() => !hasRating && onChange(star)}
                onContextMenu={(e) => {
                  if (!hasRating) {
                    e.preventDefault();
                    onChange(star - 0.5);
                  }
                }}
                className={`focus:outline-none ${hasRating ? "cursor-default" : "cursor-pointer"}`}
                disabled={!!hasRating}
              >
                {type === "full" && <Star className="w-6 h-6 fill-yellow-400 text-yellow-400" />}
                {type === "half" && (
                  <div className="relative w-6 h-6">
                    <Star className="absolute inset-0 w-6 h-6 text-gray-300" />
                    <div className="absolute inset-0 overflow-hidden w-1/2">
                      <Star className="w-6 h-6 fill-yellow-400 text-yellow-400" />
                    </div>
                  </div>
                )}
                {type === "empty" && <Star className="w-6 h-6 text-gray-300" />}
              </button>
            );
          })}
        </div>
        <span className="text-sm text-gray-500">{value ?? 0} / 5</span>
        {hasRating && value === 5 && (
          <button
            onClick={() => {
              setOpenFiveStarModal({ bookingId: "current" });
            }}
            className="text-red-500 underline text-sm hover:text-red-600 ml-2 hover:cursor-pointer"
          >
            Google Review
          </button>
        )}
        {hasRating && !feedback && value !== 5 && (
          <button
            onClick={() => {
              onAddFeedback?.();
            }}
            className="text-red-500 underline text-sm hover:text-red-600 ml-2"
          >
            Add Feedback
          </button>
        )}
      </div>
    );
  }
}
