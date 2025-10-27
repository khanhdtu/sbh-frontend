"use client";

import { Vessel, VesselPost } from "@workspace/schemas/vessel";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@workspace/ui/components/accordion";
import { Card } from "@workspace/ui/components/card";

import BoatPage from "./_components/BoatPage";
import { AdditionalServiceDetail } from "./_components/additional-service-detail";
import { FaqBlock } from "./_components/faq-block";
import { VesselContentSection } from "./_components/general/general";
import { PackageAndTicketDetail } from "./_components/package-and-ticket-detail";
import { PriceDetail } from "./_components/price-detail";

type Props = {
  vessel: Vessel;
  vesselPost: VesselPost | undefined;
};
export const VesselClientDetail = ({ vessel, vesselPost }: Props) => {
  return (
    <div>
      {vesselPost ? (
        <VesselContentSection vesselPost={vesselPost} vessel={vessel}></VesselContentSection>
      ) : null}

      <Accordion
        type="multiple"
        className="flex-1"
        defaultValue={["price-detail", "package-detail", "additional-service-detail", "faq-block"]}
      >
        <AccordionItem
          value="price-detail"
          className="p-0 mt-2 data-[state=closed]:border-none data-[state=open]:border-none"
        >
          <Card className="p-0 mt-2">
            <AccordionTrigger className="px-10 text-muted-foreground flex cursor-pointer items-center text-xl font-normal">
              Pricing
            </AccordionTrigger>
            <AccordionContent>
              <div className="p-4">
                <PriceDetail vessel={vessel} />
              </div>
            </AccordionContent>
          </Card>
        </AccordionItem>
        <AccordionItem
          value="package-detail"
          className="p-0 mt-2 data-[state=closed]:border-none data-[state=open]:border-none"
        >
          <Card className="p-0 mt-2">
            <AccordionTrigger className="px-10 text-muted-foreground flex cursor-pointer items-center text-xl font-normal">
              Packages & Ticketed Charter
            </AccordionTrigger>
            <AccordionContent>
              <div className="p-4">
                <PackageAndTicketDetail vessel={vessel} />
              </div>
            </AccordionContent>
          </Card>
        </AccordionItem>
        <AccordionItem
          value="additional-service-detail"
          className="p-0 mt-2 data-[state=closed]:border-none data-[state=open]:border-none"
        >
          <Card className="p-0 mt-2">
            <AccordionTrigger className="px-10 text-muted-foreground flex cursor-pointer items-center text-xl font-normal">
              Services
            </AccordionTrigger>
            <AccordionContent>
              <div className="p-4">
                <AdditionalServiceDetail vessel={vessel} />
              </div>
            </AccordionContent>
          </Card>
        </AccordionItem>
        <AccordionItem
          value="faq-block"
          className="p-0 mt-2 data-[state=closed]:border-none data-[state=open]:border-none"
        >
          <Card className="p-0 mt-2">
            <AccordionTrigger className="px-10 text-muted-foreground flex cursor-pointer items-center text-xl font-normal">
              FAQ
            </AccordionTrigger>
            <AccordionContent>
              <div className="p-4">
                <FaqBlock vesselPost={vesselPost} />
              </div>
            </AccordionContent>
          </Card>
        </AccordionItem>
      </Accordion>
      <BoatPage />
    </div>
  );
};
