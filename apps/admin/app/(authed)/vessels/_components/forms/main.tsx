"use client";

import { defaultMedia } from "@workspace/schemas/media";
import { Vessel } from "@workspace/schemas/role";
import { defaultWharf } from "@workspace/schemas/vessel/wharf";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@workspace/ui/components/tabs";
import { useEffect } from "react";

import { VesselFormProvider, useVesselForm } from "../../_hooks/vessel-form";
import { VesselFormType } from "../../_types/vessel-type";
import VesselAdditionalServicesForm from "./additinal-services/form";
import VesselEventHolidaysForm from "./event-holiday/form";
import VesselFoodBeverageForm from "./food-beverage/form";
import GeneralInformationDetailForm from "./general-informantion/form";
import { VesselPackagesTicketsForm } from "./packages-tickets/form";
import VesselServicesForm from "./services/form";
import SurchargeRuleForm from "./surcharge-rule/form";

interface VesselMainProps {
  mode: "create" | "update";
  defaultValues?: Vessel;
}

const tabs = [
  {
    name: "General Information",
    value: VesselFormType.General_Information,
    content: <GeneralInformationDetailForm />,
  },
  {
    name: "Vessel Services",
    value: VesselFormType.Vessel_Services,
    content: <VesselServicesForm />,
  },
  {
    name: "Custom Surcharge Rule",
    value: VesselFormType.Gender_Surcharge_Rule,
    content: <SurchargeRuleForm />,
  },
  {
    name: "F&B",
    value: VesselFormType.Fnb,
    content: <VesselFoodBeverageForm />,
  },
  {
    name: "Additional Services",
    value: VesselFormType.Additional_Services,
    content: <VesselAdditionalServicesForm />,
  },
  {
    name: "Public Holiday & Events",
    value: VesselFormType.Public_Holidays_And_Events,
    content: <VesselEventHolidaysForm />,
  },
  {
    name: "Packages & Tickets",
    value: VesselFormType.Packages_And_Tickets,
    content: <VesselPackagesTicketsForm />,
  },
];

export function VesselForm({ mode, defaultValues }: VesselMainProps) {
  return (
    <VesselFormProvider mode={mode} defaultValues={defaultValues}>
      <VesselFormContent />
    </VesselFormProvider>
  );
}

