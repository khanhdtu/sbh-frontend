"use client";

import { useMediaQuery } from "@client/app/utils/useMediaQuery";
import { VesselSearchForm } from "@client/server/api/schemas/vessel/vessel-search";
import { LoadingSpinner } from "@workspace/ui/components/loading-spinner";
import { ArrowRightIcon } from "lucide-react";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

import OtherBoatPage from "./_components/list/BoatPage";
import Cover from "./_components/list/cover";
import { BoatFormComponent } from "./_components/list/form";
import { ListResult } from "./_components/list/list-result";

function BoatPageContent() {
  const searchParams = useSearchParams();

  const { isXs } = useMediaQuery();

  // Helper to parse query params to VesselSearchForm
  function getInitialQueryParams(): VesselSearchForm {
    return {
      boatType: searchParams.get("boatType") || undefined,
      bucksOrHens: searchParams.get("bucksOrHens") || undefined,
    };
  }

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
        <div className="relative z-10 flex flex-wrap xl:flex-row items-center justify-between w-full p-8 md:p-16 mx-auto">
          {/* Left: Title and description */}
          <div className="w-full xl:w-1/2 flex flex-col gap-8 max-w-2xl text-left lg:pr-16">
            <h1 className="text-white text-5xl font-bold tracking-tight mb-2">ALL BOATS</h1>
            <p className="text-white text-lg mb-8">
              As one of the world’s largest and most beautiful natural harbours,  Sydney offers the
              perfect location for a day on a private boat hire or luxury boat hire.{" "}
            </p>
            <p className="text-white text-lg mb-8 font-bold flex flex-row items-center gap-2">
              <span>Read more</span>
              <ArrowRightIcon />
            </p>
          </div>
          {/* Right: Search Form in white card */}
          {!isXs && (
            <div className="w-full xl:w-1/2 flex flex-row justify-end">
              <div className="w-full xl:max-w-[645px] bg-white p-8 rounded-2xl shadow-lg flex flex-col items-center">
                <BoatFormComponent
                  isActivated={true}
                  onSearch={setQueryParams}
                  initialValues={queryParams}
                />
              </div>
            </div>
          )}
        </div>
      </section>
      {isXs && (
        <div className="w-full xl:w-1/2 flex flex-row justify-end">
          <div className="w-full xl:max-w-[645px] bg-white p-8 rounded-2xl shadow-lg flex flex-col items-center">
            <BoatFormComponent
              isActivated={true}
              onSearch={setQueryParams}
              initialValues={queryParams}
            />
          </div>
        </div>
      )}
      {/* Main content: search and list */}
      <div className="py-12">
        <ListResult
          queryParams={queryParams}
          title={`FILTERED ${queryParams.boatType ?? ""} BOATS`}
        />
      </div>
      <OtherBoatPage />
      {!isXs && <Cover />}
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
