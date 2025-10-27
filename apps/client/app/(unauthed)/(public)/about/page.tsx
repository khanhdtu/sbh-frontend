"use client";

import { BalloonIcon } from "@client/app/_components/icons/balloon";
import { FoodPlateIcon } from "@client/app/_components/icons/waitress";
import { BrandsWeWorkWith } from "@client/app/components/brands-we-work-with";
import { LexicalContentViewer } from "@client/app/components/lexical-content-viewer";
import { api } from "@client/trpc/react";
import { PageType } from "@workspace/schemas/content/other-post";
import { Button, type ButtonProps } from "@workspace/ui/components/button";
import { LoadingSpinner } from "@workspace/ui/components/loading-spinner";
import { cn } from "@workspace/ui/lib/utils";
import { ArrowRight, ChefHat, Clock, Cone, Leaf, WandSparkles } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import VesselCarousel from "../_components/boat/vessel-list";

export default function AboutPage() {
  const { data: vesselData, isLoading: isLoadingVessel } = api.vessel.listLatest.useQuery({
    pagination: { pageIndex: 0, pageSize: 6 },
    filters: { vesselStatus: "ACTIVATED" },
  });

  return (
    <div className="flex flex-col">
      <Image
        src="/image/about-hero-banner.jpg"
        alt="About Us hero page"
        width={1920}
        height={640}
        className="aspect-[3] w-full object-cover"
      />
      <GreetingBlock />
      <HeadlinesBlock />
      <TeamBlock />
      <FlareBlock />
      <BrandsWeWorkWith />
      {isLoadingVessel ? (
        <LoadingSpinner size="lg" />
      ) : (
        <VesselCarousel data={vesselData?.data ?? []} title="GET THE BEST DEALS" />
      )}
    </div>
  );
}

function GreetingBlock() {
  const { data: aboutContent, isLoading } = api.otherPost.getByType.useQuery(
    { type: PageType.About },
    {
      staleTime: 0, // Data is immediately considered stale
      refetchOnMount: true, // Refetch when component mounts
      refetchOnWindowFocus: true, // Refetch when window gains focus
    }
  );

  // Get the latest content version - try "latest" first, then "current", then the most recent one
  let latestVersion = aboutContent?.contentVersions?.find((version) => version.type === "latest");

  // Fallback to "current" if no "latest" found
  if (!latestVersion) {
    latestVersion = aboutContent?.contentVersions?.find((version) => version.type === "current");
  }

  // Fallback to the most recent version by updatedAt
  if (!latestVersion && aboutContent?.contentVersions && aboutContent.contentVersions.length > 0) {
    latestVersion = aboutContent.contentVersions.sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    )[0];
  }

  // Convert body to string if it's an object
  const contentBody = latestVersion?.body
    ? typeof latestVersion.body === "string"
      ? latestVersion.body
      : JSON.stringify(latestVersion.body)
    : null;

  return (
    <div className="flex flex-col items-center gap-8 bg-light-gray-300 px-4 py-12 lg:py-20">
      <h1 className="font-staatliches text-5xl text-red uppercase">ABOUT US</h1>
      {isLoading ? (
        <div className="flex items-center justify-center md:w-[60%] lg:w-[50%]">
          <LoadingSpinner size="md" />
        </div>
      ) : contentBody ? (
        <LexicalContentViewer content={contentBody} className="text-center md:w-[60%] lg:w-[50%]" />
      ) : (
        <p className="text-center md:w-[60%] lg:w-[50%]">
          <span className="underline">Sydney Boat Hire</span>
          has been in operation since 2010 and our staff running the business have a combined
          industry experience and knowledge of the harbour of over 40 years.
          <br />
          Most of all, we know how to have a good time out on the water.
        </p>
      )}
    </div>
  );
}

