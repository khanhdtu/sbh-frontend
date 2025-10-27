import { zodResolver } from "@hookform/resolvers/zod";
import { DateTime, dateTimeSchema } from "@workspace/schemas/date-time";
import { LoadingButton } from "@workspace/ui/components/button";
import { DatePicker } from "@workspace/ui/components/date-picker";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@workspace/ui/components/dialog";
import { Form, FormField, HorizontalFormField } from "@workspace/ui/components/form";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: DateTime) => Promise<void> | void;
  defaultValues?: Partial<DateTime>;
  readonly?: boolean;
}

export function DialogDateTime({ open, onOpenChange, onSubmit, defaultValues, readonly }: Props) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<DateTime>({
    resolver: zodResolver(dateTimeSchema),
    defaultValues: defaultValues || {
      startDate: undefined,
      endDate: undefined,
    },
  });

  useEffect(() => {
    form.reset(defaultValues ?? { startDate: undefined, endDate: undefined });
  }, [defaultValues, form]);

  const handleSubmit = async (data: DateTime) => {
    setIsSubmitting(true);
    try {
      await Promise.resolve(onSubmit(data));
      onOpenChange(false);
      form.reset();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-6xl overflow-y-auto max-h-[90vh]">
        <DialogHeader className="flex flex-row items-center justify-between">
          <DialogTitle>{defaultValues ? "Edit Date(s)" : "Add Date(s)"}</DialogTitle>
          <DialogClose asChild>
            <button type="button" className="text-black-500">
              ✕
            </button>
          </DialogClose>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            <HorizontalFormField
              label="Date(s)"
              required
              control={form.control}
              name="startDate"
              render={({ field }) => (
                <div className="flex w-full gap-2">
                  <div className="relative flex-1 overflow-hidden">
                    <DatePicker
                      placeholder="Start Date"
                      value={field.value}
                      onSelect={(date) => field.onChange(date)}
                      readOnly={readonly}
                    />
                  </div>
                  <FormField
                    control={form.control}
                    name="endDate"
                    render={({ field: endField }) => (
                      <div className="relative flex-1 overflow-hidden">
                        <DatePicker
                          placeholder="End Date"
                          value={endField.value}
                          onSelect={(date) => endField.onChange(date)}
                          readOnly={readonly}
                        />
                        {form.formState.errors.endDate?.message && (
                          <p
                            data-slot="form-message"
                            className="text-input-error mt-1 text-xs sm:text-sm -bottom-6"
                          >
                            {form.formState.errors.endDate.message}
                          </p>
                        )}
                      </div>
                    )}
                  />
                </div>
              )}
            />

            <DialogFooter className="flex justify-end">
              <LoadingButton isLoading={isSubmitting} type="submit">
                {defaultValues ? "Update" : "Add Date(s)"}
              </LoadingButton>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
