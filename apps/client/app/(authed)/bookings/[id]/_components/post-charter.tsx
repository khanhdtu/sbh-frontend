// "use client";

// import { api } from "@client/trpc/react";
// import { zodResolver } from "@hookform/resolvers/zod";
// import { BookingStatus } from "@workspace/schemas/booking";
// import {
//   type CreatePostCharterCheck,
//   createPostCharterCheckSchema,
// } from "@workspace/schemas/post-charter";
// import { Button } from "@workspace/ui/components/button";
// import {
//   Dialog,
//   DialogClose,
//   DialogContent,
//   DialogDescription,
//   DialogHeader,
//   DialogTitle,
// } from "@workspace/ui/components/dialog";
// import { Form, FormControl, FormField, FormItem, FormMessage } from "@workspace/ui/components/form";
// import { Input } from "@workspace/ui/components/input";
// import { Label } from "@workspace/ui/components/label";
// import { NumberBox } from "@workspace/ui/components/number";
// import { RadioGroup, RadioGroupItem } from "@workspace/ui/components/radio-group";
// import {
//   Table,
//   TableBody,
//   TableCell,
//   TableHead,
//   TableHeader,
//   TableRow,
// } from "@workspace/ui/components/table";
// import { Star, Trash2, XIcon } from "lucide-react";
// import { useMemo } from "react";
// import { useFieldArray, useForm } from "react-hook-form";
// import { toast } from "sonner";

// import { ZAddedBookingTransaction } from "../../_schemas/z-added-booking-transaction";
// import { AttachmentItemUpload } from "./attachments";

// interface PostCharterModalProps {
//   open: boolean;
//   onOpenChange: (open: boolean) => void;
//   onSubmit?: (values: CreatePostCharterCheck) => void;
//   bookingId: number;
//   bookingTransaction?: ZAddedBookingTransaction[];
//   bookingDocumentId: string;
//   bookingStatus: string;
// }

// export function PostCharterModal({
//   open,
//   onOpenChange,
//   bookingId,
//   bookingTransaction,
//   bookingDocumentId,
//   bookingStatus,
// }: PostCharterModalProps) {
//   const form = useForm<CreatePostCharterCheck>({
//     resolver: zodResolver(createPostCharterCheckSchema),
//     defaultValues: {
//       isNoDamage: true,
//       politeness: undefined,
//       cleanliness: undefined,
//       punctuality: undefined,
//       items: [],
//     },
//   });
//   const utils = api.useUtils();

//   // Global function to calculate security bond amounts
//   const calculateSecurityBondAmounts = (items: any[] = []) => {
//     const securityBondTransaction = bookingTransaction?.find(
//       (transaction) => transaction.category === "SECURITY_BOND"
//     );

//     if (!securityBondTransaction) {
//       return {
//         securityBondAmount: 0,
//         subTotal: 0,
//         difference: 0,
//         refundAmount: undefined,
//         chartTotalAmount: undefined,
//       };
//     }

//     const securityBondAmount = securityBondTransaction.paidAmount || 0;
//     const subTotal = items.reduce((sum, item) => sum + item.quantity * item.pricePerUnit, 0);
//     const difference = securityBondAmount - subTotal;

//     let refundAmount = undefined;
//     let chartTotalAmount = undefined;

//     if (difference > 0) {
//       refundAmount = difference;
//     } else if (difference < 0) {
//       chartTotalAmount = Math.abs(difference);
//     }

//     return { securityBondAmount, subTotal, difference, refundAmount, chartTotalAmount };
//   };
//   // dùng useFieldArray cho items
//   const { fields, append, remove, update } = useFieldArray({
//     control: form.control,
//     name: "items",
//   });

//   // Optimize security bond calculations with useMemo
//   const securityBondData = useMemo(() => {
//     const items = form.watch("items") || [];
//     return calculateSecurityBondAmounts(items);
//   }, [form.watch("items"), bookingTransaction]);

//   const { mutate: updateBookingStatus } = api.booking.updateStatus.useMutation({
//     onSuccess: () => {
//       utils.booking.list.invalidate(undefined, { refetchType: "all" });
//       utils.booking.getById.invalidate({ documentId: bookingDocumentId }, { refetchType: "all" });
//       onOpenChange(false);
//       form.reset();
//     },
//     onError: (error: any) => {
//       console.error("Update booking status failed:", error);
//       toast.error("Failed to process cancellation request");
//     },
//   });

//   // const { mutate: refund } = api.stripe.refund.useMutation({

