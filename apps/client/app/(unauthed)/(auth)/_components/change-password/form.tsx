"use client";

import { passwordSchema } from "@client/server/api/schemas/auth";
import { zodResolver } from "@hookform/resolvers/zod";
import { LoadingButton } from "@workspace/ui/components/button";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@workspace/ui/components/form";
import { Input } from "@workspace/ui/components/input";
import { cn } from "@workspace/ui/lib/utils";
import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

export const newPasswordSchema = z
  .object({
    password: passwordSchema.optional(),
    newPassword: passwordSchema,
    newPasswordConfirmation: passwordSchema,
  })
  .refine((data) => data.newPassword === data.newPasswordConfirmation, {
    message: "Passwords do not match",
    path: ["newPasswordConfirmation"],
  })
  .refine(
    (data) => {
      if (data.password) {
        return data.password !== data.newPassword;
      }
      return true;
    },
    {
      message: "New password must be different from current password",
      path: ["newPassword"],
    }
  );

export type NewPassword = z.infer<typeof newPasswordSchema>;

type ChangePasswordFormProps = {
  password?: string;
  onSubmit: (data: { newPassword: string; newPasswordConfirmation: string }) => void;
  isPending: boolean;
  error?: string;
};

export function ChangePasswordForm({
  onSubmit,
  isPending,
  password,
  error,
}: ChangePasswordFormProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [showPasswordConfirmation, setShowPasswordConfirmation] = useState(false);

  const form = useForm<NewPassword>({
    resolver: zodResolver(newPasswordSchema),
    defaultValues: {
      password,
    },
    mode: "all",
  });

  return (
    <Form {...form}>
      <form className={cn("flex w-full flex-col gap-2")} onSubmit={form.handleSubmit(onSubmit)}>
        <FormField
          control={form.control}
          name="newPassword"
          render={({ field }) => (
            <FormItem>
              <FormControl>
                <div className="relative">
                  <Input
                    className="pr-10"
                    placeholder="New Password"
                    type={showPassword ? "text" : "password"}
                    aria-invalid={form.formState.errors.newPassword !== undefined}
                    disabled={isPending}
                    {...field}
                  />
                  <span
                    className="absolute right-0 top-0 flex h-full cursor-pointer items-center justify-center px-3 py-2 hover:bg-transparent"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? (
                      <EyeOff className="text-input-icon-default h-4 w-4" />
                    ) : (
                      <Eye className="text-input-icon-default h-4 w-4" />
                    )}
                    <span className="sr-only">
                      {showPassword ? "Hide password" : "Show password"}
                    </span>
                  </span>
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="newPasswordConfirmation"
          render={({ field }) => (
            <FormItem>
              <FormControl>
                <div className="relative">
                  <Input
                    className="pr-10"
                    placeholder="Re-enter Password"
                    type={showPasswordConfirmation ? "text" : "password"}
                    aria-invalid={form.formState.errors.newPasswordConfirmation !== undefined}
                    disabled={isPending}
                    {...field}
                  />
                  <span
                    className="absolute right-0 top-0 flex h-full cursor-pointer items-center justify-center px-3 py-2 hover:bg-transparent"
                    onClick={() => setShowPasswordConfirmation(!showPasswordConfirmation)}
                  >
                    {showPasswordConfirmation ? (
                      <EyeOff className="text-input-icon-default h-4 w-4" />
                    ) : (
                      <Eye className="text-input-icon-default h-4 w-4" />
                    )}
                    <span className="sr-only">
                      {showPasswordConfirmation ? "Hide password" : "Show password"}
                    </span>
                  </span>
                </div>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {error && <FormMessage>{error}</FormMessage>}

        <LoadingButton
          className="mt-7 w-full"
          isLoading={isPending}
          type="submit"
          disabled={!form.formState.isValid}
        >
          Update Password
        </LoadingButton>
      </form>
    </Form>
  );
}
