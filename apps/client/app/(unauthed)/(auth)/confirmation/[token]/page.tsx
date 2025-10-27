"use client";

import { useParams, useRouter } from "next/navigation";
import { useState } from "react";

import SuccessCard from "../../_components/success-card";
import ChangePasswordCard from "../_component/change-password-card";
import VerifyConfirmation from "../_component/verify";

export default function ConfirmationPage() {
  const { token } = useParams<{ token: string }>();

  const [step, setStep] = useState<"verify" | "change-password" | "success">("verify");

  const router = useRouter();

  if (step === "verify") {
    return <VerifyConfirmation token={token} onSuccess={() => setStep("change-password")} />;
  }

  if (step === "change-password") {
    return <ChangePasswordCard token={token} onSuccess={() => setStep("success")} />;
  }

  if (step === "success") {
    return (
      <SuccessCard
        title="Password Updated!"
        description="Your password has been changed successfully."
        subDescription="Use your new password to log in"
        onClickLogin={() => router.replace("/login")}
      />
    );
  }

  return null;
}
