import { Vessel, VesselPost } from "@workspace/schemas/vessel";
import { Clock, DollarSign, Ruler, Users } from "lucide-react";

function OverviewList({ vessel, vesselPost }: { vessel: Vessel; vesselPost: VesselPost }) {
  const rates = (vessel.hourlyRateRules || [])
    .map((r) => r.pricePerHour)
    .filter((v): v is number => typeof v === "number");
  const hourlyRate = rates.length > 0 ? `AUD ${Math.min(...rates)}` : "-";
  const capacity = vesselPost.capacity || "-";
  const length = vesselPost.length ? `${vesselPost.length} ft` : "-";
  const minHours = vesselPost.minimumHours || "-";

  const items = [
    {
      icon: <DollarSign size={24} className="text-[#888]" />,
      label: "HOURLY RATE",
      value: hourlyRate,
    },
    {
      icon: <Users size={24} className="text-[#A6A6B0]" />,
      label: "CAPACITY",
      value: `${capacity} Guests`,
    },
    {
      icon: <Ruler size={24} className="text-[#A6A6B0]" />,
      label: "LENGTH",
      value: length,
    },
    {
      icon: <Clock size={24} className="text-[#A6A6B0]" />,
      label: "MIN HOURS",
      value: `${minHours} hours`,
    },
  ];

  return (
    <div className="w-full flex flex-wrap justify-between gap-4 px-2 sm:px-4 py-4">
      {items.map((item, idx) => (
        <div key={idx} className="flex items-center gap-3 w-[calc(50%-0.5rem)] sm:w-auto flex-grow">
          <div className="flex items-center justify-center w-10 h-10 rounded-full bg-[#F6F8FB] shrink-0">
            {item.icon}
          </div>
          <div className="flex flex-col">
            <span className="text-xs font-semibold text-[#A6A6B0] uppercase">{item.label}</span>
            <span className="text-base font-bold text-black">{item.value}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

export default OverviewList;
