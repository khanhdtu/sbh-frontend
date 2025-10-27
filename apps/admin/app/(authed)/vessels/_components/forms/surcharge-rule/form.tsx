"use client";

import { withActivatedForm } from "@admin/app/_hoc/withActivatedForm";
import { VesselForm, vesselFormSchema } from "@admin/server/api/schemas/vessel/vessel";
import { zodResolver } from "@hookform/resolvers/zod";
import { Checkbox } from "@workspace/ui/components/checkbox";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  HorizontalFormField,
} from "@workspace/ui/components/form";
import { Input } from "@workspace/ui/components/input";
import { LoadingOverlay } from "@workspace/ui/components/loading-overlay";
import { cn } from "@workspace/ui/lib/utils";
import { Grid2x2Plus } from "lucide-react";
import { ComponentType, useEffect, useRef } from "react";
import { useForm } from "react-hook-form";

import { useVesselForm } from "../../../_hooks/vessel-form";
import VesselFormButton from "../button";

type Props = {
  isActivated: boolean;
};

function SurchargeRuleForm({ isActivated }: Props) {
  const { vessel, patchVessel, loading } = useVesselForm();

  const form = useForm<VesselForm>({
    resolver: zodResolver(vesselFormSchema),
    defaultValues: {
      ...vessel,
    },
  });

  // Debounce timer ref
  const debounceTimer = useRef<NodeJS.Timeout | null>(null);

  const readOnly = !isActivated;

  useEffect(() => {
    const subscription = form.watch((watchValues) => {
      // Clear previous timer
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
      }

      // Set new timer
      debounceTimer.current = setTimeout(() => {
        patchVessel({
          genderSurcharge: watchValues.genderSurcharge ?? 0,
          maleRatio: watchValues.maleRatio ?? 0,
          femaleRatio: watchValues.femaleRatio ?? 0,
          allowGenderSurcharge: watchValues.allowGenderSurcharge ?? false,
        });
      }, 1000);
    });

    // Cleanup on unmount
    return () => {
      subscription.unsubscribe();
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
      }
    };
  }, [form, patchVessel, vessel]);

  return (
    <div>
      {loading && <LoadingOverlay fullScreen size="lg" />}
      <Form {...form}>
        <form className={cn("flex flex-col gap-10")}>
          <div className="text-muted-foreground flex cursor-pointer items-center gap-1 text-xl font-normal">
            <Grid2x2Plus className="border-icon-default text-icon-default mr-2 size-10 rounded-full border p-2" />
            Gender Surcharge Rule
          </div>
          <div className="grid-form">
            <FormField
              control={form.control}
              name="allowGenderSurcharge"
              render={({ field }) => (
                <FormItem className="flex items-center gap-2">
                  <FormControl>
                    <Checkbox
                      checked={field.value ?? false}
                      onCheckedChange={(val) => {
                        const value = val === true;
                        field.onChange(value);
                        patchVessel({ allowGenderSurcharge: value });

                        // Reset the three fields when unchecked
                        if (!value) {
                          form.setValue("maleRatio", null);
                          form.setValue("femaleRatio", null);
                          form.setValue("genderSurcharge", null);
                        }
                      }}
                      className="h-5 w-5"
                      disabled={readOnly}
                    />
                  </FormControl>
                  <FormLabel className="text-input-text-filled text-base font-normal">
                    Allow Gender Surcharge?
                  </FormLabel>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div />
            {form.watch("allowGenderSurcharge") && (
              <>
                <HorizontalFormField
                  label="Male Ratio"
                  control={form.control}
                  name="maleRatio"
                  render={({ field }) => (
                    <Input
                      className="appearance-textfield"
                      type="number"
                      step="any"
                      start="%"
                      min={0}
                      max={100}
                      {...field}
                      value={field.value ?? ""}
                      onChange={(e) => {
                        const v = e.target.value;
                        const value = v === "" ? 0 : Number(v);
                        // Clamp value between 0 and 100
                        const clampedValue = Math.max(0, Math.min(100, value));
                        // Format to 1 decimal place
                        const formattedValue = Math.round(clampedValue * 10) / 10;
                        field.onChange(v === "" ? null : formattedValue);
                        // Update female ratio to maintain sum of 100
                        const femaleValue = Math.max(0, Math.min(100, 100 - formattedValue));
                        const formattedFemaleValue = Math.round(femaleValue * 10) / 10;
                        form.setValue("maleRatio", formattedValue);
                        form.setValue("femaleRatio", formattedFemaleValue);
                      }}
                    />
                  )}
                />

                <HorizontalFormField
                  label="Female Ratio"
                  control={form.control}
                  name="femaleRatio"
                  render={({ field }) => (
                    <Input
                      className="appearance-textfield"
                      type="number"
                      step="any"
                      start="%"
                      min={0}
                      max={100}
                      {...field}
                      value={field.value ?? ""}
                      onChange={(e) => {
                        const v = e.target.value;
                        const value = v === "" ? 0 : Number(v);
                        // Clamp value between 0 and 100
                        const clampedValue = Math.max(0, Math.min(100, value));
                        // Format to 1 decimal place
                        const formattedValue = Math.round(clampedValue * 10) / 10;
                        field.onChange(v === "" ? null : formattedValue);
                        // Update male ratio to maintain sum of 100
                        const maleValue = Math.max(0, Math.min(100, 100 - formattedValue));
                        const formattedMaleValue = Math.round(maleValue * 10) / 10;
                        form.setValue("femaleRatio", formattedValue);
                        form.setValue("maleRatio", formattedMaleValue);
                      }}
                    />
                  )}
                />

                <HorizontalFormField
                  label="Gender Surcharge"
                  control={form.control}
                  name="genderSurcharge"
                  render={({ field }) => (
                    <Input
                      className="appearance-textfield"
                      type="number"
                      min={0}
                      max={100}
                      start={<span className="text-input-text-filled">%</span>}
                      value={field.value ?? ""}
                      onChange={(event) => {
                        const value = event.target.value;
                        if (value === "") {
                          field.onChange(null);
                        } else {
                          const numValue = parseFloat(value);
                          // Clamp value between 0 and 100, then format to 1 decimal place
                          const clampedValue = Math.max(0, Math.min(100, numValue));
                          const formattedValue = Math.round(clampedValue * 10) / 10;
                          field.onChange(formattedValue);
                        }
                      }}
                    />
                  )}
                />
              </>
            )}
          </div>
        </form>
      </Form>
      <VesselFormButton />
    </div>
  );
}
const WithActivatedSurchargeRuleForm = withActivatedForm(SurchargeRuleForm) as ComponentType<
  Omit<Props, "isActivated">
>;

export default WithActivatedSurchargeRuleForm;
