import { FormHeader } from "@admin/app/_components/form-header";
import { withActivatedForm } from "@admin/app/_hoc/withActivatedForm";
import { AdditionalServiceForm } from "@admin/server/api/schemas/vessel/additional-service";
import { Button } from "@workspace/ui/components/button";
import { LoadingOverlay } from "@workspace/ui/components/loading-overlay";
import { Grid2x2Plus, Plus } from "lucide-react";
import { ComponentType, useMemo } from "react";

import { useVesselForm } from "../../../_hooks/vessel-form";
import VesselFormButton from "../button";
import { AdditionalServiceDialog } from "./dialog";
import { AdditionalServiceTable } from "./table";

type Props = {
  isActivated: boolean;
};

function VesselAdditionalServicesForm({ isActivated }: Props) {
  const { vessel, patchVessel, loading } = useVesselForm();

  const readOnly = !isActivated;

  const addAdditionalService = (data: AdditionalServiceForm) => {
    patchVessel({
      ...vessel,
      additionalServices: [...(vessel.additionalServices ?? []), data],
    });
  };

  const updateAdditionalServices = (data: AdditionalServiceForm[]) => {
    patchVessel({
      additionalServices: data,
    });
  };

  const staleAdditionalServices = useMemo(() => {
    return vessel?.additionalServices ?? [];
  }, [vessel]);

  return (
    <div>
      {loading && <LoadingOverlay fullScreen size="lg" />}
      <section>
        <div className="flex items-center justify-between mb-4">
          <FormHeader
            title="Additional Services  & Availability Configurations"
            icon={<Grid2x2Plus />}
          />
          {!readOnly && (
            <AdditionalServiceDialog
              trigger={
                <Button variant="secondary" size="sm" type="button">
                  <Plus />
                  Add Services
                </Button>
              }
              onValueChange={(value) => {
                addAdditionalService(value);
              }}
            />
          )}
        </div>
        <AdditionalServiceTable
          additionalServices={staleAdditionalServices}
          onValueChange={(value) => {
            updateAdditionalServices(value);
          }}
          readOnly={readOnly}
        />
      </section>
      <VesselFormButton />
    </div>
  );
}

const WithActivatedVesselAdditionalServicesForm = withActivatedForm(
  VesselAdditionalServicesForm
) as ComponentType<Omit<Props, "isActivated">>;

export default WithActivatedVesselAdditionalServicesForm;
