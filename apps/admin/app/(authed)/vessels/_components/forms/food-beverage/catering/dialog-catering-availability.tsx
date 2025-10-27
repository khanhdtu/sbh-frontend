import { days, months } from "@admin/app/utils/time";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button, LoadingButton } from "@workspace/ui/components/button";
import { Checkbox } from "@workspace/ui/components/checkbox";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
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
import { Input } from "@workspace/ui/components/input";
import { NumberBox } from "@workspace/ui/components/number";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select";
import { Textarea } from "@workspace/ui/components/textarea";
import { XIcon } from "lucide-react";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { SimpleTimePicker } from "../../../simple-time-picker";

type CateringAvailability = {
  id: number;
  min: number;
  max: number;
  days: string[];
  months: string[];
  price: number;
  description: string;
  priceType: "FLAT_PRICE" | "PER_HOUR" | "PER_GUEST";
  startTime: number | undefined;
  endTime: number | undefined;
};

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (menus: CateringAvailability[]) => void;
  defaultSelected?: CateringAvailability[];
};

const formSchema = z
  .object({
    id: z.number().optional(),
    min: z.number({ required_error: "Min is required" }),
    max: z.number({ required_error: "Max is required" }),
    days: z.array(z.string()).min(1, "Select at least one day"),
    months: z.array(z.string()).min(1, "Select at least one month"),
    price: z.number().min(0, { message: "Price is required" }),
    description: z
      .string()
      .min(1, "Description is required")
      .max(9999, "Description must be less than 9999 characters")
      .refine((val) => val.trim() !== "", { message: "Description is required" }),
    priceType: z.enum(["FLAT_PRICE", "PER_HOUR", "PER_GUEST"]).default("FLAT_PRICE"),
    startTime: z.number().optional(),
    endTime: z.number().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.min >= data.max) {
      ctx.addIssue({
        path: ["min"],
        message: "Min cannot be greater than Max",
        code: z.ZodIssueCode.custom,
      });
      ctx.addIssue({
        path: ["max"],
        message: "Max must be greater than or equal to Min",
        code: z.ZodIssueCode.custom,
      });
    }
  });

