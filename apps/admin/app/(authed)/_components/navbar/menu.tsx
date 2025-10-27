"use client";

import PermissionGuard from "@admin/app/_guard/permission";
import { PermissionRequirements } from "@admin/app/_types/permission";
import { Feature, FeatureActions } from "@admin/constants/feature";
import { cn } from "@workspace/ui/lib/utils";
import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { memo } from "react";

type Route = {
  href?: string;
  label: string;
  children?: Route[];
  type: "item" | "group";
  requirements: PermissionRequirements;
  openInNewTab?: boolean;
  isXeroLogin?: boolean;
};

const routes: Route[] = [
  {
    href: "/bookings",
    label: "Bookings",
    type: "item",
    requirements: {
      type: "all",
      permissions: [FeatureActions[Feature.Booking].find],
    },
  },
  {
    href: "/vessels",
    label: "Vessels",
    type: "item",
    requirements: {
      type: "all",
      permissions: [FeatureActions[Feature.Vessel].find],
    },
  },
  {
    label: "Menus",
    type: "group",
    requirements: {
      type: "any",
      permissions: [
        FeatureActions[Feature.CateringMenu].find,
        FeatureActions[Feature.BeverageMenu].find,
        FeatureActions[Feature.SubCateringMenu].find,
      ],
    },
    children: [
      {
        href: "/menus/catering",
        label: "Catering Menu",
        type: "item",
        requirements: {
          type: "all",
          permissions: [FeatureActions[Feature.CateringMenu].find],
        },
      },
      {
        href: "/menus/catering-sub-menu",
        label: "Catering Sub-Menu",
        type: "item",
        requirements: {
          type: "all",
          permissions: [FeatureActions[Feature.SubCateringMenu].find],
        },
      },
      {
        href: "/menus/beverage",
        label: "Beverage Menu",
        type: "item",
        requirements: {
          type: "all",
          permissions: [FeatureActions[Feature.BeverageMenu].find],
        },
      },
    ],
  },
  {
    href: "/content",
    label: "Content",
    type: "item",
    requirements: {
      type: "any",
      permissions: [
        FeatureActions[Feature.BlogPost].find,
        FeatureActions[Feature.EventPost].find,
        FeatureActions[Feature.ServicePost].find,
        FeatureActions[Feature.OtherPost].find,
      ],
    },
  },
  {
    label: "Users",
    type: "group",
    requirements: {
      type: "any",
      permissions: [
        FeatureActions[Feature.PluginUsers].findClient,
        FeatureActions[Feature.PluginUsers].findAdmin,
      ],
    },
    children: [
      {
        href: "/users/clients",
        label: "Clients",
        type: "item",
        requirements: {
          type: "all",
          permissions: [FeatureActions[Feature.PluginUsers].findClient],
        },
      },
      {
        href: "/users/admins",
        label: "Admin User",
        type: "item",
        requirements: {
          type: "all",
          permissions: [FeatureActions[Feature.PluginUsers].findAdmin],
        },
      },
    ],
  },
  {
    label: "Others",
    type: "group",
    requirements: {
      type: "any",
      permissions: [
        FeatureActions[Feature.Extra].find,
        // FeatureActions[Feature.EventAndHoliday].find,
        FeatureActions[Feature.EventHoliday].find,
        FeatureActions[Feature.Promotion].find,
        FeatureActions[Feature.Wharf].find,
        FeatureActions[Feature.Staff].find,
      ],
    },
    children: [
      {
        href: "/extra",
        label: "Extras",
        type: "item",
        requirements: {
          type: "all",
          permissions: [FeatureActions[Feature.Extra].find],
        },
      },
      // {
      //   href: "/event",
      //   label: "Event",
      //   type: "item",
      //   requirements: {
      //     type: "all",
      //     permissions: [FeatureActions[Feature.EventAndHoliday].find],
      //   },
      // },
      {
        href: "/event-holiday",
        label: "Event Holiday",
        type: "item",
        requirements: {
          type: "all",
          permissions: [FeatureActions[Feature.EventHoliday].find],
        },
      },
      {
        href: "/promotion",
        label: "Promotion",
        type: "item",
        requirements: {
          type: "all",
          permissions: [FeatureActions[Feature.Promotion].find],
        },
      },
      {
        href: "/wharf",
        label: "Wharf",
        type: "item",
        requirements: {
          type: "all",
          permissions: [FeatureActions[Feature.Wharf].find],
        },
      },
      {
        href: "/staff",
        label: "Staff",
        type: "item",
        requirements: {
          type: "all",
          permissions: [FeatureActions[Feature.Staff].find],
        },
      },
    ],
  },
  {
    label: "Xero",
    type: "item",
    isXeroLogin: true,
    requirements: {
      type: "all",
      permissions: [],
    },
  },
];

type MenuItemProps = {
  route: Route;
  className?: string;
};

