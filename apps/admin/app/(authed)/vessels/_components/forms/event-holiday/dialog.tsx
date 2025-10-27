import {
  AdditionalFeesSurchargeRuleForm,
  additionalFeesSurchargeRuleFormSchema,
} from "@admin/server/api/schemas/vessel/additional-fees-surcharge-rule";
import {
  FabSurchargeRuleForm,
  fabSurchargeRuleFormSchema,
} from "@admin/server/api/schemas/vessel/fab-surcharge-rule";
import {
  ServiceRuleForm,
  serviceRuleFormSchema,
} from "@admin/server/api/schemas/vessel/service-rule";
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
import { XIcon } from "lucide-react";
import { ReactNode, useEffect, useState } from "react";
import { useForm } from "react-hook-form";

import {
  AdditionalFeeTypeSelect,
  EventHolidaySelect,
  EventSelect,
  FabServiceSelect,
  StaffTypeSelect,
  SurchargeModelSelect,
} from "./select";

type ServiceRuleDialogProps = {
  defaultValues?: ServiceRuleForm;
  trigger: ReactNode;
  onValueChange: (data: ServiceRuleForm) => void;
};

export const ServiceRuleDialog = ({
  defaultValues,
  trigger,
  onValueChange,
}: ServiceRuleDialogProps) => {
  const [open, setOpen] = useState(false);

  const form = useForm<ServiceRuleForm>({
    defaultValues: defaultValues,
    resolver: zodResolver(serviceRuleFormSchema),
  });

  useEffect(() => {
    if (open && defaultValues) {
      form.reset(defaultValues);
    } else if (!open) {
      form.reset();
    }
  }, [open, defaultValues, form]);

  const onSubmit = (data: ServiceRuleForm) => {
    onValueChange(data);
    setOpen(false);
  };

  console.log(form.formState.errors);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader className="flex flex-row justify-between">
          <DialogTitle>{defaultValues ? "Edit" : "New"} Service Rule</DialogTitle>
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
            <div className="grid grid-cols-12 gap-4 col-span-2">
              <Label className="col-span-12 sm:col-span-4 sm:text-right text-base">
                Event
                <span className="text-red">*</span>
              </Label>
              <div className="col-span-12 sm:col-span-8 flex gap-4">
                <FormField
                  control={form.control}
                  name="event"
                  render={({ field }) => (
                    <FormItem className="flex-1 relative">
                      <FormControl>
                        <EventHolidaySelect
                          value={field.value}
                          onChange={(value) => {
                            field.onChange(value);
                            console.log("value111", value);
                            if (value?.name === "Birthday") {
                              form.setValue("minAge", 1);
                              form.setValue("maxAge", 2);
                            } else {
                              form.setValue("minAge", 0);
                              form.setValue("maxAge", 0);
                            }
                          }}
                        />
                      </FormControl>
                      <FormMessage className="absolute -bottom-6 text-xs sm:text-sm" />
                    </FormItem>
                  )}
                />
              </div>
            </div>
            {form.watch("event")?.name === "Birthday" && (
              <div className="grid grid-cols-12 gap-4 col-span-2">
                <Label className="col-span-12 sm:col-span-4 sm:text-right text-base">
                  Age of Birthday
                  <span className="text-red">*</span>
                </Label>
                <div className="col-span-12 sm:col-span-8 flex gap-4">
                  <FormField
                    control={form.control}
                    name="minAge"
                    render={({ field }) => (
                      <FormItem>
                        <div className="flex gap-4">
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
                    name="maxAge"
                    render={({ field }) => (
                      <FormItem>
                        <div className="flex gap-4">
                          <FormLabel>to</FormLabel>
                          <FormControl>
                            <NumberBox {...field} min={1} max={99999} />
                          </FormControl>
                        </div>
                        <FormMessage className="mt-3" />
                      </FormItem>
                    )}
                  />
                </div>
              </div>
            )}
            <div className="grid grid-cols-12 gap-4 col-span-2">
              <Label className="col-span-12 sm:col-span-4 sm:text-right text-base">
                Service
                <span className="text-red">*</span>
              </Label>

              <div className="col-span-12 sm:col-span-8 flex gap-4">
                <FormField
                  control={form.control}
                  name="service"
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
                          id="required"
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                      <Label className="text-input-text-filled" htmlFor="required">
                        Required
                      </Label>
                    </FormItem>
                  )}
                />
              </div>
            </div>
            <div className="grid grid-cols-12 gap-4 col-span-2">
              <Label className="col-span-12 sm:col-span-4 sm:text-right text-base">
                Surcharge Model
                <span className="text-red">*</span>
              </Label>
              <div className="col-span-12 sm:col-span-8 flex gap-4">
                <FormField
                  control={form.control}
                  name="surchargeModel"
                  render={({ field }) => (
                    <FormItem className="flex-1 relative">
                      <FormControl>
                        <SurchargeModelSelect
                          value={field.value}
                          onChange={(value) => {
                            field.onChange(value);
                            form.setValue("amountInNumber", 0);
                          }}
                        />
                      </FormControl>
                      <FormMessage className="absolute -bottom-6 text-xs sm:text-sm" />
                    </FormItem>
                  )}
                />
              </div>
            </div>
            {form.watch("surchargeModel")?.value != "POA" && (
              <HorizontalFormField
                className="col-span-2"
                label="Amount"
                required={true}
                control={form.control}
                name="amountInNumber"
                render={({ field }) => (
                  <Input
                    className="appearance-textfield"
                    placeholder="100"
                    type="text"
                    inputMode="decimal"
                    start={
                      form.watch("surchargeModel")?.value === "New Flat Rate" ? (
                        <span className="text-input-text-filled">AUD</span>
                      ) : (
                        <span className="text-input-text-filled">%</span>
                      )
                    }
                    value={field.value ?? 0}
                    onChange={(event) => {
                      let value = event.target.value;
                      if (/^0\d/.test(value)) {
                        value = value.substring(1);
                      }
                      field.onChange(value === "" ? 0 : parseFloat(value));
                    }}
                  />
                )}
              />
            )}
            <HorizontalFormField
              className="col-span-2"
              label="Minimum Hour"
              control={form.control}
              name="minHour"
              render={({ field }) => (
                <Input
                  className="appearance-textfield"
                  placeholder="100"
                  type="number"
                  end={<span className="text-input-text-filled">Hours</span>}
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
              label="Maximum Hour"
              control={form.control}
              name="maxHour"
              render={({ field }) => (
                <Input
                  className="appearance-textfield"
                  placeholder="100"
                  type="number"
                  end={<span className="text-input-text-filled">Hours</span>}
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
              label="Minimum Guest"
              control={form.control}
              name="minGuest"
              render={({ field }) => (
                <Input
                  className="appearance-textfield"
                  placeholder="100"
                  type="number"
                  pattern="[0-9]*"
                  inputMode="numeric"
                  value={field.value ?? ""}
                  onChange={(event) => {
                    const value = event.target.value;
                    field.onChange(value === "" ? null : parseInt(value));
                  }}
                />
              )}
            />
            <HorizontalFormField
              className="col-span-2"
              label="Maximum Guest"
              control={form.control}
              name="maxGuest"
              render={({ field }) => (
                <Input
                  className="appearance-textfield"
                  placeholder="100"
                  type="number"
                  pattern="[0-9]*"
                  inputMode="numeric"
                  value={field.value ?? ""}
                  onChange={(event) => {
                    const value = event.target.value;
                    field.onChange(value === "" ? null : parseInt(value));
                  }}
                />
              )}
            />
          </FormGrid>
        </Form>

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="secondary">Cancel</Button>
          </DialogClose>
          <Button type="button" onClick={() => form.handleSubmit(onSubmit)()}>
            {defaultValues ? "Edit" : "Add"} Rule
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

type FabSurchargeRuleDialogProps = {
  defaultValues?: FabSurchargeRuleForm;
  trigger: ReactNode;
  onValueChange: (data: FabSurchargeRuleForm) => void;
};

export const FabSurchargeRuleDialog = ({
  defaultValues,
  trigger,
  onValueChange,
}: FabSurchargeRuleDialogProps) => {
  const [open, setOpen] = useState(false);

  const form = useForm<FabSurchargeRuleForm>({
    defaultValues: defaultValues,
    resolver: zodResolver(fabSurchargeRuleFormSchema),
  });

  useEffect(() => {
    if (open && defaultValues) {
      form.reset(defaultValues);
    } else if (!open) {
      form.reset();
    }
  }, [open, defaultValues, form]);

  const onSubmit = (data: FabSurchargeRuleForm) => {
    onValueChange(data);
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader className="flex flex-row justify-between">
          <DialogTitle>{defaultValues ? "Edit" : "New"} F&B Surcharge Rule</DialogTitle>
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
            <div className="grid grid-cols-12 gap-4 col-span-2">
              <Label className="col-span-12 sm:col-span-4 sm:text-right text-base">
                Event
                <span className="text-red">*</span>
              </Label>
              <div className="col-span-12 sm:col-span-8 flex gap-4">
                <FormField
                  control={form.control}
                  name="event"
                  render={({ field }) => (
                    <FormItem className="flex-1 relative">
                      <FormControl>
                        <EventHolidaySelect
                          value={field.value}
                          onChange={(value) => {
                            field.onChange(value);
                            if (value?.name === "Birthday") {
                              form.setValue("minAge", 1);
                              form.setValue("maxAge", 2);
                            } else {
                              form.setValue("minAge", 0);
                              form.setValue("maxAge", 0);
                            }
                          }}
                        />
                      </FormControl>
                      <FormMessage className="absolute -bottom-6 text-xs sm:text-sm" />
                    </FormItem>
                  )}
                />
              </div>
            </div>
            {form.watch("event")?.name === "Birthday" && (
              <div className="grid grid-cols-12 gap-4 col-span-2">
                <Label className="col-span-12 sm:col-span-4 sm:text-right text-base">
                  Age of Birthday
                  <span className="text-red">*</span>
                </Label>
                <div className="col-span-12 sm:col-span-8 flex gap-4">
                  <FormField
                    control={form.control}
                    name="minAge"
                    render={({ field }) => (
                      <FormItem>
                        <div className="flex gap-4">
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
                    name="maxAge"
                    render={({ field }) => (
                      <FormItem>
                        <div className="flex gap-4">
                          <FormLabel>to</FormLabel>
                          <FormControl>
                            <NumberBox {...field} min={1} max={99999} />
                          </FormControl>
                        </div>
                        <FormMessage className="mt-3" />
                      </FormItem>
                    )}
                  />
                </div>
              </div>
            )}
            <div className="grid grid-cols-12 gap-4 col-span-2">
              <Label className="col-span-12 sm:col-span-4 sm:text-right text-base">
                Service
                <span className="text-red">*</span>
              </Label>

              <div className="col-span-12 sm:col-span-8 flex gap-4">
                <FormField
                  control={form.control}
                  name="service"
                  render={({ field }) => (
                    <FormItem className="flex-1 relative">
                      <FormControl>
                        <FabServiceSelect value={field.value} onChange={field.onChange} />
                      </FormControl>
                      <FormMessage className="absolute -bottom-6 text-xs sm:text-sm" />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="allowed"
                  render={({ field }) => (
                    <FormItem className="flex items-center gap-2">
                      <FormControl>
                        <Checkbox
                          id="allowed"
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                      <Label className="text-input-text-filled" htmlFor="allowed">
                        Allowed
                      </Label>
                    </FormItem>
                  )}
                />
              </div>
            </div>
            <div className="grid grid-cols-12 gap-4 col-span-2">
              <Label className="col-span-12 sm:col-span-4 sm:text-right text-base">
                Surcharge Model
                <span className="text-red">*</span>
              </Label>
              <div className="col-span-12 sm:col-span-8 flex gap-4">
                <FormField
                  control={form.control}
                  name="surchargeModel"
                  render={({ field }) => (
                    <FormItem className="flex-1 relative">
                      <FormControl>
                        <SurchargeModelSelect
                          value={field.value}
                          onChange={(value) => {
                            field.onChange(value);
                            form.setValue("amount", 0);
                          }}
                        />
                      </FormControl>
                      <FormMessage className="absolute -bottom-6 text-xs sm:text-sm" />
                    </FormItem>
                  )}
                />
              </div>
            </div>
            {form.watch("surchargeModel")?.value != "POA" && (
              <HorizontalFormField
                className="col-span-2"
                label="Amount"
                required={true}
                control={form.control}
                name="amount"
                render={({ field }) => (
                  <Input
                    className="appearance-textfield"
                    placeholder="100"
                    type="text"
                    inputMode="decimal"
                    start={
                      form.watch("surchargeModel")?.value === "New Flat Rate" ? (
                        <span className="text-input-text-filled">AUD</span>
                      ) : (
                        <span className="text-input-text-filled">%</span>
                      )
                    }
                    value={field.value ?? 0}
                    onChange={(event) => {
                      let value = event.target.value;
                      if (/^0\d/.test(value)) {
                        value = value.substring(1);
                      }
                      field.onChange(value === "" ? 0 : parseFloat(value));
                    }}
                  />
                )}
              />
            )}
            <div />
            <div />
          </FormGrid>
        </Form>

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="secondary">Cancel</Button>
          </DialogClose>
          <Button type="button" onClick={() => form.handleSubmit(onSubmit)()}>
            {defaultValues ? "Edit" : "Add"} Rule
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

type AdditionalFeesSurchargeRuleDialogProps = {
  defaultValues?: AdditionalFeesSurchargeRuleForm;
  trigger: ReactNode;
  onValueChange: (data: AdditionalFeesSurchargeRuleForm) => void;
};

export const AdditionalFeesSurchargeRuleDialog = ({
  defaultValues,
  trigger,
  onValueChange,
}: AdditionalFeesSurchargeRuleDialogProps) => {
  const [open, setOpen] = useState(false);

  const form = useForm<AdditionalFeesSurchargeRuleForm>({
    defaultValues: defaultValues,
    resolver: zodResolver(additionalFeesSurchargeRuleFormSchema),
  });

  useEffect(() => {
    if (open && defaultValues) {
      form.reset(defaultValues);
    } else if (!open) {
      form.reset();
    }
  }, [open, defaultValues, form]);

  const onSubmit = (data: AdditionalFeesSurchargeRuleForm) => {
    onValueChange(data);
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader className="flex flex-row justify-between">
          <DialogTitle>{defaultValues ? "Edit" : "New"} Additional Fees Surcharge Rule</DialogTitle>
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
            <div className="grid grid-cols-12 gap-4 col-span-2">
              <Label className="col-span-12 sm:col-span-4 sm:text-right text-base">
                Event
                <span className="text-red">*</span>
              </Label>
              <div className="col-span-12 sm:col-span-8 flex gap-4">
                <FormField
                  control={form.control}
                  name="event"
                  render={({ field }) => (
                    <FormItem className="flex-1 relative">
                      <FormControl>
                        <EventSelect
                          value={field.value}
                          onChange={(value) => {
                            field.onChange(value);
                            if (value?.name === "Birthday") {
                              form.setValue("minAge", 1);
                              form.setValue("maxAge", 2);
                            } else {
                              form.setValue("minAge", 0);
                              form.setValue("maxAge", 0);
                            }
                          }}
                        />
                      </FormControl>
                      <FormMessage className="absolute -bottom-6 text-xs sm:text-sm" />
                    </FormItem>
                  )}
                />
              </div>
            </div>
            {form.watch("event")?.name === "Birthday" && (
              <div className="grid grid-cols-12 gap-4 col-span-2">
                <Label className="col-span-12 sm:col-span-4 sm:text-right text-base">
                  Age of Birthday
                  <span className="text-red">*</span>
                </Label>
                <div className="col-span-12 sm:col-span-8 flex gap-4">
                  <FormField
                    control={form.control}
                    name="minAge"
                    render={({ field }) => (
                      <FormItem>
                        <div className="flex gap-4">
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
                    name="maxAge"
                    render={({ field }) => (
                      <FormItem>
                        <div className="flex gap-4">
                          <FormLabel>to</FormLabel>
                          <FormControl>
                            <NumberBox {...field} min={1} max={99999} />
                          </FormControl>
                        </div>
                        <FormMessage className="mt-3" />
                      </FormItem>
                    )}
                  />
                </div>
              </div>
            )}
            <div className="grid grid-cols-12 gap-4 col-span-2">
              <Label className="col-span-12 sm:col-span-4 sm:text-right text-base">
                Service
                <span className="text-red">*</span>
              </Label>

              <div className="col-span-12 sm:col-span-8 flex gap-4">
                <FormField
                  control={form.control}
                  name="service"
                  render={({ field }) => (
                    <FormItem className="flex-1 relative">
                      <FormControl>
                        <AdditionalFeeTypeSelect
                          value={field.value}
                          onChange={(value) => field.onChange(value)}
                        />
                      </FormControl>
                      <FormMessage className="absolute -bottom-6 text-xs sm:text-sm" />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="allowed"
                  render={({ field }) => (
                    <FormItem className="flex items-center gap-2">
                      <FormControl>
                        <Checkbox
                          id="allowed"
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                      <Label className="text-input-text-filled" htmlFor="allowed">
                        Allowed
                      </Label>
                    </FormItem>
                  )}
                />
              </div>
            </div>
            <div className="grid grid-cols-12 gap-4 col-span-2">
              <Label className="col-span-12 sm:col-span-4 sm:text-right text-base">
                Surcharge Model
                <span className="text-red">*</span>
              </Label>
              <div className="col-span-12 sm:col-span-8 flex gap-4">
                <FormField
                  control={form.control}
                  name="surchargeModel"
                  render={({ field }) => (
                    <FormItem className="flex-1 relative">
                      <FormControl>
                        <SurchargeModelSelect
                          value={field.value}
                          onChange={(value) => {
                            field.onChange(value);
                            form.setValue("amount", 0);
                          }}
                        />
                      </FormControl>
                      <FormMessage className="absolute -bottom-6 text-xs sm:text-sm" />
                    </FormItem>
                  )}
                />
              </div>
            </div>
            {form.watch("surchargeModel")?.value != "POA" && (
              <HorizontalFormField
                className="col-span-2"
                label="Amount"
                required={true}
                control={form.control}
                name="amount"
                render={({ field }) => (
                  <Input
                    className="appearance-textfield"
                    placeholder="100"
                    type="text"
                    inputMode="decimal"
                    start={
                      form.watch("surchargeModel")?.value === "New Flat Rate" ? (
                        <span className="text-input-text-filled">AUD</span>
                      ) : (
                        <span className="text-input-text-filled">%</span>
                      )
                    }
                    value={field.value ?? 0}
                    onChange={(event) => {
                      let value = event.target.value;
                      if (/^0\d/.test(value)) {
                        value = value.substring(1);
                      }
                      field.onChange(value === "" ? 0 : parseFloat(value));
                    }}
                  />
                )}
              />
            )}
            <div />
            <div />
          </FormGrid>
        </Form>

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="secondary">Cancel</Button>
          </DialogClose>
          <Button type="button" onClick={() => form.handleSubmit(onSubmit)()}>
            {defaultValues ? "Edit" : "Add"} Rule
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
