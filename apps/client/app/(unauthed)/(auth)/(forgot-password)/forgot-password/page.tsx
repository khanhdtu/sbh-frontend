"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import SuccessCard from "../../_components/success-card";
import EmailCard from "./email-card";
import OtpCard from "./otp-card";
import ResetPasswordCard from "./reset-password-card";

export default function ForgotPasswordPage() {
  const [step, setStep] = useState<"request" | "otp" | "new-password" | "success">("request");
  const [email, setEmail] = useState<string | undefined>();
  const [otp, setOtp] = useState<string | undefined>();
  const router = useRouter();

  const renderContent = () => {
    switch (step) {
      case "request":
        return (
          <EmailCard
            onNext={(email) => {
              setEmail(email);
              setStep("otp");
            }}
            onBack={() => setEmail(undefined)}
          />
        );
      case "otp":
        return (
          email && (
            <OtpCard
              onNext={(email, otp) => {
                setEmail(email);
                setOtp(otp);
                setStep("new-password");
              }}
              onBack={() => setStep("request")}
              email={email}
            />
          )
        );
      case "new-password":
        return (
          email &&
          otp && (
            <ResetPasswordCard
              onBack={() => setStep("otp")}
              email={email}
              otp={otp}
              onSuccess={() => setStep("success")}
            />
          )
        );
      case "success":
        return (
          <SuccessCard
            title="Password Updated!"
            description="Your password has been changed successfully."
            subDescription="Use your new password to log in"
            onClickLogin={() => router.push("/login")}
          />
        );
    }
  };
  return renderContent();
}
