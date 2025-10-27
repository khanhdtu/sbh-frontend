"use client";

import PageTitle from "@admin/app/(authed)/_components/page/title";
import Forbidden from "@admin/app/_components/forbidden";
import { FormHeader } from "@admin/app/_components/form-header";
import PermissionGuard from "@admin/app/_guard/permission";
import { useFormNavigationGuard } from "@admin/app/_hooks/use-form-navigation-guard";
import { useUnsavedChanges } from "@admin/app/_store/unsaved-changes";
import { api } from "@admin/trpc/react";
import { Card, CardContent } from "@workspace/ui/components/card";
import { LoadingSpinner } from "@workspace/ui/components/loading-spinner";
import { Tag } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";

import WithActivatedCateringSubMenuDetailForm from "../../_components/form";
import { updatePermission } from "../../permission";

function EditContent({ documentId }: { documentId: string }) {
  const { data, isLoading } = api.cateringSubMenu.getById.useQuery({
    documentId: documentId,
  });

  return (
    <Card>
      <CardContent>
        {isLoading ? (
          <LoadingSpinner />
        ) : (
          <>
            <FormHeader icon={<Tag />} title="General Information" />
            <WithActivatedCateringSubMenuDetailForm mode="update" defaultValues={data?.data} />
          </>
        )}
      </CardContent>
    </Card>
  );
}

export default function CateringSubMenuEditPage() {
  const { id } = useParams<{ id: string }>();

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
    <div className="flex flex-col gap-7 h-full">
      <PageTitle title="Edit Menu/ Sub-Menu" onBack={handleBack} />
      <PermissionGuard requirement={updatePermission} fallback={<Forbidden className="flex-1" />}>
        <EditContent documentId={id} />
      </PermissionGuard>
    </div>
  );
}
