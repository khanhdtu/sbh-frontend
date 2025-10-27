"use client";

import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

type Props = {
  events: any[];
};

export default function EventList({ events }: Props) {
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

  return (
    <div className="p-6">
      <h2 className="text-3xl font-semibold text-red-600 mb-16 uppercase">Events</h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 flex-wrap">
        {events.map((event: any) => {
          const ev = event.eventPost?.event;
          const contentVersions = event.contentVersions;
          const thumbnail = event.eventPost?.thumbnail;

          const title = ev?.name ?? "";
          const latestVersion = contentVersions?.find((v: { type: string }) => v.type === "latest");

          const description = parseLexicalToText(latestVersion?.body || "");
          const imageUrl =
            thumbnail?.formats?.medium?.url ||
            thumbnail?.formats?.small?.url ||
            thumbnail?.url ||
            "/image/placeholder.jpg";

          return (
            <div key={event.id} className="flex flex-col mb-5">
              <div className="relative w-full aspect-[3/2] mb-4 rounded-md overflow-hidden">
                <Image
                  src={imageUrl}
                  alt={thumbnail?.alternativeText ?? title}
                  fill
                  className="object-cover"
                />
              </div>

              <h3 className="text-lg font-semibold mb-1">{title}</h3>
              <p className="text-sm text-gray-600 flex-1 mt-2 leading-7">
                {description.length > 100 ? description.slice(0, 100) + "..." : description}
              </p>

              <div className="flex flex-col gap-2 mt-4">
                {/* <Link
                  href={`events/${event?.eventPost?.documentId}/detail`}
                  className="text-sm text-red-600 inline-flex items-center gap-1 hover:underline"
                >
                  Read more <ArrowRight size={14} />
                </Link> */}
                <Link
                  href={`boat-event?event=${event?.eventPost?.event?.id}&eventPost=${event?.eventPost?.documentId}`}
                  className="text-sm text-red-600 inline-flex items-center gap-1 hover:underline"
                >
                  View Boats for this Event <ArrowRight size={14} />
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
