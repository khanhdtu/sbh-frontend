import { Button } from "@workspace/ui/components/button";
import { TypographyTitle } from "@workspace/ui/components/typography";
import { ArrowRightIcon } from "lucide-react";
import Link, { LinkProps } from "next/link";

export function WhyOurCustomersLoveUs() {
  return (
    <section className="relative flex justify-center">
      <div className="px-4 md:px-12 lg:px-20">
        <TypographyTitle>Why Our Customers Love Us At Sydney Boat Hire</TypographyTitle>
        <div className="grid md:grid-cols-2 md:gap-x-12 lg:gap-x-28">
          <Testimony
            title="Superyacht Boat Hire"
            description="Spend the day out on a unique and luxurious Superyacht Boat Hire with Sydney Boat Hire. Our extensive range can accommodate for a large group of up to 120 visitors for any of special occasion that you are hosting. Top the extravagant boat hire Sydney Harbour cruise off with delicious catering, experiences wait staff and bar staff, and an on board chef. Rent out one of our five star Superyacht Boat Hires such as the Ariston, Quantum and Ghost II for a day."
            buttonLabel="View List"
            href="/boat?boatType=BUDGET"
          />
          <Testimony
            title="Luxury Boat Hire"
            description="If you are looking for something for celebratory events, like Christmas, New Years or a very special birthday, Luxury Boat Hire services are available with Sydney Boat Hire. Speak with our friendly team and experience the world’s largest and most beautiful harbour with the perfect boats, and tailored service. Luxury Boat Hire will make you feel like an a-list celebrity."
            buttonLabel="View List"
            href="/boat?boatType=LUXURY"
          />
          <Testimony
            title="Large Event Boat Hire"
            description="Our range of Large Event Boats are perfect for big social occasions such as weddings, formals, corporate events, and special birthdays. Our smallest Large Event Boat, the MV Sydney accomodates up to 120 guests. Our biggest Large Event Boats, the Starship Sydney accomodates up to almost 1000. These boats often feature large dance floors, bars, audio and visual equipment, DJ booths, and more. So you can be sure that your guests will dance the night away. We also offer catering packages on these vessels whether you want a sit down dinner or a casual buffet."
            buttonLabel="View List"
            href="/boat?bucksOrHens=BUCKS"
          />
          <Testimony
            title="Complete List of Boat Hire Options"
            description="Not entirely sure on what option may be suitable? View our full and complete range of boat hire options we have available. The list includes Sailing yachts, Catamarans, Motor Cruisers, Event Boat, Luxury Yacht and Luxury Superayachts. Prices start from $175/hr"
            buttonLabel="View List"
            href="/boat"
          />
        </div>
      </div>
    </section>
  );
}

function Testimony({
  title,
  description,
  buttonLabel,
  href,
}: {
  title: string;
  description: string;
  buttonLabel: string;
  href: LinkProps["href"];
}) {
  return (
    <article>
      <div className="mt-12 lg:mt-16">
        <div className="flex items-center justify-between">
          <h4 className="text-[1.125rem] lg:text-xl">{title}</h4>
          {/* Button for Desktop */}
          <Button variant="ghost" className="text-red hidden px-0 font-medium lg:flex">
            <Link href={href} target="_blank">
              {buttonLabel}
            </Link>
            <ArrowRightIcon />
          </Button>
        </div>
        <p className="text-neutral-gray mt-2 text-xs leading-7 lg:text-sm">{description}</p>
        {/* Button for Mobile/Tablet */}
        <Button variant="ghost" className="text-red px-0 font-medium sm:text-sm lg:hidden">
          <Link href={href}>{buttonLabel}</Link>
          <ArrowRightIcon />
        </Button>
      </div>
    </article>
  );
}
