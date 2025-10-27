"use client";

import { Vessel } from "@workspace/schemas/vessel";
import { Column } from "@workspace/ui/components/flex";
import { Text } from "@workspace/ui/components/text";
import { cn } from "@workspace/ui/lib/utils";
import { Check, Coffee, Glasses, Pizza, Ship, Utensils, X } from "lucide-react";

interface ServiceItem {
  id: string;
  name: string;
  icon: "Utensils" | "Pizza" | "Glasses" | "Coffee" | "Ship";
  available: boolean;
}

interface ServicesOverviewProps {
  className?: string;
  vessel: Vessel;
}

const iconMap = {
  Utensils: Utensils,
  Pizza: Pizza,
  Glasses: Glasses,
  Coffee: Coffee,
  Ship: Ship,
};

const getIcon = (iconName: keyof typeof iconMap) => {
  const Icon = iconMap[iconName] || Utensils;
  return <Icon className="w-5 h-5 text-neutral-500" />;
};

export function ServicesOverview({ className, vessel }: ServicesOverviewProps) {
  const isCateringAvailable = vessel?.foodAndBeverages?.cateringServicesAvailable === true;
  const isBYOfood = vessel?.foodAndBeverages?.byoCateringAllowed === true;
  const isBeverageAvailable = vessel?.foodAndBeverages?.beveragePackagesAvailable === true;
  const isBYOdrink = vessel?.foodAndBeverages?.byoBeveragesAllowed === true;
  const isBucksPartiesAllowed = vessel?.bucksPartiesAllowed ?? false;
  const isHensPartiesAllowed = vessel?.hensPartiesAllowed ?? false;

  const defaultServices: ServiceItem[] = [
    { id: "1", name: "Catering Services", icon: "Utensils", available: isCateringAvailable },
    { id: "2", name: "BYO food option", icon: "Pizza", available: isBYOfood },
    { id: "3", name: "Beverage Packages", icon: "Glasses", available: isBeverageAvailable },
    { id: "4", name: "BYO drinks option", icon: "Coffee", available: isBYOdrink },
    { id: "5", name: "Bucks Parties allowed", icon: "Ship", available: isBucksPartiesAllowed },
    { id: "6", name: "Hens Parties allowed", icon: "Ship", available: isHensPartiesAllowed },
  ];

  // const serviceRules = vessel?.serviceRules ?? [];
  // serviceRules.forEach((rule) => {
  //   const eventValue = rule?.event?.value;
  //   if (!eventValue) return;

  //   const exists = defaultServices.some((s) => s.name === eventValue);
  //   if (!exists) {
  //     defaultServices.push({
  //       id: String(defaultServices.length + 1),
  //       name: eventValue,
  //       icon: "Ship",
  //       available: true,
  //     });
  //   }
  // });

  return (
    <Column className={cn("space-y-6 px-6 py-4", className)}>
      {/* Header */}
      <div className="flex items-center border-b border-neutral-200 pb-2">
        <Text
          className="text-base font-medium text-neutral-800 tracking-wide uppercase"
          value="Services Overview"
        />
      </div>

      {/* Services List */}
      <div className="space-y-4">
        {defaultServices.map((service) => (
          <div key={service.id} className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {getIcon(service.icon)}
              <Text
                className={cn(
                  "text-sm",
                  service.available ? "text-neutral-800" : "text-neutral-400 line-through"
                )}
                value={service.name}
              />
            </div>

            <div
              className={cn(
                "flex items-center justify-center rounded-full w-6 h-6",
                service.available ? "bg-red-100 text-red-600" : "bg-gray-100 text-gray-400"
              )}
            >
              {service.available ? <Check className="w-4 h-4" /> : <X className="w-4 h-4" />}
            </div>
          </div>
        ))}
      </div>
    </Column>
  );
}
