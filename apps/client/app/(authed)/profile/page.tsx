"use client";

import { useUser } from "@client/app/_hooks/session";
import { LoadingSpinner } from "@workspace/ui/components/loading-spinner";

import ProfileDetail from "./_components/form";

export default function ProfilePage() {
  const { user, isLoading } = useUser();

  return (
    <div className="flex h-full flex-col gap-7 mb-15">
      <div className="flex flex-1 flex-col items-center">
        <div className="w-full max-w-full sm:max-w-3xl lg:max-w-4xl">
          {isLoading ? (
            <div className="flex h-full items-center justify-center py-20">
              <LoadingSpinner />
            </div>
          ) : (
            <ProfileDetail
              profileData={{
                id: user?.id || 0,
                name: user?.name || "",
                email: user?.email || "",
                phone: user?.phone || "",
                gender: user?.gender || "",
                dateOfBirth: user?.dateOfBirth || "",
                homeAddress: user?.homeAddress || "",
                companyName: user?.companyName || "",
                avatarURL: user?.avatar?.url || "",
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
}
