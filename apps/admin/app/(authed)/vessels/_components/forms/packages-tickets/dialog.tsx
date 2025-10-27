import { FormHeader } from "@admin/app/_components/form-header";
import {
  CreatePackagesAndTicketsForm,
  packagesAndTicketsFormSchema,
} from "@admin/server/api/schemas/vessel/packages-tickets";
import {
  AdditionalServiceForm,
  AdditionalWharfForm,
  BeverageForm,
  CateringForm,
  singleWharfSchema,
} from "@admin/server/api/schemas/vessel/packages-tickets";
import { zodResolver } from "@hookform/resolvers/zod";
import { PartialCateringMenu } from "@workspace/schemas/api-response";
import { Button } from "@workspace/ui/components/button";
import { Checkbox } from "@workspace/ui/components/checkbox";
import { TimePicker } from "@workspace/ui/components/date-picker";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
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
} from "@workspace/ui/components/form";
import { Input } from "@workspace/ui/components/input";
import { Label } from "@workspace/ui/components/label";
import { RadioGroup, RadioGroupItem } from "@workspace/ui/components/radio-group";
import { Textarea } from "@workspace/ui/components/textarea";
import { cn } from "@workspace/ui/lib/utils";
import { Grid2x2Plus, Plus, Ship, Tag, UtensilsCrossed, XIcon } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { v4 as uuidv4 } from "uuid";

import { useVesselForm } from "../../../_hooks/vessel-form";
import { AdditionalServiceDialog } from "./dialog-add-service";
import { BeverageDialog } from "./dialog-beverage";
import { CateringDialog } from "./dialog-catering";
import { ServiceDialog, ServiceForm } from "./dialog-service";
import { EventSelect, WharfsSelect } from "./select";
import { AdditionalServiceTable } from "./table-add-service";
import { BeverageTable } from "./table-beverage";
import { CateringTable } from "./table-catering";
import { OtherTable } from "./table-other";
import { ServiceTable } from "./table-service";

// additional wharf
type AdditionalWharfItemProps = {
  defaultValues: AdditionalWharfForm;
  onValueChange: (data: AdditionalWharfForm) => void;
  removable?: boolean;
  onRemove?: () => void;
  type?: "PICKUP" | "DROPOFF";
  index?: number;
};

