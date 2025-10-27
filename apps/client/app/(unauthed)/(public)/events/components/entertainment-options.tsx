import { AdditionalServicesLinks } from "@client/app/components/additional-services-links";
import { Button } from "@workspace/ui/components/button";
import { TypographyTitle } from "@workspace/ui/components/typography";
import { ArrowRightIcon } from "lucide-react";
import Link from "next/link";

export function EntertainmentOptions() {
  return (
    <section className="flex justify-between">
      <div className="my-16 px-4 md:flex md:gap-x-12 md:px-6 lg:my-20 lg:gap-x-44">
        <div className="md:w-2/3 lg:w-1/2">
          <h3 className="text-xl italic font-normal mb-4" style={{ color: "#D32229" }}>
            See more
          </h3>
          <TypographyTitle>Entertainment options</TypographyTitle>
          <p className="mt-4 text-sm leading-7 lg:mt-8 lg:text-base">
            With our extensive boat event management experience, Sydney Boat Hire is always willing
            to make recommendations for your cruise or better still coordinate the entire event for
            you. Using the expertise and inside knowledge of our fleet and what can be done on each
            boat, we will not only save you time and money, but will ensure your boat cruise is a
            memorable experience.
          </p>
          <p className="mt-4 text-sm leading-7 lg:mt-8 lg:text-base">
            So why not get us to coordinate some of these value added additional services for you:
          </p>
          <Button className="mt-12 hidden w-full max-w-[35rem] justify-between md:flex">
            <Link href="/additional-services">Learn more about services</Link>
            <ArrowRightIcon />
          </Button>
        </div>
        <div className="mt-10 md:mt-0 md:w-1/3 lg:w-1/2">
          <AdditionalServicesLinks />
        </div>
        <Button className="mt-12 h-12 w-full justify-between md:hidden">
          <Link href="/additional-services">Learn more about services</Link>
          <ArrowRightIcon />
        </Button>
      </div>
    </section>
  );
}
