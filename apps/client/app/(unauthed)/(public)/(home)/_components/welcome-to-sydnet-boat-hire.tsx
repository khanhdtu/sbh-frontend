"use client";

import { LexicalContentViewer } from "@client/app/components/lexical-content-viewer";
import { api } from "@client/trpc/react";
import { PageType } from "@workspace/schemas/content/other-post";
import { LoadingSpinner } from "@workspace/ui/components/loading-spinner";
import { TypographySpanRed } from "@workspace/ui/components/typography";
import Image from "next/image";

export function WelcomeToSydneyBoatHire() {
  const { data: homeContent, isLoading } = api.otherPost.getByType.useQuery(
    { type: PageType.Home },
    {
      staleTime: 0, // Data is immediately considered stale
      refetchOnMount: true, // Refetch when component mounts
      refetchOnWindowFocus: true, // Refetch when window gains focus
    }
  );

  // Get the latest content version - try "latest" first, then "current", then the most recent one
  let latestVersion = homeContent?.contentVersions?.find((version) => version.type === "latest");

  // Fallback to "current" if no "latest" found
  if (!latestVersion) {
    latestVersion = homeContent?.contentVersions?.find((version) => version.type === "current");
  }

  // Fallback to the most recent version by updatedAt
  if (!latestVersion && homeContent?.contentVersions && homeContent.contentVersions.length > 0) {
    latestVersion = homeContent.contentVersions.sort(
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
    <section className="relative space-y-9 px-4 py-4 md:flex md:items-center md:space-x-9 md:space-y-0 md:px-6 md:py-12 lg:space-x-16 lg:px-20 lg:py-20">
      <Image
        src="/image/home-bg-2.png"
        width={646}
        height={815}
        alt="Sydney Boat Hire"
        className="md:h-108 lg:h-204 h-92 w-full object-cover md:w-1/2"
      />
      <div className="md:w-1/2">
        <div>
          <h3 className="text-red font-light italic lg:text-[2rem]">Welcome to</h3>
          <h2 className="text-red mt-2 text-[2rem] font-medium lg:text-[4rem]">Sydney Boat Hire</h2>
        </div>
        <p className="text-neutral-gray mt-4 text-sm lg:mt-6 lg:text-xl">
          - Best Party Boats, Yachts & More
        </p>

        <div className="mt-6 text-sm leading-7 lg:mt-12 lg:text-base">
          {isLoading ? (
            <div className="flex items-center justify-center md:w-[60%] lg:w-[50%]">
              <LoadingSpinner size="md" />
            </div>
          ) : contentBody ? (
            <LexicalContentViewer
              content={contentBody}
              className="text-left mt-6 text-sm leading-7 lg:mt-12 lg:text-base"
            />
          ) : (
            <>
              Established in 2010, We&#39;re is plotted with
              <TypographySpanRed> Sydney</TypographySpanRed>&#39;s most iconic landmarks. This
              includes the <TypographySpanRed>Sydney Opera House</TypographySpanRed>, Sydney Harbour
              Bridge and more. Sydney Harbour is well known as one of the most beautiful harbours in
              the world and there&#39;s no better way to enjoy the stunning water view than on a
              private boat hire! Explore local waterways and Sydney&#39;s many attractions on a
              <TypographySpanRed> private hire</TypographySpanRed> with Sydney Boat Hire.
              <br />
              <br />
              On your own Sydney Harbour Boat Hire, experience the Australian local life. Rent a
              boat and explore Sydney Harbour&#39;s secluded beaches and fishing spots. Drop an
              anchor and soak in the Australian Sun while embracing Sydney Boat Hire&#39;s finest
              boat hire services on Sydney Harbour. Live the high life and rent a
              <TypographySpanRed> luxury boat for hire</TypographySpanRed> for any occasion.
              Celebrate a milestone by dining with close friends and family, enjoying your favorite
              wine and enduring Sydney&#39;s city skyline on a
              <TypographySpanRed> luxury super yacht charter</TypographySpanRed>.
            </>
          )}
        </div>
      </div>
    </section>
  );
}
