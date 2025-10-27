import { Separator } from "@workspace/ui/components/separator";
import { cn } from "@workspace/ui/lib/utils";
import { Clock4, MapPin } from "lucide-react";
import Link from "next/link";
import type { ComponentPropsWithRef } from "react";

import { FacebookIcon } from "./icons/facebook";
import { InstagramIcon } from "./icons/instagram";

type FooterColumn = {
  title: string;
  items: { label: string; href: string }[];
};

const whoWeAreBlock: FooterColumn = {
  title: "Who we are",
  items: [
    { label: "FAQ", href: "/" },
    { label: "Blog", href: "/" },
    { label: "Contact", href: "/" },
  ],
};

const boatsYachtsBlock: FooterColumn = {
  title: "Boats & Yachts",
  items: [
    { label: "All boats", href: "/boat" },
    { label: "Luxury boats", href: "/boat?boatType=LUXURY" },
    { label: "Budget boats", href: "/boat?boatType=BUDGET" },
    { label: "Events", href: "/" },
  ],
};

const servicesBlock: FooterColumn = {
  title: "Services",
  items: [
    { label: "DJ's", href: "/" },
    { label: "Laser Clay Shooting", href: "/" },
    { label: "Florist", href: "/" },
    { label: "Magicians", href: "/" },
    { label: "Topless waiters/waitresses", href: "/" },
    { label: "Catering", href: "/" },
  ],
};

const columns = [whoWeAreBlock, boatsYachtsBlock, servicesBlock];

export function PublicFooter() {
  return (
    <div className="flex flex-col bg-light-gray-300 sm:px-16 sm:py-8">
      <div className="flex flex-col gap-6 md:gap-12 lg:flex-row lg:gap-18">
        <LeftBlock className="md:w-[400px]" />

        {/* sitemap block */}
        <div className="hidden sm:grid sm:flex-1 sm:grid-cols-3">
          {columns.map(({ title, items }) => (
            <div key={title} className="flex flex-col gap-2.5">
              <span className="font-semibold text-neutral-gray uppercase">{title}</span>
              {items.map((item) => (
                <Link
                  href={item.href}
                  key={item.label}
                  className="flex h-9 cursor-pointer items-center whitespace-pre-wrap"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          ))}
        </div>
      </div>

      <Separator orientation="horizontal" className="my-10 h-px bg-neutral-gray/50" />

      <PolicyBlock />
    </div>
  );
}

function LeftBlock({ className, ...props }: ComponentPropsWithRef<"div">) {
  return (
    <div className={cn("flex flex-col gap-9 p-4 md:p-0", className)} {...props}>
      <div className="flex gap-2 text-neutral-gray">
        <Clock4 className="mt-1.5 size-6 font-semibold" />
        <div className="flex flex-col">
          <div className="h-9 py-1 align-middle font-semibold uppercase">Office hours</div>
          <span>Monday - Friday 8.00 am - 5.00 pm</span>
          <span>Saturday 9.00 am - 1.00 pm</span>
          <span>Sunday closed</span>
        </div>
      </div>

      <div className="flex gap-2 text-neutral-gray">
        <MapPin className="mt-1.5 size-6 font-semibold" />
        <div className="flex flex-col">
          <div className="h-9 py-1 align-middle font-semibold uppercase">Visit us</div>
          <span>2/147 Victoria Road Via, Edwin St, Drummoyne NSW 2047</span>
        </div>
      </div>
    </div>
  );
}

function PolicyBlock({ className, ...props }: ComponentPropsWithRef<"div">) {
  return (
    <div
      className={cn(
        className,
        "flex flex-col items-center gap-5 p-4 text-neutral-gray md:flex-row"
      )}
      {...props}
    >
      <div className="flex gap-4">
        <span className="cursor-pointer">Privacy Policy</span>
        <span className="cursor-pointer">Terms of Use</span>
      </div>
      <div className="flex-1 text-center">© 2025 Sydney Boat Hire. All rights reserved</div>
      <div className="flex gap-4">
        <Link href="https://www.facebook.com/boathiresydney">
          <FacebookIcon className="size-5 cursor-pointer" />
        </Link>
        <Link href="https://www.instagram.com/sydneyboathire/">
          <InstagramIcon className="size-5 cursor-pointer" />
        </Link>
      </div>
    </div>
  );
}
