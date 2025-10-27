import { PackagesAndTickets } from "@workspace/schemas/vessel";
import { useEffect, useState } from "react";
import { UseFormReturn, useWatch } from "react-hook-form";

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
  addedEvents?: AddedEvent[],
  selectedOccasion?: { id: number; name: string } | null,
  form?: UseFormReturn<any>
) {
  const [selectedPackages, setSelectedPackages] = useState<PackagesAndTickets[]>([]);
  const [selectedPackage, setSelectedPackage] = useState<PackagesAndTickets | null>(null);

  // ✅ Luôn gọi useWatch, nếu không có form thì trả về undefined
  const watchedPackageId = useWatch({
    control: form?.control,
    name: "eventPackageID",
  });

  // fallback nếu không có form
  const effectivePackageId = watchedPackageId ?? packageId;

  useEffect(() => {
    if (!charterDate) return;

    const charterDay = new Date(charterDate);

    let _selectedPackages =
      packagesAndTickets?.filter((pkg) => pkg.type?.includes(charterType?.slice(0, 3) || "")) || [];

    // loại bỏ OCCASION nếu chưa chọn selectedOccasion
    if (!selectedOccasion) {
      _selectedPackages = _selectedPackages.filter(
        (pkg) => pkg.eventAndHoliday?.type !== "OCCASION"
      );
    }

    // lọc theo ngày
    _selectedPackages = _selectedPackages.filter((pkg) => {
      const e = pkg.eventAndHoliday;
      if (!e) return true;

      if (e.datetimes?.length) {
        return e.datetimes.some((dt) => {
          const start = new Date(dt.startDate);
          const end = new Date(dt.endDate);
          return charterDay >= start && charterDay <= end;
        });
      }

      if (e.type === "OCCASION" && !selectedOccasion) return false;
      return true;
    });

    let _selectedPackage: PackagesAndTickets | null = null;

    // ưu tiên 1: theo addedEvents
    if (addedEvents?.length) {
      const firstEvent = addedEvents[0];
      const matchedByType = _selectedPackages.filter(
        (pkg) => pkg.eventAndHoliday?.type === firstEvent.type
      );
      if (matchedByType.length > 0) _selectedPackage = matchedByType[0];
    }

    // ưu tiên 2: theo selectedOccasion
    if (selectedOccasion && !_selectedPackage) {
      const matchedOccasionPkg = packagesAndTickets.find(
        (pkg) =>
          pkg.eventAndHoliday?.type === "OCCASION" &&
          pkg.eventAndHoliday?.name?.trim().toLowerCase() ===
            selectedOccasion.name?.trim().toLowerCase()
      );
      if (matchedOccasionPkg) _selectedPackage = matchedOccasionPkg;
    }

    // ưu tiên 3: theo packageId / watchedPackageId (uuid)
    if (effectivePackageId && !_selectedPackage) {
      const matchedByUuid = _selectedPackages.find(
        (pkg) => String(pkg.uuid) === String(effectivePackageId)
      );
      if (matchedByUuid) _selectedPackage = matchedByUuid;
    }

    setSelectedPackages([..._selectedPackages]);
    setSelectedPackage(_selectedPackage ? { ..._selectedPackage } : null);
  }, [
    charterType,
    charterDate,
    addedEvents,
    packagesAndTickets,
    selectedOccasion,
    effectivePackageId,
  ]);

  return { selectedPackages, selectedPackage };
}
