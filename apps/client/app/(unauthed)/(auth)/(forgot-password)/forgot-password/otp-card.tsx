import { VerifyOTP, verifyOTPSchema } from "@client/server/api/schemas/auth";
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
import { FormControl, FormMessage } from "@workspace/ui/components/form";
import { Form, FormField, FormItem } from "@workspace/ui/components/form";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@workspace/ui/components/input-otp";
import { ChevronLeft } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

type OtpFormProps = {
  onSuccess: (otp: string) => void;
  email: string;
  isResendingEmail: boolean;
};

function OtpForm({ onSuccess, email, isResendingEmail }: OtpFormProps) {
  const form = useForm<VerifyOTP>({
    defaultValues: {
      otp: "",
      email,
    },
    resolver: zodResolver(verifyOTPSchema),
    mode: "all",
  });

  const { mutate: verifyOTP, isPending } = api.auth.verifyOTP.useMutation({
    onSuccess: () => {
      onSuccess(form.getValues("otp"));
    },
    onError: (error) => {
      if (AUTH_ERROR_MESSAGE[error.message as keyof typeof AUTH_ERROR_MESSAGE]) {
        form.setError("otp", {
          message: AUTH_ERROR_MESSAGE[error.message as keyof typeof AUTH_ERROR_MESSAGE],
        });
      } else {
        form.setError("otp", { message: COMMON_ERROR_MESSAGE.ERROR });
      }
    },
  });

  const onSubmit = (data: VerifyOTP) => {
    verifyOTP(data);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <FormField
          control={form.control}
          name="otp"
          render={({ field }) => (
            <FormItem>
              <FormControl>
                <InputOTP maxLength={6} autoFocus {...field} disabled={isResendingEmail}>
                  <InputOTPGroup className="h-13 flex w-full items-center justify-between">
                    <InputOTPSlot index={0} className="aspect-square w-12" />
                    <InputOTPSlot index={1} className="aspect-square w-12" />
                    <InputOTPSlot index={2} className="aspect-square w-12" />
                    <InputOTPSlot index={3} className="aspect-square w-12" />
                    <InputOTPSlot index={4} className="aspect-square w-12" />
                    <InputOTPSlot index={5} className="aspect-square w-12" />
                  </InputOTPGroup>
                </InputOTP>
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <LoadingButton
          type="submit"
          disabled={!form.formState.isValid}
          isLoading={isPending || isResendingEmail}
          className="mt-10 w-full"
        >
          Verify Code
        </LoadingButton>
      </form>
    </Form>
  );
}

type OtpCardProps = {
  onNext: (email: string, otp: string) => void;
  onBack: () => void;
  email: string;
};

export default function OtpCard({ onNext, onBack, email }: OtpCardProps) {
  const [isResendingEmail, setIsResendingEmail] = useState(false);

  const { mutate: resendOTP } = api.auth.forgotPassword.useMutation({
    onSuccess: () => {
      toast.success("Email sent");
      setIsResendingEmail(false);
    },
    onError: () => {
      toast.error(COMMON_ERROR_MESSAGE.ERROR);
      setIsResendingEmail(false);
    },
  });

  const resendEmail = () => {
    setIsResendingEmail(true);
    resendOTP({ email });
  };

  const censoredEmail = email.replace(/^(.)[^@]*(.)(?=@)/, "$1*****$2");

  return (
    <Card className="py-12">
      <div
        className="bg-white-stroke ml-8 flex size-10 cursor-pointer items-center justify-center rounded-full text-black"
        onClick={onBack}
      >
        <ChevronLeft />
      </div>
      <CardHeader className="gap-4">
        <CardTitle className="text-xl font-normal text-black">Check your email</CardTitle>
        <CardDescription className="text-neutral-gray text-sm font-normal">
          We&apos;ve sent a code to <span className="font-semibold">{censoredEmail}</span>. Enter 6
          digit code to confirm your account.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-10">
        <OtpForm
          onSuccess={(otp) => onNext(email, otp)}
          email={email}
          isResendingEmail={isResendingEmail}
        />
        <div className="flex items-center justify-center">
          <p className="text-neutral-gray font-inter text-gray text-base">
            Haven&apos;t got the email yet?{" "}
            <span
              className="text-red font-inter cursor-pointer font-semibold underline"
              onClick={resendEmail}
            >
              Resend email
            </span>
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
