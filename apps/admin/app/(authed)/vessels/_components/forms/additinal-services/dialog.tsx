import {
  MonthCheckboxGroup,
  WeekdayCheckboxGroup,
} from "@admin/app/_components/form/weekday-checkbox-group";
import { days, months } from "@admin/app/utils/time";
import {
  AdditionalServiceForm,
  additionalServiceFormSchema,
} from "@admin/server/api/schemas/vessel/additional-service";
import {
  RequireStaffForm,
  requireStaffFormSchema,
} from "@admin/server/api/schemas/vessel/staff-rate-rule";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@workspace/ui/components/button";
import { Checkbox } from "@workspace/ui/components/checkbox";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@workspace/ui/components/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  HorizontalFormField,
} from "@workspace/ui/components/form";
import { FormGrid } from "@workspace/ui/components/form-layout";
import { Input } from "@workspace/ui/components/input";
import { Label } from "@workspace/ui/components/label";
import { NumberBox } from "@workspace/ui/components/number";
import { PlusIcon, XIcon } from "lucide-react";
import { ReactNode, useEffect, useState } from "react";
import { useForm } from "react-hook-form";

import { AdditionalServiceTypeSelect } from "./select";

type RequireStaffRuleProps = {
  defaultValues: RequireStaffForm;
  onValueChange: (data: RequireStaffForm) => void;
  removable?: boolean;
  onRemove?: () => void;
};

