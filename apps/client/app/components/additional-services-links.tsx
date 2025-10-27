import { ChefHat, Clock, Cone, Leaf, WandSparkles } from "lucide-react";

import { BalloonIcon } from "../_components/icons/balloon";
import { FoodPlateIcon } from "../_components/icons/waitress";

export function AdditionalServicesLinks() {
  const items = [
    {
      href: "/additional-services/catering",
      name: "Custom Branding",
      icon: Leaf,
    },
    {
      href: "/additional-services/catering",
      name: "Mixologists",
      icon: FoodPlateIcon,
    },
    {
      href: "/additional-services/catering",
      name: "Exotic Dancers",
      icon: Cone,
    },
    {
      href: "/additional-services/catering",
      name: "Karaoke Hiro",
      icon: Cone,
    },
    { href: "/additional-services/catering", name: "Catering", icon: ChefHat },
    {
      href: "/additional-services/catering",
      name: "Laser Clay Shooting",
      icon: Clock,
    },
    { href: "/additional-services/catering", name: "Florist", icon: Leaf },
    {
      href: "/additional-services/catering",
      name: "Magicians",
      icon: WandSparkles,
    },
    { href: "/additional-services/catering", name: "DJ", icon: Cone },
    {
      href: "/additional-services/catering",
      name: "Clowns",
      icon: BalloonIcon,
    },
    {
      href: "/additional-services/catering",
      name: "Topless Waiters/Waitresses",
      icon: FoodPlateIcon,
    },
  ];

  return (
    <div className="grid gap-x-2 gap-y-6 lg:grid-cols-2">
      {items.map(({ name, icon: Icon }) => (
        <div className="flex items-center gap-6" key={name}>
          <div className="rounded-full bg-white-stroke p-2">
            <Icon className="shrink-0 text-neutral-gray" />
          </div>
          <span className="text-dark-grey">{name}</span>
        </div>
      ))}
    </div>
  );
}
