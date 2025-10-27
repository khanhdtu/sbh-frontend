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

import { ChangePasswordForm } from "../../_components/change-password/form";

type ChangePasswordCardProps = {
  onSuccess: () => void;
  token: string;
};

export default function ChangePasswordCard({ onSuccess, token }: ChangePasswordCardProps) {
  const {
    mutate: changePassword,
    isPending,
    error,
  } = api.auth.confirmEmail.useMutation({
    onSuccess: () => {
      onSuccess();
    },
  });

  const onSubmit = (data: { newPassword: string; newPasswordConfirmation: string }) => {
    changePassword({
      password: data.newPassword,
      passwordConfirmation: data.newPasswordConfirmation,
      token,
    });
  };

  return (
    <Card className="py-12">
      <CardHeader className="gap-4">
        <CardTitle className="text-xl font-normal text-black">Update your password</CardTitle>
        <CardDescription className="text-neutral-gray text-base font-normal">
          You are required to update your password because this is the first time you sign in.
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
