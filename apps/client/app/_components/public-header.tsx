"use client";

import { useToken } from "@client/app/_hooks/session";
import { useUser } from "@client/app/_hooks/session";
import { Feature, FeatureActions } from "@client/constant/feature";
import { Button } from "@workspace/ui/components/button";
import { Dialog, DialogContent } from "@workspace/ui/components/dialog";
import { Input } from "@workspace/ui/components/input";
import { cn } from "@workspace/ui/lib/utils";
import { Phone, Search } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ComponentPropsWithRef } from "react";
import { useEffect, useState } from "react";

import { Profile } from "../(authed)/_components/profile/profile";
import MemoizedPermissionGuard from "../_guard/permission";
import type { PermissionRequirements } from "../_types/permission";
import { BrandLogo } from "./brand-logo";
import { HamburgerMenu } from "./hamburger-menu";
import { FacebookIcon } from "./icons/facebook";
import { InstagramIcon } from "./icons/instagram";

export function PublicHeader() {
  return (
    <div className="flex flex-col shadow-md">
      <div className="flex items-center justify-between border-b border-b-input-border-default px-4 py-4 md:px-8 lg:px-16">
        <Link href="/" className="shrink-0">
          <BrandLogo className="h-8 w-auto sm:h-10 md:h-12 lg:h-[60px]" />
        </Link>

        <LinksOrHamburger />
      </div>

      {/*links*/}
      <LowerDesktopLinks className="hidden lg:flex" />
    </div>
  );
}

const profilePermission: PermissionRequirements = {
  type: "all",
  permissions: [FeatureActions[Feature.PluginUsers].me],
};

function LinksOrHamburger({ className, ...props }: ComponentPropsWithRef<"div">) {
  const token = useToken();
  const { user } = useUser();
  const [links, setLinks] = useState([
    { label: "Sydney Harbour", href: "/sydney-harbour" },
    { label: "About", href: "/about" },
    { label: "Help & Support", href: "/help-support" },
    { label: "Blog", href: "/blog" },
    { label: "Contact", href: "/contact" },
  ]);
  console.log("user", user);

  useEffect(() => {
    const isMobile = window.innerWidth < 1024;

    if (isMobile) {
      setLinks((prev) => {
        const hasLogin = prev.some((l) => l.label === "Login");

        if (!user?.id && !hasLogin) {
          return [...prev, { label: "Login", href: "/login" }];
        }

        if (user?.id && hasLogin) {
          return prev.filter((l) => l.label !== "Login");
        }

        return prev;
      });
    }
  }, [user]);
  return (
    <>
      <div className={cn("hidden items-center lg:flex", className)} {...props}>
        {links.map(({ label, href }) => (
          <Link
            className="px-4 text-center text-neutral-gray hover:text-neutral-gray/80"
            href={href}
            key={label}
          >
            {label}
          </Link>
        ))}

        {token ? (
          <>
            <Link href="/bookings" className="px-4">
              <Button className="border-red text-red" variant="outline" size="xs">
                My Bookings
              </Button>
            </Link>

            <MemoizedPermissionGuard requirement={profilePermission}>
              <Profile />
            </MemoizedPermissionGuard>
          </>
        ) : (
          <Link href="/login">
            <Button className="border-red/80 text-red/80" variant="outline" size="xs">
              Log in
            </Button>
          </Link>
        )}
      </div>
      <div className="flex items-center gap-4 lg:hidden">
        <Phone className="size-6 cursor-pointer text-red" />
        <HamburgerMenu links={links} />
      </div>
    </>
  );
}

function LowerDesktopLinks({ className, ...props }: ComponentPropsWithRef<"div">) {
  const [showSearch, setShowSearch] = useState(false);

  const linksLeft = [
    { label: "All boats", href: "/boat" },
    { label: "Luxury boats", href: "/boat?boatType=LUXURY" },
    { label: "Budget boats", href: "/boat?boatType=BUDGET" },
    { label: "Events", href: "/events" },
    { label: "Services", href: "/additional-services" },
  ];

  const linksRight = [
    {
      id: "1",
      label: undefined,
      href: "https://www.facebook.com/boathiresydney",
      icon: FacebookIcon,
    },
    {
      id: "2",
      label: undefined,
      href: "https://www.instagram.com/sydneyboathire/",
      icon: InstagramIcon,
    },
    { id: "3", label: "(02) 8765 1222", href: "tel:0287651222", icon: Phone },
    { id: "4", label: "SEARCH", href: "/", icon: Search, isSearch: true },
  ];

  return (
    <>
      <div
        className={cn(
          "items-center justify-between border-b border-b-input-border-default px-4 py-4 md:px-8 lg:px-16",
          className
        )}
        {...props}
      >
        <div className="flex gap-8 uppercase">
          {linksLeft.map(({ label, href }) => (
            <Link
              className="text-center align-middle text-neutral-gray hover:text-neutral-gray/80"
              key={label}
              href={href}
            >
              {label}
            </Link>
          ))}
        </div>

        <div className="flex gap-4 font-semibold text-red">
          {linksRight.map(({ id, icon: Icon, label, isSearch, href }) => {
            const content = (
              <div className="flex cursor-pointer items-center gap-1 text-red hover:text-red/80">
                <Icon className="size-5" />
                {label}
              </div>
            );

            if (isSearch) {
              return (
                <div key={id} onClick={() => setShowSearch(true)}>
                  {content}
                </div>
              );
            }

            const isExternal = href?.startsWith("http");
            const isPhone = href?.startsWith("tel:");

            if (isExternal || isPhone) {
              return (
                <a key={id} href={href} target="_blank" rel="noopener noreferrer">
                  {content}
                </a>
              );
            }

            return (
              <Link key={id} href={href ?? "#"}>
                {content}
              </Link>
            );
          })}
        </div>
      </div>
      <SearchModal open={showSearch} onOpenChange={setShowSearch} />
    </>
  );
}

function SearchModal({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  const [value, setValue] = useState("");
  const router = useRouter();

  const handleSearch = () => {
    if (value.trim()) {
      router.push(`/boat?vesselName=${encodeURIComponent(value.trim())}`);
    }
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-full sm:max-w-5xl p-6 rounded-xl">
        <div className="flex w-full gap-3">
          <div className="basis-[80%] max-w-[80%]">
            <Input
              placeholder="Search Boat By Name..."
              value={value}
              onChange={(e) => setValue(e.target.value)}
              className="h-12 text-base"
            />
          </div>
          <div className="basis-[20%] max-w-[20%]">
            <Button
              onClick={handleSearch}
              className="h-12 w-full bg-red text-white hover:bg-red/90 text-base"
            >
              Search
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
