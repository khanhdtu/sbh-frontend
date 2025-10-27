"use client";

import Image from "next/image";

import Content from "./content";

export default function Cover() {
  return (
    <>
      <div className="relative h-[359px] p-15 ml-24 mr-24 rounded-md overflow-hidden">
        {/* Background image */}
        <Image
          src="/image/cover_list.png"
          alt="Cover"
          fill
          className="object-cover"
          priority
          sizes="100vw"
        />

        {/* Overlay */}
        <div className="absolute inset-0" />

        {/* Text content - aligned like Figma */}
        <div className="absolute left-20 top-1/2 -translate-y-1/2 z-10">
          <h1 className="text-white text-5xl font-bold leading-[64px] max-w-[866px]">
            Private Boat Hire Available <br /> In Sydney
          </h1>
        </div>
      </div>
      <Content />
    </>
  );
}
