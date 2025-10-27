"use client";

import { useMediaQuery } from "@client/app/utils/useMediaQuery";
import {
  VesselSearchForm,
  vesselSearchFormSchema,
} from "@client/server/api/schemas/vessel/vessel-search";
import { zodResolver } from "@hookform/resolvers/zod";
import { VESSEL_TYPE } from "@workspace/schemas/vessel";
import { LoadingButton } from "@workspace/ui/components/button";
import { DatePicker } from "@workspace/ui/components/date-picker";
import { Form, FormField, FormItem, FormLabel } from "@workspace/ui/components/form";
import { Input } from "@workspace/ui/components/input";
import { NumberBox } from "@workspace/ui/components/number";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select";
import { cn } from "@workspace/ui/lib/utils";
import { useSearchParams } from "next/navigation";
import { useRouter } from "next/navigation";
import { HTMLAttributes, forwardRef, useEffect } from "react";
import { useForm } from "react-hook-form";

type Props = HTMLAttributes<HTMLFormElement> & {
  isActivated: boolean;
  onSearch?: (params: VesselSearchForm) => void;
  initialValues?: VesselSearchForm;
};

export const BoatFormComponent = forwardRef<HTMLFormElement, Props>(function BoatForm(
  { className, isActivated, onSearch, initialValues, ...props },
  ref
) {
  const readonly = !isActivated;
  const { isXs } = useMediaQuery();
  const form = useForm<VesselSearchForm>({
    resolver: zodResolver(vesselSearchFormSchema),
    reValidateMode: "onChange",
  });

  const searchParams = useSearchParams();
  const vesselNameFromUrl = searchParams.get("vesselName");
  const numberOfGuestRaw = searchParams.get("numberOfGuest");
  const numberOfGuestFromUrl =
    numberOfGuestRaw && !isNaN(Number(numberOfGuestRaw)) ? Number(numberOfGuestRaw) : undefined;

  useEffect(() => {
    const newValues = {
      ...initialValues,
      vesselName: vesselNameFromUrl || initialValues?.vesselName || "",
      numberOfGuest: numberOfGuestFromUrl ?? initialValues?.numberOfGuest,
    };
    form.reset(newValues);
  }, [initialValues, vesselNameFromUrl]);

  const router = useRouter();

  const handleSubmit = (values: VesselSearchForm) => {
    if (values.boatType === "ALL") {
      values.boatType = undefined;
    }

    const params = new URLSearchParams(window.location.search);
    // vesselName param
    if (values.vesselName) {
      params.set("vesselName", values.vesselName);
    } else {
      params.delete("vesselName");
    }

    // numberOfGuest param
    if (typeof values.numberOfGuest === "number" && !isNaN(values.numberOfGuest)) {
      params.set("numberOfGuest", values.numberOfGuest.toString());
    } else {
      params.delete("numberOfGuest");
    }

    router.push(`?${params.toString()}`, { scroll: false });

    onSearch?.(values);
  };

  return (
    <Form {...form}>
      <form
        ref={ref}
        onSubmit={form.handleSubmit(handleSubmit)}
        className={cn("w-full rounded-2xl bg-white flex flex-col gap-8", className)}
        {...props}
      >
        <h5 className="text-xl text-red">Find your luxury boat hire</h5>
        <div className=" flex flex-col gap-x-4 gap-y-5">
          <FormField
            control={form.control}
            name="vesselName"
            render={({ field }) => (
              <FormItem className="w-full">
                <FormLabel>Boat Name</FormLabel>
                <Input {...field} placeholder="Enter name" className="w-full" />
              </FormItem>
            )}
          />
        </div>
        {!isXs && (
          <div className="flex flex-col md:flex-row md:gap-16">
            <div className="flex flex-col gap-4 md:w-1/2">
              <FormField
                control={form.control}
                name="numberOfGuest"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>NUMBER OF GUESTS</FormLabel>
                    <NumberBox
                      min={0}
                      max={99999}
                      onChange={field.onChange}
                      value={Number(field.value) || 0}
                      readOnly={readonly}
                      inputClassName="flex-1"
                      inputContainerClassName="flex flex-1"
                    />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="date"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>DATES</FormLabel>
                    <DatePicker
                      placeholder="Select a date"
                      min={new Date(Number(form.watch("date") || new Date().getFullYear()), 0, 2)}
                      max={new Date(Number(form.watch("date") || new Date().getFullYear()), 11, 31)}
                      value={field.value}
                      onSelect={(date) => {
                        field.onChange(date);
                      }}
                      readOnly={readonly}
                    />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="boatType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>BOAT TYPES</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value || "ALL"}
                      readOnly={readonly}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="View all" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem key="ALL" value="ALL">
                          All
                        </SelectItem>
                        {VESSEL_TYPE.map((model) => (
                          <SelectItem key={model.key} value={model.key}>
                            {model.value}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="catering"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>CATERING</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value || "ALL"}
                      readOnly={readonly}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="View all" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem key="ALL" value="ALL">
                          All
                        </SelectItem>
                        <SelectItem key="Catering Service Available" value="CSA">
                          Catering Service Available
                        </SelectItem>
                        <SelectItem key="BYO Catering Allowed" value="BYO">
                          BYO Catering Allowed
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </FormItem>
                )}
              />
            </div>
            <div className="flex flex-col gap-4 md:w-1/2">
              <FormField
                control={form.control}
                name="maxHireRatePerHour"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>MAX HIRE RATE PER HOUR</FormLabel>
                    <NumberBox
                      min={0}
                      max={99999}
                      onChange={field.onChange}
                      value={Number(field.value) || 0}
                      readOnly={readonly}
                      inputClassName="flex-1"
                      inputContainerClassName="flex flex-1"
                    />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="time"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>TIME</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value || "ALL"}
                      readOnly={readonly}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="View all" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem key="ALL" value="ALL">
                          All
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="bucksOrHens"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>BUCKS OR HENS</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value || "ALL"}
                      readOnly={readonly}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="View all" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem key="ALL" value="ALL">
                          All
                        </SelectItem>
                        <SelectItem key="Bucks Parties allowed" value="BUCKS">
                          Bucks Parties allowed
                        </SelectItem>
                        <SelectItem key="Hens Parties allowed" value="HENS">
                          Hens Parties allowed
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="beverage"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>BEVERAGE</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value || "ALL"}
                      readOnly={readonly}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="View all" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem key="ALL" value="ALL">
                          All
                        </SelectItem>
                        <SelectItem key="Catering Service Available" value="CSA">
                          Beverage Service Available
                        </SelectItem>
                        <SelectItem key="BYO Catering Allowed" value="BYO">
                          BYO Beverage Allowed
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </FormItem>
                )}
              />
            </div>
          </div>
        )}
        {isXs && (
          <div className="flex flex-col md:flex-row md:gap-16">
            <div className="flex flex-col gap-4">
              <FormField
                control={form.control}
                name="numberOfGuest"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>NUMBER OF GUESTS</FormLabel>
                    <NumberBox
                      min={0}
                      max={99999}
                      onChange={field.onChange}
                      value={Number(field.value) || 0}
                      readOnly={readonly}
                      inputClassName="flex-1"
                      inputContainerClassName="flex flex-1"
                    />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="maxHireRatePerHour"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>MAX HIRE RATE PER HOUR</FormLabel>
                    <NumberBox
                      min={0}
                      max={99999}
                      onChange={field.onChange}
                      value={Number(field.value) || 0}
                      readOnly={readonly}
                      inputClassName="flex-1"
                      inputContainerClassName="flex flex-1"
                    />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="date"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>DATES</FormLabel>
                    <DatePicker
                      placeholder="Select a date"
                      min={new Date(Number(form.watch("date") || new Date().getFullYear()), 0, 2)}
                      max={new Date(Number(form.watch("date") || new Date().getFullYear()), 11, 31)}
                      value={field.value}
                      onSelect={(date) => {
                        field.onChange(date);
                      }}
                      readOnly={readonly}
                    />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="time"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>TIME</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value || "ALL"}
                      readOnly={readonly}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="View all" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem key="ALL" value="ALL">
                          All
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="boatType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>BOAT TYPES</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value || "ALL"}
                      readOnly={readonly}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="View all" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem key="ALL" value="ALL">
                          All
                        </SelectItem>
                        {VESSEL_TYPE.map((model) => (
                          <SelectItem key={model.key} value={model.key}>
                            {model.value}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="bucksOrHens"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>BUCKS OR HENS</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value || "ALL"}
                      readOnly={readonly}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="View all" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem key="ALL" value="ALL">
                          All
                        </SelectItem>
                        <SelectItem key="Bucks Parties allowed" value="BUCKS">
                          Bucks Parties allowed
                        </SelectItem>
                        <SelectItem key="Hens Parties allowed" value="HENS">
                          Hens Parties allowed
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="catering"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>CATERING</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value || "ALL"}
                      readOnly={readonly}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="View all" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem key="ALL" value="ALL">
                          All
                        </SelectItem>
                        <SelectItem key="Catering Service Available" value="CSA">
                          Catering Service Available
                        </SelectItem>
                        <SelectItem key="BYO Catering Allowed" value="BYO">
                          BYO Catering Allowed
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="beverage"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>BEVERAGE</FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value || "ALL"}
                      readOnly={readonly}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="View all" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem key="ALL" value="ALL">
                          All
                        </SelectItem>
                        <SelectItem key="Catering Service Available" value="CSA">
                          Beverage Service Available
                        </SelectItem>
                        <SelectItem key="BYO Catering Allowed" value="BYO">
                          BYO Beverage Allowed
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </FormItem>
                )}
              />
            </div>
          </div>
        )}

        {isActivated && (
          <div className="">
            <LoadingButton
              className="w-full md:w-auto"
              // isLoading={isLoading}
            >
              Find my boat
            </LoadingButton>
          </div>
        )}
      </form>
    </Form>
  );
});
