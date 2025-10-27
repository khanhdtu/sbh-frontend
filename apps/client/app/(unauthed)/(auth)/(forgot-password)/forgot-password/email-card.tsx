import { forgotPasswordSchema } from "@client/server/api/schemas/auth";
import { ForgotPassword } from "@client/server/api/schemas/auth";
import { AUTH_ERROR_MESSAGE } from "@client/server/message/error/auth";
import { COMMON_ERROR_MESSAGE } from "@client/server/message/error/common";
import { api } from "@client/trpc/react";
import { zodResolver } from "@hookform/resolvers/zod";
import { LoadingButton } from "@workspace/ui/components/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@workspace/ui/components/form";
import { Input } from "@workspace/ui/components/input";
import { cn } from "@workspace/ui/lib/utils";
import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";

type EmailFormProps = {
  onSuccess: (email: string) => void;
};

function EmailForm({ onSuccess }: EmailFormProps) {
  const form = useForm<ForgotPassword>({
    defaultValues: {
      email: "",
    },
    resolver: zodResolver(forgotPasswordSchema),
    mode: "all",
  });

  const [error, setError] = useState<string | null>(null);

  const { mutate: forgotPassword, isPending: isCheckingEmail } =
    api.auth.forgotPassword.useMutation({
      onSuccess: () => {
        onSuccess(form.getValues("email"));
      },
      onError: (error) => {
        setError(error.message);
      },
    });

  return (
    <Form {...form}>
      <form
        className={cn("flex w-full flex-col gap-2")}
        onSubmit={form.handleSubmit((e) => {
          setError(null);
          forgotPassword(e);
        })}
      >
        <FormField
          control={form.control}
          name="email"
          render={({ field }) => (
            <FormItem>
              <FormControl>
                <Input
                  placeholder="Your email address"
                  aria-invalid={form.formState.errors.email !== undefined}
                  {...field}
                  disabled={isCheckingEmail}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {error && (
          <p className="text-input-error text-sm">
            {AUTH_ERROR_MESSAGE[error as keyof typeof AUTH_ERROR_MESSAGE] ||
              COMMON_ERROR_MESSAGE.ERROR}
          </p>
        )}

        <LoadingButton
          className="mt-7 w-full"
          isLoading={isCheckingEmail}
          type="submit"
          disabled={!form.formState.isValid}
        >
          Reset Password
        </LoadingButton>
      </form>
    </Form>
  );
}

type EmailCardProps = {
  onNext: (email: string) => void;
  onBack: () => void;
};

export default function EmailCard({ onNext, onBack }: EmailCardProps) {
  return (
    <Card className="py-12">
      <Link
        href="/login"
        className="bg-white-stroke ml-8 flex size-10 cursor-pointer items-center justify-center rounded-full text-black"
        onClick={onBack}
      >
        <ChevronLeft />
      </Link>
      <CardHeader className="gap-4">
        <CardTitle className="text-xl font-normal text-black">Forgot password</CardTitle>
        <CardDescription className="text-neutral-gray text-sm font-normal">
          Enter your email to reset the password.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <EmailForm
          onSuccess={(email) => {
            onNext(email);
          }}
        />
      </CardContent>
    </Card>
  );
}
