"use client";

import { Column } from "@workspace/ui/components/flex";
import { Text } from "@workspace/ui/components/text";
import { cn } from "@workspace/ui/lib/utils";

interface PriceItem {
  label: string;
  amount: string;
  currency?: string;
}

interface PriceListProps {
  className?: string;
  items: PriceItem[];
  subtotal: string;
  currency?: string;
}

export function PriceList({ className, items, subtotal, currency = "AUD" }: PriceListProps) {
  return (
    <Column className={cn("space-y-2", className)}>
      {/* Price Items */}
      {items.map((item, index) => (
        <div key={index} className="flex justify-between items-center">
          <Text
            className={cn(
              "text-gray-600 leading-6",
              item.label.length > 20 ? "text-sm" : "text-base"
            )}
            value={item.label}
          />
          <Text
            className="text-gray-900 text-base leading-6 font-medium"
            value={`${currency} ${item.amount}`}
          />
        </div>
      ))}

      {/* Subtotal Section */}
      <div className="flex justify-between items-start pt-4">
        <div className="flex flex-col">
          <Text className="text-gray-900 text-lg leading-7 font-semibold" value="Sub Total" />
          <Text className="text-gray-600 text-base leading-6" value="(incl. GST)" />
        </div>
        <Text
          className="text-red-600 text-lg leading-7 font-semibold"
          value={`${currency} ${subtotal}`}
        />
      </div>
    </Column>
  );
}
