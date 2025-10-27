"use client";

import { VesselPost } from "@workspace/schemas/vessel";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@workspace/ui/components/accordion";
import { Button } from "@workspace/ui/components/button";
import { cn } from "@workspace/ui/lib/utils";
import type { ComponentPropsWithRef } from "react";
import { useState } from "react";

interface Props extends ComponentPropsWithRef<"div"> {
  vesselPost: VesselPost | undefined;
}
export function FaqBlock({ className, vesselPost, ...props }: Props) {
  // Build navItems from faqs
  const navItems =
    vesselPost?.faqs?.map((faq, idx) => ({
      label: faq.name || `FAQ ${idx + 1}`,
      value: idx,
    })) || [];

  // Local state for selected tab
  const [selectedTab, setSelectedTab] = useState(0);

  // Find the selected faq by selectedTab
  const selectedFaq = vesselPost?.faqs?.[selectedTab] || { items: [] };

  return (
    <div className={cn("flex flex-col gap-12", className)} {...props}>
      <div className="stroke flex flex-col gap-16 rounded-md border border-white-stroke bg-white p-8 sm:flex-row">
        <div className="flex w-full flex-col gap-2 sm:w-[30%]">
          {navItems.map(({ label, value }) => (
            <Button
              key={value}
              className={cn(
                "w-full justify-start border border-transparent hover:border-red hover:bg-red/10 hover:text-red",
                value === selectedTab && "border-red bg-red/10 text-red"
              )}
              variant="ghost"
              onClick={() => setSelectedTab(value)}
            >
              {label}
            </Button>
          ))}
        </div>
        <FaqAccordion items={selectedFaq.items || []} />
      </div>
    </div>
  );
}

function FaqAccordion({
  items,
}: {
  items: { question: string; answer: string; id?: string | number }[];
}) {
  return (
    <Accordion className="flex-1" type="single" collapsible>
      {items.map(({ id, question, answer }, i) => (
        <AccordionItem
          className={cn(
            "border-white-stroke pb-4",
            i !== 0 && "pt-4",
            i + 1 === items.length && "border-b-transparent"
          )}
          value={String(id ?? i)}
          key={id ?? i}
        >
          <AccordionTrigger className="cursor-pointer text-start hover:text-red hover:no-underline data-[state=open]:text-red">
            {question}
          </AccordionTrigger>
          <AccordionContent className="text-neutral-gray">{answer}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
