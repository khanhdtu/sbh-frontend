"use client";

import { Login, loginSchema } from "@client/server/api/schemas/auth";
import { AUTH_ERROR_MESSAGE } from "@client/server/message/error/auth";
import { COMMON_ERROR_MESSAGE } from "@client/server/message/error/common";
import { api } from "@client/trpc/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { LoadingButton } from "@workspace/ui/components/button";
import { Checkbox } from "@workspace/ui/components/checkbox";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@workspace/ui/components/form";
import { Input } from "@workspace/ui/components/input";
import { cn } from "@workspace/ui/lib/utils";
import { Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";

export function LoginForm() {
  const [showPassword, setShowPassword] = useState(false);

  const form = useForm<Login>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
      rememberMe: true,
    },
    mode: "all",
  });

  const query = useSearchParams();
  const callbackUrl = query.get("callbackUrl") ?? "/";
  const router = useRouter();

  const { mutate: login, isPending } = api.auth.login.useMutation({
    onSuccess: () => {
      router.replace(callbackUrl);
    },
    onError: (error: { message: string }) => {
      switch (error.message) {
        case "EmailNotFound":
          form.setError("email", {
            message: AUTH_ERROR_MESSAGE.EmailNotFound,
          });
          break;
        case "PasswordInvalid":
          form.setError("password", {
            message: AUTH_ERROR_MESSAGE.PasswordInvalid,
          });
          break;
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

  return (
    <Form {...form}>
      <form
        className={cn("flex w-full flex-col gap-2")}
        onSubmit={form.handleSubmit((e) => {
          login(e);
        })}
      >
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormControl>
                <Input placeholder="Your email address" disabled={isPending} {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="password"
          render={({ field }) => (
            <FormItem>
              <FormControl>
                <div className="relative">
                  <Input
                    className="pr-10"
                    placeholder="Password"
                    type={showPassword ? "text" : "password"}
                    aria-invalid={form.formState.errors.password !== undefined}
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

        <div className="flex flex-col-reverse md:flex-row items-start md:items-center justify-between gap-8 md:gap-2 py-2">
          <FormField
            control={form.control}
            name="rememberMe"
            render={({ field }) => (
              <FormItem className="flex items-center gap-2">
                <FormControl>
                  <Checkbox
                    checked={field.value}
                    onCheckedChange={field.onChange}
                    className="h-5 w-5"
                    disabled={isPending}
                  />
                </FormControl>
                <FormLabel className="text-input-text-filled text-base font-normal">
                  Remember me
                </FormLabel>
                <FormMessage />
              </FormItem>
            )}
          />
          <Link href="/forgot-password" className="cursor-pointer underline">
            <span className="text-base font-normal text-black">Forgot your password?</span>
          </Link>
        </div>

        {form.formState.errors.root?.message && (
          <FormMessage>{form.formState.errors.root.message}</FormMessage>
        )}

        <LoadingButton
          className="mt-7 w-full"
          isLoading={isPending}
          type="submit"
          disabled={!form.formState.isValid}
        >
          Login
        </LoadingButton>
      </form>
    </Form>
  );
}