function VesselFormContent() {
  const { tab, setTab, mode, vessel, patchVessel } = useVesselForm();
  const foodAndBeverageDefault = vessel?.foodAndBeverages;
  const packagesAndTicketsDefault = vessel?.packagesAndTickets;
  const additionalServices = vessel?.additionalServices;

  useEffect(() => {
    if (mode !== "update") return;
    if (!foodAndBeverageDefault?.beverageMenus) return;

    const normalizedBeverageMenus = foodAndBeverageDefault.beverageMenus.map((item: any) => {
      if (item.beverageMenu) {
        return {
          id: item.beverageMenu.id,
          menuName: item.beverageMenu.menuName,
          menuItems: item.beverageMenu.menuItems,
        };
      }
      return item;
    });

    const normalizedCateringMenus =
      foodAndBeverageDefault?.cateringMenus?.map((cm: any) => ({
        ...cm,
        id: Number(cm.id) || 0,
        cateringMenu: {
          ...cm.cateringMenu,
          id: Number(cm.cateringMenu?.id) || 0,
          menuItems:
            cm.cateringMenu?.menuItems?.map((mi: any) => ({
              ...mi,
              id: Number(mi.id) || 0,
              fixedNumberGuess: mi.fixedNumberGuess ?? false,
              applicableTime: mi.applicableTime ?? false,
              minimumQtyValue: String(mi.minimumQtyValue) ?? "",
              spendingRuleValue: String(mi.spendingRuleValue) ?? "",
              type: mi.type ?? "MINIMUM_QTY",
              days:
                mi.days == null ? [] : typeof mi.days === "string" ? mi.days.split(",") : mi.days,
              months:
                mi.months == null
                  ? []
                  : typeof mi.months === "string"
                    ? mi.months.split(",")
                    : mi.months,
              image: mi.image == null ? defaultMedia : mi.image,
            })) ?? [],
        },
      })) ?? [];

    const normalizedBeverageAvailability =
      foodAndBeverageDefault?.beverageAvailability?.map((ba: any) => ({
        ...ba,
        startTime: ba.startTime == null ? undefined : ba.startTime,
        endTime: ba.endTime == null ? undefined : ba.endTime,
      })) ?? [];

    const normalizedCateringAvailability =
      foodAndBeverageDefault?.cateringAvailability?.map((ca: any) => ({
        ...ca,
        startTime: ca.startTime == null ? undefined : ca.startTime,
        endTime: ca.endTime == null ? undefined : ca.endTime,
      })) ?? [];

    const vesselFoodAndBeverage = {
      ...foodAndBeverageDefault,
      beverageMenus: normalizedBeverageMenus,
      cateringMenus: normalizedCateringMenus,
      beverageAvailability: normalizedBeverageAvailability,
      cateringAvailability: normalizedCateringAvailability,
    };

    const vesselPackagesTickets = (packagesAndTicketsDefault ?? []).map((pkg) => {
      const normalizedPickupWharf = pkg?.pickupWharf
        ? {
            ...pkg.pickupWharf,
            id: String(pkg.pickupWharf.id) || "",
            lat: String(pkg.pickupWharf.lat) ?? "",
            lon: String(pkg.pickupWharf.lon) ?? "",
            display_name: pkg.pickupWharf.displayName ?? "",
          }
        : defaultWharf;

      const normalizedDropoffWharf = pkg?.dropoffWharf
        ? {
            ...pkg.dropoffWharf,
            id: String(pkg.dropoffWharf.id) || "",
            lat: String(pkg.dropoffWharf.lat) ?? "",
            lon: String(pkg.dropoffWharf.lon) ?? "",
            display_name: pkg.dropoffWharf.displayName ?? "",
          }
        : defaultWharf;

      const normalizedWharfs = (pkg.wharfs ?? []).map((w: any) => {
        const wharfData = w.wharf ?? {};
        return {
          ...w,
          id: String(w.id) || "",
          lat: String(w.lat ?? wharfData.lat ?? "") || "",
          lon: String(w.lon ?? wharfData.lon ?? "") || "",
          display_name: w.display_name ?? wharfData.displayName ?? "",
          wharf: {
            ...wharfData,
            id: String(wharfData.id) || "",
            lat: String(wharfData.lat ?? "") || "",
            lon: String(wharfData.lon ?? "") || "",
            display_name: wharfData.displayName ?? "",
          },
        };
      });

      // const beverageNormalized = (pkg.beverages ?? []).map((w: any) => {
      //   return {
      //     ...w,
      //     itemSelected: String(w.itemSelected) || "",
      //   };
      // });

      const normalizedServices = (pkg.services ?? []).map((w: any) => {
        return {
          ...w,
          extra: w.extra ?? { id: 0, extra_name: w.serviceName },
        };
      });

      return {
        ...pkg,
        pickupWharf: normalizedPickupWharf,
        dropoffWharf: normalizedDropoffWharf,
        wharfs: normalizedWharfs,
        allowAdditionalGuest: pkg.allowAdditionalGuest || false,
        additionalGuestPrice: pkg.additionalGuestPrice || 0,
        services: normalizedServices,
        // beverages: beverageNormalized
      };
    });

    const normalizedAdditionalServices = (additionalServices ?? []).map((service) => {
      return {
        ...service,
        requiredStaff: service.requiredStaff || false,
        staffPrice: Number(service.staffPrice) || 0,
      };
    });

    patchVessel({ foodAndBeverages: vesselFoodAndBeverage });
    patchVessel({ packagesAndTickets: vesselPackagesTickets as any });
    patchVessel({ additionalServices: normalizedAdditionalServices as any });
  }, [mode]);

  return (
    <Tabs defaultValue={tab} className="h-full w-full">
      <TabsList>
        {tabs.map((tab) => (
          <TabsTrigger key={tab.value} value={tab.value} onClick={() => setTab(tab.value)}>
            {tab.name}
          </TabsTrigger>
        ))}
      </TabsList>

      {tabs.map((tab) => (
        <TabsContent key={tab.value} value={tab.value}>
          {tab.content}
        </TabsContent>
      ))}
    </Tabs>
  );
}
