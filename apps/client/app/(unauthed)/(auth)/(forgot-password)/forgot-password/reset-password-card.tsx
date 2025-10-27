import { AUTH_ERROR_MESSAGE } from "@client/server/message/error/auth";
import { COMMON_ERROR_MESSAGE } from "@client/server/message/error/common";
import { api } from "@client/trpc/react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card";
import { ChevronLeft } from "lucide-react";
import Link from "next/link";

import { ChangePasswordForm } from "../../_components/change-password/form";

type ResetPasswordCardProps = {
  email: string;
  otp: string;
  onBack: () => void;
  onSuccess: () => void;
};

export default function ChangePasswordCard({
  email,
  otp,
  onBack,
  onSuccess,
}: ResetPasswordCardProps) {
  const {
    mutate: newPasswordByOTP,
    isPending,
    error,
  } = api.auth.resetPassword.useMutation({
    onSuccess: () => {
      onSuccess();
    },
  });

  const onSubmit = (data: { newPassword: string; newPasswordConfirmation: string }) => {
    newPasswordByOTP({
      email,
      otp,
      password: data.newPassword,
      passwordConfirmation: data.newPasswordConfirmation,
    });
  };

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
        <CardTitle className="text-xl font-normal text-black">Set a new password</CardTitle>
        <CardDescription className="text-neutral-gray text-sm font-normal">
          Create a new password.
        </CardDescription>
        <CardDescription className="text-neutral-gray text-sm font-normal">
          Ensure it differs from previous ones for security.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ChangePasswordForm
          onSubmit={onSubmit}
          isPending={isPending}
          error={
            error
              ? AUTH_ERROR_MESSAGE[error.message as keyof typeof AUTH_ERROR_MESSAGE] ||
                COMMON_ERROR_MESSAGE.ERROR
              : undefined
          }
        />
      </CardContent>
    </Card>
  );
}
