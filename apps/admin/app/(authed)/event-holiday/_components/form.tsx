"use client";

import { FormHeader } from "@admin/app/_components/form-header";
import { withActivatedForm } from "@admin/app/_hoc/withActivatedForm";
import {
  CreateEventHoliday,
  UpdateEventHoliday,
  createEventHolidaySchema,
  updateEventHolidaySchema,
} from "@admin/server/api/schemas/event-holiday";
import { EVENT_ERROR_MESSAGE } from "@admin/server/message/error/event";
import { api } from "@admin/trpc/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { EventHoliday } from "@workspace/schemas/event-holiday";
import { Button, LoadingButton } from "@workspace/ui/components/button";
import { Form, HorizontalFormField } from "@workspace/ui/components/form";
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
import { Blocks, Plus, Ship } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ComponentType, HTMLAttributes, forwardRef } from "react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { EVENT_HOLIDAY_TYPE } from "../../../utils/constants/event";
import { DialogDateTime } from "./dialog-date-time";
import { DateTimeTable } from "./table-date-time";

type Props = HTMLAttributes<HTMLFormElement> & {
  mode: "create" | "update";
  defaultValues?: EventHoliday;
  isActivated: boolean;
};

export const formatDateLocal = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0"); // months are 0-based
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const EventDetailFormComponent = forwardRef<HTMLFormElement, Props>(function EventDetailForm(
  { className, mode, defaultValues, isActivated, ...props },
  ref
) {
  const router = useRouter();
  const utils = api.useUtils();
  const readonly = !isActivated;

  const form = useForm<CreateEventHoliday | UpdateEventHoliday>({
    resolver: zodResolver(mode === "create" ? createEventHolidaySchema : updateEventHolidaySchema),
    defaultValues: {
      ...defaultValues,
      datetimes:
        defaultValues?.datetimes?.map((d) => ({
          ...d,
          startDate: d.startDate ? new Date(d.startDate) : undefined,
          endDate: d.endDate ? new Date(d.endDate) : undefined,
        })) ?? [],
    },
    reValidateMode: "onChange",
  });

  const { mutate: createEvent, isPending: isCreating } = api.eventHoliday.create.useMutation({
    onSuccess: () => {
      toast.success("Event has been created.");
      utils.eventHoliday.list.invalidate(undefined, {
        refetchType: "all",
      });
      router.push("/event-holiday");
    },
    onError: (error) => {
      if (error.message && error.message in EVENT_ERROR_MESSAGE) {
        toast.error(EVENT_ERROR_MESSAGE[error.message as keyof typeof EVENT_ERROR_MESSAGE]);
      } else {
        toast.error("An error occurred while creating the event.");
      }
    },
  });
  const { mutate: updateEvent, isPending: isUpdating } = api.eventHoliday.update.useMutation({
    onSuccess: () => {
      toast.success("Event has been updated.");
      utils.eventHoliday.list.invalidate(undefined, {
        refetchType: "all",
      });
      utils.eventHoliday.getById.invalidate({ documentId: defaultValues?.documentId });
      router.push("/event-holiday");
    },
    onError: (error) => {
      if (error.message && error.message in EVENT_ERROR_MESSAGE) {
        toast.error(EVENT_ERROR_MESSAGE[error.message as keyof typeof EVENT_ERROR_MESSAGE]);
      } else {
        toast.error("An error occurred while updating the event.");
      }
    },
  });

  const onSubmit = (values: CreateEventHoliday | UpdateEventHoliday) => {
    const basePayload = {
      ...values,
    };

    const payload: CreateEventHoliday | UpdateEventHoliday = {
      ...basePayload,
      datetimes:
        values.type === "OCCASION"
          ? undefined
          : datetimes.map((d) => ({
              startDate: new Date(formatDateLocal(d.startDate)),
              endDate: new Date(formatDateLocal(d.endDate)),
            })),
    };

    if (mode === "create") {
      createEvent(payload as CreateEventHoliday);
    } else if (defaultValues?.documentId) {
      updateEvent({
        ...payload,
        documentId: defaultValues.documentId,
      } as UpdateEventHoliday);
    }
  };

  const formatDateLocal = (date: Date | string) => {
    const d = typeof date === "string" ? new Date(date) : date;
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  //date time
  type DateTimeItem = {
    startDate: Date | string;
    endDate: Date | string;
  };
  const [datetimes, setDatetimes] = useState<DateTimeItem[]>(
    defaultValues?.datetimes?.map((d) => ({
      startDate: d.startDate,
      endDate: d.endDate,
    })) ?? []
  );
  const [openDateTimeDialog, setOpenDateTimeDialog] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);

  const handleSubmitDateTime = async (data: { startDate: Date; endDate: Date }) => {
    const newStart = new Date(data.startDate);
    const newEnd = new Date(data.endDate);

    if (editingIndex !== null) {
      // Check with previous and next items when updating
      const prevItem = datetimes[editingIndex - 1];
      const nextItem = datetimes[editingIndex + 1];

      if (prevItem && newStart <= new Date(prevItem.endDate)) {
        toast.error("Start date must be greater than the end date of the previous item.");
        return;
      }
      if (nextItem && newEnd >= new Date(nextItem.startDate)) {
        toast.error("End date must be less than the start date of the next item.");
        return;
      }

      // Update
      setDatetimes((prev) =>
        prev.map((dt, idx) =>
          idx === editingIndex
            ? {
                ...dt,
                startDate: formatDateLocal(newStart),
                endDate: formatDateLocal(newEnd),
              }
            : dt
        )
      );
    } else {
      // Add new: check with last item
      const lastItem = datetimes[datetimes.length - 1];
      if (lastItem && newStart <= new Date(lastItem.endDate)) {
        toast.error("Start date must be greater than the end date of the last item.");
        return;
      }

      setDatetimes((prev) => [
        ...prev,
        {
          startDate: formatDateLocal(newStart),
          endDate: formatDateLocal(newEnd),
        },
      ]);
    }

    setEditingIndex(null);
  };

  const handleEditDateTime = (index: number) => {
    setEditingIndex(index);
    setOpenDateTimeDialog(true);
  };

  const handleDeleteDateTime = (index: number) => {
    setDatetimes((prev) => prev.filter((_, i) => i !== index));
  };
  console.log("error", form.formState.errors);
  return (
    <>
      {(isUpdating || isCreating) && <LoadingOverlay fullScreen size="lg" />}
      <DialogDateTime
        open={openDateTimeDialog}
        onOpenChange={setOpenDateTimeDialog}
        defaultValues={
          editingIndex !== null
            ? {
                startDate: new Date(datetimes[editingIndex].startDate),
                endDate: new Date(datetimes[editingIndex].endDate),
              }
            : undefined
        }
        onSubmit={handleSubmitDateTime}
      />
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
              label="Name"
              required={true}
              control={form.control}
              name="name"
              render={({ field }) => (
                <Input
                  type="text"
                  placeholder="Public Holiday Name"
                  {...field}
                  value={field.value ?? ""}
                />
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
                    {EVENT_HOLIDAY_TYPE.map((type) => (
                      <SelectItem key={type.key} value={type.key}>
                        {type.value}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </div>
          <div>
            {form.watch("type") !== "OCCASION" && (
              <>
                <div className="flex justify-between mb-4">
                  <FormHeader icon={<Blocks />} title="Date Time" />
                  {!readonly && (
                    <Button
                      variant="secondary"
                      type="button"
                      onClick={() => {
                        setOpenDateTimeDialog(true);
                        setEditingIndex(null);
                      }}
                    >
                      <Plus />
                      Add Time
                    </Button>
                  )}
                </div>
                <DateTimeTable
                  datetimes={datetimes}
                  onEdit={handleEditDateTime}
                  onDelete={handleDeleteDateTime}
                  readOnly={readonly}
                />
              </>
            )}
          </div>
          {isActivated && (
            <div className="flex justify-between gap-2">
              <Link href="/event-holiday">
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
