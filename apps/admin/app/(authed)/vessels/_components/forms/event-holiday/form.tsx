import { FormHeader } from "@admin/app/_components/form-header";
import { withActivatedForm } from "@admin/app/_hoc/withActivatedForm";
import { AdditionalFeesSurchargeRuleForm } from "@admin/server/api/schemas/vessel/additional-fees-surcharge-rule";
import { FabSurchargeRuleForm } from "@admin/server/api/schemas/vessel/fab-surcharge-rule";
import { ServiceRuleForm } from "@admin/server/api/schemas/vessel/service-rule";
import { Button } from "@workspace/ui/components/button";
import { LoadingOverlay } from "@workspace/ui/components/loading-overlay";
import { ForkKnifeCrossedIcon, Plus, Ship } from "lucide-react";
import { ComponentType, useMemo } from "react";

import { useVesselForm } from "../../../_hooks/vessel-form";
import VesselFormButton from "../button";
import { AdditionalFeesSurchargeRuleDialog, FabSurchargeRuleDialog, ServiceRuleDialog } from "./dialog";
import { AdditionalFeesSurchargeRuleTable, FabSurchargeRuleTable, ServiceRuleTable } from "./table";

type Props = {
  isActivated: boolean;
};

function VesselEventHolidaysForm({ isActivated }: Props) {
  const { vessel, patchVessel, loading } = useVesselForm();

  const readOnly = !isActivated;

  const updateEventHolidays = (data: ServiceRuleForm[]) => {
    patchVessel({
      serviceRules: data,
    });
  };

  const addEventHoliday = (data: ServiceRuleForm) => {
    if (vessel?.serviceRules) {
      updateEventHolidays([...vessel.serviceRules, data]);
    } else {
      updateEventHolidays([data]);
    }
  };

  const updateFabSurchargeRules = (data: FabSurchargeRuleForm[]) => {
    patchVessel({
      fabSurchargeRules: data,
    });
  };

  const addFabSurchargeRule = (data: FabSurchargeRuleForm) => {
    if (vessel?.fabSurchargeRules) {
      updateFabSurchargeRules([...vessel.fabSurchargeRules, data]);
    } else {
      updateFabSurchargeRules([data]);
    }
  };

  const updateAdditionalFeesSurchargeRules = (data: AdditionalFeesSurchargeRuleForm[]) => {
    patchVessel({
      additionalFeesSurchargeRules: data,
    });
  };

  const addAdditionalFeesSurchargeRule = (data: AdditionalFeesSurchargeRuleForm) => {
    if (vessel?.additionalFeesSurchargeRules) {
      updateAdditionalFeesSurchargeRules([...vessel.additionalFeesSurchargeRules, data]);
    } else {
      updateAdditionalFeesSurchargeRules([data]);
    }
  };

  const staleServiceRules = useMemo(() => {
    return vessel?.serviceRules ?? [];
  }, [vessel]);

  const staleFabSurchargeRules = useMemo(() => {
    return vessel?.fabSurchargeRules ?? [];
  }, [vessel]);

  const staleAdditionalFeesSurchargeRules = useMemo(() => {
    return vessel?.additionalFeesSurchargeRules ?? [];
  }, [vessel]);

  return (
    <div>
      <>
        {loading && <LoadingOverlay fullScreen size="lg" />}
        <section>
          <div className="flex items-center justify-between mb-4">
            <FormHeader title="Vessel Service Rule(s)" icon={<Ship />} />
            {!readOnly && (
              <ServiceRuleDialog
                trigger={
                  <Button variant="secondary" size="sm" type="button">
                    <Plus />
                    Add Rule
                  </Button>
                }
                onValueChange={(value) => {
                  addEventHoliday(value);
                }}
              />
            )}
          </div>
          <ServiceRuleTable
            serviceRules={staleServiceRules}
            onValueChange={(value) => {
              updateEventHolidays(value);
            }}
            readOnly={readOnly}
          />
        </section>

        <section className="mt-8">
          <div className="flex items-center justify-between mb-4">
            <FormHeader title="F&B Surcharge Rule(s)" icon={<ForkKnifeCrossedIcon />} />
            {!readOnly && (
              <FabSurchargeRuleDialog
                trigger={
                  <Button variant="secondary" size="sm" type="button">
                    <Plus />
                    Add Rule
                  </Button>
                }
                onValueChange={(value) => {
                  addFabSurchargeRule(value);
                }}
              />
            )}
          </div>
          <FabSurchargeRuleTable
            serviceRules={staleFabSurchargeRules}
            onValueChange={(value) => {
              updateFabSurchargeRules(value);
            }}
            readOnly={readOnly}
          />
        </section>

        <section className="mt-8">
          <div className="flex items-center justify-between mb-4">
            <FormHeader title="Additional Fee Surcharge Rule(s)" icon={<ForkKnifeCrossedIcon />} />
            {!readOnly && (
              <AdditionalFeesSurchargeRuleDialog
                trigger={
                  <Button variant="secondary" size="sm" type="button">
                    <Plus />
                    Add Rule
                  </Button>
                }
                onValueChange={(value) => {
                  addAdditionalFeesSurchargeRule(value);
                }}
              />
            )}
          </div>
          <AdditionalFeesSurchargeRuleTable
            serviceRules={staleAdditionalFeesSurchargeRules}
            onValueChange={(value) => {
              updateAdditionalFeesSurchargeRules(value);
            }}
            readOnly={readOnly}
          />
        </section>
        <VesselFormButton />
      </>
    </div>
  );
}

const WithActivatedVesselEventHolidaysForm = withActivatedForm(
  VesselEventHolidaysForm
) as ComponentType<Omit<Props, "isActivated">>;

export default WithActivatedVesselEventHolidaysForm;
