"use client";

import { Vessel } from "@workspace/schemas/vessel";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@workspace/ui/components/tabs";
import { useState } from "react";

import { VesselFormType } from "../../_types/vessel-type";
import { AdditionalServiceDetail } from "./additional-service-detail";
import { EventDetail } from "./event-detail";
import { FABDetail } from "./fab-detail";
import { GeneralInformationDetail } from "./general-information-detail";
import { PackageAndTicketDetail } from "./package-and-ticket-detail";
import { ServiceDetail } from "./service-detail";

function useVesselType(): [VesselFormType, (type: VesselFormType) => void] {
  const [type, setType] = useState<VesselFormType>(VesselFormType.General_Information);
  return [type, setType];
}

type Props = {
  vessel: Vessel;
};

export const VesselDetail = ({ vessel }: Props) => {
  const [type, setType] = useVesselType();

  const tabs = [
    {
      name: "General Information",
      value: VesselFormType.General_Information,
      content: <GeneralInformationDetail vessel={vessel} />,
    },
    {
      name: "Vessel Services",
      value: VesselFormType.Vessel_Services,
      content: <ServiceDetail vessel={vessel} />,
    },
    {
      name: "F&B",
      value: VesselFormType.Fnb,
      content: <FABDetail vessel={vessel} />,
    },
    {
      name: "Additional Services",
      value: VesselFormType.Additional_Services,
      content: <AdditionalServiceDetail vessel={vessel} />,
    },
    {
      name: "Public Holiday & Events",
      value: VesselFormType.Public_Holidays_And_Events,
      content: <EventDetail vessel={vessel} />,
    },
    {
      name: "Packages & Tickets",
      value: VesselFormType.Packages_And_Tickets,
      content: <PackageAndTicketDetail vessel={vessel} />,
    },
  ];

  return (
    <Tabs defaultValue={type} className="h-full w-full">
      <TabsList>
        {tabs.map((tab) => (
          <TabsTrigger key={tab.value} value={tab.value} onClick={() => setType(tab.value)}>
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
};
