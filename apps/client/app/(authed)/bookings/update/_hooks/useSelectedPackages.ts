import { PackagesAndTickets } from "@workspace/schemas/vessel";
import { useEffect, useState } from "react";

type AddedEvent = {
  id: number;
  type: string;
  documentId: string;
  name?: string;
  isActive?: boolean;
  datetimes?: { startDate: Date; endDate: Date }[] | null;
};

export function useSelectedPackages(
  packagesAndTickets: PackagesAndTickets[],
  charterType: string,
  packageId: string,
  charterDate: string,
  addedEvents?: AddedEvent[]
) {
  const [selectedPackages, setSelectedPackages] = useState<PackagesAndTickets[]>([]);
  const [selectedPackage, setSelectedPackage] = useState<PackagesAndTickets | null>(null);

  useEffect(() => {
    const charterDay = new Date(charterDate);

    let _selectedPackages =
      packagesAndTickets?.filter((pkg) => pkg.type?.includes(charterType?.slice(0, 3))) || [];

    let _selectedPackage: PackagesAndTickets | null = null;

    if (addedEvents?.length) {
      const matchedPkg = _selectedPackages.find((pkg) => {
        if (!pkg.eventAndHoliday?.name) return false;
        return addedEvents.some((event) => {
          return event.type === charterType && event.name == pkg.eventAndHoliday?.name;
        });
      });

      if (matchedPkg) {
        _selectedPackages = [matchedPkg];
        _selectedPackage = matchedPkg;
      }
    }

    if (!_selectedPackage) {
      _selectedPackages = _selectedPackages.filter((pkg) =>
        pkg.eventAndHoliday?.datetimes?.some((dt) => {
          const start = new Date(dt.startDate);
          const end = new Date(dt.endDate);
          return charterDay >= start && charterDay <= end;
        })
      );

      _selectedPackage =
        _selectedPackages.length === 1
          ? _selectedPackages[0]
          : _selectedPackages.find((pkg) => pkg.id.toString() === packageId) || null;
    }

    setSelectedPackages(_selectedPackages);
    setSelectedPackage(_selectedPackage);
  }, [charterType, packageId, charterDate, addedEvents, packagesAndTickets]);

  return { selectedPackages, selectedPackage };
}
