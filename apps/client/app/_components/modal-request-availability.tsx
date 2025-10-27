"use client";

import { useVessels } from "@client/app/_hooks/vessels";
import { api } from "@client/trpc/react";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  RequestAvailabilityForm,
  requestAvailabilitySchema,
} from "@workspace/schemas/request-availability";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@workspace/ui/components/alert-dialog";
import { Button } from "@workspace/ui/components/button";
import { DatePicker } from "@workspace/ui/components/date-picker";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@workspace/ui/components/form";
import { Input } from "@workspace/ui/components/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select";
import { format, parse } from "date-fns";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

interface RequestAvailabilityProps {
  open: boolean;
  onClose: () => void;
}

export function RequestAvailability({ open, onClose }: RequestAvailabilityProps) {
  const { vessels, isLoadingVessels } = useVessels();

  const vesselsWithoutGoogleURL =
    vessels?.filter((v) => !v.googleCalendarURL || v.googleCalendarURL === "") ?? [];

  const form = useForm({
    resolver: zodResolver(requestAvailabilitySchema),
    defaultValues: {
      name: "",
      email: "",
      contactNumber: "",
      date1: "",
      startTime1: "08:00",
      endTime1: "14:00",
    },
    mode: "all",
  });

  const { mutate: requestAvailability, isPending: isCreating } =
    api.requestAvailability.create.useMutation({
      onSuccess: () => {
        toast.success("Request has been created.");
        onClose();
      },
      onError: (error) => {
        console.log(error);
        toast.error("An error occurred while requesting availability.");
      },
    });

  function timeStringToDecimalHour(time?: string): number | null {
    if (!time) return null;
    const [hours, minutes] = time.split(":").map(Number);
    const decimal = hours + minutes / 60;
    return Number(decimal.toFixed(2));
  }

  const onSubmit = async (data: RequestAvailabilityForm) => {
    const payload = {
      ...data,
      startTime1: String(timeStringToDecimalHour(data.startTime1)),
      endTime1: String(timeStringToDecimalHour(data.endTime1)),
      startTime2: String(timeStringToDecimalHour(data.startTime2)),
      endTime2: String(timeStringToDecimalHour(data.endTime2)),
      startTime3: String(timeStringToDecimalHour(data.startTime3)),
      endTime3: String(timeStringToDecimalHour(data.endTime3)),
    };

    await requestAvailability(payload);
  };

  return (
    <AlertDialog open={open} onOpenChange={(val) => !isCreating && !val && onClose()}>
      <AlertDialogContent className="w-[100vw] h-[90vh] p-8 gap-4 overflow-auto">
        <AlertDialogHeader>
          <AlertDialogTitle>Request Availability</AlertDialogTitle>
        </AlertDialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-2 ">
            {/* Name */}
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel required>Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Name" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Email */}
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel required>Email Address</FormLabel>
                  <FormControl>
                    <Input type="email" placeholder="Email Address" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Contact Number */}
            <FormField
              control={form.control}
              name="contactNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel required>Contact Number</FormLabel>
                  <FormControl>
                    <Input placeholder="+61 11-222-333" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Vessel */}
            <FormField
              control={form.control}
              name="vessel"
              render={({ field }) => (
                <FormItem>
                  <FormLabel required>Vessel Selection</FormLabel>
                  <FormControl>
                    <Select
                      value={field.value?.toString() || ""}
                      onValueChange={(val) => {
                        const vessel = vesselsWithoutGoogleURL.find((v) => v.id.toString() === val);
                        field.onChange(vessel?.id || "");
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select a vessel" />
                      </SelectTrigger>
                      <SelectContent>
                        {isLoadingVessels ? (
                          <SelectItem value="-1" disabled>
                            Loading vessels...
                          </SelectItem>
                        ) : vesselsWithoutGoogleURL.length > 0 ? (
                          vesselsWithoutGoogleURL.map((v) => (
                            <SelectItem key={v.id} value={v.id.toString()}>
                              {v.vesselName}
                            </SelectItem>
                          ))
                        ) : (
                          <SelectItem value="-1" disabled>
                            No vessels available
                          </SelectItem>
                        )}
                      </SelectContent>
                    </Select>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Charter Date 1 */}
            <div className="space-y-3 bg-gray-100 p-4 rounded-lg">
              <FormField
                control={form.control}
                name="date1"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel required>Desired Charter Date</FormLabel>
                    <FormControl>
                      <DatePicker
                        placeholder="Select a date"
                        value={
                          field.value ? parse(field.value, "yyyy-MM-dd", new Date()) : undefined
                        }
                        onSelect={(date) => {
                          if (date) {
                            field.onChange(format(date, "yyyy-MM-dd"));
                          }
                        }}
                        className="px-4"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-2 gap-3">
                <FormField
                  control={form.control}
                  name="startTime1"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel required>Start Time</FormLabel>
                      <FormControl>
                        <Input type="time" {...field} className="inline-grid" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="endTime1"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel required>End Time</FormLabel>
                      <FormControl>
                        <Input type="time" {...field} className="inline-grid" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* Charter Date 2 */}
            <div className="space-y-3 bg-gray-100 p-4 rounded-lg">
              <FormField
                control={form.control}
                name="date2"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Desired Charter Date 2</FormLabel>
                    <FormControl>
                      <DatePicker
                        placeholder="Select a date"
                        value={
                          field.value ? parse(field.value, "yyyy-MM-dd", new Date()) : undefined
                        }
                        onSelect={(date) => {
                          if (date) {
                            field.onChange(format(date, "yyyy-MM-dd"));
                          }
                        }}
                        className="px-4"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-2 gap-3">
                <FormField
                  control={form.control}
                  name="startTime2"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Start Time</FormLabel>
                      <FormControl>
                        <Input type="time" {...field} className="inline-grid" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="endTime2"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>End Time</FormLabel>
                      <FormControl>
                        <Input type="time" {...field} className="inline-grid" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* Charter Date 3 */}
            <div className="space-y-3 bg-gray-100 p-4 rounded-lg">
              <FormField
                control={form.control}
                name="date3"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Desired Charter Date 3</FormLabel>
                    <FormControl>
                      <DatePicker
                        placeholder="Select a date"
                        value={
                          field.value ? parse(field.value, "yyyy-MM-dd", new Date()) : undefined
                        }
                        onSelect={(date) => {
                          if (date) {
                            field.onChange(format(date, "yyyy-MM-dd"));
                          }
                        }}
                        className="px-4"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-2 gap-3">
                <FormField
                  control={form.control}
                  name="startTime3"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Start Time</FormLabel>
                      <FormControl>
                        <Input type="time" {...field} className="inline-grid" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="endTime3"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>End Time</FormLabel>
                      <FormControl>
                        <Input type="time" {...field} className="inline-grid" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>
            <div className="flex justify-between gap-2 pt-4">
              <Button
                type="button"
                onClick={onClose}
                variant="outline"
                className="border-red-500 text-red-500 bg-white hover:bg-red-50 text-xs sm:text-sm md:text-base px-3 sm:px-4 py-1.5 sm:py-2"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="default"
                disabled={isCreating}
                className="text-xs sm:text-sm md:text-base px-3 sm:px-4 py-1.5 sm:py-2"
              >
                {isCreating ? "Requesting..." : "Request"}
              </Button>
            </div>
          </form>
        </Form>
      </AlertDialogContent>
    </AlertDialog>
  );
}
