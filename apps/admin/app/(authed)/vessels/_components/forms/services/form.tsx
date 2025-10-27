import { FormHeader } from "@admin/app/_components/form-header";
import { withActivatedForm } from "@admin/app/_hoc/withActivatedForm";
import { AdditionalFeeForm } from "@admin/server/api/schemas/vessel/additional-fee";
import { StaffRateRuleForm } from "@admin/server/api/schemas/vessel/staff-rate-rule";
import { Button } from "@workspace/ui/components/button";
import { LoadingOverlay } from "@workspace/ui/components/loading-overlay";
import { DollarSign, Plus, User2 } from "lucide-react";
import { ComponentType, useMemo } from "react";

import { useVesselForm } from "../../../_hooks/vessel-form";
import VesselFormButton from "../button";
import { AdditionalFeeDialog, StaffRuleDialog } from "./dialog";
import { AdditionalFeeTable, StaffRuleTable } from "./table";

type Props = {
  isActivated: boolean;
};

function VesselServicesForm({ isActivated }: Props) {
  const { vessel, patchVessel, loading } = useVesselForm();

  const readOnly = !isActivated;

  const updateFees = (data: AdditionalFeeForm[]) => {
    patchVessel({
      additionalFees: data,
    });
  };

  const addFee = (data: AdditionalFeeForm) => {
    if (vessel?.additionalFees) {
      updateFees([...vessel.additionalFees, data]);
    } else {
      updateFees([data]);
    }
  };

  const updateStaffRules = (data: StaffRateRuleForm[]) => {
    patchVessel({
      staffRateRules: data,
    });
  };

  const addStaffRule = (data: StaffRateRuleForm) => {
    if (vessel?.staffRateRules) {
      updateStaffRules([...vessel.staffRateRules, data]);
    } else {
      updateStaffRules([data]);
    }
  };

  const staleFees = useMemo(() => {
    return vessel?.additionalFees ?? [];
  }, [vessel]);

  const staleStaffRules = useMemo(() => {
    return vessel?.staffRateRules ?? [];
  }, [vessel]);

  return (
    <div>
      {loading && <LoadingOverlay fullScreen size="lg" />}
      <section>
        <div className="flex items-center justify-between mb-4">
          <FormHeader title="Staff Rate Rules" icon={<User2 />} />
          {!readOnly && (
            <StaffRuleDialog
              trigger={
                <Button variant="secondary" size="sm" type="button">
                  <Plus />
                  Add Rule
                </Button>
              }
              onValueChange={(value) => {
                addStaffRule(value);
              }}
            />
          )}
        </div>
        <StaffRuleTable
          staffRules={staleStaffRules}
          onValueChange={(value) => {
            updateStaffRules(value);
          }}
          readOnly={readOnly}
        />
      </section>
      <section className="mt-8">
        <div className="flex items-center justify-between mb-4">
          <FormHeader title="Additional Fees" icon={<DollarSign />} />
          {!readOnly && (
            <AdditionalFeeDialog
              onValueChange={(value) => {
                addFee(value);
              }}
              trigger={
                <Button variant="secondary" size="sm" type="button">
                  <Plus />
                  Add Fee
                </Button>
              }
            />
          )}
        </div>
        <AdditionalFeeTable
          additionalFees={staleFees}
          onValueChange={(value) => {
            updateFees(value);
          }}
          readOnly={readOnly}
        />
      </section>
      <VesselFormButton />
    </div>
  );
}

const WithActivatedVesselServicesForm = withActivatedForm(VesselServicesForm) as ComponentType<
  Omit<Props, "isActivated">
>;

export default WithActivatedVesselServicesForm;
