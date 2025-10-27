"use client";

import { env } from "@client/env";
import { api } from "@client/trpc/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { TRPCError } from "@trpc/server";
import { Button } from "@workspace/ui/components/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@workspace/ui/components/form";
import { Input } from "@workspace/ui/components/input";
import { Textarea } from "@workspace/ui/components/textarea";
import { cn } from "@workspace/ui/lib/utils";
import type { ComponentPropsWithRef } from "react";
import { useRef } from "react";
import ReCAPTCHA from "react-google-recaptcha";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

const formSchema = z.object({
  clientName: z
    .string()
    .trim()
    .min(1, { message: "Name is required" })
    .max(100, { message: "Name must be less than 100 characters" })
    .refine((val) => /^[A-Za-z' -]+$/.test(val), {
      message: "Name must only contain letters, spaces, hyphens (-), and apostrophes (')",
    }),
  email: z
    .string()
    .trim()
    .email({ message: "Invalid email address" })
    .min(1, { message: "Email is required" })
    .max(255, { message: "Email must be less than 255 characters" }),
  phone: z
    .string()
    .trim()
    .min(1, { message: "Phone is required" })
    .refine((val) => /^[0-9]+$/.test(val), { message: "Phone must be a number" })
    .refine((val) => val.length <= 15, {
      message: "Phone must be at most 15 digits",
    }),
  subject: z
    .string()
    .trim()
    .min(1, { message: "Subject is required" })
    .max(255, { message: "Subject must be less than 255 characters" }),
  message: z
    .string()
    .trim()
    .min(1, { message: "Message is required" })
    .max(1000, { message: "Message must be less than 1000 characters" }),
  recaptchaToken: z.string().min(1, { message: "Please complete the reCAPTCHA verification" }),
});
type ContactFormSchema = z.infer<typeof formSchema>;

export function ContactForm({ className, ...props }: ComponentPropsWithRef<"form">) {
  const recaptchaRef = useRef<ReCAPTCHA | null>(null);

  const form = useForm<ContactFormSchema>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      clientName: "",
      email: "",
      message: "",
      phone: "",
      subject: "",
      recaptchaToken: "",
    },
    mode: "all",
  });

  const { mutate: createClientContact } = api.clientContact.create.useMutation({
    onSuccess: () => {
      toast.success("Your information has been sent successfully");
      form.reset(undefined);
      recaptchaRef.current?.reset();
    },
    onError: (error) => {
      if (error instanceof TRPCError) {
        if (error.code === "BAD_REQUEST") {
          form.setError("recaptchaToken", { message: error.message });
        }
      } else {
        toast.error("Failed to send your information");
      }
    },
    onSettled: () => {
      form.reset({});
      recaptchaRef.current?.reset();
    },
  });

  const handleRecaptchaVerify = (token: string | null) => {
    if (token) {
      form.setValue("recaptchaToken", token);
      form.clearErrors("recaptchaToken");
    } else {
      form.setValue("recaptchaToken", "");
    }
  };

  const handleRecaptchaExpired = () => {
    form.setValue("recaptchaToken", "");
  };

  const handleRecaptchaError = () => {
    form.setValue("recaptchaToken", "");
    form.setError("recaptchaToken", {
      message: "reCAPTCHA verification failed. Please try again.",
    });
  };

  function onSubmit(values: ContactFormSchema) {
    createClientContact(values);
  }

  return (
    <Form {...form}>
      <form
        className={cn(className, "flex flex-col gap-8 rounded-2xl bg-white p-8 shadow-lg")}
        onSubmit={form.handleSubmit(onSubmit)}
        {...props}
      >
        <h3 className="text-input-text-red text-xl">Contact us</h3>

        <FormField
          control={form.control}
          name="clientName"
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                Name <span className="text-input-text-red">*</span>
              </FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                Email <span className="text-input-text-red">*</span>
              </FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="phone"
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                Phone <span className="text-input-text-red">*</span>
              </FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="subject"
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                Subject <span className="text-input-text-red">*</span>
              </FormLabel>
              <FormControl>
                <Input {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="message"
          render={({ field }) => (
            <FormItem>
              <FormLabel>
                Message <span className="text-input-text-red">*</span>
              </FormLabel>
              <FormControl>
                <Textarea className="min-h-[200px]" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {/* Verify captcha to submit form */}
        <div className="flex flex-col gap-2 items-start">
          <ReCAPTCHA
            ref={recaptchaRef}
            sitekey={env.NEXT_PUBLIC_RECAPTCHA_SITE_KEY}
            onChange={handleRecaptchaVerify}
            onExpired={handleRecaptchaExpired}
            onErrored={handleRecaptchaError}
            theme="light"
            className="flex justify-center flex-start"
          />
          {form.formState.errors.recaptchaToken && (
            <p className="text-sm text-input-error">
              {form.formState.errors.recaptchaToken.message}
            </p>
          )}
        </div>

        <Button className="w-fit" type="submit">
          Submit
        </Button>
      </form>
    </Form>
  );
}
