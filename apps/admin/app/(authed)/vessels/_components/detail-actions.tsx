import { withActivated } from "@admin/app/_hoc/withActivated";
import { Vessel } from "@workspace/schemas/vessel";
import { Button } from "@workspace/ui/components/button";
import { Ban, Check, FileX, SquarePenIcon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { ActivateVesselDialog, DeactivateVesselDialog, DiscardVesselDialog } from "./dialog";

type Props = {
  vessel: Vessel;
};

const VesselDetailActionsComponent = ({ vessel }: Props) => {
  const [active, setActive] = useState(false);
  const [deactivate, setDeactivate] = useState(false);
  const [discard, setDiscard] = useState(false);

  return (
    <div className="flex items-center gap-2">
      <ActivateVesselDialog vessel={vessel} open={active} onOpenChange={setActive} />
      <DeactivateVesselDialog vessel={vessel} open={deactivate} onOpenChange={setDeactivate} />
      <DiscardVesselDialog vessel={vessel} open={discard} onOpenChange={setDiscard} />
      {vessel.vesselStatus === "ACTIVATED" && (
        <Button variant="secondary" onClick={() => setDeactivate(true)}>
          <Ban className="size-4" />
          Deactivate
        </Button>
      )}
      {vessel.vesselStatus === "DEACTIVATED" && (
        <Button variant="secondary" onClick={() => setActive(true)}>
          <Check className="size-4" />
          Activate
        </Button>
      )}
      {vessel.vesselStatus === "DRAFT" && (
        <Button variant="secondary" onClick={() => setDiscard(true)}>
          <FileX className="size-4" />
          Discard
        </Button>
      )}
      {(vessel.vesselStatus === "ACTIVATED" || vessel.vesselStatus === "DRAFT") && (
        <Link href={`/vessels/${vessel.documentId}/edit`}>
          <Button variant="default">
            <SquarePenIcon className="size-4" />
            Edit
          </Button>
        </Link>
      )}
    </div>
  );
};

export const VesselDetailActions = withActivated(VesselDetailActionsComponent);
