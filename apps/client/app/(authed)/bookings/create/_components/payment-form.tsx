"use client";

import { FormHeader } from "@client/app/_components/form-header";
import { withActivatedForm } from "@client/app/_hoc/withActivatedForm";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button, LoadingButton } from "@workspace/ui/components/button";
import { HorizontalFormField } from "@workspace/ui/components/form";
import { Input } from "@workspace/ui/components/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select";
import { cn } from "@workspace/ui/lib/utils";
import { CreditCard, Link } from "lucide-react";
import { ComponentType, HTMLAttributes, forwardRef } from "react";
import { Form, useForm } from "react-hook-form";
import { z } from "zod";

export const paymentSchema = z.object({
  id: z.number(),
  paymentMethod: z.enum(["CARD", "EFT", "EFT_OTHER"]).default("CARD"),
  paymentOption: z.enum(["full", "deposit"]).default("full"),
  cardNumber: z.string().optional(),
  cardHolderName: z.string().min(1, "Card holder name is required"),
  expiryDate: z.string().min(1, "Expiry date is required"),
  cvv: z.string().min(1, "CVV is required"),
});
export type Payment = z.infer<typeof paymentSchema>;

type Props = HTMLAttributes<HTMLFormElement> & {
  mode: "create";
};

const PaymentFormComponent = forwardRef<HTMLFormElement, Props>(function PaymentForm(
  { mode, ...props },
  ref
) {
  // const router = useRouter();
  // const utils = api.useUtils();

  const form = useForm<Payment>({
    resolver: zodResolver(paymentSchema),
    reValidateMode: "onChange",
    defaultValues: {
      paymentMethod: "CARD",
      paymentOption: "full",
    },
  });

  const onSubmit = (values: Payment) => {
    console.log("Payment form submitted:", values);
    // TODO: Implement payment submission
  };

  return (
    <Form {...form}>
      <form
        className={cn("flex flex-col gap-10")}
        onSubmit={form.handleSubmit(onSubmit)}
        ref={ref}
        {...props}
      >
        <FormHeader title="Payment Information" icon={<CreditCard />} />
        <div className="grid-form">
          <HorizontalFormField
            label="Payment Method"
            required={true}
            control={form.control}
            name="paymentMethod"
            render={({ field }) => (
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <SelectTrigger>
                  <SelectValue placeholder="Select payment method" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="CARD">Credit/Debit Card</SelectItem>
                  <SelectItem value="EFT">Electronic Funds Transfer</SelectItem>
                  <SelectItem value="EFT_OTHER">Other EFT</SelectItem>
                </SelectContent>
              </Select>
            )}
          />
          <HorizontalFormField
            label="Payment Option"
            required={true}
            control={form.control}
            name="paymentOption"
            render={({ field }) => (
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <SelectTrigger>
                  <SelectValue placeholder="Select payment option" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="full">Full Payment</SelectItem>
                  <SelectItem value="deposit">Deposit Only</SelectItem>
                </SelectContent>
              </Select>
            )}
          />
          {form.watch("paymentMethod") === "CARD" && (
            <>
              <HorizontalFormField
                label="Card Number"
                required={false}
                control={form.control}
                name="cardNumber"
                render={({ field }) => <Input placeholder="1234 5678 9012 3456" {...field} />}
              />
              <HorizontalFormField
                label="Card Holder Name"
                required={true}
                control={form.control}
                name="cardHolderName"
                render={({ field }) => <Input placeholder="John Doe" {...field} />}
              />
              <HorizontalFormField
                label="Expiry Date"
                required={true}
                control={form.control}
                name="expiryDate"
                render={({ field }) => <Input placeholder="MM/YY" {...field} />}
              />
              <HorizontalFormField
                label="CVV"
                required={true}
                control={form.control}
                name="cvv"
                render={({ field }) => <Input placeholder="123" maxLength={4} {...field} />}
              />
            </>
          )}
        </div>
        <div className="flex justify-between gap-2">
          <Link href="/bookings">
            <Button variant="secondary" type="button">
              Cancel
            </Button>
          </Link>
          <LoadingButton type="submit">
            {mode === "create" ? "Submit Payment" : "Update Payment"}
          </LoadingButton>
        </div>
      </form>
    </Form>
  );
});

export const PaymentForm = withActivatedForm(PaymentFormComponent) as ComponentType<
  Omit<Props, "isActivated">
>;
