"use client";

import PermissionGuard from "@admin/app/_guard/permission";
import { Card, CardContent } from "@workspace/ui/components/card";
import { useMemo } from "react";

import PageTitle from "../../_components/page/title";
import BlogCreatePage from "../_component/blog/create";
import EventCreatePage from "../_component/event/create";
import OtherCreatePage from "../_component/other/create";
import ServiceCreatePage from "../_component/service/create";
import VesselCreatePage from "../_component/vessel/create";
import { useContentType } from "../_hooks/content-type";
import { createPermission as blogCreatePermission } from "../_permissions/blog";
import { createPermission as eventCreatePermission } from "../_permissions/event";
import { createPermission as otherCreatePermission } from "../_permissions/other";
import { createPermission as serviceCreatePermission } from "../_permissions/service";
import { createPermission as vesselCreatePermission } from "../_permissions/vessel";

export default function ContentCreatePage() {
  const [type] = useContentType();

  const title = useMemo(() => {
    switch (type) {
      case "blog":
        return "Add Blog Posts";
      case "service":
        return "Add Service Posts";
      case "event":
        return "Add Event Posts";
      case "other":
        return "Add Other Posts";
      default:
        return "Add Content";
    }
  }, [type]);

  return (
    <div className="flex flex-col gap-7">
      <PageTitle title={title} />
      <Card>
        <CardContent>
          {type === "blog" && (
            <PermissionGuard requirement={blogCreatePermission}>
              <BlogCreatePage />
            </PermissionGuard>
          )}
          {type === "service" && (
            <PermissionGuard requirement={serviceCreatePermission}>
              <ServiceCreatePage />
            </PermissionGuard>
          )}
          {type === "event" && (
            <PermissionGuard requirement={eventCreatePermission}>
              <EventCreatePage />
            </PermissionGuard>
          )}
          {type === "other" && (
            <PermissionGuard requirement={otherCreatePermission}>
              <OtherCreatePage />
            </PermissionGuard>
          )}
          {type === "vessel" && (
            <PermissionGuard requirement={vesselCreatePermission}>
              <VesselCreatePage />
            </PermissionGuard>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