const RequireStaffRule = ({
  defaultValues,
  onValueChange,
  removable = false,
  onRemove,
}: RequireStaffRuleProps) => {
  const form = useForm<RequireStaffForm>({
    defaultValues,
    resolver: zodResolver(requireStaffFormSchema),
  });

  useEffect(() => {
    const subscription = form.watch((value) => {
      onValueChange(value as RequireStaffForm);
    });
    return () => subscription.unsubscribe();
  }, [form, onValueChange]);

  const handleRemove = () => {
    onRemove?.();
  };

  return (
    <div className="bg-off-white rounded-lg px-4 py-3 w-full">
      <Form {...form}>
        <div className="flex gap-4 w-full items-center justify-between">
          <FormField
            control={form.control}
            name="requiresStaff"
            render={({ field }) => (
              <FormItem>
                <div className="flex gap-4">
                  <FormLabel>Require Staffs</FormLabel>
                  <FormControl>
                    <NumberBox {...field} min={1} max={99999} />
                  </FormControl>
                </div>
                <FormMessage className="mt-3" />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="guestsExceed"
            render={({ field }) => (
              <FormItem>
                <div className="flex gap-4">
                  <FormLabel>Guests Exceed</FormLabel>
                  <FormControl>
                    <NumberBox {...field} min={1} max={99999} />
                  </FormControl>
                </div>
                <FormMessage className="mt-3" />
              </FormItem>
            )}
          />
        </div>
        <div className="flex justify-end">
          {removable && (
            <Button
              type="button"
              variant="tertiary"
              size="xs"
              onClick={handleRemove}
              className="p-0"
            >
              Remove
            </Button>
          )}
        </div>
      </Form>
    </div>
  );
};

type RequiresStaffRuleProps = {
  requireStaffs: RequireStaffForm[];
  onValueChange: (data: RequireStaffForm[]) => void;
};

const RequiresStaffRule = ({ requireStaffs, onValueChange }: RequiresStaffRuleProps) => {
  const onAddRequiresStaff = () => {
    onValueChange([...requireStaffs, { requiresStaff: 1, guestsExceed: 1 }]);
  };

  const onValueChangeRequiresStaff = (index: number, data: RequireStaffForm) => {
    requireStaffs[index] = data;
    onValueChange(requireStaffs);
  };

  const onRemoveRequiresStaff = (index: number) => {
    const updatedStaffs = requireStaffs.filter((_, i) => i !== index);
    onValueChange(updatedStaffs);
  };

  return (
    <div>
      <div className="flex flex-col gap-4">
        {requireStaffs?.map((rule, index) => (
          <RequireStaffRule
            key={`staff-rule-${index}`}
            defaultValues={rule}
            onValueChange={(data) => onValueChangeRequiresStaff(index, data)}
            removable={index > 0}
            onRemove={() => onRemoveRequiresStaff(index)}
          />
        ))}
      </div>
      <Button
        className="mt-4 ml-auto"
        type="button"
        variant="secondary"
        size="sm"
        onClick={onAddRequiresStaff}
      >
        <PlusIcon className="size-4" />
        Add Require
      </Button>
    </div>
  );
};

type AdditionalServiceDialogProps = {
  defaultValues?: AdditionalServiceForm;
  trigger: ReactNode;
  onValueChange: (data: AdditionalServiceForm) => void;
};

export const AdditionalServiceDialog = ({
  defaultValues,
  trigger,
  onValueChange,
}: AdditionalServiceDialogProps) => {
  const [open, setOpen] = useState(false);

  const form = useForm<AdditionalServiceForm>({
    defaultValues: defaultValues || {
      days: "",
      months: "",
      extra: undefined,
      requiredStaff: false,
      staffPrice: 0,
      requiresStaffs: [],
    },
    resolver: zodResolver(additionalServiceFormSchema),
  });

  const onSubmit = (data: AdditionalServiceForm) => {
    onValueChange(data);
    setOpen(false);
  };

  useEffect(() => {
    if (open && defaultValues) {
      form.reset(defaultValues);
    } else if (!open) {
      form.reset();
    }
  }, [open, defaultValues, form]);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="min-w-[40rem] lg:min-w-[56rem] xl:min-w-[64rem]">
        <DialogHeader className="flex flex-row justify-between">
          <DialogTitle>
            {defaultValues ? "Edit" : "Add"} Additional Service & Availability Configuration
          </DialogTitle>
          <DialogDescription className="hidden"></DialogDescription>
          <DialogClose asChild>
            <Button className="max-h-5 w-5 p-0" variant="ghost" type="button">
              <XIcon className="size-5" />
              <span className="sr-only">Close</span>
            </Button>
          </DialogClose>
        </DialogHeader>
        <Form {...form}>
          <FormGrid>
            <FormField
              control={form.control}
              name="extra"
              render={({ field }) => (
                <FormItem className="col-span-2">
                  <FormLabel className="mt-2" required>
                    Extras
                  </FormLabel>
                  <AdditionalServiceTypeSelect
                    value={field.value}
                    onChange={(value) => field.onChange(value)}
                  />
                  <FormMessage className="mt-4 xl:mt-2" />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="days"
              render={({ field }) => {
                const selected = field.value ? field.value.split(",").filter(Boolean) : [];
                const allSelected = days.every((d) => selected.includes(d.id));
                const toggleAll = () => {
                  const next = allSelected ? [] : days.map((d) => d.id);
                  field.onChange(next.join(","));
                };

                return (
                  <FormItem className="col-span-2">
                    <div className="flex items-center justify-between">
                      <FormLabel className="mt-2" required>
                        Days
                      </FormLabel>
                      <button
                        type="button"
                        onClick={toggleAll}
                        className="text-sm text-button-red hover:underline"
                      >
                        {allSelected ? "Unselect All" : "Select All"}
                      </button>
                    </div>

                    <WeekdayCheckboxGroup
                      value={selected}
                      onChange={(selectedDays) => field.onChange(selectedDays.join(","))}
                      className="mt-4"
                    />
                    <FormMessage className="mt-4 xl:mt-2" />
                  </FormItem>
                );
              }}
            />

            <FormField
              control={form.control}
              name="months"
              render={({ field }) => {
                const selected = field.value ? field.value.split(",").filter(Boolean) : [];
                const allSelected = months.every((m) => selected.includes(m.id));
                const toggleAll = () => {
                  const next = allSelected ? [] : months.map((m) => m.id);
                  field.onChange(next.join(","));
                };

                return (
                  <FormItem className="col-span-2">
                    <div className="flex items-center justify-between">
                      <FormLabel className="mt-2" required>
                        Months
                      </FormLabel>
                      <button
                        type="button"
                        onClick={toggleAll}
                        className="text-sm text-button-red hover:underline"
                      >
                        {allSelected ? "Unselect All" : "Select All"}
                      </button>
                    </div>

                    <MonthCheckboxGroup
                      value={selected}
                      onChange={(selectedMonths) => field.onChange(selectedMonths.join(","))}
                      className="mt-4"
                    />
                    <FormMessage className="mt-4 xl:mt-2" />
                  </FormItem>
                );
              }}
            />
            <FormField
              control={form.control}
              name="requiredStaff"
              render={({ field }) => (
                <FormItem className="flex items-center gap-2">
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={(val) => {
                        const value = val === true;
                        field.onChange(value);
                      }}
                      className="h-5 w-5"
                    />
                  </FormControl>
                  <FormLabel className="text-input-text-filled text-base font-normal">
                    Required Staff
                  </FormLabel>
                  <FormMessage />
                </FormItem>
              )}
            />
            {form.watch("requiredStaff") && (
              <>
                <HorizontalFormField
                  className="col-span-2"
                  label="Staff Price (AUD)"
                  control={form.control}
                  name="staffPrice"
                  render={({ field }) => (
                    <Input
                      placeholder="100"
                      className="appearance-textfield"
                      type="number"
                      min="0"
                      start={<span className="text-input-text-filled">AUD</span>}
                      value={field.value ?? ""}
                      onChange={(event) => {
                        const value = event.target.value;
                        field.onChange(value === "" ? null : parseFloat(value));
                      }}
                    />
                  )}
                />

                <section className="col-span-2">
                  <Label className="mb-4">Requires staff when the no. of guests exceeds</Label>
                  <FormField
                    control={form.control}
                    name="requiresStaffs"
                    render={({ field }) => (
                      <FormItem className="relative">
                        <FormControl>
                          <RequiresStaffRule
                            requireStaffs={field.value}
                            onValueChange={field.onChange}
                          />
                        </FormControl>
                        <FormMessage className="absolute -bottom-6 text-xs sm:text-sm" />
                      </FormItem>
                    )}
                  />
                </section>
              </>
            )}
          </FormGrid>
        </Form>

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="secondary">Cancel</Button>
          </DialogClose>
          <Button type="button" onClick={() => form.handleSubmit(onSubmit)()}>
            {defaultValues ? "Edit" : "Add"} Services
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
