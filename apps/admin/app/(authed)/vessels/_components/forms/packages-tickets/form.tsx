import { FormHeader } from "@admin/app/_components/form-header";
import { CreatePackagesAndTicketsForm } from "@admin/server/api/schemas/vessel/packages-tickets";
import { Button } from "@workspace/ui/components/button";
import { LoadingOverlay } from "@workspace/ui/components/loading-overlay";
import { Box, Plus, Ticket } from "lucide-react";
import { useMemo } from "react";

import { useVesselForm } from "../../../_hooks/vessel-form";
import VesselFormButton from "../button";
import { PackageTicketDialog } from "./dialog";
import { PackageTicketTable } from "./table";

export const VesselPackagesTicketsForm = () => {
  const { vessel, patchVessel, loading } = useVesselForm();

  const allowTicketedCharter = vessel.allowTicketedCharter || false;

  const updatePackageOrTicket = (data: CreatePackagesAndTicketsForm[]) => {
    patchVessel({
      packagesAndTickets: data,
    });
  };

  const addPackageOrTicket = (item: CreatePackagesAndTicketsForm) => {
    if (vessel?.packagesAndTickets) {
      const current = vessel?.packagesAndTickets ?? [];
      updatePackageOrTicket([...current, item]);
    } else {
      updatePackageOrTicket([item]);
    }
  };

  const packages = useMemo(() => {
    return vessel?.packagesAndTickets?.filter((item) => item.type === "PACKAGE") ?? [];
  }, [vessel]);

  const tickets = useMemo(() => {
    return vessel?.packagesAndTickets?.filter((item) => item.type === "TICKET") ?? [];
  }, [vessel]);

  return (
    <>
      {loading && <LoadingOverlay fullScreen size="lg" />}
      <section>
        <div className="flex items-center justify-between mb-4">
          <FormHeader title="Packages" icon={<Box />} />
          <PackageTicketDialog
            type="PACKAGE"
            onValueChange={(item) => addPackageOrTicket({ ...item, type: "PACKAGE" })}
            trigger={
              <Button size="sm" variant="secondary">
                <Plus />
                Add Package
              </Button>
            }
          />
        </div>
        <PackageTicketTable
          items={packages}
          onValueChange={(updatedList) => {
            const tickets = vessel?.packagesAndTickets?.filter((i) => i.type === "TICKET") ?? [];
            patchVessel({ packagesAndTickets: [...updatedList, ...tickets] });
          }}
          type="PACKAGE"
        />
      </section>
      {allowTicketedCharter && (
        <section>
          <div className="flex items-center justify-between mb-4 mt-16">
            <FormHeader title="Ticketed Charter" icon={<Ticket />} />
            <PackageTicketDialog
              type="TICKET"
              onValueChange={(item) => addPackageOrTicket({ ...item, type: "TICKET" })}
              trigger={
                <Button size="sm" variant="secondary">
                  <Plus />
                  Add Ticket
                </Button>
              }
            />
          </div>
          <PackageTicketTable
            items={tickets}
            onValueChange={(updatedList) => {
              const packages =
                vessel?.packagesAndTickets?.filter((i) => i.type === "PACKAGE") ?? [];
              patchVessel({ packagesAndTickets: [...packages, ...updatedList] });
            }}
            type="TICKET"
          />
        </section>
      )}
      <VesselFormButton />
    </>
  );
};