//   const { mutate: createBookingTransaction } = api.bookingTransaction.create.useMutation({
//     onSuccess: () => {
//       toast.success("New payment transaction created successfully!");
//     },
//     onError: (error: any) => {
//       console.error("Create new transaction failed:", error);
//       toast.error("Failed to create new payment transaction");
//     },
//   });
//   //   onSuccess: () => {
//   //     toast.success("Refund created successfully");
//   //     utils.booking.list.invalidate(undefined, { refetchType: "all" });
//   //     utils.booking.getById.invalidate({ documentId: bookingDocumentId }, { refetchType: "all" });
//   //     onOpenChange(false);
//   //     form.reset();
//   //   },
//   //   onError: (error: any) => {
//   //     console.error("Refund failed:", error);
//   //     toast.error("Failed to refund");
//   //   },
//   // });

//   const { mutate: createPostCharterCheck } = api.postCharter.create.useMutation({
//     onSuccess: (data) => {
//       // const securityBondTransaction = bookingTransaction?.find(
//       //   transaction => transaction.category === "SECURITY_BOND"
//       // );
//       if (
//         data.refundAmount &&
//         data.refundAmount > 0
//         // && securityBondTransaction?.toWhichAccount === "PAYMENT_GATEWAY"
//       ) {
//         // TODO: add refund transaction (if necessary)
//         updateBookingStatus({
//           documentId: bookingDocumentId,
//           bookingStatus: "DONE",
//           bookingLatestStatus: bookingStatus as BookingStatus,
//         });
//       } else if (
//         data.chartTotalAmount &&
//         data.chartTotalAmount > 0
//         // && securityBondTransaction?.toWhichAccount === "PAYMENT_GATEWAY"
//       ) {
//         updateBookingStatus({
//           documentId: bookingDocumentId,
//           bookingStatus: "PENDING_ADDITIONAL_PAYMENT",
//           bookingLatestStatus: bookingStatus as BookingStatus,
//         });

//         createBookingTransaction({
//           booking: bookingDocumentId,
//           category: "BOOKING_ADDITIONAL_PAYMENT",
//           paidAmount: 0,
//           remainingAmount: data.chartTotalAmount,
//           transactionStatus: "PENDING_PAYMENT",
//         });
//       } else if (
//         (!data.refundAmount || data.refundAmount === 0) &&
//         (!data.chartTotalAmount || data.chartTotalAmount === 0)
//       ) {
//         updateBookingStatus({
//           documentId: bookingDocumentId,
//           bookingStatus: "DONE",
//           bookingLatestStatus: bookingStatus as BookingStatus,
//         });
//       }
//       toast.success("Post charter check has been created.");
//       utils.booking.getById.invalidate();
//     },
//     onError: (error) => {
//       if (error.message) {
//         toast.error(error.message);
//       } else {
//         toast.error("An error occurred while creating the post charter check.");
//       }
//     },
//   });

//   const handleSubmit = form.handleSubmit((values) => {
//     // Use memoized security bond data
//     const { refundAmount, chartTotalAmount } = securityBondData;

//     // Create the payload with additional financial data
//     const payload = {
//       ...values,
//       booking: bookingId,
//       ...(refundAmount !== undefined && { refundAmount }),
//       ...(chartTotalAmount !== undefined && { chartTotalAmount }),
//     };

//     createPostCharterCheck(payload, {
//       onSuccess: () => {
//         onOpenChange(false);
//       },
//       onError: (error) => {
//         if (error.message) {
//           toast.error(error.message);
//         } else {
//           toast.error("An error occurred while creating the post charter check.");
//         }
//       },
//     });
//   });

//   //rating field
//   function RatingField({
//     label,
//     value,
//     onChange,
//   }: {
//     label: string;
//     value?: number;
//     onChange: (val: number) => void;
//   }) {
//     const stars = [1, 2, 3, 4, 5];

//     const getStarType = (star: number) => {
//       if (!value) return "empty";
//       if (value >= star) return "full";
//       if (value + 0.5 === star) return "half";
//       return "empty";
//     };

//     return (
//       <div className="flex items-center space-x-3">
//         <span className="w-24 text-base font-normal text-input-label">{label}</span>
//         <div className="flex">
//           {stars.map((star) => {
//             const type = getStarType(star);
//             return (
//               <button
//                 key={star}
//                 type="button"
//                 onClick={() => onChange(star)}
//                 onContextMenu={(e) => {
//                   e.preventDefault();
//                   onChange(star - 0.5);
//                 }}
//                 className="focus:outline-none"
//               >
//                 {type === "full" && <Star className="w-6 h-6 fill-yellow-400 text-yellow-400" />}
//                 {type === "half" && (
//                   <div className="relative w-6 h-6">
//                     <Star className="absolute inset-0 w-6 h-6 text-gray-300" />
//                     <div className="absolute inset-0 overflow-hidden w-1/2">
//                       <Star className="w-6 h-6 fill-yellow-400 text-yellow-400" />
//                     </div>
//                   </div>
//                 )}
//                 {type === "empty" && <Star className="w-6 h-6 text-gray-300" />}
//               </button>
//             );
//           })}
//         </div>
//         <span className="text-sm text-gray-500">{value ?? 0} / 5</span>
//       </div>
//     );
//   }

