"use client";

import {
  VesselSearchForm,
  vesselSearchFormSchema,
} from "@client/server/api/schemas/vessel/vessel-search";
import { zodResolver } from "@hookform/resolvers/zod";
import { EventHoliday } from "@workspace/schemas/event-holiday";
import { VESSEL_TYPE } from "@workspace/schemas/vessel";
import { LoadingButton } from "@workspace/ui/components/button";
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
import { useRouter, useSearchParams } from "next/navigation";
import { HTMLAttributes, forwardRef, useEffect } from "react";
import { useForm } from "react-hook-form";

type Props = HTMLAttributes<HTMLFormElement> & {
  isActivated: boolean;
  onSearch?: (params: VesselSearchForm) => void;
  initialValues?: VesselSearchForm;
  event?: EventHoliday;
};

export const BoatFormComponent = forwardRef<HTMLFormElement, Props>(function BoatForm(
  { className, isActivated, onSearch, initialValues, event, ...props },
  ref
) {
  const readonly = !isActivated;

  const form = useForm<VesselSearchForm>({
    resolver: zodResolver(vesselSearchFormSchema),
    reValidateMode: "onChange",
  });

  const searchParams = useSearchParams();
  const vesselNameFromUrl = searchParams.get("vesselName");
  const numberOfGuestRaw = searchParams.get("numberOfGuest");
  const numberOfGuestFromUrl =
    numberOfGuestRaw && !isNaN(Number(numberOfGuestRaw)) ? Number(numberOfGuestRaw) : undefined;
  const eventFromUrl = searchParams.get("event");

  useEffect(() => {
    const newValues = {
      ...initialValues,
      vesselName: vesselNameFromUrl || initialValues?.vesselName || "",
      numberOfGuest: numberOfGuestFromUrl ?? initialValues?.numberOfGuest,
      event: eventFromUrl || initialValues?.event || "",
    };
    form.reset(newValues);
  }, [initialValues, vesselNameFromUrl, eventFromUrl]);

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

    // event param
    if (values.event) {
      params.set("event", values.event);
    } else {
      params.delete("event");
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
        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-5">
          <FormField
            control={form.control}
            name="numberOfGuest"
            render={({ field }) => (
              <FormItem className="flex flex-col gap-2">
                <FormLabel>NUMBER OF GUESTS</FormLabel>
                <NumberBox
                  min={0}
                  max={99999}
                  onChange={field.onChange}
                  value={Number(field.value) || 0}
                  readOnly={readonly}
                  inputContainerClassName="flex-1"
                  inputClassName="w-full"
                  style={{
                    width: "100%",
                  }}
                />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="maxHireRatePerHour"
            render={({ field }) => (
              <FormItem className="flex flex-col gap-2">
                <FormLabel>MAX HIRE RATE PER HOUR</FormLabel>
                <NumberBox
                  min={0}
                  max={99999}
                  onChange={field.onChange}
                  value={Number(field.value) || 0}
                  readOnly={readonly}
                  inputContainerClassName="flex-1"
                  inputClassName="w-full"
                  style={{
                    width: "100%",
                  }}
                />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="date"
            render={({ field }) => (
              <FormItem className="flex flex-col gap-2">
                <FormLabel>DATES</FormLabel>
                <Input
                  placeholder="Select a date"
                  value={(() => {
                    if (!event?.datetimes) return field.value?.toString() || "";

                    const now = new Date();
                    const futureDatetimes = event.datetimes.filter(
                      (datetime) => new Date(datetime.startDate) > now
                    );

                    if (futureDatetimes.length === 0) return field.value?.toString() || "";

                    // Find the nearest future datetime
                    const nearest = futureDatetimes.reduce((closest, current) => {
                      const closestTime = new Date(closest.startDate).getTime();
                      const currentTime = new Date(current.startDate).getTime();
                      const nowTime = now.getTime();

                      const closestDiff = Math.abs(closestTime - nowTime);
                      const currentDiff = Math.abs(currentTime - nowTime);

                      return currentDiff < closestDiff ? current : closest;
                    });

                    return `${nearest.startDate.toString()} - ${nearest.endDate.toString()}`;
                  })()}
                  onChange={(e) => {
                    field.onChange(e.target.value);
                  }}
                  readOnly={readonly}
                  disabled={!!eventFromUrl}
                />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="time"
            render={({ field }) => (
              <FormItem className="flex flex-col gap-2">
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
                    {[
                      { key: "MORNING", value: "Morning" },
                      { key: "DAYTIME", value: "Daytime" },
                      { key: "EVENING", value: "Evening" },
                    ].map((model) => (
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
            name="boatType"
            render={({ field }) => (
              <FormItem className="flex flex-col gap-2">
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
        {/* Hidden field for event parameter */}
        <FormField
          control={form.control}
          name="event"
          render={({ field }) => <input type="hidden" {...field} />}
        />
        {isActivated && (
          <LoadingButton
            // isLoading={isLoading}
            className="w-fit"
          >
            Find my boat
          </LoadingButton>
        )}
      </form>
    </Form>
  );
});
