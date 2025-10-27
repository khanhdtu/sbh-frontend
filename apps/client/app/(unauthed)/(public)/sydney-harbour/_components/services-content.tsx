"use client";

import { cn } from "@workspace/ui/lib/utils";
import Image from "next/image";

interface ServiceItem {
  id: number;
  title: string;
  description: string;
  imageSrc: string;
  imageAlt: string;
}

interface ServicesContentProps {
  className?: string;
}

const services: ServiceItem[] = [
  {
    id: 1,
    title: "Family Fishing",
    description:
      "Take a fishing charter out to sea from Sydney's coastline and enjoy fishing at all levels. Sydney's waters are perfect for all types of fishing adventures, from deep sea fishing, game, sport or reef fishing. Hire a fishing charter boat and you'll have no need to worry about how to get yourself out to sea. You'll get the chance to experience the adventures of fishing with the guarantee of expert skippers and crews. Whether it be the chillier winter or sunny summer, there's an abundance of fish to catch all year round. Fish during winter and catch breams, trevally, leather jackets, tailor, salmon and yellowtail kingfish.",
    imageSrc: "/image/family_fishing.png",
    imageAlt: "Family fishing on Sydney Harbour",
  },
  {
    id: 2,
    title: "Watersports",
    description:
      "Sydney has plenty of beautiful waterways ready to be explored. Visit Sydney's waterways by catamaran and try a variety of watersports like kayaking, canoeing, stand up paddleboarding, and snorkelling. You can kayak around Lane Cove River, Royal National Park and many other lagoons around the Sydney Harbour. Stand-up paddle boarding is also especially popular around Coogee Beach, Mosman and Ku-ring-gai Chase National Park. You may also find some beautiful and secluded snorkelling locations around Sydney Harbour. Stop by Shelley Beach and Cabbage Tree Bay near Manly beach for a perfect first dive. No matter if you're experienced or just a beginner, you can find a location that suits your level of water sport skill. There are plenty of schools and boat hire centres along waterways that provide lessons and equipment for you to get started.",
    imageSrc: "/image/water_sports.png",
    imageAlt: "Watersports activities on Sydney Harbour",
  },
  {
    id: 3,
    title: "Picnic on a secret beach",
    description:
      "Charter a boat and discover secret secluded beaches around the Sydney Harbour with the guidance of your skipper and crew. Settle down and enjoy the incredible harbour views by the beach with a relaxing picnic. Many secluded islands and beaches along the Sydney Harbour are home to ruins and relics that are open to exploration. Spend the rest of your peaceful day investigating the mysteries of the secret locations you embark on.",
    imageSrc: "/image/picnic.png",
    imageAlt: "Picnic on a secret beach in Sydney Harbour",
  },
  {
    id: 4,
    title: "Self Drive Boats",
    description:
      "Looking for something a bit more thrilling? Why not drive a boat yourself? You can take your family and friends around in a Pontoon boat without a license. Fish and visit nearby harbour beaches for a swim or a fun and delicious BBQ picnic. For an easy yet exhilarating boating experience, you can also sign yourself up for a few boat driving lessons. After taking a couple of hours of lessons you'll be ready to drive a boat of your own across the Sydney Harbour.",
    imageSrc: "/image/self_drive_boats.png",
    imageAlt: "Self drive pontoon boats on Sydney Harbour",
  },
  {
    id: 5,
    title: "Charter a yacht",
    description:
      "There's no better way to indulge luxuriously in the Sydney Harbour than on a luxury yacht. Be it with a couple of friends or your partner, private charter yachts provide the perfect prestige experience along the Sydney Harbour. You can book a small luxury yacht or private superyacht to suit the needs of your company and event. Sit back and relax as expert skippers and crews sail you across the Sydney Harbour. Book with Sydney Boat Hire today and begin your unique Sydney Harbour experience!",
    imageSrc: "/image/charter_a_yacht.png",
    imageAlt: "Luxury yacht charter on Sydney Harbour",
  },
];

export function ServicesContent({ className }: ServicesContentProps) {
  return (
    <div className={cn("bg-white py-20", className)}>
      <div className="mx-auto flex max-w-screen-2xl flex-col space-y-32 px-6 md:px-12 lg:px-16">
        {services.map((service, index) => (
          <div
            key={service.id}
            className="flex flex-col gap-20 lg:flex-row lg:items-center lg:gap-24"
          >
            <div className={cn("flex-1", index % 2 === 1 ? "lg:order-2" : "lg:order-1")}>
              <div className="aspect-square w-full max-w-[800px]">
                <Image
                  src={service.imageSrc}
                  alt={service.imageAlt}
                  width={800}
                  height={800}
                  className="h-full w-full rounded-lg object-cover"
                />
              </div>
            </div>

            <div
              className={cn(
                "flex flex-1 flex-col justify-center max-w-[700px]",
                index % 2 === 1 ? "lg:order-1" : "lg:order-2"
              )}
            >
              <div className="flex flex-col gap-4">
                <span className="text-4xl font-bold text-red-600">{service.id}</span>
                <h2 className="font-staatliches text-5xl font-bold uppercase text-red-600">
                  {service.title}
                </h2>
                <p className="text-lg leading-relaxed text-gray-800">{service.description}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