//   return (
//     <Dialog open={open} onOpenChange={onOpenChange}>
//       {open && <div className="fixed inset-0 bg-black/50 z-50" />}
//       <DialogContent className="sm:max-w-7xl overflow-y-auto max-h-[90vh]">
//         <DialogHeader className="flex flex-row justify-between">
//           <DialogTitle>Post-charter Check</DialogTitle>
//           <DialogDescription className="hidden"></DialogDescription>
//           <DialogClose asChild>
//             <Button className="max-h-5 w-5 p-0" variant="ghost" type="button">
//               <XIcon className="size-5" />
//               <span className="sr-only">Close</span>
//             </Button>
//           </DialogClose>
//         </DialogHeader>

//         <Form {...form}>
//           <form onSubmit={handleSubmit} className="space-y-6">
//             {/* Radio chọn trạng thái */}
//             <FormField
//               control={form.control}
//               name="isNoDamage"
//               render={({ field }) => (
//                 <FormItem>
//                   <FormControl>
//                     <RadioGroup
//                       value={field.value ? "no" : "yes"}
//                       onValueChange={(val) => field.onChange(val === "no")}
//                       className="flex gap-6 my-2 flex-col"
//                     >
//                       <div className="flex items-center space-x-2">
//                         <RadioGroupItem value="no" id="no" />
//                         <Label htmlFor="no" className="!text-black text-sm">
//                           No damage found
//                         </Label>
//                       </div>
//                       <div className="flex items-center space-x-2">
//                         <RadioGroupItem value="yes" id="yes" />
//                         <Label htmlFor="yes" className="!text-black text-sm">
//                           Damage found
//                         </Label>
//                       </div>
//                     </RadioGroup>
//                   </FormControl>
//                 </FormItem>
//               )}
//             />

//             {/* Bảng Items nếu có damage */}
//             {!form.watch("isNoDamage") && (
//               <div className="">
//                 <Table>
//                   <TableHeader className="bg-off-white sticky top-0 z-10 uppercase">
//                     <TableRow ignoreHover>
//                       <TableHead className="px-4 py-3 w-[30%]">Item Name</TableHead>
//                       <TableHead className="px-4 py-3 text-center w-[10%]">Amount</TableHead>
//                       <TableHead className="px-4 py-3 w-[20%]">Price per unit (AUD)</TableHead>
//                       <TableHead className="px-4 py-3 w-[35%]">Attachments</TableHead>
//                       <TableHead className="px-4 py-3 w-[5%] text-center">Action</TableHead>
//                     </TableRow>
//                   </TableHeader>

//                   <TableBody>
//                     {fields.map((field, index) => (
//                       <TableRow key={field.id}>
//                         {/* name */}
//                         <TableCell className="w-[40%]">
//                           <FormField
//                             control={form.control}
//                             name={`items.${index}.itemName`}
//                             render={({ field }) => (
//                               <FormItem>
//                                 <FormControl>
//                                   <Input placeholder="Item name" {...field} />
//                                 </FormControl>
//                                 <FormMessage />
//                               </FormItem>
//                             )}
//                           />
//                         </TableCell>

//                         {/* amount */}
//                         <TableCell className="w-[10%] text-center">
//                           <NumberBox
//                             min={1}
//                             max={99999}
//                             value={fields[index].quantity ?? 1}
//                             onChange={(newQty) => {
//                               const currentItem = form.getValues(`items.${index}`);
//                               update(index, { ...currentItem, quantity: Number(newQty) });
//                             }}
//                           />
//                         </TableCell>

//                         {/* price */}
//                         <TableCell className="w-[15%] whitespace-nowrap">
//                           <FormField
//                             control={form.control}
//                             name={`items.${index}.pricePerUnit`}
//                             render={({ field }) => (
//                               <FormItem>
//                                 <FormControl>
//                                   <Input
//                                     type="number"
//                                     step="any"
//                                     start="AUD"
//                                     min={0}
//                                     className="w-full"
//                                     {...field}
//                                     value={field.value ?? ""}
//                                     onChange={(e) => {
//                                       const v = e.target.value;
//                                       const currentItem = form.getValues(`items.${index}`);
//                                       update(index, {
//                                         ...currentItem,
//                                         pricePerUnit: v === "" ? 0 : Number(v),
//                                       });
//                                     }}
//                                   />
//                                 </FormControl>
//                                 <FormMessage />
//                               </FormItem>
//                             )}
//                           />
//                         </TableCell>

