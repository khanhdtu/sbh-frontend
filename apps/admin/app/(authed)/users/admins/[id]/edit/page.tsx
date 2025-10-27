"use client";

import PageTitle from "@admin/app/(authed)/_components/page/title";
import Forbidden from "@admin/app/_components/forbidden";
import PermissionGuard from "@admin/app/_guard/permission";
import { useFormNavigationGuard } from "@admin/app/_hooks/use-form-navigation-guard";
import { useUnsavedChanges } from "@admin/app/_store/unsaved-changes";
import { api } from "@admin/trpc/react";
import { Card, CardContent } from "@workspace/ui/components/card";
import { LoadingSpinner } from "@workspace/ui/components/loading-spinner";
import { useParams } from "next/navigation";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { toast } from "sonner";

import { AdminDetailForm } from "../../_components/form";
import { updatePermission } from "../../permission";

function AdminEditPageContent() {
  const { id } = useParams();
  const router = useRouter();

  const { data, isLoading, error } = api.admin.getById.useQuery({
    id: Number(id),
  });

  useEffect(() => {
    if (error) {
      toast.error("Failed to load admin user");
      router.replace("/users/admins");
    }
  }, [error, router]);

  return (
    <Card>
      <CardContent>
        {isLoading ? (
          <LoadingSpinner size="lg" />
        ) : (
          <AdminDetailForm mode="update" defaultValues={data} />
        )}
      </CardContent>
    </Card>
  );
}

export default function AdminEditPage() {
  const router = useRouter();

  const { navigateBack } = useFormNavigationGuard();

  const handleBack = () => {
    navigateBack();
  };

  const { setOnConfirmCallback } = useUnsavedChanges();

  useEffect(() => {
    setOnConfirmCallback(() => {
      router.back();
    });
  }, [setOnConfirmCallback, router]);

  return (
    <div className="flex h-full flex-col gap-7">
      <PageTitle title="Edit Admin User" onBack={handleBack} />
      <PermissionGuard requirement={updatePermission} fallback={<Forbidden className="flex-1" />}>
        <AdminEditPageContent />
      </PermissionGuard>
    </div>
  );
}