const AdditionalWharfTable = ({
  defaultValues,
  onValueChange,
  removable = false,
  onRemove,
  type,
  index,
}: AdditionalWharfItemProps) => {
  const form = useForm<AdditionalWharfForm>({
    defaultValues: {
      ...defaultValues,
      Time: 12,
    },
    resolver: zodResolver(singleWharfSchema),
  });

  const currentTimeDecimal = form.watch("Time");

  const dateValue = useMemo(() => {
    const d = new Date();
    const decimal = currentTimeDecimal ?? 0;
    const hour = Math.floor(decimal);
    const minute = Math.round((decimal - hour) * 60);
    d.setHours(hour, minute, 0, 0);
    return d;
  }, [currentTimeDecimal]);

  useEffect(() => {
    const subscription = form.watch((value) => {
      onValueChange(value as AdditionalWharfForm);
    });
    return () => subscription.unsubscribe();
  }, [form, onValueChange]);

  const handleRemove = () => {
    onRemove?.();
  };

  useEffect(() => {
    form.trigger();
  }, []);

  return (
    <div className="py-3 w-full border-b border-gray-300">
      <Form {...form}>
        <div className="flex gap-4 w-full justify-between">
          {/* Wharf select */}
          <FormField
            control={form.control}
            name="wharf"
            render={({ field }) => (
              <FormItem className="w-[48%]">
                <div className="flex items-center gap-2 justify-between">
                  <FormLabel>
                    {type === "PICKUP" ? "Additional Pickup Wharf" : "Additional Drop-off Wharf"}{" "}
                    {Number(index) + 1} <span className="text-red">*</span>
                  </FormLabel>
                  <FormControl>
                    <WharfsSelect
                      className="w-[50%]"
                      onChange={field.onChange}
                      value={field.value}
                    />
                  </FormControl>
                </div>
                <FormMessage className="mt-3" />
              </FormItem>
            )}
          />

          {/* Time picker */}
          <FormField
            control={form.control}
            name="Time"
            render={({ field }) => (
              <FormItem className="w-[48%]">
                <div className="flex items-center gap-2 justify-between">
                  <FormLabel>
                    {type === "PICKUP" ? "Additional Pickup Time" : "Additional Drop-off Time"}{" "}
                    {Number(index) + 1} <span className="text-red">*</span>
                  </FormLabel>
                  <FormControl>
                    <div className="w-[50%]">
                      <TimePicker
                        value={dateValue}
                        setValue={(val) => {
                          const decimal = val.getHours() + val.getMinutes() / 60;
                          field.onChange(Number(decimal.toFixed(2)));
                        }}
                      />
                    </div>
                  </FormControl>
                </div>
                <FormMessage className="mt-3" />
              </FormItem>
            )}
          />
        </div>

        {/* Remove button */}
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

type AdditionalWharfProps = {
  additionalWharf: AdditionalWharfForm[];
  onValueChange: (data: AdditionalWharfForm[]) => void;
  type?: "PICKUP" | "DROPOFF";
};

const AdditionalWharfTemp = ({ additionalWharf, onValueChange, type }: AdditionalWharfProps) => {
  const onAddWharf = () => {
    onValueChange([
      ...additionalWharf,
      {
        wharf: {
          id: "",
          display_name: "",
          lat: "",
          lon: "",
          documentId: "",
        },
        Time: 1,
        type: type,
      },
    ]);
  };

  const onValueChangeWharf = (index: number, data: AdditionalWharfForm) => {
    additionalWharf[index] = data;
    onValueChange(additionalWharf);
  };

  const onRemoveWharf = (index: number) => {
    const updatedWharf = additionalWharf.filter((_, i) => i !== index);
    onValueChange(updatedWharf);
  };

  return (
    <div>
      <div className="flex justify-between mb-4">
        <Label className="col-span-12 sm:col-span-2 sm:text-right text-base">
          {type == "PICKUP" ? "Additional Pickup Wharf" : "Additional Drop-off Wharf"}
        </Label>
        <Button variant="secondary" type="button" size="sm" onClick={onAddWharf}>
          <Plus />
          {type == "PICKUP" ? "Add Pickup Wharf" : "Add Drop-off Wharf"}
        </Button>
      </div>
      <div className="flex flex-col gap-4">
        {additionalWharf?.map((rule, index) => (
          <AdditionalWharfTable
            key={`wharf-${type}-${index}`}
            defaultValues={rule}
            onValueChange={(data) => onValueChangeWharf(index, data)}
            removable={true}
            onRemove={() => onRemoveWharf(index)}
            type={type}
            index={index}
          />
        ))}
      </div>
    </div>
  );
};

//form final
type PackageTicketDialogProps = {
  defaultValues?: CreatePackagesAndTicketsForm;
  type: "PACKAGE" | "TICKET";
  onValueChange: (item: CreatePackagesAndTicketsForm) => void;
  trigger: React.ReactNode;
};

export const PackageTicketDialog = ({
  defaultValues,
  type,
  onValueChange,
  trigger,
}: PackageTicketDialogProps) => {
  const [open, setOpen] = useState(false);
  const { vessel } = useVesselForm();
  // const foodAndBeverageDefault = vessel?.foodAndBeverages;

  // useEffect(() => {
  //   if (mode !== "update") return;
  //   if (!foodAndBeverageDefault?.beverageMenus) return;

  //   const normalizedBeverageMenus = foodAndBeverageDefault.beverageMenus.map((item: any) => {
  //     if (item.beverageMenu) {
  //       return {
  //         id: item.beverageMenu.id,
  //         menuName: item.beverageMenu.menuName,
  //       };
  //     }
  //     return item;
  //   });

  //   const vesselFoodAndBeverage = {
  //     ...foodAndBeverageDefault,
  //     beverageMenus: normalizedBeverageMenus,
  //     cateringMenus: foodAndBeverageDefault.cateringMenus,
  //   };

  //   patchVessel({ foodAndBeverages: vesselFoodAndBeverage });
  // }, [mode]);

  type WharfItem = {
    id: string;
    display_name: string;
    lat?: string;
    lon?: string;
    documentId?: string;
  };

  function normalizeWharfFromApi(raw?: any): WharfItem | undefined {
    if (!raw || !raw.id) return undefined;
    return {
      id: String(raw.id),
      display_name: raw.displayName || raw.display_name || "",
      lat: raw.lat !== undefined ? String(raw.lat) : undefined,
      lon: raw.lon !== undefined ? String(raw.lon) : undefined,
      documentId: raw.documentId,
    };
  }

  const form = useForm<CreatePackagesAndTicketsForm>({
    defaultValues: {
      ...defaultValues,
      isEvent: true,
      isPublicHoliday: false,
      wharfs: defaultValues?.wharfs ?? [],
      services: defaultValues?.services ?? [],
      pickupWharf: normalizeWharfFromApi(defaultValues?.pickupWharf),
      dropoffWharf: normalizeWharfFromApi(defaultValues?.dropoffWharf),
      others: [
        {
          name: "Catering Chef(s)",
          quantity: 1,
        },
      ],
      caterings: [],
      beverages: [],
      startTime: 12,
      remarks: "",
      uuid: defaultValues?.uuid ?? uuidv4(),
    },
    resolver: zodResolver(packagesAndTicketsFormSchema),
  });

  useEffect(() => {
    if (defaultValues) {
      form.reset(defaultValues);
    }
  }, [defaultValues]);

  useEffect(() => {
    const pickup = normalizeWharfFromApi(defaultValues?.pickupWharf);
    const dropoff = normalizeWharfFromApi(defaultValues?.dropoffWharf);

    if (pickup) form.setValue("pickupWharf", pickup);
    if (dropoff) form.setValue("dropoffWharf", dropoff);
  }, [defaultValues?.pickupWharf, defaultValues?.dropoffWharf]);

  const handleSubmit = (data: CreatePackagesAndTicketsForm) => {
    onValueChange({ ...data, type });
    form.reset();
    setOpen(false);
  };

  //list wharf
  const allWharfs = form.watch("wharfs");
  const getWharfsByType = (type: "PICKUP" | "DROPOFF") =>
    allWharfs?.filter((w) => w.type === type) ?? [];

  const updateWharfsByType = (newList: AdditionalWharfForm[], type: "PICKUP" | "DROPOFF") => {
    const others = allWharfs?.filter((w) => w.type !== type) ?? [];
    form.setValue("wharfs", [...others, ...newList] as any);
  };

  //beverage
  const isByoBeverage = vessel?.foodAndBeverages?.byoBeveragesAllowed || false;
  const [openBeverageDialog, setOpenBeverageDialog] = useState(false);
  const [defaultBeverages, setDefaultBeverages] = useState<BeverageForm[]>([]);

  const fullMenusBeverage = vessel?.foodAndBeverages?.beverageMenus ?? [];

  const enrichedBeverages = (form.watch("beverages") ?? []).map((item) => {
    const full = fullMenusBeverage.find((b) => b.id === item.beverageMenu.id);
    const menuItems = Array.isArray(full?.menuItems) ? full.menuItems : [];

    return {
      ...item,
      beverageMenu: {
        ...item.beverageMenu,
        menuItems: menuItems,
      },
    };
  });

  useEffect(() => {
    if (openBeverageDialog) {
      const current = form.getValues("beverages") ?? [];
      setDefaultBeverages(current);
    }
  }, [openBeverageDialog]);

  const handleOpenBeverageDialog = () => {
    const current = form.getValues("beverages") ?? [];
    setDefaultBeverages(current);
    setOpenBeverageDialog(true);
  };

  const [selectedBeverage, setSelectedBeverage] = useState<"SERVICE" | "BYO">("SERVICE");

  // catering
  const isByoCatering = vessel?.foodAndBeverages?.byoCateringAllowed ?? false;
  const [openCateringDialog, setOpenCateringDialog] = useState(false);
  const [defaultCaterings, setDefaultCaterings] = useState<CateringForm[]>([]);
  const [selectedCatering, setSelectedCatering] = useState<"SERVICE" | "BYO">("SERVICE");

  const fullMenusCatering = vessel?.foodAndBeverages?.cateringMenus ?? [];

  const enrichedCaterings = (form.watch("caterings") ?? []).map((item) => {
    const full = fullMenusCatering.find((c: any) => {
      const menu = c.cateringMenu ?? c;
      return menu.id === item.cateringMenu.id;
    });

    const fullMenu = (full?.cateringMenu ?? full) as PartialCateringMenu;
    const menuItems = Array.isArray(fullMenu?.menuItems) ? fullMenu.menuItems : [];

    return {
      ...item,
      cateringMenu: {
        ...item.cateringMenu,
        menuItems: menuItems,
      },
    };
  });

  useEffect(() => {
    if (openCateringDialog) {
      const currentCaterings = form.getValues("caterings") ?? [];
      setDefaultCaterings(currentCaterings);
    }
  }, [openCateringDialog]);

  const handleOpenCateringDialog = () => {
    const currentCaterings = form.getValues("caterings") ?? [];
    setDefaultCaterings(currentCaterings);
    setOpenCateringDialog(true);
  };

  //vessel service
  const [openServiceDialog, setOpenServiceDialog] = useState(false);
  const [defaultServices, setDefaultServices] = useState<ServiceForm[]>([]);
  useEffect(() => {
    if (openServiceDialog) {
      const current = form.getValues("services");
      setDefaultServices(current);
    }
  }, [openServiceDialog]);
  const handleOpenServiceDialog = () => {
    setDefaultServices(form.getValues("services"));
    setOpenServiceDialog(true);
  };

  // additional service
  const [openAdditionalServiceDialog, setOpenAdditionalServiceDialog] = useState(false);
  const [defaultAdditionalServices, setDefaultAdditionalServices] = useState<
    AdditionalServiceForm[]
  >([]);

  useEffect(() => {
    if (openAdditionalServiceDialog) {
      const current = form.getValues("additionalServices");
      setDefaultAdditionalServices(current);
    }
  }, [openAdditionalServiceDialog]);

  const handleOpenAdditionalServiceDialog = () => {
    setDefaultAdditionalServices(form.getValues("additionalServices"));
    setOpenAdditionalServiceDialog(true);
  };

  console.log(form.formState.errors);
  //check error with select
  const hasErrorEventName = !!form.formState.errors.eventAndHoliday?.name;
  const hasErrorPickupWharf = !!form.formState.errors.pickupWharf;
  const hasErrorDropoffWharf = !!form.formState.errors.dropoffWharf;

  //startTime
  const startTime = form.watch("startTime");

  const dateValue = useMemo(() => {
    const d = new Date();
    const decimal = startTime ?? 0;
    const hour = Math.floor(decimal);
    const minute = Math.round((decimal - hour) * 60);
    d.setHours(hour, minute, 0, 0);
    return d;
  }, [startTime]);

  return (
    <Dialog open={open} onOpenChange={setOpen} modal={false}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      {open && <div className="fixed inset-0 bg-black/50 z-50" />}
      <DialogContent className="sm:max-w-6xl overflow-y-auto max-h-[90vh]">
        <DialogHeader className="flex flex-row justify-between">
          <DialogTitle>
            {defaultValues ? "Edit" : "Add"} {type == "PACKAGE" ? "Packages" : "Ticketed Charter"}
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
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4 max-w-[66rem]">
            {/* general */}
            <FormHeader icon={<Tag />} title="General Information" />
            <div className="grid grid-cols-12 gap-4 col-span-2 mb-6">
              <Label className="col-span-12 sm:col-span-2 sm:text-right text-base">
                {type == "PACKAGE" ? "Packages" : "Ticketed Charter"}
                <span className="text-red">*</span>
              </Label>
              <div className="col-span-12 sm:col-span-10 flex gap-4">
                <FormField
                  name="eventType"
                  render={() => {
                    const isEvent = form.watch("isEvent");
                    const isPublicHoliday = form.watch("isPublicHoliday");

                    const selected = isEvent
                      ? "EVENT"
                      : isPublicHoliday
                        ? "PUBLIC_HOLIDAY"
                        : "NONE";

                    const handleChange = (value: "EVENT" | "PUBLIC_HOLIDAY" | "NONE") => {
                      form.setValue("isEvent", value === "EVENT");
                      form.setValue("isPublicHoliday", value === "PUBLIC_HOLIDAY");
                    };

                    return (
                      <FormItem>
                        <FormControl>
                          <RadioGroup
                            value={selected}
                            onValueChange={(val) => handleChange(val as any)}
                            className="flex gap-6"
                          >
                            <label className="flex items-center gap-2">
                              <RadioGroupItem value="EVENT" />
                              <span>
                                {type === "PACKAGE" ? "Event Package" : "Event Ticketed Charter"}
                              </span>
                            </label>
                            <label className="flex items-center gap-2">
                              <RadioGroupItem value="PUBLIC_HOLIDAY" />
                              <span>
                                {type === "PACKAGE"
                                  ? "Public Holiday Package"
                                  : "Public Holiday Ticketed Charter"}
                              </span>
                            </label>
                          </RadioGroup>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    );
                  }}
                />
              </div>
            </div>
            <div className="grid grid-cols-12 gap-4 col-span-2 mb-6">
              <Label className="col-span-12 sm:col-span-2 sm:text-right text-base">
                Name
                <span className="text-red">*</span>
              </Label>
              <div className="col-span-12 sm:col-span-10 flex gap-4">
                <FormField
                  control={form.control}
                  name="namePackages"
                  render={({ field }) => (
                    <FormItem className="flex-1 relative">
                      <FormControl>
                        <Input
                          type="text"
                          {...field}
                          value={field.value ?? ""}
                          onChange={(e) => field.onChange(e.target.value)}
                        />
                      </FormControl>
                      <FormMessage className="absolute -bottom-6 text-xs sm:text-sm" />
                    </FormItem>
                  )}
                />
              </div>
            </div>
            <div className="grid grid-cols-12 gap-4 col-span-2 mb-6">
              <Label className="col-span-12 sm:col-span-2 sm:text-right text-base">
                Public Holiday
                <span className="text-red">*</span>
              </Label>
              <div className="col-span-12 sm:col-span-10 flex gap-4">
                <FormField
                  control={form.control}
                  name="eventAndHoliday"
                  render={({ field }) => (
                    <FormItem className="flex-1 relative">
                      <FormControl>
                        <EventSelect
                          value={field.value}
                          onChange={(val) => field.onChange(val)}
                          className={cn(
                            "border rounded px-2 py-2",
                            hasErrorEventName && "border-red-500"
                          )}
                          isEvent={form.watch("isEvent")}
                        />
                      </FormControl>
                      {form.formState.errors.eventAndHoliday?.name?.message && (
                        <>
                          <p
                            data-slot="form-message"
                            id="value"
                            className="text-input-error mt-1 absolute -bottom-6 text-xs sm:text-sm"
                          >
                            {form.formState.errors.eventAndHoliday.name.message}
                          </p>
                        </>
                      )}
                    </FormItem>
                  )}
                />
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-4 w-full mb-6">
              <div className="grid grid-cols-12 gap-4 w-full sm:w-1/2">
                <Label className="col-span-12 sm:col-span-4 sm:text-right text-base">
                  Start Time
                  <span className="text-red">*</span>
                </Label>
                <div className="col-span-12 sm:col-span-8 flex gap-4">
                  <FormField
                    control={form.control}
                    name="startTime"
                    render={({ field }) => (
                      <FormItem className="flex-1 relative">
                        <FormControl>
                          <TimePicker
                            value={dateValue}
                            setValue={(val) => {
                              const decimal = val.getHours() + val.getMinutes() / 60;
                              field.onChange(Number(decimal.toFixed(2)));
                            }}
                            className="justify-start"
                          />
                        </FormControl>
                        <FormMessage className="absolute -bottom-6 text-xs sm:text-sm" />
                      </FormItem>
                    )}
                  />
                </div>
              </div>
              <div className="grid grid-cols-12 gap-4 w-full sm:w-1/2">
                <Label className="col-span-12 sm:col-span-4 sm:text-right text-base">
                  Duration (hours)
                  <span className="text-red">*</span>
                </Label>
                <div className="col-span-12 sm:col-span-8 flex gap-4">
                  <FormField
                    control={form.control}
                    name="duration"
                    render={({ field }) => (
                      <FormItem className="flex-1 relative">
                        <FormControl>
                          <Input
                            type="number"
                            step="0.5"
                            {...field}
                            value={field.value ?? ""}
                            onChange={(e) => {
                              const v = e.target.value;
                              field.onChange(v === "" ? null : Number(v));
                            }}
                          />
                        </FormControl>
                        <FormMessage className="absolute -bottom-6 text-xs sm:text-sm" />
                      </FormItem>
                    )}
                  />
                </div>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-4 w-full mb-6">
              <div className="grid grid-cols-12 gap-4 w-full sm:w-1/2">
                <Label className="col-span-12 sm:col-span-4 sm:text-left text-base">
                  {type == "PACKAGE" ? "Maximum no. of Guest allowed" : "No. of tickets"}
                  <span className="text-red">*</span>
                </Label>
                <div className="col-span-12 sm:col-span-8 flex gap-4">
                  <FormField
                    control={form.control}
                    name="maximumNoOfGuest"
                    render={({ field }) => (
                      <FormItem className="flex-1 relative">
                        <FormControl>
                          <Input
                            type="number"
                            step="1"
                            {...field}
                            value={field.value ?? ""}
                            onChange={(e) => {
                              const v = e.target.value;
                              field.onChange(v === "" ? null : Number(v));
                            }}
                          />
                        </FormControl>
                        {form.formState.errors.maximumNoOfGuest?.message && (
                          <>
                            <p
                              data-slot="form-message"
                              id="event_name"
                              className="text-input-error mt-1 text-sm absolute -bottom-6 text-xs sm:text-sm"
                            >
                              {form.formState.errors.maximumNoOfGuest.message.includes("required")
                                ? type === "PACKAGE"
                                  ? "Maximum no. of Guest allowed is required"
                                  : "No. of tickets is required"
                                : form.formState.errors.maximumNoOfGuest.message}
                            </p>
                          </>
                        )}
                      </FormItem>
                    )}
                  />
                </div>
              </div>
              <div className="grid grid-cols-12 gap-4 w-full sm:w-1/2">
                <Label className="col-span-12 sm:col-span-4 sm:text-left text-base">
                  {type == "PACKAGE" ? "Package Price (AUD)" : "Price Per Ticket (USD)"}
                  <span className="text-red">*</span>
                </Label>
                <div className="col-span-12 sm:col-span-8 flex gap-4">
                  <FormField
                    control={form.control}
                    name="price"
                    render={({ field }) => (
                      <FormItem className="flex-1 relative">
                        <FormControl>
                          <Input
                            type="number"
                            step="1"
                            {...field}
                            value={field.value ?? ""}
                            onChange={(e) => {
                              const v = e.target.value;
                              field.onChange(v === "" ? null : Number(v));
                            }}
                            start={<span className="text-input-text-filled">AUD</span>}
                            placeholder="100"
                            className="md:pl-16"
                          />
                        </FormControl>
                        <FormMessage className="absolute -bottom-6 text-xs sm:text-sm" />
                      </FormItem>
                    )}
                  />
                </div>
              </div>
            </div>
            {type == "PACKAGE" && (
              <div className="grid-form !grid-cols-1">
                <FormField
                  control={form.control}
                  name="allowAdditionalGuest"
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
                        Allow Additional Guest?
                      </FormLabel>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div>
                  {form.watch("allowAdditionalGuest") && (
                    <div className="grid grid-cols-12 gap-4 w-full sm:w-1/2">
                      <Label className="col-span-12 sm:col-span-4 sm:text-left text-base">
                        Price Per Additional Guest
                      </Label>
                      <div className="col-span-12 sm:col-span-8 flex gap-4">
                        <FormField
                          control={form.control}
                          name="additionalGuestPrice"
                          render={({ field }) => (
                            <FormItem className="flex-1 relative">
                              <FormControl>
                                <Input
                                  type="number"
                                  step="1"
                                  {...field}
                                  value={field.value ?? ""}
                                  onChange={(e) => {
                                    const v = e.target.value;
                                    field.onChange(v === "" ? null : Number(v));
                                  }}
                                />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
            <div className="grid grid-cols-12 gap-4 col-span-2 mb-6">
              <Label className="col-span-12 sm:col-span-2 sm:text-right text-base">
                Pickup & Drop-off
              </Label>
            </div>
            <div className="bg-off-white rounded-lg px-4 py-3 mb-6">
              <div className="flex gap-4 w-full items-center justify-between">
                <FormField
                  control={form.control}
                  name="pickupWharf"
                  render={({ field }) => (
                    <FormItem className="w-[45%]">
                      <div className="flex items-center gap-2 justify-between">
                        <FormLabel>
                          Pickup Wharf <span className="text-red">*</span>
                        </FormLabel>
                        <FormControl>
                          <WharfsSelect
                            value={field.value}
                            onChange={field.onChange}
                            className={cn(
                              "w-[60%] border rounded px-2 py-2",
                              hasErrorPickupWharf && "border-red-500"
                            )}
                          />
                        </FormControl>
                      </div>
                      <FormMessage className="mt-3" />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="dropoffWharf"
                  render={({ field }) => (
                    <FormItem className="w-[45%]">
                      <div className="flex items-center gap-2 justify-between">
                        <FormLabel>
                          Drop-off Wharf <span className="text-red">*</span>
                        </FormLabel>
                        <FormControl>
                          <WharfsSelect
                            className={cn(
                              "w-[60%] border rounded px-2 py-2",
                              hasErrorDropoffWharf && "border-red-500"
                            )}
                            value={field.value}
                            onChange={field.onChange}
                          />
                        </FormControl>
                      </div>
                      <FormMessage className="mt-3" />
                    </FormItem>
                  )}
                />
              </div>
            </div>
            <div className="bg-off-white rounded-lg px-4 py-3 mb-6">
              <FormField
                control={form.control}
                name="wharfs"
                render={() => (
                  <FormItem className="relative">
                    <FormControl>
                      <AdditionalWharfTemp
                        additionalWharf={getWharfsByType("PICKUP")}
                        onValueChange={(data) => updateWharfsByType(data, "PICKUP")}
                        type="PICKUP"
                      />
                    </FormControl>
                    <FormMessage className="absolute -bottom-6 text-xs sm:text-sm" />
                  </FormItem>
                )}
              />
            </div>
            <div className="bg-off-white rounded-lg px-4 py-3 mb-6">
              <FormField
                control={form.control}
                name="wharfs"
                render={() => (
                  <FormItem className="relative">
                    <FormControl>
                      <AdditionalWharfTemp
                        additionalWharf={getWharfsByType("DROPOFF")}
                        onValueChange={(data) => updateWharfsByType(data, "DROPOFF")}
                        type="DROPOFF"
                      />
                    </FormControl>
                    <FormMessage className="absolute -bottom-6 text-xs sm:text-sm" />
                  </FormItem>
                )}
              />
            </div>
            <div className="grid grid-cols-12 gap-4 col-span-2 mb-6">
              <Label className="col-span-12 sm:col-span-2 sm:text-right text-base">Remarks</Label>
              <div className="col-span-12 sm:col-span-10 flex gap-4">
                <FormField
                  control={form.control}
                  name="remarks"
                  render={({ field }) => (
                    <FormItem className="w-full relative">
                      <FormControl>
                        <Textarea
                          {...field}
                          maxLength={255}
                          style={{ overflowWrap: "anywhere" }}
                          className="min-h-24 break-words whitespace-pre-line "
                        />
                      </FormControl>
                      <FormMessage className="absolute -bottom-7 text-xs sm:text-sm" />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* Vessel service */}
            <div className="flex justify-between mt-10">
              <FormHeader icon={<Ship />} title="Vessel Services" />
              <Button variant="secondary" type="button" size="sm" onClick={handleOpenServiceDialog}>
                <Plus /> Add Services
              </Button>
            </div>
            <ServiceDialog
              open={openServiceDialog}
              onOpenChange={setOpenServiceDialog}
              defaultSelected={defaultServices}
              onSubmit={(services) => {
                const mapped = services.map((s) => {
                  const matched = vessel.additionalServices?.find(
                    (item: any) => item.extra.extra_name === s.serviceName
                  );

                  return {
                    ...s,
                    extra: matched?.extra ?? { id: 0, extra_name: s.serviceName },
                    description: s.description ?? "",
                  };
                });

                form.setValue("services", mapped);
              }}
            />

            <ServiceTable
              services={form.watch("services") ?? []}
              onQuantityChange={(index, value) => {
                const next = [...form.getValues("services")];
                next[index].quantity = value;
                form.setValue("services", next);
              }}
              onRemove={(index) => {
                const next = [...form.watch("services")];
                next.splice(index, 1);
                form.setValue("services", next);
                setDefaultServices(next);
              }}
            />

            {/* Catering & Beverage */}
            <FormHeader icon={<UtensilsCrossed />} title="Catering & Beverages" />
            {/* Catering */}
            <div className="mt-6 flex items-center justify-between mb-6">
              <p className="font-normal text-xl">Catering</p>
              <div className="flex items-center gap-4">
                <FormControl>
                  <RadioGroup
                    value={selectedCatering}
                    onValueChange={(val) => setSelectedCatering(val as "SERVICE" | "BYO")}
                    className="flex items-center gap-6"
                  >
                    <label className="flex items-center gap-2">
                      <RadioGroupItem value="BYO" disabled={!isByoCatering} />
                      <span className={isByoCatering ? "" : "text-muted-foreground"}>
                        BYO Catering
                      </span>
                    </label>
                    <label className="flex items-center gap-2">
                      <RadioGroupItem value="SERVICE" />
                      <span>Catering Service</span>
                    </label>
                  </RadioGroup>
                </FormControl>

                <Button
                  variant="secondary"
                  type="button"
                  size="sm"
                  onClick={handleOpenCateringDialog}
                >
                  <Plus className="w-4 h-4 mr-1" />
                  Add Catering Menus
                </Button>
              </div>
            </div>
            <CateringDialog
              open={openCateringDialog}
              onOpenChange={setOpenCateringDialog}
              defaultSelected={defaultCaterings}
              onSubmit={(caterings) => {
                form.setValue("caterings", caterings);
              }}
            />
            <CateringTable
              caterings={enrichedCaterings}
              onQuantityChange={(menuId, menuItemId, quantity) => {
                const next = [...form.getValues("caterings")];
                const target = next.find((c) => c.cateringMenu.id === menuId);
                if (!target) return;

                try {
                  const parsed = JSON.parse(target.itemSelected ?? "{}");
                  if (parsed.items?.[menuItemId]) {
                    parsed.items[menuItemId].quantity = quantity;
                    target.itemSelected = JSON.stringify(parsed);
                    form.setValue("caterings", next);
                  }
                } catch {}
              }}
              onRemove={(menuId, menuItemId) => {
                const next = [...form.getValues("caterings")];
                const target = next.find((c) => c.cateringMenu.id === menuId);
                if (!target) return;

                try {
                  const parsed = JSON.parse(target.itemSelected ?? "{}");
                  if (parsed.items?.[menuItemId]) {
                    delete parsed.items[menuItemId];
                    const hasItems = Object.keys(parsed.items).length > 0;
                    if (!hasItems) {
                      const updated = next.filter((c) => c.cateringMenu.id !== menuId);
                      form.setValue("caterings", updated);
                      setDefaultCaterings(updated);
                      return;
                    }

                    target.itemSelected = JSON.stringify(parsed);
                    form.setValue("caterings", next);
                    setDefaultCaterings(next);
                  } else {
                    const updated = next.filter((c) => c.cateringMenu.id !== menuId);
                    form.setValue("caterings", updated);
                    setDefaultCaterings(updated);
                  }
                } catch {}
              }}
            />

            {/* Beverage */}
            <div className="mt-6 flex items-center justify-between mb-6">
              <p className="font-normal text-xl">Beverage</p>
              <div className="flex items-center gap-4">
                <FormControl>
                  <RadioGroup
                    value={selectedBeverage}
                    onValueChange={(val) => setSelectedBeverage(val as "SERVICE" | "BYO")}
                    className="flex items-center gap-6"
                  >
                    <label className="flex items-center gap-2">
                      <RadioGroupItem value="BYO" disabled={!isByoBeverage} />
                      <span className={isByoBeverage ? "" : "text-muted-foreground"}>
                        BYO Beverage
                      </span>
                    </label>
                    <label className="flex items-center gap-2">
                      <RadioGroupItem value="SERVICE" />
                      <span>Beverage Service</span>
                    </label>
                  </RadioGroup>
                </FormControl>

                <Button
                  variant="secondary"
                  type="button"
                  size="sm"
                  onClick={handleOpenBeverageDialog}
                >
                  <Plus className="w-4 h-4 mr-1" />
                  Add Beverage Menus
                </Button>
              </div>
            </div>
            <BeverageDialog
              open={openBeverageDialog}
              onOpenChange={setOpenBeverageDialog}
              defaultSelected={defaultBeverages}
              onSubmit={(beverages) => {
                form.setValue("beverages", beverages);
                // Optionally: setDefaultBeverages(beverages);
              }}
            />
            <BeverageTable
              beverages={enrichedBeverages}
              onQuantityChange={(menuId, menuItemId, quantity) => {
                const next = [...form.getValues("beverages")];
                const target = next.find((b) => b.beverageMenu.id === menuId);
                if (!target) return;

                try {
                  const parsed = JSON.parse(target.itemSelected ?? "{}");
                  if (parsed.items?.[menuItemId]) {
                    parsed.items[menuItemId].quantity = quantity;
                    target.itemSelected = JSON.stringify(parsed);
                    form.setValue("beverages", next);
                  }
                } catch {}
              }}
              onRemove={(menuId, menuItemId) => {
                const next = [...form.getValues("beverages")];
                const target = next.find((b) => b.beverageMenu.id === menuId);
                if (!target) return;

                try {
                  const parsed = JSON.parse(target.itemSelected ?? "{}");
                  if (parsed.items?.[menuItemId]) {
                    delete parsed.items[menuItemId];
                    const hasItems = Object.keys(parsed.items).length > 0;
                    if (!hasItems) {
                      const updated = next.filter((b) => b.beverageMenu.id !== menuId);
                      form.setValue("beverages", updated);
                      setDefaultBeverages(updated);
                      return;
                    }

                    target.itemSelected = JSON.stringify(parsed);
                    form.setValue("beverages", next);
                    setDefaultBeverages(next);
                  } else {
                    const updated = next.filter((c) => c.beverageMenu.id !== menuId);
                    form.setValue("beverages", updated);
                    setDefaultBeverages(updated);
                  }
                } catch {}
              }}
            />

            {/* Other */}
            <div className="mt-6">
              <p className="font-normal text-xl">Other</p>
            </div>
            <OtherTable />
            {/* Additional Service */}
            <div className="flex justify-between mt-10">
              <FormHeader icon={<Grid2x2Plus />} title="Additional Services" />
              <Button
                variant="secondary"
                type="button"
                size="sm"
                onClick={handleOpenAdditionalServiceDialog}
              >
                <Plus /> Add Services
              </Button>
            </div>

            <AdditionalServiceDialog
              open={openAdditionalServiceDialog}
              onOpenChange={setOpenAdditionalServiceDialog}
              defaultSelected={defaultAdditionalServices}
              onSubmit={(services) => {
                const mapped = services.map((s) => ({
                  ...s,
                  extra: {
                    id: s.extra.id,
                    extra_name: s.extra.extra_name,
                  },
                  quantity: s.quantity ?? 1,
                }));
                form.setValue("additionalServices", mapped);
              }}
            />

            <AdditionalServiceTable
              services={form.watch("additionalServices") ?? []}
              onQuantityChange={(index, value) => {
                const next = [...form.getValues("additionalServices")];
                next[index].quantity = value;
                form.setValue("additionalServices", next);
              }}
              onRemove={(index) => {
                const next = [...form.getValues("additionalServices")];
                next.splice(index, 1);
                form.setValue("additionalServices", next);
                setDefaultAdditionalServices(next);
              }}
            />

            <div className="flex justify-end pt-4">
              <Button type="submit">
                {defaultValues ? "Update" : "Add"}{" "}
                {type === "PACKAGE" ? "Package" : "Ticketed Charter"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};
