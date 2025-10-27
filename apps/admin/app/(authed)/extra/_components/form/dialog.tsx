import {
  ExtraEventSurchargeRuleForm,
  extraEventSurchargeRuleFormSchema,
} from "@admin/server/api/schemas/extra/extra-surcharge-rule";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@workspace/ui/components/button";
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
  FormMessage,
  HorizontalFormField,
} from "@workspace/ui/components/form";
import { FormGrid } from "@workspace/ui/components/form-layout";
import { Input } from "@workspace/ui/components/input";
import { Label } from "@workspace/ui/components/label";
import { XIcon } from "lucide-react";
import { ReactNode, useEffect, useState } from "react";
import { useForm } from "react-hook-form";

import { EventSelect, SurchargeModelSelect } from "../select";

type ExtraEventSurchargeRuleDialogProps = {
  defaultValues?: ExtraEventSurchargeRuleForm;
  trigger: ReactNode;
  onValueChange: (data: ExtraEventSurchargeRuleForm) => void;
};

export const ExtraSurchargeRuleDialog = ({
  defaultValues,
  trigger,
  onValueChange,
}: ExtraEventSurchargeRuleDialogProps) => {
  const [open, setOpen] = useState(false);

  const form = useForm<ExtraEventSurchargeRuleForm>({
    defaultValues: defaultValues,
    resolver: zodResolver(extraEventSurchargeRuleFormSchema),
  });

  useEffect(() => {
    if (open && defaultValues) {
      form.reset(defaultValues);
    } else if (!open) {
      form.reset();
    }
  }, [open, defaultValues, form]);

  const onSubmit = (data: ExtraEventSurchargeRuleForm) => {
    onValueChange(data);
    setOpen(false);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader className="flex flex-row justify-between">
          <DialogTitle>{defaultValues ? "Edit" : "New"} Extra Event Surcharge Rule</DialogTitle>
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
              <HorizontalFormField
                label="Event"
                control={form.control}
                name="event"
                render={({ field }) => (
                  <EventSelect
                    value={field.value}
                    onChange={(value) => {
                      field.onChange(value);
                    }}
                  />
                )}
              />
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
                    placeholder="100"
                    {...field}
                    type="number"
                    start={
                      form.watch("surchargeModel")?.value === "New Flat Rate" ? (
                        <span className="text-input-text-filled">AUD</span>
                      ) : (
                        <span className="text-input-text-filled">%</span>
                      )
                    }
                    onChange={(e) => {
                      const value = e.target.value;
                      if (/^\d{1,10}(\.\d{1,2})?$/.test(value) || value === "") {
                        const numValue = value === "" ? 0 : Number(value);
                        form.setValue("amount", numValue);
                      }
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
