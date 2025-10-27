import {
  AdditionalFeeForm,
  additionalFeeFormSchema,
} from "@admin/server/api/schemas/vessel/additional-fee";
import {
  RequireStaffForm,
  StaffRateRuleForm,
  requireStaffFormSchema,
  staffRateRuleFormSchema,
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
import { Textarea } from "@workspace/ui/components/textarea";
import { PlusIcon, XIcon } from "lucide-react";
import { ReactNode, useEffect, useState } from "react";
import { useForm } from "react-hook-form";

import { AdditionalFeeTypeSelect, PriceTypeSelect, StaffTypeSelect } from "./select";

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

type StaffRuleDialogProps = {
  defaultValues?: StaffRateRuleForm;
  trigger: ReactNode;
  onValueChange: (data: StaffRateRuleForm) => void;
};

export const StaffRuleDialog = ({
  defaultValues,
  trigger,
  onValueChange,
}: StaffRuleDialogProps) => {
  const [open, setOpen] = useState(false);

  const form = useForm<StaffRateRuleForm>({
    defaultValues: defaultValues ?? {
      requiresStaffs: [
        {
          requiresStaff: 1,
          guestsExceed: 1,
        },
      ],
    },
    resolver: zodResolver(staffRateRuleFormSchema),
  });

  useEffect(() => {
    if (open && defaultValues) {
      form.reset({
        ...defaultValues,
        type: {
          id: defaultValues.type?.id,
          name: defaultValues.type?.name,
        },
      });
    } else if (!open) {
      form.reset({
        requiresStaffs: [
          {
            requiresStaff: 1,
            guestsExceed: 1,
          },
        ],
      });
    }
  }, [open, defaultValues, form]);

  const onSubmit = (data: StaffRateRuleForm) => {
    onValueChange(data);
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="sm:max-w-4xl">
        <DialogHeader className="flex flex-row justify-between">
          <DialogTitle>{defaultValues ? "Edit" : "New"} Staff Rate Rule</DialogTitle>
          <DialogDescription className="hidden"></DialogDescription>
          <DialogClose asChild>
            <Button className="max-h-5 w-5 p-0" variant="ghost" type="button">
              <XIcon className="size-5" />
              <span className="sr-only">Close</span>
            </Button>
          </DialogClose>
        </DialogHeader>

        <Form {...form}>
          <FormGrid className="grid gap-y-10">
            <div className="grid grid-cols-12 gap-4 col-span-2">
              <Label className="col-span-12 sm:col-span-4 sm:text-right text-base">
                Type
                <span className="text-red">*</span>
              </Label>

              <div className="col-span-12 sm:col-span-8 flex gap-4">
                <FormField
                  control={form.control}
                  name="type"
                  render={({ field }) => (
                    <FormItem className="flex-1 relative">
                      <FormControl>
                        <StaffTypeSelect value={field.value} onChange={field.onChange} />
                      </FormControl>
                      <FormMessage className="absolute -bottom-6 text-xs sm:text-sm" />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="required"
                  render={({ field }) => (
                    <FormItem className="flex items-center gap-2">
                      <FormControl>
                        <Checkbox
                          id="required-checkbox"
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                      <Label className="text-input-text-filled" htmlFor="required-checkbox">
                        Required
                      </Label>
                    </FormItem>
                  )}
                />
              </div>
            </div>

            <div className="grid grid-cols-12 gap-4 col-span-2">
              <Label className="col-span-12 sm:col-span-4 sm:text-right text-base">
                Price (AUD)
                <span className="text-red">*</span>
              </Label>

              <div className="col-span-12 sm:col-span-8 flex gap-4 items-center">
                <FormField
                  control={form.control}
                  name="price"
                  render={({ field }) => (
                    <FormItem className="w-1/2 relative">
                      <FormControl>
                        <Input
                          className="appearance-textfield"
                          placeholder="100"
                          type="number"
                          min="0"
                          start={<span className="text-input-text-filled">AUD</span>}
                          value={field.value ?? ""}
                          onChange={(event) => {
                            const value = event.target.value;
                            field.onChange(value === "" ? null : parseFloat(value));
                          }}
                        />
                      </FormControl>
                      <FormMessage className="absolute -bottom-7 text-xs sm:text-sm" />
                    </FormItem>
                  )}
                />
                <span className="text-neutral-gray font-semibold text-base">per</span>
                <FormField
                  control={form.control}
                  name="time"
                  render={({ field }) => (
                    <FormItem className="w-1/2 relative">
                      <FormControl>
                        <Input
                          className="appearance-textfield"
                          placeholder="100"
                          type="number"
                          min="0"
                          end={<span className="text-input-text-filled">hours</span>}
                          value={field.value ?? ""}
                          onChange={(event) => {
                            const value = event.target.value;
                            field.onChange(value === "" ? null : parseFloat(value));
                          }}
                        />
                      </FormControl>
                      <FormMessage className="absolute -bottom-7 text-xs sm:text-sm" />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            <div className="grid grid-cols-12 gap-4 col-span-2">
              <Label className="col-span-12 sm:col-span-4 sm:text-right text-base">
                Additional Hour Rate
                <span className="text-red">*</span>
              </Label>

              <div className="col-span-12 sm:col-span-8 flex gap-4">
                <FormField
                  control={form.control}
                  name="additionalHourRate"
                  render={({ field }) => (
                    <FormItem className="flex-1 relative">
                      <FormControl>
                        <Input
                          className="appearance-textfield flex-1 col-span-8"
                          placeholder="100"
                          type="number"
                          min="0"
                          start={<span className="text-input-text-filled">AUD</span>}
                          value={field.value ?? ""}
                          onChange={(event) => {
                            const value = event.target.value;
                            field.onChange(value === "" ? null : parseFloat(value));
                          }}
                        />
                      </FormControl>
                      <FormMessage className="absolute -bottom-6 text-xs sm:text-sm" />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            <section className="col-span-2">
              <Label className="mb-4">
                Requires staff when the no. of guests exceeds
                <span className="text-red">*</span>
              </Label>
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
          </FormGrid>
        </Form>

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="secondary">Cancel</Button>
          </DialogClose>
          <Button type="button" onClick={() => form.handleSubmit(onSubmit)()}>
            {defaultValues ? "Edit" : "Add"} Staff Rate Rule
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

type AdditionalFeeDialogProps = {
  defaultValues?: AdditionalFeeForm;
  trigger: ReactNode;
  onValueChange: (data: AdditionalFeeForm) => void;
};

export const AdditionalFeeDialog = ({
  defaultValues,
  trigger,
  onValueChange,
}: AdditionalFeeDialogProps) => {
  const [open, setOpen] = useState(false);

  const form = useForm<AdditionalFeeForm>({
    defaultValues: defaultValues,
    resolver: zodResolver(additionalFeeFormSchema),
  });

  const onSubmit = (data: AdditionalFeeForm) => {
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
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader className="flex flex-row justify-between">
          <DialogTitle>{defaultValues ? "Edit" : "New"} Additional Fee</DialogTitle>
          <DialogDescription className="hidden"></DialogDescription>
          <DialogClose asChild>
            <Button className="max-h-5 w-5 p-0" variant="ghost" type="button">
              <XIcon className="size-5" />
              <span className="sr-only">Close</span>
            </Button>
          </DialogClose>
        </DialogHeader>
        <Form {...form}>
          <FormGrid className="grid gap-y-10">
            <div className="grid grid-cols-12 gap-4 col-span-2">
              <Label className="col-span-12 sm:col-span-4 sm:text-right text-base">
                Type
                <span className="text-red">*</span>
              </Label>

              <div className="col-span-12 sm:col-span-8 flex gap-4 items-center">
                <FormField
                  control={form.control}
                  name="type"
                  render={({ field }) => (
                    <FormItem className="flex-1 relative">
                      <FormControl>
                        <AdditionalFeeTypeSelect value={field.value} onChange={field.onChange} />
                      </FormControl>
                      <FormMessage className="absolute -bottom-6 text-xs sm:text-sm" />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="required"
                  render={({ field }) => (
                    <FormItem className="flex items-center space-x-2">
                      <FormControl>
                        <Checkbox
                          id="required-checkbox"
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                      <Label className="text-input-text-filled" htmlFor="required-checkbox">
                        Required
                      </Label>
                    </FormItem>
                  )}
                />
              </div>
            </div>
            <HorizontalFormField
              className="col-span-2"
              label="Price Type"
              control={form.control}
              name="priceType"
              required={true}
              render={({ field }) => (
                <PriceTypeSelect value={field.value} onChange={field.onChange} />
              )}
            />
            <HorizontalFormField
              className="col-span-2"
              label="Price (AUD)"
              control={form.control}
              name="price"
              required={true}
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
            <HorizontalFormField
              className="col-span-2"
              label="Description"
              control={form.control}
              name="description"
              required={true}
              messageClassName="absolute -bottom-10 text-xs sm:text-sm"
              render={({ field }) => (
                <Textarea
                  maxLength={9999}
                  rows={5}
                  style={{ overflowWrap: "anywhere" }}
                  className="min-h-40 break-words whitespace-pre-line"
                  placeholder="Description"
                  {...field}
                  value={field.value}
                />
              )}
            />
          </FormGrid>
        </Form>

        <DialogFooter className="mt-8">
          <DialogClose asChild>
            <Button variant="secondary">Cancel</Button>
          </DialogClose>
          <Button type="button" onClick={() => form.handleSubmit(onSubmit)()}>
            {defaultValues ? "Edit" : "Add"} Additional Fee
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