const MenuItem = memo(({ route, className }: MenuItemProps) => {
  const handleXeroLogin = async () => {
    try {
      console.log("🚀 Initiating Xero login...");
      console.log("🚀 Button clicked successfully!");

      // Get the current origin to build the correct callback URL
      const currentOrigin = window.location.origin;
      const callbackUrl = `${currentOrigin}/xero-callback`;
      console.log("🔗 Expected callback URL:", callbackUrl);
      console.log("🔗 Current URL:", window.location.href);

      // Try with query parameter first (GET request)
      const response = await fetch(
        `https://dev-sbh-be.yellowocean-92ab1503.australiaeast.azurecontainerapps.io/api/xero/login?redirectUri=${encodeURIComponent(callbackUrl)}`
      );
      console.log("📡 Login API response status:", response.status);

      if (!response.ok) {
        console.log("❌ GET request failed, trying POST...");
        // Fallback to POST request if GET fails
        const postResponse = await fetch(
          "https://dev-sbh-be.yellowocean-92ab1503.australiaeast.azurecontainerapps.io/api/xero/login",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              redirectUri: callbackUrl,
            }),
          }
        );
        console.log("📡 POST Login API response status:", postResponse.status);

        if (!postResponse.ok) {
          throw new Error(`POST request failed with status: ${postResponse.status}`);
        }

        const postData = await postResponse.json();
        console.log("📄 POST Login API response data:", postData);

        if (postData.consentUrl) {
          console.log("🔗 Redirecting to Xero consent URL:", postData.consentUrl);
          window.location.href = postData.consentUrl;
        } else {
          console.error("❌ No consentUrl in POST response");
        }
        return;
      }

      const data = await response.json();
      console.log("📄 GET Login API response data:", data);

      if (data.consentUrl) {
        console.log("🔗 Redirecting to Xero consent URL:", data.consentUrl);
        // Redirect to Xero OAuth page in the same window
        window.location.href = data.consentUrl;
      } else {
        console.error("❌ No consentUrl in GET response");
      }
    } catch (error) {
      console.error("💥 Failed to initiate Xero login:", error);
      alert("Failed to initiate Xero login. Check console for details.");
    }
  };

  if (route.isXeroLogin) {
    return (
      <button
        key={route.label}
        onClick={handleXeroLogin}
        className={cn(
          "text-neutral-gray hover:text-nav-text-hover-active text-sm font-medium outline-none",
          "data-[active=true]:text-nav-text-hover-active block h-full w-full cursor-pointer transition-colors",
          className
        )}
      >
        {route.label}
      </button>
    );
  }

  return (
    <Link
      key={route.href}
      href={route.href || "#"}
      className={cn(
        "text-neutral-gray hover:text-nav-text-hover-active text-sm font-medium outline-none",
        "data-[active=true]:text-nav-text-hover-active block h-full w-full transition-colors",
        className
      )}
      target={route.openInNewTab ? "_blank" : undefined}
      rel={route.openInNewTab ? "noopener noreferrer" : undefined}
    >
      {route.label}
    </Link>
  );
});

MenuItem.displayName = "MenuItem";

type MenuGroupProps = {
  route: Route;
  pathname: string;
} & React.ComponentProps<"div">;

const MenuGroup = memo(({ route, pathname, className, ...props }: MenuGroupProps) => {
  if (route.type === "group") {
    const isAnyChildActive = route.children?.some(
      (child) => pathname === child.href || (child.href && pathname.startsWith(child.href + "/"))
    );

    const isActive = isAnyChildActive || pathname === route.href;

    return (
      <div className={cn("text-roboto group relative h-full", className)} {...props}>
        <button
          className={cn(
            "text-neutral-gray hover:text-nav-text-hover-active flex h-full items-center gap-1 text-sm font-medium transition-colors",
            isActive
              ? "text-nav-text-hover-active border-b-red border-t-6 border-b-6 border-t-transparent"
              : "text-neutral-gray"
          )}
        >
          {route.label}
          <ChevronDown className="h-4 w-4 transition-transform group-hover:rotate-180" />
        </button>
        {route.children && route.children.length > 0 && (
          <div
            className={cn(
              "bg-nav-background-default border-nav-stroke max-w-55 invisible absolute left-1/2 top-20 z-20 w-48",
              "border-1 origin-top -translate-x-1/2 scale-y-0 transform-gpu rounded-md rounded-t-none",
              "transition-all duration-200 ease-in-out group-hover:visible group-hover:scale-y-100 group-hover:opacity-100"
            )}
          >
            {route.children.map((child) => (
              <PermissionGuard requirement={child.requirements} key={child.href}>
                <MenuItem
                  route={child}
                  data-active={pathname === child.href}
                  className="border-nav-stroke border-t px-6 py-4 first:border-t-0"
                />
              </PermissionGuard>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (route.type === "item") {
    const isActive =
      pathname === route.href || (route.href && pathname.startsWith(route.href + "/"));

    return (
      <PermissionGuard requirement={route.requirements}>
        <MenuItem
          data-active={isActive}
          key={route.href}
          route={route}
          className={cn(
            "flex h-full items-center p-0",
            isActive &&
              "text-nav-text-hover-active border-b-red border-t-6 border-b-6 border-t-transparent"
          )}
        />
      </PermissionGuard>
    );
  }
});

MenuGroup.displayName = "MenuGroup";

export function Menu({ className, ...props }: React.ComponentProps<"nav">) {
  const pathname = usePathname();

  return (
    <nav className={cn("hidden h-full items-center gap-12 md:flex", className)} {...props}>
      {routes.map((route, index) => (
        <PermissionGuard requirement={route.requirements} key={`${route.label}-${index}`}>
          <MenuGroup route={route} pathname={pathname} className="w-16" />
        </PermissionGuard>
      ))}
    </nav>
  );
}
