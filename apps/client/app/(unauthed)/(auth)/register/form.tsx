"use client";

import { createClientSchema } from "@client/server/api/schemas/user";
import { AUTH_ERROR_MESSAGE } from "@client/server/message/error/auth";
import { COMMON_ERROR_MESSAGE } from "@client/server/message/error/common";
import { api } from "@client/trpc/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button, LoadingButton } from "@workspace/ui/components/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@workspace/ui/components/form";
import { Input } from "@workspace/ui/components/input";
import { PhoneInput } from "@workspace/ui/components/phone-input";
import { RadioGroup, RadioGroupItem } from "@workspace/ui/components/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select";
import { cn } from "@workspace/ui/lib/utils";
import { useRouter, useSearchParams } from "next/navigation";
import type { ComponentPropsWithRef } from "react";
import { type UseFormReturn, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

const formSchema = createClientSchema
  .omit({
    name: true,
    dateOfBirth: true,
  })
  .extend({
    firstName: z
      .string()
      .min(1, { message: "First name is required" })
      .max(50, { message: "First name must be less than 50 characters" })
      .regex(/^[A-Za-z\s\-&,.'\u00C0-\u017F]+$/, {
        message: "First name can only contain letters, spaces, and symbols (-, &, ,, ., ')",
      }),
    lastName: z
      .string()
      .min(1, { message: "Last name is required" })
      .max(50, { message: "Last name must be less than 50 characters" })
      .regex(/^[A-Za-z\s\-&,.'\u00C0-\u017F]+$/, {
        message: "Last name can only contain letters, spaces, and symbols (-, &, ,, ., ')",
      }),
    _dob: z.object({
      // 1-based
      day: z
        .number()
        .optional()
        .refine((val) => val !== undefined, {
          message: "Date of birth is required",
        }),
      // 1-based
      month: z.number(),
      // 1-based (epoch)
      year: z.number(),
    }),
  });

type FormSchema = z.TypeOf<typeof formSchema>;

export function RegisterForm({ className, ...props }: ComponentPropsWithRef<"form">) {
  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      role: 3,
      firstName: "",
      lastName: "",
      homeAddress: "",
      gender: "",
      phone: "",
      companyName: "",
      email: "",
    },
    mode: "all",
  });

  const query = useSearchParams();
  const callbackUrl = query.get("callbackUrl") ?? "/";
  const router = useRouter();
  const genderItems = [
    { label: "Female", value: "female" },
    { label: "Male", value: "male" },
  ];

  const { mutate, isPending } = api.user.createClient.useMutation({
    onSuccess: () => {
      toast.success("Account created successfully.");
      router.replace(callbackUrl);
    },
    onError: (error: { message: string }) => {
      switch (error.message) {
        case "EmailNotFound":
          form.setError("email", {
            message: AUTH_ERROR_MESSAGE.EmailNotFound,
          });
          break;
        // case "PasswordInvalid":
        // form.setError("password", {
        //   message: AUTH_ERROR_MESSAGE.PasswordInvalid,
        // });
        // break;
        case "UserForbidden":
          form.setError("root", {
            message: AUTH_ERROR_MESSAGE.UserForbidden,
          });
          break;
        case "UserNotConfirmed":
          form.setError("email", {
            message: AUTH_ERROR_MESSAGE.UserNotConfirmed,
          });
          break;
        default:
          form.setError("root", {
            message: COMMON_ERROR_MESSAGE.ERROR,
          });
      }
    },
  });

  function handleSubmit(values: FormSchema) {
    const name = mergeName(values.firstName, values.lastName);
    const dateOfBirth = mergeDob(values._dob);
    mutate({ ...values, name, dateOfBirth });
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(handleSubmit)}
        className={cn("flex w-full max-w-[863px] flex-col gap-10 rounded-2xl bg-white", className)}
        {...props}
      >
        {/* Information */}
        <div className={cn("flex flex-col gap-4", className)}>
          <div className="flex items-start gap-4">
            <FormField
              control={form.control}
              name="firstName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel required>Full name</FormLabel>
                  <FormControl>
                    <Input placeholder="First Name" {...field} />
                  </FormControl>
                  <FormMessage className="text-xs sm:text-sm" />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="lastName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-transparent">Last Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Last Name" {...field} />
                  </FormControl>
                  <FormMessage className="text-xs sm:text-sm" />
                </FormItem>
              )}
            />
          </div>

          <FormField
            control={form.control}
            name="gender"
            render={({ field }) => (
              <FormItem>
                <FormLabel required>Gender</FormLabel>
                <FormControl>
                  <RadioGroup
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                    className="flex gap-4"
                  >
                    {genderItems.map((gender) => (
                      <FormItem
                        className="flex flex-1 justify-between rounded-md border border-white-stroke px-4 py-2"
                        key={gender.value}
                      >
                        <FormLabel className="flex-1">{gender.label}</FormLabel>
                        <FormControl>
                          <RadioGroupItem value={gender.value} />
                        </FormControl>
                      </FormItem>
                    ))}
                  </RadioGroup>
                </FormControl>
                <FormMessage className="text-xs sm:text-sm" />
              </FormItem>
            )}
          />

          <DobRow form={form} />

          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel required>Email Address</FormLabel>
                <FormControl>
                  <Input id="email" placeholder="Enter your email address" {...field} />
                </FormControl>
                <FormMessage className="text-xs sm:text-sm" />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="phone"
            render={({ field }) => (
              <FormItem>
                <FormLabel required>Contact Number</FormLabel>
                <FormControl>
                  <PhoneInput placeholder="Enter contact number" {...field} international={false} />
                </FormControl>
                <FormMessage className="text-xs sm:text-sm" />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="homeAddress"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Home Address</FormLabel>
                <FormControl>
                  <Input id="homeAddress" placeholder="Enter your home address" {...field} />
                </FormControl>
                <FormMessage className="text-xs sm:text-sm" />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="companyName"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Company Name</FormLabel>
                <FormControl>
                  <Input id="companyName" placeholder="Enter your company name" {...field} />
                </FormControl>
                <FormMessage className="text-xs sm:text-sm" />
              </FormItem>
            )}
          />

          <div className="flex justify-end gap-2 py-3">
            <Button variant="secondary" type="button" onClick={() => router.push("/login")}>
              Cancel
            </Button>

            <LoadingButton type="submit" isLoading={isPending}>
              Register
            </LoadingButton>
          </div>
        </div>
      </form>
    </Form>
  );
}

