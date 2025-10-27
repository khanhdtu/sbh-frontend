"use client";

import {
  MonthCheckboxGroup,
  WeekdayCheckboxGroup,
} from "@admin/app/_components/form/weekday-checkbox-group";
import { withActivatedForm } from "@admin/app/_hoc/withActivatedForm";
import { formatDayRanges, formatMonthRanges } from "@admin/app/utils/menus";
import { days, months, numberToHoursV } from "@admin/app/utils/time";
import {
  HourlyRateRuleFormItem,
  hourlyRateRuleFormItemSchema,
} from "@admin/server/api/schemas/vessel/hourly-rate-rule";
import {
  MinimumSubTotalsFormItem,
  minimumSubTotalsFormItemSchema,
} from "@admin/server/api/schemas/vessel/minimum-subtotal";
import { VesselForm, vesselFormSchema } from "@admin/server/api/schemas/vessel/vessel";
import { WharfForm } from "@admin/server/api/schemas/vessel/wharf";
import { wharfFormSchema } from "@admin/server/api/schemas/vessel/wharf";
import {
  WharfFeeRuleForm,
  wharfFeeRuleFormSchema,
} from "@admin/server/api/schemas/vessel/wharf-fee-rule";
import { zodResolver } from "@hookform/resolvers/zod";
import { VESSEL_TYPE } from "@workspace/schemas/vessel";
import { Button } from "@workspace/ui/components/button";
import { Checkbox } from "@workspace/ui/components/checkbox";
import {
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@workspace/ui/components/dialog";
import { Dialog } from "@workspace/ui/components/dialog";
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
import { NumberBox } from "@workspace/ui/components/number";
import { PhoneInput } from "@workspace/ui/components/phone-input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@workspace/ui/components/table";
import { cn } from "@workspace/ui/lib/utils";
import { PencilLine, Plus, Ship, Trash2, XIcon } from "lucide-react";
import dynamic from "next/dynamic";
import { ComponentType, useEffect, useRef, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { v4 as uuidv4 } from "uuid";
import { z } from "zod";

import { useVesselForm } from "../../../_hooks/vessel-form";
import { SimpleTimePicker } from "../../simple-time-picker";
import VesselFormButton from "../button";
import { ManagersSelect, WharfsSelect } from "./select";

type Props = {
  isActivated: boolean;
};

function GeneralInformationDetailForm({ isActivated }: Props) {
  const { vessel, patchVessel, loading } = useVesselForm();

  // const onlyLettersAndSpaces = (e: React.KeyboardEvent) => {
  //   const regex = /^[a-zA-Z\s\-']*$/;
  //   const allowedKeys = ["Backspace", "Delete", "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"];
  //   if (!regex.test(e.key) && !allowedKeys.includes(e.key)) {
  //     e.preventDefault();
  //   }
  // };

  const form = useForm<VesselForm>({
    resolver: zodResolver(vesselFormSchema),
    defaultValues: {
      ...vessel,
      wharf: normalizeWharfListFromApi(vessel.wharf ?? []),
    },
  });

  // TODO: fix the type of wharfList later
  function normalizeWharfListFromApi(raw: any[]): any[] {
    return raw
      .filter((item) => !!item?.wharf)
      .map((item) => ({
        id: item.wharf.id,
        display_name: item.wharf.displayName ?? item.wharf.display_name ?? "",
        lat: item.wharf.lat,
        lon: item.wharf.lon,
        price: item.price,
      }));
  }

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
        const processedHourlyRateRule = (watchValues.hourlyRateRules ?? [])
          .filter((r): r is NonNullable<typeof r> => r !== undefined && r !== null)
          .map((rule) => ({
            days: rule.days ?? "",
            months: rule.months ?? "",
            minCharter: rule.minCharter ?? 0,
            maxCharter: rule.maxCharter ?? 0,
            minGuest: rule.minGuest ?? 0,
            maxGuest: rule.maxGuest ?? 0,
            pricePerHour: rule.pricePerHour ?? 0,
            evening: rule.evening ?? false,
            id: rule.id ?? undefined,
          }));

        const processedMinimumSubTotals = (watchValues.minimumSubTotals ?? [])
          .filter((r): r is NonNullable<typeof r> => r !== undefined && r !== null)
          .map((rule) => ({
            days: rule.days ?? "",
            months: rule.months ?? "",
            startTime: rule.startTime ?? 0,
            endTime: rule.endTime ?? 0,
            minimumSubTotal: rule.minimumSubTotal ?? 0,
            id: rule.id ?? undefined,
          }));

        const processedWharfFeeRule = (watchValues.wharfFeeRules ?? [])
          .filter((r): r is NonNullable<typeof r> => r !== undefined && r !== null)
          .map((rule) => ({
            days: rule.days ?? "",
            months: rule.months ?? "",
            minCharter: rule.minCharter ?? 0,
            maxCharter: rule.maxCharter ?? 0,
            minGuest: rule.minGuest ?? 0,
            maxGuest: rule.maxGuest ?? 0,
            pricePerHour: rule.pricePerHour ?? 0,
            evening: rule.evening ?? false,
            id: rule.id ?? undefined,
          }));
        patchVessel({
          hourlyRateRules: processedHourlyRateRule,
          wharfFeeRules: processedWharfFeeRule,
          minimumSubTotals: processedMinimumSubTotals,
          vesselName: watchValues.vesselName ?? "",
          allowTicketedCharter: watchValues.allowTicketedCharter ?? false,
          type: watchValues.type ?? "LUXURY",
          turnaroundTime: watchValues.turnaroundTime ?? 0,
          // selectableWharves: watchValues.selectableWharves ?? "",
          googleCalendarURL: watchValues.googleCalendarURL ?? "",
          vesselManager: watchValues.vesselManager?.id
            ? { id: watchValues.vesselManager.id }
            : undefined,
          vesselStatus: watchValues.vesselStatus ?? "DRAFT",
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
            <Ship className="border-icon-default text-icon-default mr-2 size-10 rounded-full border p-2" />
            General Information
          </div>
          <div className="grid-form">
            <HorizontalFormField
              label="Vessel Manager"
              control={form.control}
              name={`vesselManager.id`}
              required={true}
              render={({ field }) => (
                <ManagersSelect
                  onChange={field.onChange}
                  onManagerSelect={(manager) => {
                    form.setValue("vesselManager.name", manager?.name ?? "");
                    form.setValue("vesselManager.phone", manager?.phone ?? "");
                    form.setValue("vesselManager.email", manager?.email ?? "");
                  }}
                  value={Number(field.value)}
                  readOnly={readOnly}
                />
              )}
            />
            {/* Manager Section */}
            <div className="relative rounded-xl bg-gray-100 p-6 md:col-span-2">
              <div className="flex items-start gap-4">
                <div className="grid-form w-full">
                  <HorizontalFormField
                    label="Vessel Manager Name"
                    control={form.control}
                    className="md:col-span-2"
                    name={`vesselManager.name`}
                    render={({ field }) => (
                      <Input
                        placeholder="Enter manager name"
                        {...field}
                        value={field.value !== undefined && field.value !== null ? field.value : ""}
                        disabled={true}
                        readOnly={readOnly}
                      />
                    )}
                  />
                  <HorizontalFormField
                    label="Contact Number"
                    control={form.control}
                    name={`vesselManager.phone`}
                    render={({ field }) => (
                      <PhoneInput
                        placeholder="Enter contact number"
                        {...field}
                        value={field.value !== undefined && field.value !== null ? field.value : ""}
                        international={false}
                        disabled={true}
                        readOnly
                        required={false}
                      />
                    )}
                  />
                  <HorizontalFormField
                    label="Vessel Manager Email"
                    control={form.control}
                    name={`vesselManager.email`}
                    render={({ field }) => (
                      <Input
                        placeholder="Enter email address"
                        {...field}
                        value={field.value !== undefined && field.value !== null ? field.value : ""}
                        disabled={true}
                        readOnly={readOnly}
                      />
                    )}
                  />
                </div>
              </div>
            </div>
            <HorizontalFormField
              label="Vessel Name"
              required={true}
              control={form.control}
              name="vesselName"
              render={({ field }) => (
                <Input
                  placeholder="Enter vessel name"
                  {...field}
                  value={field.value !== undefined && field.value !== null ? field.value : ""}
                  readOnly={readOnly}
                />
              )}
            />
            <FormField
              control={form.control}
              name="allowTicketedCharter"
              render={({ field }) => (
                <FormItem className="flex items-center gap-2">
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={(val) => {
                        const value = val === true;
                        field.onChange(value);
                        patchVessel({ allowTicketedCharter: value });
                      }}
                      className="h-5 w-5"
                      disabled={readOnly}
                    />
                  </FormControl>
                  <FormLabel className="text-input-text-filled text-base font-normal">
                    Allow Ticketed Charter?
                  </FormLabel>
                  <FormMessage />
                </FormItem>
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
                  value={field.value || ""}
                  readOnly={readOnly}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    {VESSEL_TYPE.map((model) => (
                      <SelectItem key={model.key} value={model.key}>
                        {model.value}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
            <HorizontalFormField
              label="Turnaround Time"
              required={true}
              control={form.control}
              name="turnaroundTime"
              render={({ field }) => (
                <Input
                  type="number"
                  placeholder="Enter turnaround time"
                  min={0}
                  max={999}
                  readOnly={readOnly}
                  {...field}
                  {...form.register("turnaroundTime", {
                    setValueAs: (v) => (v === "" ? undefined : Number(v)),
                    valueAsNumber: true,
                  })}
                />
              )}
            />
            {/* <HorizontalFormField
              label="Selectable Wharves"
              required={true}
              control={form.control}
              className="md:col-span-2"
              name="selectableWharves"
              render={({ field }) => (
                <WharfsSelect onChange={field.onChange} value={field.value} readOnly={readOnly} />
              )}
            /> */}
            <HorizontalFormField
              label="Google Calendar URL"
              control={form.control}
              className="md:col-span-2"
              name="googleCalendarURL"
              render={({ field }) => (
                <Input
                  placeholder="Enter Google Calendar URL"
                  {...field}
                  value={field.value !== undefined && field.value !== null ? field.value : ""}
                  readOnly={readOnly}
                />
              )}
            />
          </div>
          <HourlyRateRuleSection formContext={form} readOnly={readOnly} />
          <MinimumSubTotalsSection formContext={form} readOnly={readOnly} />
          {/* <WharfFeeRuleSection formContext={form} readOnly={readOnly} /> */}
          <WharfSection formContext={form} readOnly={readOnly} />
        </form>
      </Form>
      <VesselFormButton />
    </div>
  );
}

//wharf dialog
export type WharfDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  form: any;
  onSubmit: (data: WharfForm) => void;
  readOnly?: boolean;
  isEditMode: boolean;
};

export const WharfDialog = ({
  open,
  onOpenChange,
  form,
  onSubmit,
  readOnly = false,
  isEditMode,
}: WharfDialogProps) => {
  const WharfMap = dynamic(() => import("./map"), {
    ssr: false,
  });

  const selectedLat = useWatch({ control: form.control, name: "lat" });
  const selectedLon = useWatch({ control: form.control, name: "lon" });

  const [selectedCoords, setSelectedCoords] = useState<{ lat: string; lon: string } | null>(null);

  useEffect(() => {
    const lat = form.getValues("lat");
    const lon = form.getValues("lon");
    if (lat && lon) {
      setSelectedCoords({ lat: String(lat), lon: String(lon) });
    }
  }, [form]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange} modal={false}>
      {open && <div className="fixed inset-0 bg-black/50 z-50" />}
      <DialogContent className="min-w-[40rem] sm:max-w-7xl">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)}>
            <DialogHeader className="flex flex-row justify-between items-center">
              <DialogTitle>{isEditMode ? "Edit Wharf" : "Add Wharf"}</DialogTitle>
              <DialogClose asChild>
                <Button className="max-h-5 w-5 p-0" variant="ghost" type="button">
                  <XIcon className="h-4 w-4" />
                </Button>
              </DialogClose>
            </DialogHeader>

            <div className="mt-6 space-y-4">
              <FormField
                control={form.control}
                name="id"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel required>Select Wharf</FormLabel>
                    <FormControl>
                      <WharfsSelect
                        value={field.value}
                        onChange={field.onChange}
                        onSelect={(wharf) => {
                          console.log(wharf);
                          form.setValue("display_name", wharf.displayName);
                          form.setValue("lat", String(wharf.lat));
                          form.setValue("lon", String(wharf.lon));
                          setSelectedCoords({ lat: String(wharf.lat), lon: String(wharf.lon) });
                        }}
                      />
                    </FormControl>
                    <FormMessage className="mt-3" />
                  </FormItem>
                )}
              />

              {/* Map placeholder */}
              {selectedCoords && (
                <div className="mt-4 space-y-2">
                  <div className="h-[300px] w-full rounded border bg-gray-200 flex items-center justify-center">
                    <WharfMap lat={Number(selectedLat)} lon={Number(selectedLon)} />
                  </div>
                </div>
              )}

              {/* Input price */}
              <FormField
                control={form.control}
                name="price"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel required>Price (AUD)</FormLabel>
                    <Input
                      {...field}
                      type="number"
                      placeholder="e.g. 100000"
                      readOnly={readOnly}
                      onChange={(e) => {
                        const value = e.target.value;
                        if (value === "") {
                          form.setValue("price", undefined);
                        } else if (/^\d+$/.test(value)) {
                          form.setValue("price", Number(value));
                        }
                      }}
                    />
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {!readOnly && (
              <DialogFooter className="mt-6 justify-end">
                <Button type="submit">{isEditMode ? "Update" : "Add"}</Button>
              </DialogFooter>
            )}
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

// Wharf
const WharfSection = ({ formContext, readOnly }: { formContext: any; readOnly: boolean }) => {
  const { vessel, patchVessel } = useVesselForm();
  const [editIndex, setEditIndex] = useState<number | null>(null);
  const [isWharfDialogOpen, setIsWharfDialogOpen] = useState(false);

  const wharfDialogForm = useForm<WharfForm>({
    resolver: zodResolver(wharfFormSchema),
    defaultValues: {
      id: "",
      display_name: "",
      lat: "",
      lon: "",
      price: 0,
    },
  });

  const wharfs = vessel?.wharf ?? [];

  function handleOpenWharfForm(index?: number) {
    if (typeof index === "number") {
      const wharfItem = wharfs[index];
      if (wharfItem) {
        wharfDialogForm.reset(wharfItem);
        setEditIndex(index);
      }
    } else {
      // Reset form for new entry
      wharfDialogForm.reset({
        id: "",
        display_name: "",
        lat: "",
        lon: "",
        price: 0,
      });
      setEditIndex(null);
    }

    setIsWharfDialogOpen(true);
  }

  function handleWharfSubmit(data: WharfForm) {
    const current = Array.isArray(vessel.wharf) ? [...vessel.wharf] : [];

    if (editIndex !== null) {
      current[editIndex] = data;
    } else {
      const isDuplicate = current.some((w) => String(w.id) === String(data.id));
      if (!isDuplicate) {
        current.push(data);
      }
    }

    const cleaned = current.map((w) => {
      const item = w as any;
      return {
        ...w,
        lat: String(item?.wharf?.lat ?? w.lat ?? ""),
        lon: String(item?.wharf?.lon ?? w.lon ?? ""),
        id: String(w.id) ?? "",
        display_name: item?.wharf?.displayName ?? w.display_name ?? "",
      };
    });

    patchVessel({ wharf: cleaned });

    setIsWharfDialogOpen(false);
    setEditIndex(null);
  }

  // TODO: fix the type of wharfList later
  function normalizeWharfListFromApi(raw: any[] = []): any[] {
    return raw.map((item) => ({
      id: String(item.wharf?.id) ?? String(item.id),
      display_name: item.wharf?.displayName ?? item.display_name ?? "",
      lat: String(item.wharf?.lat ?? item.lat ?? ""),
      lon: String(item.wharf?.lon ?? item.lon ?? ""),
      price: item.price ?? 0,
    }));
  }

  useEffect(() => {
    if (vessel?.wharf) {
      const raw = vessel.wharf as any[];
      const hasNested = raw.some((w) => typeof w?.wharf === "object");

      if (hasNested) {
        const cleaned = normalizeWharfListFromApi(raw);
        patchVessel({ wharf: cleaned });
      } else {
        formContext.setValue("wharf", raw);
      }
    }
  }, [vessel?.wharf]);

  function handleRemoveWharf(index: number) {
    const current = Array.isArray(vessel.wharf) ? [...vessel.wharf] : [];
    const updated = current.filter((_, i) => i !== index);

    const cleaned = updated.map((w) => {
      const item = w as any;
      return {
        ...w,
        lat: String(item?.wharf?.lat ?? w.lat ?? ""),
        lon: String(item?.wharf?.lon ?? w.lon ?? ""),
        id: String(item?.wharf?.id) ?? String(w.id) ?? "",
        display_name: item?.wharf?.displayName ?? w.display_name ?? "",
      };
    });

    patchVessel({ wharf: cleaned });
  }

  return (
    <div className="mt-8 space-y-4">
      <div className="flex justify-between">
        <h3 className="mr-1 text-xl">Selectable Wharves</h3>
        {!readOnly && (
          <Button
            className="max-h-8"
            variant="secondary"
            type="button"
            onClick={() => handleOpenWharfForm()}
          >
            <Plus /> Add
          </Button>
        )}
      </div>

      <Table>
        <TableHeader className="bg-table-head-background-default">
          <TableRow className="uppercase">
            <TableHead className="w-4/12 px-4">WHARF NAME</TableHead>
            <TableHead className="w-4/12">COORDINATES</TableHead>
            <TableHead className="w-2/12">PRICE</TableHead>
            <TableHead className="w-2/12">ACTION</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody className="text-table-text-primary">
          {wharfs.length > 0 ? (
            wharfs.map((wharf, index) => {
              const cloneWharf = wharf as any;
              const displayName = cloneWharf.wharf?.displayName ?? cloneWharf.display_name;
              const lat = cloneWharf.wharf?.lat ?? cloneWharf.lat;
              const lon = cloneWharf.wharf?.lon ?? cloneWharf.lon;

              return (
                <TableRow key={index}>
                  <TableCell className="w-4/12 px-4">{displayName}</TableCell>
                  <TableCell className="w-4/12">
                    {lat}, {lon}
                  </TableCell>
                  <TableCell className="w-2/12">{wharf.price ?? "-"}</TableCell>
                  <TableCell className="w-2/12">
                    {!readOnly && (
                      <div className="flex gap-2">
                        <Button
                          className="group max-h-6 max-w-6"
                          variant="ghost"
                          type="button"
                          aria-label="Remove Wharf"
                          onClick={() => handleRemoveWharf(index)}
                        >
                          <Trash2 className="h-5 w-5 text-table-text-secondary group-hover:text-button-red-hover transition" />
                        </Button>
                        <Button
                          className="group max-h-6 max-w-6"
                          variant="ghost"
                          type="button"
                          aria-label="Edit Wharf"
                          onClick={() => handleOpenWharfForm(index)}
                        >
                          <PencilLine className="h-5 w-5 text-table-text-secondary group-hover:text-button-red-hover transition" />
                        </Button>
                      </div>
                    )}
                  </TableCell>
                </TableRow>
              );
            })
          ) : (
            <TableRow>
              <TableCell colSpan={4} className="text-center">
                No wharves selected
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>

      <WharfDialog
        open={isWharfDialogOpen}
        onOpenChange={setIsWharfDialogOpen}
        form={wharfDialogForm}
        onSubmit={handleWharfSubmit}
        readOnly={readOnly}
        isEditMode={editIndex !== null}
      />
    </div>
  );
};

WharfSection.displayName = "WharfSection";

const HourlyRateRuleSection = ({
  formContext,
  readOnly,
}: {
  formContext: any;
  readOnly: boolean;
}) => {
  const [editRuleId, setEditRuleId] = useState<string | null>(null);
  const [isAddHourlyRateRuleDialogFormOpen, setIsAddHourlyRateRuleDialogFormOpen] = useState(false);
  const addHourlyRateRuleDialogForm = useForm<z.infer<typeof hourlyRateRuleFormItemSchema>>({
    resolver: zodResolver(hourlyRateRuleFormItemSchema),
    defaultValues: {
      evening: false,
      days: undefined,
      months: undefined,
      maxGuest: undefined,
      minGuest: undefined,
      maxCharter: undefined,
      minCharter: undefined,
      pricePerHour: undefined,
    },
  });

  function handleOpenAddHourlyRateRuleDialogForm(currentIndex?: string) {
    if (currentIndex) {
      setEditRuleId(currentIndex);
      const hourlyRateRuleItem = formContext
        .getValues("hourlyRateRules")
        .find((item: HourlyRateRuleFormItem) => item.id === currentIndex);

      // Set form values based on the found item
      if (hourlyRateRuleItem) {
        addHourlyRateRuleDialogForm.setValue("minCharter", hourlyRateRuleItem.minCharter);
        addHourlyRateRuleDialogForm.setValue("maxCharter", hourlyRateRuleItem.maxCharter);
        addHourlyRateRuleDialogForm.setValue("evening", hourlyRateRuleItem.evening);
        addHourlyRateRuleDialogForm.setValue("days", hourlyRateRuleItem.days);
        addHourlyRateRuleDialogForm.setValue("months", hourlyRateRuleItem.months);
        addHourlyRateRuleDialogForm.setValue("minGuest", hourlyRateRuleItem.minGuest);
        addHourlyRateRuleDialogForm.setValue("maxGuest", hourlyRateRuleItem.maxGuest);
        addHourlyRateRuleDialogForm.setValue("pricePerHour", hourlyRateRuleItem.pricePerHour);
      }
      setIsAddHourlyRateRuleDialogFormOpen(true);
    } else {
      setIsAddHourlyRateRuleDialogFormOpen(true);
      addHourlyRateRuleDialogForm.reset({});
      setIsAddHourlyRateRuleDialogFormOpen(true);
    }
  }
  function addhourlyRateRuleFormDialogOnSubmit(data: z.infer<typeof hourlyRateRuleFormItemSchema>) {
    if (editRuleId) {
      const newHourlyRateRuleList = formContext
        .getValues("hourlyRateRules")
        .map((hourlyRateRule: HourlyRateRuleFormItem) => {
          if (hourlyRateRule.id === editRuleId) {
            return {
              ...hourlyRateRule,
              minCharter: data.minCharter,
              maxCharter: data.maxCharter,
              evening: data.evening,
              minGuest: data.minGuest,
              maxGuest: data.maxGuest,
              pricePerHour: data.pricePerHour,
              days: data.days,
              months: data.months,
            };
          }
          return hourlyRateRule;
        });
      formContext.setValue("hourlyRateRules", newHourlyRateRuleList);

      addHourlyRateRuleDialogForm.reset();
      setIsAddHourlyRateRuleDialogFormOpen(false);
      setEditRuleId("");
    } else {
      // Ensure hourlyRateRule is initialized as an array
      const currentRules = formContext.getValues("hourlyRateRules") || [];
      const newHourlyRateRuleList = currentRules.concat({
        id: uuidv4(),
        days: data.days,
        months: data.months,
        minCharter: data.minCharter,
        maxCharter: data.maxCharter,
        evening: data.evening,
        minGuest: data.minGuest,
        maxGuest: data.maxGuest,
        pricePerHour: data.pricePerHour,
      });
      formContext.setValue("hourlyRateRules", newHourlyRateRuleList);
      addHourlyRateRuleDialogForm.reset();
      setIsAddHourlyRateRuleDialogFormOpen(false);
    }
  }

  // Delete Hourly Rate Rule
  function handleDeletehourlyRateRule(currentIndex: string) {
    const newHourlyRateRuleList = formContext
      .getValues("hourlyRateRules")
      .filter((hourlyRateRule: HourlyRateRuleFormItem) => hourlyRateRule.id !== currentIndex);
    formContext.setValue("hourlyRateRules", newHourlyRateRuleList);
  }
  const hourlyRateRuleList = formContext.watch("hourlyRateRules") || [];

  return (
    <div data-slot="hourly-rate-rules" className="mt-8 space-y-4">
      <div className="flex justify-between">
        <h3 className="mr-1 text-xl">Hourly Rate Rule(s)</h3>
        {!readOnly && (
          <Button
            className="max-h-8"
            variant="secondary"
            type="button"
            aria-label="Add Hourly Rate Rule"
            onClick={() => handleOpenAddHourlyRateRuleDialogForm()}
          >
            <Plus /> Add
          </Button>
        )}
      </div>
      <Table>
        <TableHeader className="bg-table-head-background-default">
          <TableRow className="uppercase">
            <TableHead className="w-2/12 px-4">DAY</TableHead>
            <TableHead className="w-2/12 px-4">MONTH</TableHead>
            <TableHead className="w-2/12">GUEST LIMIT</TableHead>
            <TableHead className="w-1/12">EVENING</TableHead>
            <TableHead className="w-3/12">MINIUM & MAXIMUN CHARTER TIME</TableHead>
            <TableHead className="w-1/12">PRICE PER HOUR</TableHead>
            <TableHead className="w-1/12">ACTION</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody className="text-table-text-primary">
          {!!hourlyRateRuleList?.length ? (
            hourlyRateRuleList.map((hourlyRateRule: HourlyRateRuleFormItem) => (
              <TableRow key={hourlyRateRule.id}>
                <TableCell className="w-2/12 px-4">
                  {formatDayRanges(hourlyRateRule.days.split(",") || [])}
                </TableCell>
                <TableCell className="w-2/12 px-4">
                  {formatMonthRanges(hourlyRateRule.months.split(",") || [])}
                </TableCell>
                <TableCell className="w-2/12">
                  {`${hourlyRateRule.minGuest ?? ""} - ${hourlyRateRule.maxGuest ?? ""}`}
                </TableCell>
                <TableCell className="w-1/12">{hourlyRateRule.evening ? "Yes" : "No"}</TableCell>
                <TableCell className="w-3/12">
                  {`${hourlyRateRule.minCharter ?? ""} - ${hourlyRateRule.maxCharter ?? ""}`}
                </TableCell>
                <TableCell className="w-1/12">{`AUD ${hourlyRateRule.pricePerHour || "-"}`}</TableCell>
                <TableCell className="w-1/12">
                  {!readOnly && (
                    <>
                      <Button
                        className="group max-h-6 max-w-6"
                        variant="ghost"
                        type="button"
                        aria-label="Delete Minimum Qty / Spending Rule"
                        onClick={() => handleDeletehourlyRateRule(hourlyRateRule.id!)}
                      >
                        <Trash2 className="text-table-text-secondary group-hover:text-button-red-hover h-5 w-5 transition" />
                      </Button>
                      <Button
                        className="group max-h-6 max-w-6"
                        variant="ghost"
                        type="button"
                        aria-label="Edit Minimum Qty / Spending Rule"
                        onClick={() => handleOpenAddHourlyRateRuleDialogForm(hourlyRateRule.id)}
                      >
                        <PencilLine className="text-table-text-secondary group-hover:text-button-red-hover h-5 w-5 transition" />
                      </Button>
                    </>
                  )}
                </TableCell>
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={7} className="text-center">
                No hourly rate rules found
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
      <Dialog
        open={isAddHourlyRateRuleDialogFormOpen}
        onOpenChange={setIsAddHourlyRateRuleDialogFormOpen}
      >
        <DialogContent className="min-w-[40rem] lg:min-w-[56rem] xl:min-w-[68rem]">
          <Form {...addHourlyRateRuleDialogForm}>
            <form
              data-slot="chef-configuration-add-hourly-rate-rule-sub-form"
              onSubmit={(event) => {
                event.stopPropagation();
                addHourlyRateRuleDialogForm.handleSubmit(addhourlyRateRuleFormDialogOnSubmit)(
                  event
                );
              }}
            >
              <DialogHeader className="flex flex-row justify-between">
                <DialogTitle>New Hourly Rate Rule</DialogTitle>
                <DialogDescription className="sr-only">Add New Hourly Rate Rule</DialogDescription>
                <DialogClose asChild>
                  <Button className="max-h-5 w-5 p-0" variant="ghost" type="button">
                    <XIcon className="h-4 w-4" />
                    <span className="sr-only">Close</span>
                  </Button>
                </DialogClose>
              </DialogHeader>
              <div className="mt-8 flex flex-col gap-4">
                <FormField
                  control={addHourlyRateRuleDialogForm.control}
                  name="days"
                  render={({ field }) => {
                    const selected = field.value ? field.value.split(",").filter(Boolean) : [];
                    const allSelected = days.every((d) => selected.includes(d.id));
                    const toggleAll = () => {
                      const next = allSelected ? [] : days.map((d) => d.id);
                      field.onChange(next.join(","));
                    };

                    return (
                      <FormItem>
                        <div className="flex items-center justify-between">
                          <FormLabel className="mt-2" required>
                            Days
                          </FormLabel>

                          {!readOnly && (
                            <button
                              type="button"
                              onClick={toggleAll}
                              className="text-sm text-button-red hover:underline"
                            >
                              {allSelected ? "Unselect All" : "Select All"}
                            </button>
                          )}
                        </div>

                        <WeekdayCheckboxGroup
                          value={selected}
                          onChange={(selectedDays) => field.onChange(selectedDays.join(","))}
                          className="mt-4"
                          readOnly={readOnly}
                        />

                        <FormMessage className="mt-4 xl:mt-2" />
                      </FormItem>
                    );
                  }}
                />

                <FormField
                  control={addHourlyRateRuleDialogForm.control}
                  name="months"
                  render={({ field }) => {
                    const selected = field.value ? field.value.split(",").filter(Boolean) : [];
                    const allSelected = months.every((m) => selected.includes(m.id));
                    const toggleAll = () => {
                      const next = allSelected ? [] : months.map((m) => m.id);
                      field.onChange(next.join(","));
                    };

                    return (
                      <FormItem>
                        <div className="flex items-center justify-between">
                          <FormLabel className="mt-2" required>
                            Months
                          </FormLabel>

                          {!readOnly && (
                            <button
                              type="button"
                              onClick={toggleAll}
                              className="text-sm text-button-red hover:underline"
                            >
                              {allSelected ? "Unselect All" : "Select All"}
                            </button>
                          )}
                        </div>

                        <MonthCheckboxGroup
                          value={selected}
                          onChange={(selectedMonths) => field.onChange(selectedMonths.join(","))}
                          className="mt-4"
                          readOnly={readOnly}
                        />

                        <FormMessage className="mt-4" />
                      </FormItem>
                    );
                  }}
                />

                <div className="grid-form">
                  <HorizontalFormField
                    label="Minimum Hours & Maximum Hours"
                    required={true}
                    control={addHourlyRateRuleDialogForm.control}
                    name="minCharter"
                    render={({ field }) => (
                      <div className="flex w-full gap-2">
                        <div className="relative flex-1 overflow-hidden">
                          <Input
                            placeholder="10"
                            end={<span className="text-input-text-filled">hours</span>}
                            readOnly={readOnly}
                            {...field}
                            onChange={(e) => {
                              const value = e.target.value;
                              if (/^\d{1,5}(\.\d{1,2})?$/.test(value) || value === "") {
                                const numValue = value === "" ? 0 : Number(value);
                                addHourlyRateRuleDialogForm.setValue("minCharter", numValue);
                              }
                            }}
                          />
                        </div>

                        <FormField
                          control={addHourlyRateRuleDialogForm.control}
                          name="maxCharter"
                          render={({ field: maxCharter }) => (
                            <div className="relative flex-1 overflow-hidden">
                              <Input
                                placeholder="10"
                                type="number"
                                end={<span className="text-input-text-filled">hours</span>}
                                {...maxCharter}
                                readOnly={readOnly}
                                // {...addHourlyRateRuleDialogForm.register("maxCharter", {
                                //   setValueAs: (v) => (v === "" ? undefined : Number(v)),
                                // })}
                                onChange={(e) => {
                                  const value = e.target.value;
                                  if (/^\d{1,5}(\.\d{1,2})?$/.test(value) || value === "") {
                                    const numValue = value === "" ? 0 : Number(value);
                                    addHourlyRateRuleDialogForm.setValue("maxCharter", numValue);
                                  }
                                }}
                              />
                            </div>
                          )}
                        />
                      </div>
                    )}
                  />
                  <FormField
                    control={addHourlyRateRuleDialogForm.control}
                    name="evening"
                    render={({ field }) => (
                      <FormItem className="flex items-center gap-2">
                        <FormControl>
                          <Checkbox
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            className="h-5 w-5"
                            disabled={readOnly}
                          />
                        </FormControl>
                        <FormLabel className="text-input-text-filled text-base font-normal">
                          Evening
                        </FormLabel>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <HorizontalFormField
                    control={addHourlyRateRuleDialogForm.control}
                    name="minGuest"
                    label="Minimum Number of Guests"
                    required={true}
                    render={({ field }) => (
                      <div className="flex w-full gap-2">
                        <div className="relative flex-1 overflow-hidden">
                          <NumberBox {...field} max={1000} readOnly={readOnly} />
                        </div>
                        <FormField
                          control={addHourlyRateRuleDialogForm.control}
                          name="maxGuest"
                          render={({ field: maxGuest }) => (
                            <div className="relative flex-1 overflow-hidden">
                              <NumberBox {...maxGuest} max={1000} />
                            </div>
                          )}
                        />
                      </div>
                    )}
                  />
                  <div></div>
                  <HorizontalFormField
                    label="Price Per Hour(AUD)"
                    required={true}
                    control={addHourlyRateRuleDialogForm.control}
                    name="pricePerHour"
                    render={({ field }) => (
                      <Input
                        placeholder="100"
                        start={<span className="text-input-text-filled">AUD</span>}
                        {...field}
                        type="number"
                        readOnly={readOnly}
                        onChange={(e) => {
                          const value = e.target.value;
                          if (/^\d{1,10}(\.\d{1,2})?$/.test(value) || value === "") {
                            const numValue = value === "" ? 0 : Number(value);
                            addHourlyRateRuleDialogForm.setValue("pricePerHour", numValue);
                          }
                        }}
                      />
                    )}
                  />
                </div>
              </div>
              {!readOnly && (
                <DialogFooter className="mt-8 justify-end">
                  <Button type="submit">{editRuleId ? "Update Rule" : "Add Rule"}</Button>
                </DialogFooter>
              )}
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
};
HourlyRateRuleSection.displayName = "HourlyRateRuleSection";

// wharf fee rule section
const WharfFeeRuleSection = ({
  formContext,
  readOnly,
}: {
  formContext: any;
  readOnly: boolean;
}) => {
  const [editRuleId, setEditRuleId] = useState<string | null>(null);

  const [isAddWharfFeeRuleDialogFormOpen, setIsAddWharfFeeRuleDialogFormOpen] = useState(false);

  const addWharfFeeRuleDialogForm = useForm<z.infer<typeof wharfFeeRuleFormSchema>>({
    resolver: zodResolver(wharfFeeRuleFormSchema),
    defaultValues: {
      days: undefined,
      months: undefined,
      maxGuest: undefined,
      minGuest: undefined,
      maxCharter: undefined,
      minCharter: undefined,
      pricePerHour: undefined,
    },
  });

  function handleOpenAddWharfFeeRuleDialogForm(currentIndex?: string) {
    if (currentIndex) {
      setIsAddWharfFeeRuleDialogFormOpen(true);
      setEditRuleId(currentIndex);

      const wharfFeeRuleItem = formContext
        .getValues("wharfFeeRules")
        .find((item: WharfFeeRuleForm) => item.id === currentIndex);

      // Set form values based on the found item
      if (wharfFeeRuleItem) {
        addWharfFeeRuleDialogForm.setValue("minCharter", wharfFeeRuleItem.minCharter);
        addWharfFeeRuleDialogForm.setValue("maxCharter", wharfFeeRuleItem.maxCharter);
        addWharfFeeRuleDialogForm.setValue("evening", wharfFeeRuleItem.evening);
        addWharfFeeRuleDialogForm.setValue("days", wharfFeeRuleItem.days);
        addWharfFeeRuleDialogForm.setValue("months", wharfFeeRuleItem.months);
        addWharfFeeRuleDialogForm.setValue("minGuest", wharfFeeRuleItem.minGuest);
        addWharfFeeRuleDialogForm.setValue("maxGuest", wharfFeeRuleItem.maxGuest);
        addWharfFeeRuleDialogForm.setValue("pricePerHour", wharfFeeRuleItem.pricePerHour);
      }
    } else {
      setEditRuleId(null);
      setIsAddWharfFeeRuleDialogFormOpen(true);
      addWharfFeeRuleDialogForm.reset({});
    }
  }

  function addwharfFeeRuleFormDialogOnSubmit(data: z.infer<typeof wharfFeeRuleFormSchema>) {
    if (editRuleId) {
      const newWharfFeeRuleList = formContext
        .getValues("wharfFeeRules")
        .map((wharfFeeRule: WharfFeeRuleForm) => {
          if (wharfFeeRule.id === editRuleId) {
            return {
              ...wharfFeeRule,
              minCharter: data.minCharter,
              maxCharter: data.maxCharter,
              evening: data.evening,
              minGuest: data.minGuest,
              maxGuest: data.maxGuest,
              pricePerHour: data.pricePerHour,
              days: data.days,
              months: data.months,
            };
          }
          return wharfFeeRule;
        });
      formContext.setValue("wharfFeeRules", newWharfFeeRuleList);
      addWharfFeeRuleDialogForm.reset();
      setIsAddWharfFeeRuleDialogFormOpen(false);
      setEditRuleId("");
    } else {
      // Ensure hourlyRateRule is initialized as an array
      const currentRules = formContext.getValues("wharfFeeRules") || [];
      const newWharfFeeRuleList = currentRules.concat({
        id: uuidv4(),
        days: data.days,
        months: data.months,
        minCharter: data.minCharter,
        maxCharter: data.maxCharter,
        evening: data.evening,
        minGuest: data.minGuest,
        maxGuest: data.maxGuest,
        pricePerHour: data.pricePerHour,
      });

      formContext.setValue("wharfFeeRules", newWharfFeeRuleList);

      addWharfFeeRuleDialogForm.reset();
      setIsAddWharfFeeRuleDialogFormOpen(false);
    }
  }

  // Delete Wharf Fee Rule
  function handleDeletewharfFeeRule(currentIndex: string) {
    const newWharfFeeRuleList = formContext
      .getValues("wharfFeeRules")
      .filter((wharfFeeRule: WharfFeeRuleForm) => wharfFeeRule.id !== currentIndex);
    formContext.setValue("wharfFeeRules", newWharfFeeRuleList);
  }
  const wharfFeeRuleList = formContext.watch("wharfFeeRules") || [];

  return (
    <div data-slot="hourly-rate-rules" className="mt-8 space-y-4">
      <div className="flex justify-between">
        <h3 className="mr-1 text-xl">Wharf Fee Rule(s)</h3>
        {!readOnly && (
          <Button
            className="max-h-8"
            variant="secondary"
            type="button"
            aria-label="Add Wharf Fee Rule"
            onClick={() => handleOpenAddWharfFeeRuleDialogForm()}
          >
            <Plus /> Add
          </Button>
        )}
      </div>
      <Table>
        <TableHeader className="bg-table-head-background-default">
          <TableRow className="uppercase">
            <TableHead className="w-2/12 px-4">DAY</TableHead>
            <TableHead className="w-2/12 px-4">MONTH</TableHead>
            <TableHead className="w-2/12">GUEST LIMIT</TableHead>
            <TableHead className="w-1/12">EVENING</TableHead>
            <TableHead className="w-3/12">MINIUM & MAXIMUN CHARTER TIME</TableHead>
            <TableHead className="w-1/12">PRICE PER HOUR</TableHead>
            <TableHead className="w-1/12">ACTION</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody className="text-table-text-primary">
          {!!wharfFeeRuleList?.length ? (
            wharfFeeRuleList.map((wharfFeeRule: WharfFeeRuleForm) => (
              <TableRow key={wharfFeeRule.id}>
                <TableCell className="w-2/12 px-4">
                  {formatDayRanges(wharfFeeRule.days.split(",") || [])}
                </TableCell>
                <TableCell className="w-2/12 px-4">
                  {formatMonthRanges(wharfFeeRule.months.split(",") || [])}
                </TableCell>
                <TableCell className="w-2/12">
                  {`${wharfFeeRule.minGuest ?? ""} - ${wharfFeeRule.maxGuest ?? ""}`}
                </TableCell>
                <TableCell className="w-1/12">{wharfFeeRule.evening ? "Yes" : "No"}</TableCell>
                <TableCell className="w-3/12">
                  {`${wharfFeeRule.minCharter ?? ""} - ${wharfFeeRule.maxCharter ?? ""}`}
                </TableCell>
                <TableCell className="w-1/12">{`AUD ${wharfFeeRule.pricePerHour || "-"}`}</TableCell>
                <TableCell className="w-1/12">
                  {!readOnly && (
                    <>
                      <Button
                        className="group max-h-6 max-w-6"
                        variant="ghost"
                        type="button"
                        aria-label="Delete Minimum Qty / Spending Rule"
                        onClick={() => handleDeletewharfFeeRule(wharfFeeRule.id!)}
                      >
                        <Trash2 className="text-table-text-secondary group-hover:text-button-red-hover h-5 w-5 transition" />
                      </Button>
                      <Button
                        className="group max-h-6 max-w-6"
                        variant="ghost"
                        type="button"
                        aria-label="Edit Minimum Qty / Spending Rule"
                        onClick={() => handleOpenAddWharfFeeRuleDialogForm(wharfFeeRule.id)}
                      >
                        <PencilLine className="text-table-text-secondary group-hover:text-button-red-hover h-5 w-5 transition" />
                      </Button>
                    </>
                  )}
                </TableCell>
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={7} className="text-center">
                No wharf fee rules found
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
      <Dialog
        open={isAddWharfFeeRuleDialogFormOpen}
        onOpenChange={setIsAddWharfFeeRuleDialogFormOpen}
      >
        <DialogContent className="min-w-[40rem] lg:min-w-[56rem] xl:min-w-[68rem]">
          <Form {...addWharfFeeRuleDialogForm}>
            <form
              data-slot="chef-configuration-add-hourly-rate-rule-sub-form"
              onSubmit={(event) => {
                event.stopPropagation();
                addWharfFeeRuleDialogForm.handleSubmit(addwharfFeeRuleFormDialogOnSubmit)(event);
              }}
            >
              <DialogHeader className="flex flex-row justify-between">
                <DialogTitle>New Wharf Fee Rule</DialogTitle>
                <DialogDescription className="sr-only">Add New Wharf Fee Rule</DialogDescription>
                <DialogClose asChild>
                  <Button className="max-h-5 w-5 p-0" variant="ghost" type="button">
                    <XIcon className="h-4 w-4" />
                    <span className="sr-only">Close</span>
                  </Button>
                </DialogClose>
              </DialogHeader>
              <div className="mt-8 flex flex-col gap-4">
                <FormField
                  control={addWharfFeeRuleDialogForm.control}
                  name="days"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="mt-2" required>
                        Days
                      </FormLabel>
                      <WeekdayCheckboxGroup
                        value={field.value ? field.value.split(",").filter(Boolean) : []}
                        onChange={(selectedDays) => field.onChange(selectedDays.join(","))}
                        className="mt-4"
                        readOnly={readOnly}
                      />
                      <FormMessage className="mt-4 xl:mt-2" />
                    </FormItem>
                  )}
                />

                <FormField
                  control={addWharfFeeRuleDialogForm.control}
                  name="months"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="mt-2" required>
                        Months
                      </FormLabel>
                      <MonthCheckboxGroup
                        value={field.value ? field.value.split(",").filter(Boolean) : []}
                        onChange={(selectedMonths) => field.onChange(selectedMonths.join(","))}
                        className="mt-4"
                        readOnly={readOnly}
                      />
                      <FormMessage className="mt-4" />
                    </FormItem>
                  )}
                />
                <div className="grid-form">
                  <HorizontalFormField
                    label="Minimum Hours & Maximum Hours"
                    required={true}
                    control={addWharfFeeRuleDialogForm.control}
                    name="minCharter"
                    render={({ field }) => (
                      <div className="flex w-full gap-2">
                        <div className="relative flex-1 overflow-hidden">
                          <Input
                            placeholder="10"
                            end={<span className="text-input-text-filled">hours</span>}
                            readOnly={readOnly}
                            {...field}
                            onChange={(e) => {
                              const value = e.target.value;
                              if (/^\d{1,5}(\.\d{1,2})?$/.test(value) || value === "") {
                                const numValue = value === "" ? 0 : Number(value);
                                addWharfFeeRuleDialogForm.setValue("minCharter", numValue);
                              }
                            }}
                          />
                        </div>

                        <FormField
                          control={addWharfFeeRuleDialogForm.control}
                          name="maxCharter"
                          render={({ field: maxCharter }) => (
                            <div className="relative flex-1 overflow-hidden">
                              <Input
                                placeholder="10"
                                end={<span className="text-input-text-filled">hours</span>}
                                {...maxCharter}
                                readOnly={readOnly}
                                onChange={(e) => {
                                  const value = e.target.value;
                                  if (/^\d{1,5}(\.\d{1,2})?$/.test(value) || value === "") {
                                    const numValue = value === "" ? 0 : Number(value);
                                    addWharfFeeRuleDialogForm.setValue("maxCharter", numValue);
                                  }
                                }}
                              />
                            </div>
                          )}
                        />
                      </div>
                    )}
                  />
                  <FormField
                    control={addWharfFeeRuleDialogForm.control}
                    name="evening"
                    render={({ field }) => (
                      <FormItem className="flex items-center gap-2">
                        <FormControl>
                          <Checkbox
                            checked={field.value}
                            onCheckedChange={field.onChange}
                            className="h-5 w-5"
                            disabled={readOnly}
                          />
                        </FormControl>
                        <FormLabel className="text-input-text-filled text-base font-normal">
                          Evening
                        </FormLabel>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <HorizontalFormField
                    control={addWharfFeeRuleDialogForm.control}
                    name="minGuest"
                    label="Minimum Number of Guests"
                    render={({ field }) => (
                      <div className="flex w-full gap-2">
                        <div className="relative flex-1 overflow-hidden">
                          <NumberBox {...field} max={99} readOnly={readOnly} />
                        </div>
                        <FormField
                          control={addWharfFeeRuleDialogForm.control}
                          name="maxGuest"
                          render={({ field: maxGuest }) => (
                            <div className="relative flex-1 overflow-hidden">
                              <NumberBox {...maxGuest} max={99} readOnly={readOnly} />
                            </div>
                          )}
                        />
                      </div>
                    )}
                  />
                  <div></div>
                  <HorizontalFormField
                    label="Price Per Hour(AUD)"
                    required={true}
                    control={addWharfFeeRuleDialogForm.control}
                    name="pricePerHour"
                    render={({ field }) => (
                      <Input
                        placeholder="100"
                        type="number"
                        start={<span className="text-input-text-filled">AUD</span>}
                        {...field}
                        readOnly={readOnly}
                        onChange={(e) => {
                          const value = e.target.value;
                          if (/^\d{1,10}(\.\d{1,2})?$/.test(value) || value === "") {
                            const numValue = value === "" ? 0 : Number(value);
                            addWharfFeeRuleDialogForm.setValue("pricePerHour", numValue);
                          }
                        }}
                      />
                    )}
                  />
                </div>
              </div>
              {!readOnly && (
                <DialogFooter className="mt-8 justify-end">
                  <Button type="submit">{editRuleId ? "Update Rule" : "Add Rule"}</Button>
                </DialogFooter>
              )}
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
};
WharfFeeRuleSection.displayName = "WharfFeeRuleSection";

const WithActivatedGeneralInformationDetailForm = withActivatedForm(
  GeneralInformationDetailForm
) as ComponentType<Omit<Props, "isActivated">>;

export default WithActivatedGeneralInformationDetailForm;

const MinimumSubTotalsSection = ({
  formContext,
  readOnly,
}: {
  formContext: any;
  readOnly: boolean;
}) => {
  const [editRuleId, setEditRuleId] = useState<string | null>(null);
  const [isAddMinimumSubTotalsDialogFormOpen, setIsAddMinimumSubTotalsDialogFormOpen] =
    useState(false);
  const addMinimumSubTotalsDialogForm = useForm<z.infer<typeof minimumSubTotalsFormItemSchema>>({
    resolver: zodResolver(minimumSubTotalsFormItemSchema),
    defaultValues: {
      days: undefined,
      months: undefined,
      minimumSubTotal: undefined,
      startTime: undefined,
      endTime: undefined,
    },
  });

  function handleOpenAddMinimumSubTotalsDialogForm(currentIndex?: string) {
    if (currentIndex) {
      setEditRuleId(currentIndex);
      const minimumSubTotalsItem = formContext
        .getValues("minimumSubTotals")
        .find((item: MinimumSubTotalsFormItem) => item.id === currentIndex);

      // Set form values based on the found item
      if (minimumSubTotalsItem) {
        addMinimumSubTotalsDialogForm.setValue("days", minimumSubTotalsItem.days);
        addMinimumSubTotalsDialogForm.setValue("months", minimumSubTotalsItem.months);

        addMinimumSubTotalsDialogForm.setValue(
          "minimumSubTotal",
          minimumSubTotalsItem.minimumSubTotal
        );
        addMinimumSubTotalsDialogForm.setValue("startTime", minimumSubTotalsItem.startTime);
        addMinimumSubTotalsDialogForm.setValue("endTime", minimumSubTotalsItem.endTime);
      }
      setIsAddMinimumSubTotalsDialogFormOpen(true);
    } else {
      setIsAddMinimumSubTotalsDialogFormOpen(true);
      addMinimumSubTotalsDialogForm.reset({});
      setIsAddMinimumSubTotalsDialogFormOpen(true);
    }
  }
  function addminimumSubTotalsFormDialogOnSubmit(
    data: z.infer<typeof minimumSubTotalsFormItemSchema>
  ) {
    if (editRuleId) {
      const newMinimumSubTotalsList = formContext
        .getValues("minimumSubTotals")
        .map((minimumSubTotals: MinimumSubTotalsFormItem) => {
          if (minimumSubTotals.id === editRuleId) {
            return {
              ...minimumSubTotals,
              startTime: data.startTime,
              endTime: data.endTime,
              minimumSubTotal: data.minimumSubTotal,
              days: data.days,
              months: data.months,
            };
          }
          return minimumSubTotals;
        });
      formContext.setValue("minimumSubTotals", newMinimumSubTotalsList);

      addMinimumSubTotalsDialogForm.reset();
      setIsAddMinimumSubTotalsDialogFormOpen(false);
      setEditRuleId("");
    } else {
      // Ensure minimumSubTotals is initialized as an array
      const currentRules = formContext.getValues("minimumSubTotals") || [];
      const newMinimumSubTotalsList = currentRules.concat({
        id: uuidv4(),
        days: data.days,
        months: data.months,
        startTime: data.startTime,
        endTime: data.endTime,
        minimumSubTotal: data.minimumSubTotal,
      });
      formContext.setValue("minimumSubTotals", newMinimumSubTotalsList);
      addMinimumSubTotalsDialogForm.reset();
      setIsAddMinimumSubTotalsDialogFormOpen(false);
    }
  }

  function handleDeleteminimumSubTotals(currentIndex: string) {
    const newMinimumSubTotalsList = formContext
      .getValues("minimumSubTotals")
      .filter((minimumSubTotals: MinimumSubTotalsFormItem) => minimumSubTotals.id !== currentIndex);
    formContext.setValue("minimumSubTotals", newMinimumSubTotalsList);
  }
  const minimumSubTotalsList = formContext.watch("minimumSubTotals") || [];

  return (
    <div data-slot="hourly-rate-rules" className="mt-8 space-y-4">
      <div className="flex justify-between">
        <h3 className="mr-1 text-xl">Minimum Subtotal(s)</h3>
        {!readOnly && (
          <Button
            className="max-h-8"
            variant="secondary"
            type="button"
            aria-label="Add Hourly Rate Rule"
            onClick={() => handleOpenAddMinimumSubTotalsDialogForm()}
          >
            <Plus /> Add
          </Button>
        )}
      </div>
      <Table>
        <TableHeader className="bg-table-head-background-default">
          <TableRow className="uppercase">
            <TableHead className="w-2/12 px-4">DAY</TableHead>
            <TableHead className="w-2/12 px-4">MONTH</TableHead>
            <TableHead className="w-2/12">Start Time</TableHead>
            <TableHead className="w-1/12">End Time</TableHead>
            <TableHead className="w-1/12">Minimum Spending Subtotal</TableHead>
            <TableHead className="w-1/12">ACTION</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody className="text-table-text-primary">
          {!!minimumSubTotalsList?.length ? (
            minimumSubTotalsList.map((minimumSubTotals: MinimumSubTotalsFormItem) => (
              <TableRow key={minimumSubTotals.id}>
                <TableCell className="w-2/12 px-4">
                  {formatDayRanges(minimumSubTotals.days.split(",") || [])}
                </TableCell>
                <TableCell className="w-2/12 px-4">
                  {formatMonthRanges(minimumSubTotals.months.split(",") || [])}
                </TableCell>
                <TableCell className="w-2/12">
                  {minimumSubTotals.startTime !== undefined && minimumSubTotals.startTime !== null
                    ? numberToHoursV(Number(minimumSubTotals.startTime))
                    : ""}
                </TableCell>
                <TableCell className="w-1/12">
                  {minimumSubTotals.endTime !== undefined && minimumSubTotals.endTime !== null
                    ? numberToHoursV(Number(minimumSubTotals.endTime))
                    : ""}
                </TableCell>
                <TableCell className="w-1/12">{`AUD ${minimumSubTotals.minimumSubTotal || "-"}`}</TableCell>
                <TableCell className="w-1/12">
                  {!readOnly && (
                    <>
                      <Button
                        className="group max-h-6 max-w-6"
                        variant="ghost"
                        type="button"
                        aria-label="Delete Minimum Qty / Spending Rule"
                        onClick={() => handleDeleteminimumSubTotals(minimumSubTotals.id!)}
                      >
                        <Trash2 className="text-table-text-secondary group-hover:text-button-red-hover h-5 w-5 transition" />
                      </Button>
                      <Button
                        className="group max-h-6 max-w-6"
                        variant="ghost"
                        type="button"
                        aria-label="Edit Minimum Qty / Spending Rule"
                        onClick={() => handleOpenAddMinimumSubTotalsDialogForm(minimumSubTotals.id)}
                      >
                        <PencilLine className="text-table-text-secondary group-hover:text-button-red-hover h-5 w-5 transition" />
                      </Button>
                    </>
                  )}
                </TableCell>
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={7} className="text-center">
                No minimum subtotal found
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
      <Dialog
        open={isAddMinimumSubTotalsDialogFormOpen}
        onOpenChange={setIsAddMinimumSubTotalsDialogFormOpen}
      >
        <DialogContent className="min-w-[40rem] lg:min-w-[56rem] xl:min-w-[68rem]">
          <Form {...addMinimumSubTotalsDialogForm}>
            <form
              data-slot="chef-configuration-add-hourly-rate-rule-sub-form"
              onSubmit={(event) => {
                event.stopPropagation();
                addMinimumSubTotalsDialogForm.handleSubmit(addminimumSubTotalsFormDialogOnSubmit)(
                  event
                );
              }}
            >
              <DialogHeader className="flex flex-row justify-between">
                <DialogTitle>New Minimum Subtotal</DialogTitle>
                <DialogDescription className="sr-only">Add New Minimum Subtotal</DialogDescription>
                <DialogClose asChild>
                  <Button className="max-h-5 w-5 p-0" variant="ghost" type="button">
                    <XIcon className="h-4 w-4" />
                    <span className="sr-only">Close</span>
                  </Button>
                </DialogClose>
              </DialogHeader>
              <div className="mt-8 flex flex-col gap-4">
                <FormField
                  control={addMinimumSubTotalsDialogForm.control}
                  name="days"
                  render={({ field }) => {
                    const selected = field.value ? field.value.split(",").filter(Boolean) : [];
                    const allSelected = days.every((d) => selected.includes(d.id));
                    const toggleAll = () => {
                      const next = allSelected ? [] : days.map((d) => d.id);
                      field.onChange(next.join(","));
                    };

                    return (
                      <FormItem>
                        <div className="flex items-center justify-between">
                          <FormLabel className="mt-2" required>
                            Days
                          </FormLabel>

                          {!readOnly && (
                            <button
                              type="button"
                              onClick={toggleAll}
                              className="text-sm text-button-red hover:underline"
                            >
                              {allSelected ? "Unselect All" : "Select All"}
                            </button>
                          )}
                        </div>

                        <WeekdayCheckboxGroup
                          value={selected}
                          onChange={(selectedDays) => field.onChange(selectedDays.join(","))}
                          className="mt-4"
                          readOnly={readOnly}
                        />

                        <FormMessage className="mt-4 xl:mt-2" />
                      </FormItem>
                    );
                  }}
                />

                <FormField
                  control={addMinimumSubTotalsDialogForm.control}
                  name="months"
                  render={({ field }) => {
                    const selected = field.value ? field.value.split(",").filter(Boolean) : [];
                    const allSelected = months.every((m) => selected.includes(m.id));
                    const toggleAll = () => {
                      const next = allSelected ? [] : months.map((m) => m.id);
                      field.onChange(next.join(","));
                    };

                    return (
                      <FormItem>
                        <div className="flex items-center justify-between">
                          <FormLabel className="mt-2" required>
                            Months
                          </FormLabel>

                          {!readOnly && (
                            <button
                              type="button"
                              onClick={toggleAll}
                              className="text-sm text-button-red hover:underline"
                            >
                              {allSelected ? "Unselect All" : "Select All"}
                            </button>
                          )}
                        </div>

                        <MonthCheckboxGroup
                          value={selected}
                          onChange={(selectedMonths) => field.onChange(selectedMonths.join(","))}
                          className="mt-4"
                          readOnly={readOnly}
                        />

                        <FormMessage className="mt-4" />
                      </FormItem>
                    );
                  }}
                />
                <HorizontalFormField
                  className="w-[220px] min-w-[220px]"
                  control={addMinimumSubTotalsDialogForm.control}
                  label="Start Time"
                  name="startTime"
                  render={({ field }) => (
                    <SimpleTimePicker
                      className="w-[220px] min-w-[220px]"
                      value={typeof field.value === "number" ? field.value.toString() : field.value}
                      onChange={field.onChange}
                    />
                  )}
                />

                <HorizontalFormField
                  className="w-[220px] min-w-[220px] mt-5"
                  control={addMinimumSubTotalsDialogForm.control}
                  label="End Time"
                  name="endTime"
                  render={({ field }) => (
                    <SimpleTimePicker
                      className="w-[220px] min-w-[220px]"
                      value={typeof field.value === "number" ? field.value.toString() : field.value}
                      onChange={field.onChange}
                    />
                  )}
                />
                <div className="grid-form">
                  <HorizontalFormField
                    label="Minimum SubTotal"
                    required={true}
                    control={addMinimumSubTotalsDialogForm.control}
                    name="minimumSubTotal"
                    render={({ field }) => (
                      <Input
                        placeholder="100"
                        start={<span className="text-input-text-filled">AUD</span>}
                        {...field}
                        type="number"
                        readOnly={readOnly}
                        onChange={(e) => {
                          const value = e.target.value;
                          if (/^\d{1,10}(\.\d{1,2})?$/.test(value) || value === "") {
                            const numValue = value === "" ? 0 : Number(value);
                            addMinimumSubTotalsDialogForm.setValue("minimumSubTotal", numValue);
                          }
                        }}
                      />
                    )}
                  />
                </div>
              </div>
              {!readOnly && (
                <DialogFooter className="mt-8 justify-end">
                  <Button type="submit">{editRuleId ? "Update Rule" : "Add Rule"}</Button>
                </DialogFooter>
              )}
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
};
MinimumSubTotalsSection.displayName = "MinimumSubTotalsSection";
