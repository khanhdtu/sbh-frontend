"use client";

import { withActivatedForm } from "@admin/app/_hoc/withActivatedForm";
import { useUnsavedChanges } from "@admin/app/_store/unsaved-changes";
import {
  CreatePromotion,
  UpdatePromotion,
  createPromotionSchema,
  updatePromotionSchema,
} from "@admin/server/api/schemas/promotion";
import { ADMIN_ERROR_MESSAGE } from "@admin/server/message/error/admin";
import { api } from "@admin/trpc/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Promotion } from "@workspace/schemas/promotion";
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
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ComponentType, HTMLAttributes, forwardRef, useEffect } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";

import { MultiSelect } from "./select";

type Props = HTMLAttributes<HTMLFormElement> & {
  mode: "create" | "update";
  defaultValues?: Promotion;
  isActivated: boolean;
};

const PromotionDetailFormComponent = forwardRef<HTMLFormElement, Props>(
  function PromotionDetailForm({ className, mode, defaultValues, isActivated, ...props }: Props) {
    const router = useRouter();
    const utils = api.useUtils();
    const { setDirty, reset } = useUnsavedChanges();
    const readonly = !isActivated;

    const form = useForm<CreatePromotion | UpdatePromotion>({
      resolver: zodResolver(mode === "create" ? createPromotionSchema : updatePromotionSchema),
      defaultValues: {
        ...defaultValues,
        discount_type: defaultValues?.discount_type ?? "New Price",
        start_date: defaultValues?.start_date ? new Date(defaultValues.start_date) : undefined,
        end_date: defaultValues?.end_date ? new Date(defaultValues.end_date) : undefined,
      },
    });

    // Update dirty state in store when form changes
    useEffect(() => {
      const subscription = form.watch(() => {
        setDirty(form.formState.isDirty);
      });
      return () => subscription.unsubscribe();
    }, [form, setDirty]);

    // reset unsaved changes when form is unmounted
    useEffect(() => {
      return () => {
        reset();
      };
    }, [reset]);

    useEffect(() => {
      if (mode === "create") {
        form.reset({
          ...defaultValues,
          discount_type: defaultValues?.discount_type ?? "New Price",
        });
      }
    }, [mode, defaultValues, form]);

    const { mutate: createPromotion, isPending: isCreating } = api.promotion.create.useMutation({
      onSuccess: () => {
        toast.success("Promotion has been created.");
        utils.promotion.list.invalidate(undefined, { refetchType: "inactive" });
        router.push("/promotion");
      },
      onError: (error) => {
        if (error.message && error.message in ADMIN_ERROR_MESSAGE) {
          toast.error(ADMIN_ERROR_MESSAGE[error.message as keyof typeof ADMIN_ERROR_MESSAGE]);
        } else {
          toast.error("An error occurred while creating the promotion.");
        }
      },
    });

    const { mutate: updatePromotion, isPending: isUpdating } = api.promotion.update.useMutation({
      onSuccess: () => {
        toast.success("Promotion has been updated.");
        utils.promotion.list.invalidate(undefined, { refetchType: "inactive" });
        utils.promotion.getById.invalidate({ documentId: defaultValues?.documentId });
        router.push("/promotion");
      },
      onError: (error) => {
        if (error.message && error.message in ADMIN_ERROR_MESSAGE) {
          toast.error(ADMIN_ERROR_MESSAGE[error.message as keyof typeof ADMIN_ERROR_MESSAGE]);
        } else {
          toast.error("An error occurred while updating the promotion.");
        }
      },
    });

    //create a function check duration with start date and end date to set the promotion status
    const checkPromotionStatus = (startDate: Date, endDate: Date) => {
      const start = new Date(startDate);
      const end = new Date(endDate);
      const now = new Date();
      if (start > now) {
        return "pending";
      } else if (end < now) {
        return "expired";
      } else {
        return "activated";
      }
    };

    const formatDateLocal = (date: Date) => {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, "0"); // months are 0-based
      const day = String(date.getDate()).padStart(2, "0");

      return `${year}-${month}-${day}`;
    };

    const onSubmit = (values: CreatePromotion | UpdatePromotion) => {
      if (mode === "create") {
        values.discount_value = Number(values.discount_value ?? 0);
        values.start_date = new Date(formatDateLocal(values.start_date));
        values.end_date = new Date(formatDateLocal(values.end_date));
        values.promotion_status = checkPromotionStatus(values.start_date, values.end_date);
        createPromotion(values);
      } else {
        if (defaultValues?.documentId) {
          const updatedValues = {
            ...values,
            documentId: defaultValues.documentId,
            discount_value: Number(values.discount_value ?? 0),
            promotion_status: checkPromotionStatus(values.start_date, values.end_date) as
              | "activated"
              | "deactivated"
              | "pending"
              | "expired",
          };
          updatePromotion(updatedValues);
        }
      }
    };

    const { data: dataVessel } = api.vessel.listAll.useQuery();

    return (
      <>
        {(isUpdating || isCreating) && <LoadingOverlay fullScreen size="lg" />}
        <Form {...form}>
          <form
            className={cn("flex flex-col gap-10", className)}
            onSubmit={form.handleSubmit(onSubmit)}
            {...props}
          >
            <div className="grid-form">
              <HorizontalFormField
                label="Promotion Name"
                required={true}
                control={form.control}
                name="promotion_name"
                className="md:col-span-2"
                render={({ field }) => (
                  <Input
                    type="text"
                    placeholder="Promotion Name"
                    {...field}
                    value={field.value ?? ""}
                    readOnly={readonly}
                  />
                )}
              />

              <HorizontalFormField
                label="Discount Type"
                required={true}
                control={form.control}
                name="discount_type"
                render={({ field }) => (
                  <Select
                    onValueChange={field.onChange}
                    value={field.value ?? "New Price"}
                    readOnly={readonly}
                  >
                    <SelectTrigger className="h-12 rounded-lg border border-gray-300">
                      <SelectValue placeholder="Select discount type" />
                      <SelectContent className="max-h-[200px] overflow-y-auto rounded-lg border border-gray-300 bg-white">
                        <SelectItem value="New Price">New Price</SelectItem>
                        <SelectItem value="Percentage Reduction">Percentage Reduction</SelectItem>
                      </SelectContent>
                    </SelectTrigger>
                  </Select>
                )}
              />

              {form.watch("discount_type") == "Percentage Reduction" && (
                <HorizontalFormField
                  label="Discount Percentage (%)"
                  required={true}
                  control={form.control}
                  name="discount_value"
                  render={({ field }) => (
                    <Input
                      type="number"
                      step="1"
                      {...field}
                      value={field.value ?? ""}
                      start={<span className="text-input-text-filled">%</span>}
                      className="md:pl-16"
                      placeholder="10"
                      readOnly={readonly}
                      {...form.register("discount_value", {
                        setValueAs: (v) => (v === "" ? undefined : Number(v)),
                      })}
                    />
                  )}
                />
              )}

              {form.watch("discount_type") == "New Price" && (
                <HorizontalFormField
                  label="Discounted Vessel Rate (AUD)"
                  required={true}
                  control={form.control}
                  name="discount_value"
                  render={({ field }) => (
                    <Input
                      type="number"
                      step="1"
                      {...field}
                      value={field.value ?? ""}
                      start={<span className="text-input-text-filled">AUD</span>}
                      placeholder="20.5"
                      className="md:pl-16"
                      readOnly={readonly}
                      {...form.register("discount_value", {
                        setValueAs: (v) => (v === "" ? undefined : Number(v)),
                      })}
                    />
                  )}
                />
              )}

              <div className="grid w-full grid-cols-[12rem_1fr] items-center gap-4">
                <label className="text-input-label text-sm font-medium">
                  Duration <span className="text-red-500">*</span>
                </label>
                <div className="flex w-full justify-between gap-4">
                  <FormField
                    control={form.control}
                    name="start_date"
                    render={({ field, fieldState }) => (
                      <div className="w-1/2">
                        <DatePicker
                          placeholder="Start Date"
                          value={field.value}
                          onSelect={(date) => {
                            if (!date) return;
                            field.onChange(date);
                          }}
                          readOnly={readonly}
                        />
                        {fieldState.error && (
                          <p className="text-input-error mt-1 text-sm">
                            {fieldState.error.message}
                          </p>
                        )}
                      </div>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="end_date"
                    render={({ field, fieldState }) => (
                      <div className="w-1/2">
                        <DatePicker
                          placeholder="End Date"
                          value={field.value}
                          readOnly={readonly}
                          onSelect={(date) => {
                            if (!date) return;
                            const startDate = form.getValues("start_date");
                            if (startDate && date < startDate) {
                              toast.error("End date cannot be before start date.");
                            } else {
                              field.onChange(date);
                            }
                          }}
                        />
                        {fieldState.error && (
                          <p className="text-input-error mt-1 text-sm">
                            {fieldState.error.message}
                          </p>
                        )}
                      </div>
                    )}
                  />
                </div>
              </div>

              <HorizontalFormField
                label="Eligible Vessel(s)"
                required
                control={form.control}
                name="vessel"
                render={() => (
                  <Controller
                    name="vessel"
                    control={form.control}
                    defaultValue={[]}
                    render={() => (
                      <Controller
                        name="vessel"
                        control={form.control}
                        defaultValue={[]}
                        render={({ field }) => (
                          <MultiSelect
                            options={
                              dataVessel?.data?.map((v) => ({
                                label: v.vesselName,
                                value: v.id.toString(),
                              })) || []
                            }
                            value={field.value ?? []}
                            onChange={field.onChange}
                            placeholder="Select vessel..."
                          />
                        )}
                      />
                    )}
                  />
                )}
              />
            </div>

            {isActivated && (
              <div className="mt-10 flex justify-between">
                <Link href="/promotion">
                  <Button
                    variant="outline"
                    type="button"
                    className="border-red-500 text-red-500 hover:bg-red-100"
                  >
                    Cancel
                  </Button>
                </Link>
                <LoadingButton type="submit" disabled={!form.formState.isDirty}>
                  {mode === "create" ? "Add Promotion" : "Update Promotion"}
                </LoadingButton>
              </div>
            )}
          </form>
        </Form>
      </>
    );
  }
);

export const PromotionDetailForm = withActivatedForm(PromotionDetailFormComponent) as ComponentType<
  Omit<Props, "isActivated">
>;
