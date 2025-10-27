import PageTitle from "@admin/app/(authed)/_components/page/title";
import Forbidden from "@admin/app/_components/forbidden";
import PermissionGuard from "@admin/app/_guard/permission";
import { withActivated } from "@admin/app/_hoc/withActivated";
import { PermissionRequirements } from "@admin/app/_types/permission";
import { ContentType } from "@workspace/schemas/content";
import { Button } from "@workspace/ui/components/button";
import { cn } from "@workspace/ui/lib/utils";
import { PlusIcon } from "lucide-react";
import Link from "next/link";
import { ComponentPropsWithRef, useMemo } from "react";

import { findPermission as findBlogPermission } from "../_permissions/blog";
import { findPermission as findEventPermission } from "../_permissions/event";
import { findPermission as findOtherPermission } from "../_permissions/other";
import { findPermission as findServicePermission } from "../_permissions/service";
import ContentFilter from "./filter";
import { useOtherTypeEnabled } from "./other/hooks/watch-type";
import ContentTable from "./table";

type Props = ComponentPropsWithRef<"div"> & {
  type: ContentType;
};

const PERMISSION_MAP: Record<ContentType, PermissionRequirements> = {
  blog: findBlogPermission,
  event: findEventPermission,
  service: findServicePermission,
  other: findOtherPermission,
  // TODO: add vessel permission
  vessel: findBlogPermission,
} as const;

function ActionButton({ type, className }: { type: ContentType; className: string }) {
  const isEnabled = useOtherTypeEnabled();

  return (
    <div className={cn(className)}>
      <Link
        href={`/content/create?type=${type}`}
        className={!isEnabled ? "pointer-events-none" : ""}
      >
        <Button className="w-full" disabled={!isEnabled}>
          <PlusIcon className="h-4 w-4" />
          New Content
        </Button>
      </Link>
    </div>
  );
}

const WithActivatedActionButton = withActivated(ActionButton);

export default function ContentList({ type, ...props }: Props) {
  const title = useMemo(() => {
    switch (type) {
      case "blog":
        return "Blog Posts List";
      case "event":
        return "Event List";
      case "service":
        return "Service List";
      case "vessel":
        return "Vessel List";
      case "other":
        return "Other List";
      default:
        return "Content List";
    }
  }, [type]);

  return (
    <div className="flex h-full flex-col gap-7" {...props}>
      <PageTitle title={title} backable={false} />
      <div className="flex h-full flex-1 flex-col gap-4">
        <PermissionGuard
          requirement={PERMISSION_MAP[type]}
          fallback={<Forbidden className="flex-1" />}
        >
          <div className="flex flex-col items-center justify-between gap-2 sm:flex-row">
            <ContentFilter className="w-full sm:w-1/2" />
            <WithActivatedActionButton type={type} className="w-full sm:w-fit" />
          </div>
          <ContentTable className="flex-1 basis-0" type={type} />
        </PermissionGuard>
      </div>
    </div>
  );
}
