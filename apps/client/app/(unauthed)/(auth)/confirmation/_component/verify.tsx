import { api } from "@client/trpc/react";
import { Card, CardContent, CardHeader, CardTitle } from "@workspace/ui/components/card";
import { LoadingSpinner } from "@workspace/ui/components/loading-spinner";
import { useEffect, useMemo } from "react";

import ErrorCard from "../../_components/error-card";

type VerifyConfirmationProps = {
  token: string;
  onSuccess: () => void;
};

export default function VerifyConfirmation({ token, onSuccess }: VerifyConfirmationProps) {
  const { isError, isSuccess, error, isLoading } = api.auth.verifyToken.useQuery({ token });

  useEffect(() => {
    if (isSuccess) {
      onSuccess();
    }
  }, [isSuccess, onSuccess]);

  const errorTitle = useMemo(() => {
    if (!isError) {
      return "";
    }
    if (error!.message === "InvitationExpired") {
      return "Invitation Expired";
    } else if (error!.message === "InvitationInvalid") {
      return "Invalid Invitation";
    } else if (error!.message === "UserAlreadyConfirmed") {
      return "Email already verified";
    }
    return "Email Verification Failed";
  }, [error, isError]);

  const errorDescription = useMemo(() => {
    if (!isError) {
      return "";
    }
    if (error!.message === "InvitationExpired") {
      return "The invitation has expired. Please contact support to get a new invitation.";
    } else if (error!.message === "InvitationInvalid") {
      return "The invitation is invalid. Please contact support to get a new invitation.";
    }
    if (error!.message === "UserAlreadyConfirmed") {
      return "The email has already been verified. Please login to your account.";
    }
    return "Please contact administrator to get a new invitation.";
  }, [error, isError]);

  if (isError) {
    return <ErrorCard title={errorTitle} description={errorDescription} />;
  }

  if (isLoading) {
    return (
      <Card className="py-12">
        <CardHeader className="flex flex-col items-center gap-4 py-11">
          <CardTitle className="mt-4 text-center text-2xl font-normal text-black">
            Email Confirmation
          </CardTitle>
        </CardHeader>
        <CardContent className="flex w-full justify-center">
          <LoadingSpinner size="lg" />
        </CardContent>
      </Card>
    );
  }

  return null;
}