//                         {/* attachments */}
//                         <TableCell className="w-[30%]">
//                           <AttachmentItemUpload
//                             files={fields[index].attachments ?? []}
//                             onFilesChange={(newFiles) => {
//                               update(index, {
//                                 ...fields[index],
//                                 attachments: newFiles,
//                               });
//                             }}
//                           />
//                         </TableCell>

//                         {/* action */}
//                         <TableCell className="w-[5%] text-center">
//                           <Button
//                             variant="ghost"
//                             size="icon"
//                             type="button"
//                             onClick={() => remove(index)}
//                           >
//                             <Trash2 className="size-4" />
//                           </Button>
//                         </TableCell>
//                       </TableRow>
//                     ))}
//                   </TableBody>

//                   <TableRow className="border-t">
//                     <TableCell colSpan={5}>
//                       <Button
//                         variant="ghost"
//                         className="text-red-500 w-full"
//                         type="button"
//                         onClick={() =>
//                           append({ itemName: "", quantity: 1, pricePerUnit: 0, attachments: [] })
//                         }
//                       >
//                         + Add Item
//                       </Button>
//                     </TableCell>
//                   </TableRow>
//                 </Table>
//               </div>
//             )}

//             {/* Ratings and Financial Summary */}
//             <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
//               {/* Left Side - Ratings */}
//               <div className="space-y-4 p-6 rounded-lg ">
//                 <div className="space-y-3">
//                   <FormField
//                     control={form.control}
//                     name="politeness"
//                     render={({ field }) => (
//                       <RatingField
//                         label="Politeness"
//                         value={field.value}
//                         onChange={field.onChange}
//                       />
//                     )}
//                   />
//                   <FormField
//                     control={form.control}
//                     name="cleanliness"
//                     render={({ field }) => (
//                       <RatingField
//                         label="Cleanliness"
//                         value={field.value}
//                         onChange={field.onChange}
//                       />
//                     )}
//                   />
//                   <FormField
//                     control={form.control}
//                     name="punctuality"
//                     render={({ field }) => (
//                       <RatingField
//                         label="Punctuality"
//                         value={field.value}
//                         onChange={field.onChange}
//                       />
//                     )}
//                   />
//                 </div>
//               </div>

//               {/* Right Side - Financial Summary */}
//               <div className="space-y-2 p-6 bg-gray-50 rounded-lg">
//                 {/* Sub Total Row */}
//                 <div className="flex items-center justify-between">
//                   <span className="text-base font-normal text-gray-900">Sub Total</span>
//                   <span className="text-lg font-semibold text-red-600">
//                     {new Intl.NumberFormat("en-AU", {
//                       style: "currency",
//                       currency: "AUD",
//                     }).format(securityBondData.subTotal)}
//                   </span>
//                 </div>

//                 {/* Security Bond Row */}
//                 <div className="flex items-center justify-between">
//                   <span className="text-base font-normal text-gray-900">Security Bond</span>
//                   <span className="text-lg font-semibold text-red-600">
//                     {securityBondData.securityBondAmount === 0
//                       ? "No security bond found"
//                       : new Intl.NumberFormat("en-AU", {
//                           style: "currency",
//                           currency: "AUD",
//                         }).format(securityBondData.securityBondAmount)}
//                   </span>
//                 </div>

//                 {/* Refund/Chart Total Row */}
//                 <div className="flex items-center justify-between">
//                   <span className="text-base font-normal text-gray-900">
//                     {securityBondData.securityBondAmount === 0
//                       ? "No security bond found"
//                       : securityBondData.difference > 0
//                         ? "Refund"
//                         : securityBondData.difference < 0
//                           ? "Chart Total"
//                           : "No difference"}
//                   </span>
//                   <span className="text-lg font-semibold text-red-600">
//                     {securityBondData.securityBondAmount === 0
//                       ? "-"
//                       : securityBondData.refundAmount !== undefined
//                         ? new Intl.NumberFormat("en-AU", {
//                             style: "currency",
//                             currency: "AUD",
//                           }).format(securityBondData.refundAmount)
//                         : securityBondData.chartTotalAmount !== undefined
//                           ? new Intl.NumberFormat("en-AU", {
//                               style: "currency",
//                               currency: "AUD",
//                             }).format(securityBondData.chartTotalAmount)
//                           : "-"}
//                   </span>
//                 </div>
//               </div>
//             </div>

//             {/* Buttons */}
//             <div className="flex justify-between mt-8">
//               <Button
//                 variant="outline"
//                 className="text-red-500 border-red-500"
//                 type="button"
//                 onClick={() => onOpenChange(false)}
//               >
//                 Cancel
//               </Button>
//               <Button className="bg-red-600 hover:bg-red-700" type="submit">
//                 Confirm
//               </Button>
//             </div>
//           </form>
//         </Form>
//       </DialogContent>
//     </Dialog>
//   );
// }
