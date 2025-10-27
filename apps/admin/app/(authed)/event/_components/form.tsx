"use client";

import { FormHeader } from "@admin/app/_components/form-header";
import { withActivatedForm } from "@admin/app/_hoc/withActivatedForm";
import {
  CreateEvent,
  UpdateEvent,
  createEventSchema,
  updateEventSchema,
} from "@admin/server/api/schemas/event";
import { EVENT_ERROR_MESSAGE } from "@admin/server/message/error/event";
import { api } from "@admin/trpc/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { CommonCode, Event } from "@workspace/schemas/event";
import { Button, LoadingButton } from "@workspace/ui/components/button";
import { DatePicker } from "@workspace/ui/components/date-picker";
import { Form, FormField, HorizontalFormField } from "@workspace/ui/components/form";
import { Input } from "@workspace/ui/components/input";
import { LoadingOverlay } from "@workspace/ui/components/loading-overlay";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select";
import { cn } from "@workspace/ui/lib/utils";
import { Ship } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ComponentType, HTMLAttributes, forwardRef } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { EVENT_TYPE } from "../../../utils/constants/event";

type Props = HTMLAttributes<HTMLFormElement> & {
  mode: "create" | "update";
  defaultValues?: Event;
  isActivated: boolean;
  eventTypes: CommonCode[] | undefined;
  holidayTypes: CommonCode[] | undefined;
};

