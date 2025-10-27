import { Vessel, VesselPost } from "@workspace/schemas/vessel";
import { Card } from "@workspace/ui/components/card";

import EmblaCarousel from "./EmblaCarousel";
import { LexicalContentViewer } from "./LexicalContentViewer";
import { ServicesOverview } from "./ServicesOverview";
import { AmenitiesList } from "./ameninies";
import { Catering } from "./catering";
import OverviewList from "./overviewList";
import { PriceBooking } from "./price-booking";

export function VesselContentSection({
  vesselPost,
  vessel,
}: {
  vesselPost: VesselPost;
  vessel: Vessel;
}) {
  return (
    <div className="flex flex-col sm:flex-row gap-5">
      <div
        className="w-full md:w-[70%] rounded-none flex flex-col gap-5"
        style={{ backgroundColor: "var(--color-bg-main)" }}
      >
        <Card className="p-4">
          <EmblaCarousel url={vesselPost.files?.map((file) => file.url) || []} />
        </Card>
        <Card className="p-4">
          <OverviewList vessel={vessel} vesselPost={vesselPost} />
        </Card>
        <Card className="p-4">
          <div className="text-[32px] font-bold text-black ml-2">{vessel.vesselName}</div>

          {/* Description Frame */}
          <div className="min-h-[252px] bg-gradient-to-b from-[#F6F8FB] to-transparent rounded-none p-6 ml-2">
            {vesselPost.content?.contentVersions.find((v) => v.type === "latest")?.body ? (
              <LexicalContentViewer
                content={
                  vesselPost.content.contentVersions.find((v) => v.type === "latest")?.body || ""
                }
                className="text-[16px] text-black"
              />
            ) : (
              <div className="text-[16px] text-black">
                Arrived brand new in Sydney Harbour on October 2016, Ghost II is a stunning 122ft
                Gulf Craft Majesty Super yacht holding up to 110 guests plus crew. Yacht hire on
                Ghost II is modern, elegant, and luxurious with the capability of sleeping up to 12
                guests over 2 decks. Ghost II features a huge aft deck as well as four intimate
                dining locations. Furthermore, she has an expansive forward sun deck, huge luxurious
                sun deck bar and many more over 3 levels. With close attention to detail, Ghost II
                is the newest and best luxury superyacht charter vessel available in Sydney Harbour.
                Ghost II has endless features starting with the swim platform. Firstly, easily
                accessible whilst moving and secondly, it is a dedicated smoking area. The swim
                platform also features a hydraulic step system that can be used for swimming. On
                either side are wide teak steps that take guests to the aft deck dining area...
              </div>
            )}
          </div>
        </Card>
        <Card className="p-4">
          <AmenitiesList
            amenities={(vesselPost.amenities || []).map((a) => ({
              ...a,
              amenity_icon: a.amenity_icon as
                | "Pin"
                | "Heart"
                | "Anchor"
                | "Users"
                | "Clock"
                | "Sun"
                | "Moon"
                | "Coffee"
                | "Pizza"
                | "Mail"
                | "Headphones",
              documentId: a.documentId ?? a.id, // fallback to id if documentId is missing
            }))}
          />
        </Card>

        <Card className="p-4">
          <div className="text-[32px] font-bold text-black ml-2">Catering</div>
          <Catering className="mt-2" vessel={vessel} />
        </Card>
      </div>
      <div
        className="w-full md:w-[30%] rounded-none"
        style={{ backgroundColor: "var(--color-bg-main)" }}
      >
        <Card className="flex py-8">
          <PriceBooking vessel={vessel} />
        </Card>
        <Card className="p-4 mt-5">
          <div className="text-[32px] font-bold text-black ml-2">Services Overview</div>
          <ServicesOverview vessel={vessel} />
        </Card>
      </div>
    </div>
  );
}