function HeadlinesBlock() {
  const items = [
    {
      title: "Iconic Harbour Views",
      description:
        "Sydney is known for its stunning harbour, and at Sydney Boat Hire, we're dedicated to helping you experience its beauty.\nOur mission is to offer a unique perspective of the city with luxurious yachts, excellent catering, drinks, and top-notch service.",
    },
    {
      title: "Variety of Options",
      description:
        "From self-drive pontoons to 120ft super yachts and deep-sea fishing charters, Sydney Boat Hire has a range of options to suit every occasion, ensuring a memorable time on the water.",
    },
    {
      title: "Trusted by the Best",
      description:
        "We're proud to have earned the trust of leading companies like Sony Entertainment and EY, as well as celebrities such as Ja Rule, Ashanti, and Guy Sebastian, who rely on us for exceptional experiences on Sydney Harbour.",
    },
  ];
  return (
    <div className="flex flex-col gap-12 px-6 py-12 lg:flex-row lg:gap-16 lg:px-16 lg:py-20">
      <div className="aspect-[2/3] flex-1 lg:max-w-1/2">
        <Image
          src="/image/about-vertical-banner.jpg"
          alt="vertical banner"
          className="w-full rounded-md"
          width={576}
          height={1678}
        />
      </div>

      <div className="flex flex-1 flex-col justify-evenly gap-8 xl:gap-12 xl:py-16 xl:pr-20">
        {items.map(({ description, title }, i) => (
          <div className="flex flex-col gap-4" key={title}>
            <span className="text-3xl text-red">{i + 1}</span>
            <h2 className="font-staatliches text-5xl text-red uppercase">{title}</h2>
            <p className="lg:max-w-3/4 xl:text-xl">{description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function TeamBlock() {
  const teamMembers = [
    { name: "Daniel Chehab", role: "Director", image: "/image/Daniel_Chehab.jpg" },
    { name: "Zeynep", role: "Yacht Charter & Events Manager", image: "/image/Zeynep.jpg" },
    { name: "INDI", role: "Yacht Charter & Events Coordinator", image: "/image/Indi.jpg" },
    { name: "Ozzy", role: "Vessel Captain", image: "/image/Ozzy.jpg" },
    { name: "Emre", role: "Vessel Captain", image: "/image/team-member-portrait.jpg" },
    { name: "Dylan", role: "Lead Deckhand", image: "/image/Dylan.jpg" },
  ];

  return (
    <div className="grid grid-cols-1 gap-12 bg-light-gray-300 px-6 py-12 lg:grid-cols-2 lg:px-16 lg:py-20">
      <div className="flex flex-1 flex-col gap-12 text-justify lg:pr-[40%]">
        <h1 className="whitespace-nowrap font-staatliches text-5xl text-red uppercase">
          Meet our team
        </h1>
        <p className="text-dark-grey">
          <span className="underline">Sydney Boat Hire</span>
          has been in operation since 2010 and our staff running the business have a combined
          industry experience and knowledge of the harbour of over 40 years. Most of all, we know
          how to have a good time out on the water.
        </p>
        <Link href="/contact">
          <Button className="w-full items-center justify-between">
            <span>Get in touch with us</span>
            <ArrowRight />
          </Button>
        </Link>
      </div>

      <div className="grid flex-1 grid-cols-2 gap-6">
        {teamMembers.map(({ name, role, image }, i) => (
          <div className="flex flex-col" key={`${name}-${i.toString()}`}>
            <Image className="w-full rounded-md" src={image} alt={name} width={300} height={400} />
            <div className="font-staatliches text-lg uppercase">{name}</div>
            <div className="text-red">{role}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function FlareBlock() {
  const items = [
    { name: "Custom Branding", icon: Leaf },
    { name: "Mixologists", icon: FoodPlateIcon },
    { name: "Exotic Dancers", icon: Cone },
    { name: "Karaoke Hiro", icon: Cone },
    { name: "Catering", icon: ChefHat },
    { name: "Laser Clay Shooting", icon: Clock },
    { name: "Florist", icon: Leaf },
    { name: "Magicians", icon: WandSparkles },
    { name: "DJ", icon: Cone },
    { name: "Clowns", icon: BalloonIcon },
    { name: "Topless Waiters/Waitresses", icon: FoodPlateIcon },
  ];

  return (
    <div className="grid grid-cols-1 gap-6 px-6 py-12 lg:grid-cols-2 lg:flex-row lg:gap-16 lg:px-16 lg:py-20">
      <div className="flex flex-1 flex-col gap-12 lg:max-w-[80%]">
        <h2 className="font-staatliches text-5xl text-red uppercase">
          create your own custom voyage
        </h2>
        <p className="text-neutral-gray">
          We can fully tailor your day to include any of the fun services listed below.
        </p>
        <p className="text-justify">
          With our extensive event management experience, Sydney Boat Hire is always willing to make
          recommendations for your cruise or better still coordinate the entire event for you. Using
          the expertise and inside knowledge of our fleet and what can be done on each boat, we will
          not only save you time and money, but will ensure your Sydney cruise is a memorable
          experience.
        </p>
        <Link href="/additional-services">
          <LearnMoreButton className="hidden lg:flex" />
        </Link>
      </div>

      <div className="grid h-fit flex-1 grid-cols-2 gap-x-9 gap-y-6 place-self-center lg:max-w-[80%]">
        {items.map(({ name, icon: Icon }) => (
          <div className="flex items-center gap-6" key={name}>
            <div className="rounded-full bg-white-stroke p-2">
              <Icon className="shrink-0 text-neutral-gray" />
            </div>
            <span className="text-dark-grey">{name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function LearnMoreButton({ className, ...props }: ButtonProps) {
  return (
    <Button className={cn(className, "w-full items-center justify-between")} {...props}>
      <span>Learn more about services</span>
      <ArrowRight />
    </Button>
  );
}