const months = [
  { label: "January", value: 1 },
  { label: "February", value: 2 },
  { label: "March", value: 3 },
  { label: "April", value: 4 },
  { label: "May", value: 5 },
  { label: "June", value: 6 },
  { label: "July", value: 7 },
  { label: "August", value: 8 },
  { label: "September", value: 9 },
  { label: "October", value: 10 },
  { label: "November", value: 11 },
  { label: "December", value: 12 },
];
function DobRow({ form }: { form: UseFormReturn<FormSchema> }) {
  // default value is undefined.
  // onChange clearing will set individual keys to undefined
  // therefore we need explicit unsafe cast
  const dobValues = form.watch("_dob") as Partial<FormSchema["_dob"]> | undefined;

  function dayValidator(d: number, m: number, y: number): boolean {
    const monthsWith31 = [1, 3, 5, 7, 8, 10, 12];
    const monthsWith30 = [4, 6, 9, 11];
    if (monthsWith31.includes(m)) return d > 0 && d <= 31;
    if (monthsWith30.includes(m)) return d > 0 && d <= 30;
    // 2 needs handling with year
    if (m === 2) {
      if (y % 4 === 0) return d > 0 && d <= 29;
      return d > 0 && d <= 28;
    }
    return false;
  }

  return (
    <div className="grid grid-cols-3 items-start gap-4">
      <FormField
        control={form.control}
        name="_dob.day"
        render={({ field }) => (
          <FormItem>
            <FormLabel required>Date of Birth</FormLabel>
            <Select
              value={field?.value?.toString()}
              onValueChange={(e) => field.onChange(Number(e))}
            >
              <FormControl>
                <SelectTrigger>
                  <SelectValue placeholder="Day" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                {[...Array(31).keys()]
                  .map((i) => i + 1)
                  .map((day) => (
                    <SelectItem
                      disabled={!dayValidator(day, dobValues?.month ?? -1, dobValues?.year ?? -1)}
                      value={day.toString()}
                      key={day.toString()}
                    >
                      {day}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
            <FormMessage className="text-xs sm:text-sm" />
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="_dob.month"
        render={({ field }) => (
          <FormItem>
            <FormLabel className="text-transparent">Date of Birth</FormLabel>
            <Select
              defaultValue={field?.value?.toString()}
              onValueChange={(e) => {
                const nextMonth = Number(e);
                field.onChange(nextMonth);
                if (
                  dobValues?.day &&
                  dobValues?.year &&
                  !dayValidator(dobValues.day, nextMonth, dobValues.year)
                ) {
                  form.setValue("_dob.day", -1);
                }
              }}
            >
              <FormControl>
                <SelectTrigger>
                  <SelectValue placeholder="Month" />
                </SelectTrigger>
              </FormControl>
              <SelectContent>
                {months.map((month) => (
                  <SelectItem key={month.value.toString()} value={month.value.toString()}>
                    {month.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormItem>
        )}
      />

      <FormField
        control={form.control}
        name="_dob.year"
        render={({ field }) => (
          <FormItem>
            <FormLabel className="text-transparent">Date of Birth</FormLabel>
            <Select
              value={field?.value?.toString()}
              onValueChange={(e) => {
                const nextYear = Number(e);
                field.onChange(nextYear);
                if (
                  dobValues?.day &&
                  dobValues?.month &&
                  !dayValidator(dobValues.day, dobValues.month, nextYear)
                ) {
                  form.setValue("_dob.day", -1);
                }
              }}
            >
              <FormControl>
                <SelectTrigger>
                  <SelectValue placeholder="Year" />
                </SelectTrigger>
              </FormControl>

              <SelectContent>
                {[...Array(100).keys()]
                  .map((i) => i + (new Date().getFullYear() - 100) + 1)
                  .map((year) => (
                    <SelectItem value={year.toString()} key={year}>
                      {year}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
          </FormItem>
        )}
      />
    </div>
  );
}

function mergeName(firstName: string, lastName: string): string {
  return `${firstName} ${lastName}`;
}

function mergeDob(dob: Record<"day" | "month" | "year", number>): string {
  const { day, month, year } = dob;
  // same format as `date-fns/format`
  return `${year}-${month.toString().padStart(2, "0")}-${day.toString().padStart(2, "0")}`;
}
