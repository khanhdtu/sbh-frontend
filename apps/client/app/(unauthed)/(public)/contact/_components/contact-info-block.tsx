import { cn } from "@workspace/ui/lib/utils";
import { cva } from "class-variance-authority";
import { Headphones, Mail, MapPin, Phone } from "lucide-react";
import type { ComponentPropsWithRef } from "react";

export function ContactInfoBlock({ className, ...props }: ComponentPropsWithRef<"div">) {
  const itemVariant = cva("font-medium", {
    variants: {
      highlight: {
        false: "text-neutral-gray",
        true: "text-red",
      },
    },
  });

  const items = [
    {
      icon: Phone,
      label: "Call us",
      description: "(02) 8765 1222",
      highlight: true,
    },
    {
      icon: Mail,
      label: "Email us",
      description: "sales@sydneyboathire.com.au",
      highlight: true,
    },
    {
      icon: MapPin,
      label: "Location",
      description: "Shop 2/147 Victoria Rd, Drummoyne NSW 2047",
      highlight: true,
    },
    {
      icon: Headphones,
      label: "Chat to us",
      description:
        "You can chat to us at any time between business hours by clicking the chat button at the bottom right corner of the page",
      highlight: false,
    },
  ];

  return (
    <div className={cn("flex flex-col gap-6 sm:gap-8 md:py-12", className)} {...props}>
      <h1 className="font-staatliches text-3xl sm:text-4xl md:text-5xl text-red uppercase leading-tight">
        Sydney’s Luxury Yacht & Boat Hire Service.
      </h1>

      <p className="text-sm sm:text-base leading-relaxed">
        Sydney Boat Hire has been in operation for many years and our staff running the
        <span className="text-red">business</span> have a combined knowledge of the
        <span className="text-red">harbour</span> with over 60 years experience we know how to have
        a good <span className="text-red">time on</span> the water.
      </p>

      {items.map(({ description, highlight, label, icon: Icon }) => (
        <div className="flex items-start gap-3 sm:gap-4" key={label}>
          <Icon className="size-8 sm:size-10 shrink-0 text-red mt-0.5 sm:mt-0" />
          <div className="flex flex-col min-w-0 flex-1">
            <p className="text-sm sm:text-base font-medium">{label}</p>
            <p
              className={`${itemVariant({ highlight })} break-words break-all text-sm sm:text-base leading-relaxed`}
            >
              {description}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
