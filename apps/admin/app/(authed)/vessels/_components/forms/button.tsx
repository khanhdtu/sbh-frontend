import { withActivated } from "@admin/app/_hoc/withActivated";
import { Button } from "@workspace/ui/components/button";
import { useRouter } from "next/navigation";

import { useVesselForm } from "../../_hooks/vessel-form";

function VesselFormButton() {
  const router = useRouter();

  const { submit } = useVesselForm();

  const handleSaveDraft = () => {
    submit("draft");
  };

  const handleSaveVessel = () => {
    submit("vessel");
  };

  return (
    <div className="flex items-center justify-between mt-8">
      <Button variant="secondary" type="button" onClick={() => router.push("/vessels")}>
        Cancel
      </Button>
      <div className="flex gap-4">
        <Button variant="secondary" type="button" onClick={handleSaveDraft}>
          Save Draft
        </Button>
        <Button type="button" onClick={handleSaveVessel}>
          Save Vessel
        </Button>
      </div>
    </div>
  );
}

const WithActivatedVesselFormButton = withActivated(VesselFormButton);

export default WithActivatedVesselFormButton;
