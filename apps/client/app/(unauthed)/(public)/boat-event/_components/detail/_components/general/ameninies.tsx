import {
  Anchor,
  Clock,
  Coffee,
  Headphones,
  Heart,
  Mail,
  Moon,
  Pin,
  Pizza,
  Sun,
  Users,
} from "lucide-react";

const ICONS = {
  Pin,
  Heart,
  Anchor,
  Users,
  Clock,
  Sun,
  Moon,
  Coffee,
  Pizza,
  Mail,
  Headphones,
};

type Amenity = {
  amenity_icon: keyof typeof ICONS;
  amenity_name: string;
  documentId: string | number;
};

export function AmenitiesList({ amenities }: { amenities: Amenity[] }) {
  return (
    <div className="mt-2 ml-2">
      <div className="text-muted-foreground flex cursor-pointer items-center gap-1 text-xl font-normal">
        Amenities
      </div>
      <div className="flex flex-wrap gap-3 mt-5">
        {amenities.map((item) => {
          const Icon = ICONS[item.amenity_icon] || Pin;

          return (
            <div
              key={item.documentId}
              className="inline-flex items-center gap-3 rounded-full border border-[#DDD] bg-white px-4 py-2 shadow-sm hover:bg-gray-50 transition"
            >
              <Icon size={20} className="text-muted-foreground" />
              <span className="text-sm font-medium text-muted-foreground">{item.amenity_name}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
