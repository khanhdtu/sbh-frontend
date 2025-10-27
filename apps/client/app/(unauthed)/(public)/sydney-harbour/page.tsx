import { BrandsWeWorkWith } from "@client/app/components/brands-we-work-with";
import { ky } from "@client/services/ky";

import { LocationData, SydneyHarbourMap } from "./_components/google-maps";
import { ServicesContent } from "./_components/services-content";

type WharfItem = {
  id: number;
  documentId: string;
  lat: number;
  lon: number;
  displayName: string;
  description?: string | null;
};

type WharvesResponse = {
  data: WharfItem[];
};

export default async function SydneyHarbourPage() {
  const res = await ky.get<WharvesResponse>({
    url: "/wharves",
    params: {
      // "pagination[page]": 1,
      // "pagination[pageSize]": 5,
      // "sort[0]": "createdAt:desc",
    },
  });

  const sydneyHarbourLocations: LocationData[] = (res.data || []).map((w) => ({
    id: String(w.id),
    name: w.displayName,
    lat: w.lat,
    lng: w.lon,
    description: w.description ?? undefined,
  }));

  console.log(sydneyHarbourLocations)
  return (
    <div className="flex flex-col">
      <SydneyHarbourMap data={sydneyHarbourLocations} />
      <GreetingBlock />
      <ServicesContent />
      <BrandsWeWorkWith />
    </div>
  );
}

function GreetingBlock() {
  return (
    <div className="flex flex-col items-center gap-8 bg-light-gray-300 px-4 py-12 lg:py-20">
      <h1 className="font-staatliches text-5xl text-red uppercase">
        5 Things to do in Sydney Harbour by Boat
      </h1>
      <p className="text-center md:w-[60%] lg:w-[50%]">
        Sydney is a beautiful city to explore in whichever way you prefer. Be it by car, foot or
        boat, Sydney Harbour has stunning views, an array of cultures and an endless list of
        activities to enjoy. If you&apos;re looking to discover Sydney in a different light,
        there&apos;s no more unique way to explore the Sydney Harbour than by boat. To get you
        started, here are 5 things you could try on the Sydney Harbour by boat.
      </p>
    </div>
  );
}
