"use client";

import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

type Props = {
  services: any[];
};

export default function ServiceList({ services }: Props) {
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
      <h2 className="text-3xl font-semibold text-red-600 mb-16 uppercase">Additional Services</h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 flex-wrap">
        {services.map((service) => {
          const extra = service.servicePost?.extra;
          const contentVersions = service.contentVersions;
          const thumbnail = service.servicePost?.thumbnail;

          const title = extra?.extra_name ?? "Unnamed Service";
          const latestVersion = contentVersions?.find((v: { type: string }) => v.type === "latest");

          const description = parseLexicalToText(latestVersion?.body || "");
          const imageUrl =
            thumbnail?.formats?.medium?.url ||
            thumbnail?.formats?.small?.url ||
            thumbnail?.url ||
            "/image/placeholder.jpg";

          return (
            <div key={service.id} className="flex flex-col mb-5">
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

              <Link
                href={`additional-services/${service?.servicePost?.documentId}/detail`}
                className="mt-4 text-sm text-red-600 inline-flex items-center gap-1 hover:underline"
              >
                Read more <ArrowRight size={14} />
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}
