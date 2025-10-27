import { PostCharterCheck } from "@workspace/schemas/post-charter";
import { Button } from "@workspace/ui/components/button";
import {
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@workspace/ui/components/table";
import { Table } from "@workspace/ui/components/table";
import { cn } from "@workspace/ui/lib/utils";
import { FileText, Plus, Star } from "lucide-react";
import React from "react";

type Props = {
  postCharterData: PostCharterCheck | null;
  // bookingTransaction: BookingTransaction[];
  // bookingId?: string;
  onAddItem?: () => void;
  // onEditItem?: (item: NonNullable<PostCharterCheck['items']>[0]) => void;
  // onDeleteItem?: (itemIndex: number) => void;
} & React.ComponentProps<"div">;

export const BookingPostCharterTable = ({
  postCharterData,
  // bookingTransaction,
  // bookingId,
  onAddItem,
  // onEditItem,
  // onDeleteItem,
  className,
  ...props
}: Props) => {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-AU", {
      style: "currency",
      currency: "AUD",
    }).format(amount);
  };

  const StarRating = ({ rating, maxRating = 5 }: { rating: number; maxRating?: number }) => {
    return (
      <div className="flex items-center gap-1">
        {Array.from({ length: maxRating }, (_, index) => {
          const starValue = index + 1;
          const isFilled = starValue <= rating;
          const isHalfFilled = starValue - 0.5 <= rating && starValue > rating;

          return (
            <div key={index} className="relative">
              <Star
                className={cn(
                  "h-6 w-6",
                  isFilled ? "text-yellow-400 fill-yellow-400" : "text-gray-300 fill-gray-300"
                )}
              />
              {isHalfFilled && (
                <div className="absolute inset-0 overflow-hidden" style={{ width: "50%" }}>
                  <Star className="h-6 w-6 text-yellow-400 fill-yellow-400" />
                </div>
              )}
            </div>
          );
        })}
        <span className="ml-2 text-sm text-gray-500">
          {rating} / {maxRating}
        </span>
      </div>
    );
  };

  // Extract items from post charter data
  const postCharterItems = postCharterData?.items || [];

  return (
    <div className={cn(className)} {...props}>
      <div className="text-muted-foreground flex cursor-pointer items-center gap-1 text-lg lg:text-xl font-normal">
        <FileText className="border-icon-default text-icon-default mr-2 size-8 lg:size-10 rounded-full border p-2" />
        Booking Post Charter
      </div>

      <div className="mt-4 lg:mt-6">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-4">
          <h3 className="text-base lg:text-lg font-semibold text-gray-900">Post Charter Items</h3>
          {onAddItem && (
            <Button
              onClick={onAddItem}
              size="sm"
              className="flex items-center gap-2 text-xs lg:text-sm"
            >
              <Plus className="size-3 lg:size-4" />
              Add Item
            </Button>
          )}
        </div>

        <div className="border border-gray-200 rounded-xl overflow-x-auto">
          <Table>
            <TableHeader className="bg-off-white uppercase">
              <TableRow className="border-b border-gray-200">
                <TableHead className="min-w-[150px] px-3 lg:px-6 py-3 lg:py-4 text-left font-medium text-gray-600">
                  Item Name
                </TableHead>
                <TableHead className="min-w-[100px] px-3 lg:px-6 py-3 lg:py-4 text-left font-medium text-gray-600">
                  Amount
                </TableHead>
                <TableHead className="min-w-[120px] px-3 lg:px-6 py-3 lg:py-4 text-left font-medium text-gray-600">
                  Price Per Unit
                </TableHead>
                <TableHead className="min-w-[120px] px-3 lg:px-6 py-3 lg:py-4 text-left font-medium text-gray-600">
                  Subtotal
                </TableHead>
                <TableHead className="min-w-[200px] px-3 lg:px-10 py-3 lg:py-8 text-left font-medium text-gray-600">
                  Attachments
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="bg-white">
              {postCharterItems?.length > 0 ? (
                postCharterItems.map((item, index) => {
                  const subtotal = item.quantity * item.pricePerUnit;
                  return (
                    <TableRow key={index} className="border-b border-gray-200 hover:bg-gray-50">
                      <TableCell className="px-3 lg:px-6 py-3 lg:py-4">
                        <div className="space-y-1">
                          <div className="font-medium text-gray-900 text-xs lg:text-sm">
                            {item.itemName}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="px-3 lg:px-6 py-3 lg:py-4 text-gray-900 text-xs lg:text-sm">
                        {item.quantity}
                      </TableCell>
                      <TableCell className="px-3 lg:px-6 py-3 lg:py-4 text-gray-900 text-xs lg:text-sm">
                        {formatCurrency(item.pricePerUnit)}
                      </TableCell>
                      <TableCell className="px-3 lg:px-6 py-3 lg:py-4 text-gray-900 font-medium text-xs lg:text-sm">
                        {formatCurrency(subtotal)}
                      </TableCell>
                      <TableCell className="px-3 lg:px-10 py-3 lg:py-8">
                        <div className="space-y-5">
                          {item.attachments && item.attachments.length > 0 ? (
                            <>
                              {/* Images - Display in grid like dialog */}
                              {item.attachments.filter((att) => att.mime.startsWith("image/"))
                                .length > 0 && (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 lg:gap-4">
                                  {item.attachments
                                    .filter((att) => att.mime.startsWith("image/"))
                                    .map((attachment) => (
                                      <div
                                        key={attachment.documentId}
                                        className="relative aspect-square group cursor-pointer"
                                        onClick={() => window.open(attachment.url, "_blank")}
                                      >
                                        <img
                                          src={attachment.url}
                                          alt={attachment.name}
                                          className="w-full h-full object-cover rounded-lg"
                                        />
                                      </div>
                                    ))}
                                </div>
                              )}

                              {/* Documents - Display as list like dialog */}
                              {item.attachments.filter((att) => !att.mime.startsWith("image/"))
                                .length > 0 && (
                                <div className="flex flex-col gap-2 lg:gap-4">
                                  {item.attachments
                                    .filter((att) => !att.mime.startsWith("image/"))
                                    .map((attachment) => (
                                      <div
                                        key={attachment.documentId}
                                        className="flex items-center justify-between"
                                      >
                                        <span
                                          className="text-xs lg:text-sm underline cursor-pointer hover:text-blue-800 break-all"
                                          onClick={() => window.open(attachment.url, "_blank")}
                                        >
                                          {attachment.name}
                                        </span>
                                      </div>
                                    ))}
                                </div>
                              )}
                            </>
                          ) : (
                            <div className="text-sm text-gray-400">No attachments</div>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="px-6 py-12 text-center text-gray-500">
                    <div className="flex flex-col items-center gap-2">
                      <FileText className="size-12 text-gray-300" />
                      <div className="text-lg font-medium">No post charter items</div>
                      <div className="text-sm">Add items to track post charter expenses</div>
                      {onAddItem && (
                        <Button onClick={onAddItem} size="sm" className="mt-2">
                          <Plus className="size-4 mr-2" />
                          Add First Item
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>

        {/* Total row */}
        {/* {postCharterItems?.length > 0 && (
          <div className="mt-4 flex justify-end">
            <div className="bg-gray-50 px-6 py-3 rounded-lg">
              <div className="text-lg font-semibold text-gray-900">
                Total: {formatCurrency(
                  postCharterItems.reduce((sum, item) => sum + (item.quantity * item.pricePerUnit), 0)
                )}
              </div>
            </div>
          </div>
        )} */}

        {/* Rating Section */}
        {(postCharterData?.politeness ||
          postCharterData?.cleanliness ||
          postCharterData?.punctuality) && (
          <div className="mt-6 lg:mt-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 lg:gap-4">
              {/* Politeness Rating */}
              {postCharterData?.politeness && (
                <div className="bg-gray-50 rounded-lg p-4 lg:p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-xs lg:text-sm font-medium text-gray-600 mb-2">
                        Politeness
                      </h4>
                      <StarRating rating={postCharterData.politeness} />
                    </div>
                  </div>
                </div>
              )}

              {/* Cleanliness Rating */}
              {postCharterData?.cleanliness && (
                <div className="bg-gray-50 rounded-lg p-4 lg:p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-xs lg:text-sm font-medium text-gray-600 mb-2">
                        Cleanliness
                      </h4>
                      <StarRating rating={postCharterData.cleanliness} />
                    </div>
                  </div>
                </div>
              )}

              {/* Punctuality Rating */}
              {postCharterData?.punctuality && (
                <div className="bg-gray-50 rounded-lg p-4 lg:p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-xs lg:text-sm font-medium text-gray-600 mb-2">
                        Punctuality
                      </h4>
                      <StarRating rating={postCharterData.punctuality} />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
