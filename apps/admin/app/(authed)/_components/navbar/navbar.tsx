"use client";

import MemoizedPermissionGuard from "@admin/app/_guard/permission";
import { PermissionRequirements } from "@admin/app/_types/permission";
import { Feature, FeatureActions } from "@admin/constants/feature";
import { cn } from "@workspace/ui/lib/utils";
import Link from "next/link";
import { ComponentPropsWithRef } from "react";

import { AdminLogo } from "../../../_components/logo/logo";
import { Profile } from "../profile/profile";
import { Menu } from "./menu";

type Props = ComponentPropsWithRef<"nav">;

const profilePermission: PermissionRequirements = {
  type: "all",
  permissions: [FeatureActions[Feature.PluginUsers].me],
};

function Navbar({ className, ...props }: Props) {
  return (
    <header
      className={cn(
        "sticky left-0 right-0 top-0 z-50 grid md:grid-cols-3 grid-cols-2 h-20 items-center justify-between border-b border-gray-300 bg-white px-16",
        className
      )}
      {...props}
    >
      <Link href="/" className="justify-self-start">
        <AdminLogo />
      </Link>
      <Menu className="justify-self-center" />
      <MemoizedPermissionGuard requirement={profilePermission}>
        <Profile />
      </MemoizedPermissionGuard>
    </header>
  );
}

export { Navbar };
