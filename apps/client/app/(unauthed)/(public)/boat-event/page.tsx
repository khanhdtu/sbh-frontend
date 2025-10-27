"use client";

import { LexicalContentViewer } from "@client/app/components/lexical-content-viewer";
import { VesselSearchForm } from "@client/server/api/schemas/vessel/vessel-search";
import { api } from "@client/trpc/react";
import { LoadingSpinner } from "@workspace/ui/components/loading-spinner";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

import { RecentBlogs } from "./_components/list/RecentBlogs";
import { BoatFormComponent } from "./_components/list/form";
import { ListResult } from "./_components/list/list-result";

function BoatPageContent() {
  const searchParams = useSearchParams();

  // Helper to parse query params to VesselSearchForm
  function getInitialQueryParams(): VesselSearchForm {
    return {
      boatType: searchParams.get("boatType") || undefined,
      event: searchParams.get("event") || undefined,
      eventPost: searchParams.get("eventPost") || undefined,
    };
  }
  const { data: eventPost, isLoading: isLoadingEventPost } = api.eventPost.getById.useQuery({
    documentId: searchParams.get("eventPost") || "",
  });
  const [queryParams, setQueryParams] = useState<VesselSearchForm>(getInitialQueryParams());

  // If the URL changes (client navigation), update queryParams
  useEffect(() => {
    setQueryParams(getInitialQueryParams());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams.toString()]);

  return (
    <>
      {/* Heading Section */}
      <section className="relative w-full min-h-[686px] flex items-center justify-center overflow-hidden">
        {/* Background image */}
        <Image
          src="/image/all_boat.png"
          alt="AUSTRALIA DAY CHARTER"
          fill
          className="object-cover w-full h-full"
          priority
        />
        {/* Overlay */}
        <div className="absolute inset-0 bg-black/50" />
        {/* Content */}
        {isLoadingEventPost ? (
          <LoadingSpinner size="lg" />
        ) : (
          <div className="relative z-10 flex flex-wrap xl:flex-row items-center justify-between w-full p-8 md:p-16 mx-auto">
            {/* Left: Title and description */}
            <div className="w-full xl:w-1/2 flex flex-col gap-8 max-w-2xl text-left lg:pr-16">
              <h1 className="text-white text-5xl font-bold tracking-tight mb-2">
                {eventPost?.event?.name}
              </h1>
              <LexicalContentViewer
                content={
                  eventPost?.content?.contentVersions?.find((v) => v.type === "latest")?.body || ""
                }
                className="text-[16px] text-white"
              />
            </div>
            {/* Right: Search Form in white card */}
            <div className="w-full xl:w-1/2 flex flex-row justify-end">
              <div className="w-full xl:max-w-[645px] bg-white p-8 rounded-2xl shadow-lg flex flex-col items-center">
                <BoatFormComponent
                  isActivated={true}
                  onSearch={setQueryParams}
                  initialValues={queryParams}
                  event={eventPost?.event}
                />
              </div>
            </div>
          </div>
        )}
      </section>
      {/* Main content: search and list */}
      <div className="py-12">
        <ListResult queryParams={queryParams} title={`FILTERED BOATS`} />
      </div>

      <RecentBlogs />
    </>
  );
}

export default function BoatPage() {
  return (
    <Suspense fallback={<LoadingSpinner size="lg" />}>
      <BoatPageContent />
    </Suspense>
  );
}
