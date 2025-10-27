import { Faq, FaqItem } from "@workspace/schemas/content/faq";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@workspace/ui/components/accordion";
import { Button } from "@workspace/ui/components/button";
import { cn } from "@workspace/ui/lib/utils";
import Link from "next/link";
import type { ComponentPropsWithRef } from "react";

type Props = ComponentPropsWithRef<"div"> & {
  currentTab?: string;
  faqs?: Faq[];
};
export async function FaqBlock({ className, currentTab, faqs, ...props }: Props) {
  const navItems: { label: string; value: string }[] =
    faqs?.map((faq) => ({
      label: faq.name,
      value: faq.id.toString(),
    })) || [];

  const effectiveTab = currentTab || (faqs?.[0]?.id.toString() ?? "");

  const selectedFaq = faqs?.find((faq) => faq.id.toString() === effectiveTab);
  const faqsToShow = selectedFaq?.items || [];

  const renderContent = () => {
    if (faqsToShow.length === 0) {
      return <div className="flex-1 text-center text-neutral-gray">No FAQs found</div>;
    }
    return (
      <div className="stroke flex flex-col gap-16 rounded-md border border-white-stroke bg-white p-8 sm:flex-row">
        <div className="flex w-full flex-col gap-2 sm:w-[30%]">
          {navItems.map(({ label, value }) => (
            <Link key={value} href={`/help-support?tab=${value}`}>
              <Button
                className={cn(
                  "w-full justify-start border border-transparent hover:border-red hover:bg-red/10 hover:text-red",
                  effectiveTab === value && "border-red bg-red/10 text-red"
                )}
                variant="ghost"
              >
                {label}
              </Button>
            </Link>
          ))}
        </div>

        {faqsToShow.length > 0 ? (
          <FaqAccordion faqs={faqsToShow} />
        ) : (
          <div className="flex-1 text-center text-neutral-gray">No FAQs found</div>
        )}
      </div>
    );
  };

  return (
    <div className={cn("flex flex-col gap-12", className)} {...props}>
      <h1 className="font-staatliches text-5xl text-red uppercase">help & support</h1>
      {renderContent()}
    </div>
  );
}

function FaqAccordion({ faqs }: { faqs: FaqItem[] }) {
  return (
    <Accordion className="flex-1" type="single" collapsible>
      {faqs.map(({ id, answer, question }, i) => (
        <AccordionItem
          className={cn(
            "border-white-stroke pb-4",
            i !== 0 && "pt-4",
            i + 1 === faqs.length && "border-b-transparent"
          )}
          value={id.toString()}
          key={id}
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
