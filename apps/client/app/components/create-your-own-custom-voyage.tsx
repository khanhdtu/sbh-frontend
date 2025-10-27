import { AdditionalServicesLinks } from "@client/app/components/additional-services-links";
import { Button } from "@workspace/ui/components/button";
import { TypographyTitle } from "@workspace/ui/components/typography";
import { ArrowRightIcon } from "lucide-react";
import Link from "next/link";

export function CreateYourOwnCustomVoyage() {
  return (
    <section className="flex justify-between">
      <div className="my-16 px-4 md:flex md:gap-x-12 md:px-6 lg:my-20 lg:gap-x-44 lg:px-20">
        <div className="md:w-2/3 lg:w-1/2">
          <TypographyTitle>Create Your Own Custom Voyage</TypographyTitle>
          <p className="mt-2 text-neutral-gray text-sm leading-7 md:w-[65%] lg:mt-4 lg:text-xl">
            We can fully tailor your day to include any of the fun services listed below.
          </p>
          <p className="mt-4 text-sm leading-7 lg:mt-8 lg:text-base">
            With our extensive event management experience, Sydney Boat Hire is always willing to
            make recommendations for your cruise or better still coordinate the entire event for
            you.
            <br />
            Using the expertise and inside knowledge of our fleet and what can be done on each boat,
            we will not only save you time and money, but will ensure your Sydney cruise is a
            memorable experience.
          </p>
          <Link href="/additional-services">
            <Button className="mt-12 hidden w-full max-w-[35rem] justify-between md:flex">
              Learn more about services
              <ArrowRightIcon />
            </Button>
          </Link>
        </div>
        <div className="mt-10 md:mt-0 md:w-1/3 lg:w-1/2">
          <AdditionalServicesLinks />
        </div>
        <Link href="/additional-services">
          <Button className="mt-12 h-12 w-full justify-between md:hidden">
            Learn more about Services
            <ArrowRightIcon />
          </Button>
        </Link>
      </div>
    </section>
  );
}
