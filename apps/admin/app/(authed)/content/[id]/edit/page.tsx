"use client";

import PageTitle from "@admin/app/(authed)/_components/page/title";
import Forbidden from "@admin/app/_components/forbidden";
import PermissionGuard from "@admin/app/_guard/permission";
import { Card, CardContent } from "@workspace/ui/components/card";
import { useMemo } from "react";

import BlogEditPage from "../../_component/blog/edit";
import EventEditPage from "../../_component/event/edit";
import OtherEditPage from "../../_component/other/edit";
import ServiceEditPage from "../../_component/service/edit";
import VesselEditPage from "../../_component/vessel/edit";
import { useContentType } from "../../_hooks/content-type";
import { updatePermission as blogUpdatePermission } from "../../_permissions/blog";
import { updatePermission as eventUpdatePermission } from "../../_permissions/event";
import { updatePermission as otherUpdatePermission } from "../../_permissions/other";
import { updatePermission as serviceUpdatePermission } from "../../_permissions/service";
import { updatePermission as vesselUpdatePermission } from "../../_permissions/vessel";

export default function ContentEditPage() {
  const [type] = useContentType();

  const title = useMemo(() => {
    switch (type) {
      case "blog":
        return "Edit Blog Posts";
      case "service":
        return "Edit Service Posts";
      case "event":
        return "Edit Event Posts";
      case "other":
        return "Edit Other Posts";
      case "vessel":
        return "Edit Vessel Posts";
      default:
        return "Edit Content";
    }
  }, [type]);

  return (
    <div className="flex flex-col gap-7 h-full">
      <PageTitle title={title} />
      <Card>
        <CardContent>
          {type === "blog" && (
            <PermissionGuard
              requirement={blogUpdatePermission}
              fallback={<Forbidden className="flex-1" />}
            >
              <BlogEditPage />
            </PermissionGuard>
          )}
          {type === "event" && (
            <PermissionGuard
              requirement={eventUpdatePermission}
              fallback={<Forbidden className="flex-1" />}
            >
              <EventEditPage />
            </PermissionGuard>
          )}
          {type === "service" && (
            <PermissionGuard
              requirement={serviceUpdatePermission}
              fallback={<Forbidden className="flex-1" />}
            >
              <ServiceEditPage />
            </PermissionGuard>
          )}
          {type === "other" && (
            <PermissionGuard
              requirement={otherUpdatePermission}
              fallback={<Forbidden className="flex-1" />}
            >
              <OtherEditPage />
            </PermissionGuard>
          )}
          {type === "vessel" && (
            <PermissionGuard
              requirement={vesselUpdatePermission}
              fallback={<Forbidden className="flex-1" />}
            >
              <VesselEditPage />
            </PermissionGuard>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
