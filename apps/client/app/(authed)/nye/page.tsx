"use client";

import Description from "./_components/Description";
import HeroSplitDiagonal from "./_components/HeroSplitDiagonal";
import NYEPackages from "./_components/NYEPackages";
import Option from "./_components/Option";

export default function NewYearEvePage() {
  return (
    <div className="flex flex-col gap-7 md:gap-12 mb-15 w-full">
      <HeroSplitDiagonal />
      <Description />
      <NYEPackages />
      <Option />
    </div>
  );
}
