"use client";

import { VesselSearchForm } from "@client/server/api/schemas/vessel/vessel-search";
import { api } from "@client/trpc/react";
import { LoadingSpinner } from "@workspace/ui/components/loading-spinner";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

import OtherBoatPage from "../../boat/_components/list/BoatPage";
import Cover from "../../boat/_components/list/cover";
import { BoatFormComponent } from "../../boat/_components/list/form";
import { ListResult } from "../../boat/_components/list/list-result";

function BoatPageContent() {
  const searchParams = useSearchParams();

  // Helper to parse query params to VesselSearchForm
  function getInitialQueryParams(): VesselSearchForm {
    return {
      event: searchParams.get("event") || undefined,
    };
  }

  const { data: eventPost, isLoading: isLoadingEventPost } = api.eventPost.getById.useQuery({
    documentId: searchParams.get("event") || "",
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
      {isLoadingEventPost ? (
        <LoadingSpinner size="lg" />
      ) : (
        <section className="relative w-full h-[686px] flex items-center justify-center overflow-hidden">
          {/* Background image */}
          <Image
            src="/image/all_boat.png"
            alt="All Boats"
            fill
            className="object-cover"
            priority
            sizes="100vw"
          />
          {/* Overlay */}
          <div className="absolute inset-0 bg-black/30" />
          {/* Content */}
          <div className="relative z-10 flex flex-row items-center justify-between w-full max-w-[1440px] px-8 mx-auto">
            {/* Left: Title and description */}
            <div className="flex flex-col gap-8 max-w-xl text-left">
              <h1 className="text-white text-6xl font-bold tracking-tight mb-2">
                {eventPost?.event.name}
              </h1>
              <p className="text-white text-lg mb-8 max-w-lg">
                {eventPost?.content?.contentVersions.find((v) => v.type === "latest")?.body}
              </p>
            </div>
            {/* Right: Search Form in white card */}
            <div className="bg-white rounded-2xl shadow-lg w-[645px] max-w-full flex flex-col items-center">
              <BoatFormComponent
                isActivated={true}
                onSearch={setQueryParams}
                initialValues={queryParams}
              />
            </div>
          </div>
        </section>
      )}
      {/* Main content: search and list */}
      <div className="py-12">
        <ListResult queryParams={queryParams} title={`FILTERED ${queryParams.event ?? ""} BOATS`} />
      </div>
      <OtherBoatPage />
      <Cover />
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
