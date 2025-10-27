import { BoatIcon } from "@client/app/_components/icons/faq/boat";
import { ChecklistIcon } from "@client/app/_components/icons/faq/checklist";
import { GroupIcon } from "@client/app/_components/icons/faq/group";
import { HelpIcon } from "@client/app/_components/icons/faq/help";
import { Button } from "@workspace/ui/components/button";
import { cn } from "@workspace/ui/lib/utils";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { ComponentPropsWithRef } from "react";

import { LexicalContentViewer } from "../../../../components/lexical-content-viewer";

type Props = ComponentPropsWithRef<"div"> & {
  content?: string;
};
export async function GetInTouchBlock({ className, content, ...props }: Props) {
  console.log("text", content);
  const rightContent = [
    {
      title: "Large Range of Boats & Yachts",
      desc: "Every boat for every occasion",
      logo: BoatIcon,
    },
    {
      title: "Easy Booking",
      desc: "Make your reservation today",
      logo: ChecklistIcon,
    },
    {
      title: "Join the Community",
      desc: "Free gifts for our followers",
      logo: GroupIcon,
    },
    {
      title: "Frequently Asked Questions",
      desc: "Put your mind at ease.",
      logo: HelpIcon,
    },
  ];

  return (
    <div
      className={cn(
        "flex flex-col-reverse gap-20 md:flex-row md:justify-between md:gap-0",
        className
      )}
      {...props}
    >
      <div className="flex flex-col gap-12 md:max-w-1/3 md:flex-1">
        <div className="flex flex-col gap-1">
          {content ? (
            <LexicalContentViewer content={content} />
          ) : (
            <div className="flex flex-col gap-1 text-neutral-gray">
              <p>
                We try our absolute best to ensure our clients have a seamless experience when{" "}
                <span className="text-red">renting a vessel</span>
                on <span className="text-red">Sydney Harbour</span> and we understand things become
                a little too confusing. As a result, we have placed some frequently asked questions
                to hopefully answer some of your questions.
              </p>
              <p>
                If none of the information provided answers to your questions, please do not
                hesitate to contact us directly and we will be sure to guide you.
              </p>
            </div>
          )}
        </div>

        <Link href="/contact">
          <Button className="w-full items-center justify-between">
            <span>Get in touch with us</span>
            <ArrowRight />
          </Button>
        </Link>
      </div>

      <div className="flex flex-col justify-around gap-8 rounded-md border border-white-stroke bg-white px-16 py-12 md:max-w-1/2 md:flex-1">
        {rightContent.map(({ title, desc, logo: Icon }) => (
          <div className="flex items-center gap-4" key={title}>
            <Icon className="size-14 text-red" />

            <div className="flex flex-col">
              <span>{title}</span>
              <span className="text-neutral-gray">{desc}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
