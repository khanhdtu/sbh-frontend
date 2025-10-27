"use client";

import { api } from "@client/trpc/react";
import { LoadingSpinner } from "@workspace/ui/components/loading-spinner";
import Image from "next/image";
import { useParams } from "next/navigation";

import VesselCarousel from "../../../_components/boat/vessel-list";
import { EntertainmentOptions } from "../../components/entertainment-options";

export default function AdditionalServiceDetailPage() {
  const { id } = useParams<{ id: string }>();

  const { data: service, isLoading } = api.servicePost.getById.useQuery({
    documentId: id,
  });

  const { data: vesselData } = api.vessel.listLatest.useQuery({
    pagination: { pageIndex: 0, pageSize: 6 },
    filters: { vesselStatus: "ACTIVATED" },
  });

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-[300px]">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!service) return null;

  function parseLexicalToText(jsonString: string): string {
    try {
      const data = JSON.parse(jsonString);
      const children = data?.root?.children ?? [];

      const texts = children
        .filter((block: any) => block.type === "paragraph")
        .map((block: any) => block.children?.map((child: any) => child.text).join(""));

      return texts.join("\n\n");
    } catch (err) {
      console.warn("Cannot parse Lexical JSON", err);
      return "";
    }
  }

  const title = service?.extra?.extra_name ?? "No Title";
  const latestVersion = service?.content?.contentVersions?.find((v) => v.type === "latest");

  const description = parseLexicalToText(latestVersion?.body || "");
  const image = service?.thumbnail?.url ?? "/image/placeholder.jpg";

  return (
    <div className="py-10 px-4">
      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center p-6">
          {/* Left: Image */}
          <div className="w-full h-full rounded-lg overflow-hidden">
            <Image
              src={image}
              alt={title}
              width={800}
              height={600}
              className="object-cover w-full h-full rounded-lg"
            />
          </div>
          <div className="space-y-4">
            <h1 className="text-3xl font-bold text-red-600">{title}</h1>
            <div className="h-[1px] w-full border-t border-dashed border-gray-300 my-4" />

            <p className="text-lg text-gray-600 whitespace-pre-line">{description}</p>
          </div>
        </div>
        <div className="mb-8">
          <EntertainmentOptions />
        </div>
        <hr className="border-t border-dashed border-gray-300 my-6 py-6" />
        <VesselCarousel data={vesselData?.data ?? []} title="SIMILAR BOATS YOU MAY LIKE" />
      </div>
    </div>
  );
}
