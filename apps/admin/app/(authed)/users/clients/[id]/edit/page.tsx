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

import { ClientDetailForm } from "../../_components/form";
import { editPermission } from "../../permission";

function ClientEditPageContent() {
  const { id } = useParams<{ id: string }>();

  const { data, isLoading } = api.clientUser.getById.useQuery({
    id: Number(id),
  });

  return (
    <Card>
      <CardContent>
        {isLoading ? (
          <LoadingSpinner size="lg" />
        ) : (
          <ClientDetailForm mode="update" defaultValues={data} />
        )}
      </CardContent>
    </Card>
  );
}

export default function ClientEditPage() {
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
      <PageTitle title="Edit Client" onBack={handleBack} />
      <PermissionGuard requirement={editPermission} fallback={<Forbidden className="flex-1" />}>
        <ClientEditPageContent />
      </PermissionGuard>
    </div>
  );
}
