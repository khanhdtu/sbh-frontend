import {
  CreateVessel,
  UpdateVessel,
  VesselForm,
  vesselFormSchema,
} from "@admin/server/api/schemas/vessel/vessel";
import { api } from "@admin/trpc/react";
import { Vessel } from "@workspace/schemas/vessel";
import { ReactNode, createContext, useContext, useState } from "react";
import { toast } from "sonner";

import { VesselFormType } from "../_types/vessel-type";
import { useInvalidate } from "./invalidate";

type VesselFormContextType = {
  vessel: Partial<VesselForm>;
  setVessel: (vessel: VesselForm) => void;
  patchVessel: (value: Partial<VesselForm>) => void;
  tab: VesselFormType;
  setTab: (tab: VesselFormType) => void;
  mode: "create" | "update";
  submit: (type: "draft" | "vessel") => void;
  loading: boolean;
  setLoading: (loading: boolean) => void;
};

const VesselFormContext = createContext<VesselFormContextType | undefined>(undefined);

interface VesselFormProviderProps {
  children: ReactNode;
  mode: "create" | "update";
  defaultValues?: Vessel;
}

export function VesselFormProvider({ children, mode, defaultValues }: VesselFormProviderProps) {
  const [tab, setTab] = useState<VesselFormType>(VesselFormType.General_Information);
  const [vessel, setVessel] = useState<Partial<VesselForm>>(
    defaultValues
      ? {
          vesselName: defaultValues.vesselName,
          type: defaultValues.type,
          allowTicketedCharter: defaultValues.allowTicketedCharter,
          turnaroundTime: defaultValues.turnaroundTime,
          // selectableWharves: defaultValues.selectableWharves,
          wharf: (defaultValues.wharf as any) ?? [],
          vesselManager: defaultValues.vesselManager ?? undefined,
          googleCalendarURL: defaultValues.googleCalendarURL ?? "",
          hourlyRateRules: (defaultValues as any).hourlyRateRules ?? [],
          wharfFeeRules: (defaultValues as any).wharfFeeRules ?? [],
          staffRateRules: defaultValues.staffRateRules ?? [],
          additionalFees: defaultValues.additionalFees ?? [],
          additionalServices: (defaultValues as any).additionalServices ?? [],
          foodAndBeverages: defaultValues.foodAndBeverages,
          fabSurchargeRules: defaultValues.fabSurchargeRules ?? [],
          extraSurchargeRules: defaultValues.extraSurchargeRules ?? [],
          additionalFeesSurchargeRules: defaultValues.additionalFeesSurchargeRules ?? [],
          serviceRules: defaultValues.serviceRules ?? [],
          packagesAndTickets: defaultValues.packagesAndTickets ?? [],
          minimumSubTotals: defaultValues.minimumSubTotals ?? [],
          minimumSpendCatering: defaultValues.minimumSpendCatering ?? 0,
          allowGenderSurcharge: defaultValues.allowGenderSurcharge ?? false,
          genderSurcharge: defaultValues.genderSurcharge ?? 0,
          maleRatio: defaultValues.maleRatio ?? 0,
          femaleRatio: defaultValues.femaleRatio ?? 0,
        }
      : {}
  );

  const { invalidate } = useInvalidate(defaultValues?.documentId);

  const { mutate: createVessel } = api.vessel.create.useMutation({
    onSuccess: () => {
      toast.success("Vessel created successfully");
      invalidate();
    },
    onError: () => {
      toast.error("Failed to create vessel");
      setLoading(false);
    },
  });

  const { mutate: updateVessel } = api.vessel.update.useMutation({
    onSuccess: () => {
      toast.success("Vessel updated successfully");
      invalidate();
    },
    onError: () => {
      toast.error("Failed to update vessel");
    },
  });

  const stripRuleIds = (rules: any[] | undefined) =>
    (rules ?? []).map((rule) => {
      rule.id = undefined;
      return rule;
    });

  const [loading, setLoading] = useState(false);

  const submit = async (type: "draft" | "vessel") => {
    if (!vessel) return;

    setLoading(true);
    try {
      console.log("vessel", vessel);
      const parsedVessel = vesselFormSchema.safeParse(vessel);
      console.log("parsedVessel", parsedVessel);

      if (!parsedVessel.success) {
        const formattedError = parsedVessel.error.format();
        const errorMessages = Object.values(formattedError)
          .map((field) => (typeof field === "object" && "_errors" in field ? field._errors : []))
          .flat();
        errorMessages.forEach((error) => {
          toast.error(error);
        });

        return;
      }

      const validatedVessel = parsedVessel.data;

      if (mode === "create") {
        const request: CreateVessel = {
          vesselName: validatedVessel.vesselName,
          type: validatedVessel.type,
          turnaroundTime: validatedVessel.turnaroundTime,
          googleCalendarURL: validatedVessel.googleCalendarURL,
          allowTicketedCharter: validatedVessel.allowTicketedCharter,
          wharf: validatedVessel.wharf,
          vesselStatus: type === "draft" ? "DRAFT" : "ACTIVATED",
          vesselManager: validatedVessel.vesselManager,
          hourlyRateRules: stripRuleIds(validatedVessel.hourlyRateRules),
          wharfFeeRules: stripRuleIds(validatedVessel.wharfFeeRules),
          minimumSubTotals: stripRuleIds(validatedVessel.minimumSubTotals),
          // Vessel Services
          staffRateRules: validatedVessel.staffRateRules,
          additionalFees: validatedVessel.additionalFees,
          additionalServices: validatedVessel.additionalServices,
          foodAndBeverages: validatedVessel.foodAndBeverages,
          fabSurchargeRules: validatedVessel.fabSurchargeRules,
          extraSurchargeRules: validatedVessel.extraSurchargeRules,
          additionalFeesSurchargeRules: validatedVessel.additionalFeesSurchargeRules,
          serviceRules: validatedVessel.serviceRules,
          packagesAndTickets: validatedVessel.packagesAndTickets,
          genderSurcharge: validatedVessel.genderSurcharge,
          maleRatio: validatedVessel.maleRatio,
          femaleRatio: validatedVessel.femaleRatio,
          allowGenderSurcharge: validatedVessel.allowGenderSurcharge,
        };
        await createVessel(request);
      } else {
        if (!defaultValues) return;
        const request: UpdateVessel = {
          documentId: defaultValues.documentId,
          vesselName: validatedVessel.vesselName,
          type: validatedVessel.type,
          turnaroundTime: validatedVessel.turnaroundTime,
          googleCalendarURL: validatedVessel.googleCalendarURL,
          allowTicketedCharter: validatedVessel.allowTicketedCharter,
          wharf: validatedVessel.wharf,
          vesselStatus: type === "draft" ? "DRAFT" : "ACTIVATED",
          vesselManager: validatedVessel.vesselManager,
          hourlyRateRules: stripRuleIds(validatedVessel.hourlyRateRules),
          wharfFeeRules: stripRuleIds(validatedVessel.wharfFeeRules),
          minimumSubTotals: stripRuleIds(validatedVessel.minimumSubTotals),
          minimumSpendCatering: validatedVessel.minimumSpendCatering,

          // Vessel Services
          staffRateRules: validatedVessel.staffRateRules,
          additionalFees: validatedVessel.additionalFees,
          additionalServices: validatedVessel.additionalServices,
          foodAndBeverages: validatedVessel.foodAndBeverages,
          fabSurchargeRules: validatedVessel.fabSurchargeRules,
          extraSurchargeRules: validatedVessel.extraSurchargeRules,
          serviceRules: validatedVessel.serviceRules,
          packagesAndTickets: validatedVessel.packagesAndTickets,
          additionalFeesSurchargeRules: validatedVessel.additionalFeesSurchargeRules,
          allowGenderSurcharge: validatedVessel.allowGenderSurcharge,
          genderSurcharge: validatedVessel.genderSurcharge,
          maleRatio: validatedVessel.maleRatio,
          femaleRatio: validatedVessel.femaleRatio,
        };
        await updateVessel(request);
      }
    } finally {
      setLoading(false);
    }
  };

  const patchVessel = (value: Partial<VesselForm>) => {
    setVessel((prev) => ({ ...prev, ...value }));
  };

  return (
    <VesselFormContext.Provider
      value={{
        tab,
        setTab,
        mode,
        vessel,
        setVessel,
        patchVessel,
        submit,
        loading,
        setLoading,
      }}
    >
      {children}
    </VesselFormContext.Provider>
  );
}

export function useVesselForm() {
  const context = useContext(VesselFormContext);
  if (context === undefined) {
    throw new Error("useVesselForm must be used within a VesselFormProvider");
  }
  return context;
}