export const formatDateLocal = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0"); // months are 0-based
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const EventDetailFormComponent = forwardRef<HTMLFormElement, Props>(function EventDetailForm(
  { className, mode, defaultValues, isActivated, eventTypes, holidayTypes, ...props },
  ref
) {
  const router = useRouter();
  const utils = api.useUtils();
  const readonly = !isActivated;

  const form = useForm<CreateEvent | UpdateEvent>({
    resolver: zodResolver(mode === "create" ? createEventSchema : updateEventSchema),
    defaultValues: {
      ...defaultValues,
      start_date: defaultValues?.start_date ? new Date(defaultValues.start_date) : undefined,
      end_date: defaultValues?.end_date ? new Date(defaultValues.end_date) : undefined,
    },
    reValidateMode: "onChange",
  });

  const { mutate: createEvent, isPending: isCreating } = api.event.create.useMutation({
    onSuccess: () => {
      toast.success("Event has been created.");
      utils.event.list.invalidate(undefined, {
        refetchType: "all",
      });
      router.push("/event");
    },
    onError: (error) => {
      if (error.message && error.message in EVENT_ERROR_MESSAGE) {
        toast.error(EVENT_ERROR_MESSAGE[error.message as keyof typeof EVENT_ERROR_MESSAGE]);
      } else {
        toast.error("An error occurred while creating the event.");
      }
    },
  });
  const { mutate: updateEvent, isPending: isUpdating } = api.event.update.useMutation({
    onSuccess: () => {
      toast.success("Event has been updated.");
      utils.event.list.invalidate(undefined, {
        refetchType: "all",
      });
      utils.event.getById.invalidate({ documentId: defaultValues?.documentId });
      router.push("/event");
    },
    onError: (error) => {
      if (error.message && error.message in EVENT_ERROR_MESSAGE) {
        toast.error(EVENT_ERROR_MESSAGE[error.message as keyof typeof EVENT_ERROR_MESSAGE]);
      } else {
        toast.error("An error occurred while updating the event.");
      }
    },
  });

  const onSubmit = (values: CreateEvent | UpdateEvent) => {
    values.start_date = new Date(formatDateLocal(values.start_date));
    values.end_date = new Date(formatDateLocal(values.end_date));
    // if (values.event !== "event_other" && values.event !== "holiday_other") {
    //   values.event_name = "";
    // }
    if (mode === "create") {
      createEvent(values);
    } else {
      if (defaultValues?.documentId) {
        const updatedValues = {
          ...values,
          documentId: defaultValues.documentId,
        };
        updateEvent(updatedValues);
      }
    }
  };

  return (
    <>
      {(isUpdating || isCreating) && <LoadingOverlay fullScreen size="lg" />}
      <Form {...form}>
        <form
          className={cn("flex flex-col gap-10", className)}
          onSubmit={form.handleSubmit(onSubmit)}
          ref={ref}
          {...props}
        >
          <FormHeader title="Event/Public Holiday Information" icon={<Ship />} />
          <div className="grid-form">
            <HorizontalFormField
              label="Year"
              required={true}
              control={form.control}
              name="year"
              render={({ field }) => (
                <Select
                  onValueChange={(value) => {
                    field.onChange(value);
                    form.setValue("start_date", undefined as unknown as Date);
                    form.setValue("end_date", undefined as unknown as Date);
                  }}
                  defaultValue={defaultValues?.year.toString()}
                  readOnly={readonly}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select the year" />
                  </SelectTrigger>
                  <SelectContent>
                    {Array.from({ length: 2100 - new Date().getFullYear() + 1 }, (_, i) => (
                      <SelectItem
                        key={new Date().getFullYear() + i}
                        value={(new Date().getFullYear() + i).toString()}
                      >
                        {new Date().getFullYear() + i}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            <HorizontalFormField
              label="Type"
              required={true}
              control={form.control}
              name="type"
              render={({ field }) => (
                <Select
                  onValueChange={field.onChange}
                  defaultValue={defaultValues?.type}
                  readOnly={readonly}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select the type" />
                  </SelectTrigger>
                  <SelectContent>
                    {EVENT_TYPE.map((type) => (
                      <SelectItem key={type.key} value={type.key}>
                        {type.value}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            <HorizontalFormField
              label="Event / Public Holiday"
              required={true}
              control={form.control}
              name="event"
              render={({ field }) => (
                <Select
                  onValueChange={(value) => {
                    field.onChange(value);
                    // Derive display label from selected key
                    const label =
                      form.watch("type") === "event"
                        ? eventTypes?.find((e) => e.key === value)?.value
                        : form.watch("type") === "publicholiday"
                          ? holidayTypes?.find((h) => h.key === value)?.value
                          : undefined;
                    if (value === "event_other" || value === "holiday_other") {
                      form.setValue("event_name", "");
                    } else if (label) {
                      form.setValue("event_name", label);
                    }
                  }}
                  defaultValue={defaultValues?.event}
                  disabled={!form.watch("type")}
                  readOnly={readonly}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select a Event/Public Holiday" />
                  </SelectTrigger>
                  <SelectContent>
                    {form.watch("type") === "event"
                      ? eventTypes?.map((event) => (
                          <SelectItem key={event.key} value={event.key}>
                            {event.value}
                          </SelectItem>
                        ))
                      : form.watch("type") === "publicholiday"
                        ? holidayTypes?.map((holiday) => (
                            <SelectItem key={holiday.key} value={holiday.key}>
                              {holiday.value}
                            </SelectItem>
                          ))
                        : null}
                  </SelectContent>
                </Select>
              )}
            />
            <HorizontalFormField
              label="Date(s)"
              required={true}
              control={form.control}
              name="start_date"
              render={({ field }) => (
                <div className="flex w-full gap-2">
                  <div className="relative flex-1 overflow-hidden">
                    <DatePicker
                      placeholder="Start Date"
                      value={field.value}
                      onSelect={(date) => {
                        field.onChange(date);
                      }}
                      readOnly={readonly}
                    />
                  </div>
                  <FormField
                    control={form.control}
                    name="end_date"
                    render={({ field: endField }) => (
                      <div className="relative flex-1 overflow-hidden">
                        <DatePicker
                          placeholder="End Date"
                          value={endField.value}
                          onSelect={(date) => {
                            endField.onChange(date);
                          }}
                          readOnly={readonly}
                        />
                      </div>
                    )}
                  />
                </div>
              )}
            />
            {(form.watch("event") === "event_other" || form.watch("event") === "holiday_other") && (
              <HorizontalFormField
                label="Event / Public Holiday Name"
                required={true}
                control={form.control}
                name="event_name"
                className="md:col-span-2"
                render={({ field }) => (
                  <Input
                    placeholder="Enter name"
                    onKeyDown={(e) => {
                      // Block numbers and special characters except hyphen and apostrophe
                      const regex = /^[a-zA-Z\s\-']*$/;
                      const allowedKeys = [
                        "Backspace",
                        "Delete",
                        "ArrowLeft",
                        "ArrowRight",
                        "ArrowUp",
                        "ArrowDown",
                      ];
                      if (!regex.test(e.key) && !allowedKeys.includes(e.key)) {
                        e.preventDefault();
                      }
                    }}
                    readOnly={readonly}
                    {...field}
                  />
                )}
              />
            )}
          </div>
          {isActivated && (
            <div className="flex justify-between gap-2">
              <Link href="/event">
                <Button variant="secondary" type="button">
                  Cancel
                </Button>
              </Link>
              <LoadingButton>
                {mode === "create" ? "Add Event/Holiday" : "Update Event/Holiday"}
              </LoadingButton>
            </div>
          )}
        </form>
      </Form>
    </>
  );
});

export const EventDetailForm = withActivatedForm(EventDetailFormComponent) as ComponentType<
  Omit<Props, "isActivated">
>;