export const CateringAvailabilityDialog = ({
  open,
  onOpenChange,
  onSubmit,
  defaultSelected = [],
}: Props) => {
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      min: 1,
      max: 1,
      days: [],
      months: [],
      price: 0,
      description: "",
      priceType: "FLAT_PRICE",
      startTime: undefined,
      endTime: undefined,
    },
  });

  // Reset form values when defaultSelected changes
  useEffect(() => {
    if (defaultSelected.length > 0) {
      form.reset(defaultSelected[0]); // edit 1 item
    } else {
      form.reset({
        min: 1,
        max: 1,
        days: [],
        months: [],
        price: 0,
        description: "",
        priceType: "FLAT_PRICE",
        startTime: undefined,
        endTime: undefined,
      });
    }
  }, [defaultSelected, form]);

  const watchDays = form.watch("days");
  const watchMonths = form.watch("months");
  const watchMin = form.watch("min");
  const watchMax = form.watch("max");
  const watchPrice = form.watch("price");
  const watchDescription = form.watch("description");
  const watchStartTime = form.watch("startTime");
  const watchEndTime = form.watch("endTime");

  const isDisabled =
    watchDays.length === 0 &&
    watchMonths.length === 0 &&
    watchMin === 0 &&
    watchMax === 0 &&
    watchPrice === 0 &&
    watchDescription === "" &&
    watchStartTime === 0 &&
    watchEndTime === 0;

  const handleSubmit = (values: z.infer<typeof formSchema>) => {
    const newAvailability: CateringAvailability = {
      id: values.id ?? Date.now(),
      min: values.min,
      max: values.max,
      days: values.days,
      months: values.months,
      price: values.price,
      description: values.description,
      priceType: values.priceType,
      startTime: values.startTime,
      endTime: values.endTime,
    };

    const isEdit = !!values.id;
    let updatedList: CateringAvailability[] = [];

    if (isEdit) {
      updatedList = defaultSelected.map((item) => (item.id === values.id ? newAvailability : item));
    } else {
      updatedList = [...defaultSelected, newAvailability];
    }

    onSubmit(updatedList);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="min-w-[40rem] lg:min-w-[56rem] xl:min-w-[68rem]">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)}>
            <DialogHeader className="flex flex-row justify-between">
              <DialogTitle>New BYO Catering Availability</DialogTitle>
              <DialogClose asChild>
                <Button className="max-h-5 w-5 p-0" variant="ghost" type="button">
                  <XIcon className="h-4 w-4" />
                  <span className="sr-only">Close</span>
                </Button>
              </DialogClose>
            </DialogHeader>

            <div className="mt-8 flex flex-col gap-4">
              {/* Days */}
              <FormField
                control={form.control}
                name="days"
                render={({ field }) => {
                  const allSelected = days.every((item) => field.value?.includes(item.id));
                  const toggleAll = () => {
                    if (allSelected) {
                      field.onChange([]);
                    } else {
                      field.onChange(days.map((item) => item.id));
                    }
                  };

                  return (
                    <FormItem>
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

                      <div className="mt-4 flex h-14 flex-wrap content-between space-x-4 xl:h-8 xl:space-x-8">
                        {days.map((item) => (
                          <FormItem
                            key={item.id}
                            className="flex min-w-28 flex-row items-center space-x-2"
                          >
                            <FormControl>
                              <Checkbox
                                checked={field.value?.includes(item.id)}
                                onCheckedChange={(checked) => {
                                  return checked
                                    ? field.onChange([...field.value, item.id])
                                    : field.onChange(field.value?.filter((v) => v !== item.id));
                                }}
                              />
                            </FormControl>
                            <FormLabel className="font-normal">{item.value}</FormLabel>
                          </FormItem>
                        ))}
                      </div>
                      <FormMessage className="mt-4 xl:mt-2" />
                    </FormItem>
                  );
                }}
              />

              {/* Months */}
              <FormField
                control={form.control}
                name="months"
                render={({ field }) => {
                  const allSelected = months.every((item) => field.value?.includes(item.id));
                  const toggleAll = () => {
                    if (allSelected) {
                      field.onChange([]);
                    } else {
                      field.onChange(months.map((item) => item.id));
                    }
                  };

                  return (
                    <FormItem>
                      <div className="flex items-center justify-between">
                        <FormLabel required>Months</FormLabel>
                        <button
                          type="button"
                          onClick={toggleAll}
                          className="text-sm text-button-red hover:underline"
                        >
                          {allSelected ? "Unselect All" : "Select All"}
                        </button>
                      </div>

                      <div className="mt-4 flex h-16 min-h-24 max-w-[58rem] flex-wrap content-between space-x-4 lg:min-h-16 xl:space-x-8">
                        {months.map((item) => (
                          <FormItem
                            key={item.id}
                            className="flex min-w-28 flex-row items-center space-x-2"
                          >
                            <FormControl>
                              <Checkbox
                                checked={field.value?.includes(item.id)}
                                onCheckedChange={(checked) => {
                                  return checked
                                    ? field.onChange([...field.value, item.id])
                                    : field.onChange(field.value?.filter((v) => v !== item.id));
                                }}
                              />
                            </FormControl>
                            <FormLabel className="font-normal">{item.value}</FormLabel>
                          </FormItem>
                        ))}
                      </div>
                      <FormMessage className="mt-4" />
                    </FormItem>
                  );
                }}
              />

              {/* Min/Max */}
              <div className="flex mt-4 items-center">
                <div className="label w-2/5">
                  <FormLabel required>Minimum & Maximum No. of guests</FormLabel>
                </div>
                <div className="minMax flex w-3/5 justify-between p-4 bg-[#F6F8FB] rounded-2xl">
                  <FormField
                    control={form.control}
                    name="min"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <div className="flex items-center space-x-4">
                          <FormLabel className="text-neutral-gray">Min</FormLabel>
                          <FormControl>
                            <NumberBox {...field} max={99} min={1} />
                          </FormControl>
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="max"
                    render={({ field }) => (
                      <FormItem className="flex flex-col">
                        <div className="flex items-center space-x-4 justify-end">
                          <FormLabel className="text-neutral-gray">Max</FormLabel>
                          <FormControl>
                            <NumberBox {...field} max={99} min={1} />
                          </FormControl>
                        </div>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              <HorizontalFormField
                className="col-span-2 mb-3"
                label="Price Type"
                control={form.control}
                name="priceType"
                required={true}
                render={({ field }) => (
                  <Select onValueChange={field.onChange} value={field.value ?? "FLAT_PRICE"}>
                    <SelectTrigger className="h-12 rounded-lg border border-gray-300">
                      <SelectValue placeholder="Select a price typ" />
                      <SelectContent className="max-h-[200px] overflow-y-auto rounded-lg border border-gray-300 bg-white">
                        <SelectItem value="FLAT_PRICE">Flat Price</SelectItem>
                        <SelectItem value="PER_HOUR">Per Hour</SelectItem>
                        <SelectItem value="PER_GUEST">Per Guest</SelectItem>
                      </SelectContent>
                    </SelectTrigger>
                  </Select>
                )}
              />
              <HorizontalFormField
                className="col-span-2 mb-3"
                label="Price Per Unit (USD)"
                control={form.control}
                name="price"
                required={true}
                render={({ field }) => (
                  <Input
                    type="number"
                    {...field}
                    value={field.value ?? ""}
                    onChange={(e) => {
                      const value = e.target.value;
                      if (/^\d{1,10}(\.\d{1,2})?$/.test(value) || value === "") {
                        const numValue = value === "" ? 0 : Number(value);
                        form.setValue("price", numValue);
                      }
                    }}
                    start={<span className="text-input-text-filled">AUD</span>}
                    placeholder="100"
                    className="md:pl-16"
                  />
                )}
              />
              <HorizontalFormField
                className="col-span-2 mb-3"
                label="Description"
                control={form.control}
                name="description"
                required={true}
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
            </div>

            <HorizontalFormField
              className="w-[220px] min-w-[220px] mt-4"
              control={form.control}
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
              control={form.control}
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

            <DialogFooter className="mt-8 justify-between">
              <Button type="button" variant="secondary" onClick={() => onOpenChange(false)}>
                Close
              </Button>
              <LoadingButton type="submit" disabled={isDisabled}>
                {defaultSelected.length ? "Update Availability" : "Add Availability"}
              </LoadingButton>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};
