import { withActivated } from "@admin/app/_hoc/withActivated";
import { env } from "@admin/env";
import { VesselAndVesselPost } from "@workspace/schemas/vessel";
import { Button } from "@workspace/ui/components/button";
import { Ban, Eye, FileX, SquarePen, UndoDot } from "lucide-react";
import Link from "next/link";
import { ComponentPropsWithRef, useState } from "react";

import { ActivateVesselDialog, DeactivateVesselDialog, DiscardVesselDialog } from "./dialog";

type Props = ComponentPropsWithRef<"div"> & {
  vessel: VesselAndVesselPost;
};

function VesselAction({ vessel }: Props) {
  const [active, setActive] = useState(false);
  const [deactivate, setDeactivate] = useState(false);
  const [discard, setDiscard] = useState(false);

  return (
    <>
      <ActivateVesselDialog vessel={vessel} open={active} onOpenChange={setActive} />
      <DeactivateVesselDialog vessel={vessel} open={deactivate} onOpenChange={setDeactivate} />
      <DiscardVesselDialog vessel={vessel} open={discard} onOpenChange={setDiscard} />
      <div className="flex items-center gap-7">
        {vessel.vesselStatus === "ACTIVATED" && (
          <Button variant="table" size="table" onClick={() => setDeactivate(true)}>
            <Ban className="h-4 w-4" />
            <span className="text-neutral-gray font-normal w-20">Deactivate</span>
          </Button>
        )}
        {vessel.vesselStatus === "DEACTIVATED" && (
          <Button variant="table" size="table" onClick={() => setActive(true)}>
            <UndoDot className="h-4 w-4" />
            <span className="text-neutral-gray font-normal w-20 text-left">Activate</span>
          </Button>
        )}
        {vessel.vesselStatus === "DRAFT" && (
          <Button variant="table" size="table" onClick={() => setDiscard(true)}>
            <FileX className="h-4 w-4" />
            <span className="text-neutral-gray font-normal w-20">Discard</span>
          </Button>
        )}
        <Link href={`/vessels/${vessel.documentId}/detail`}>
          <Button variant="table" size="table">
            <SquarePen className="h-4 w-4" />
            <span className="">Detail</span>
          </Button>
        </Link>
        {(vessel.vesselStatus === "ACTIVATED" || vessel.vesselStatus === "DRAFT") && (
          <Link href={`/vessels/${vessel.documentId}/edit`}>
            <Button variant="table" size="table">
              <SquarePen className="h-4 w-4" />
              <span className="">Edit</span>
            </Button>
          </Link>
        )}
        <Link
          href={`${env.NEXT_PUBLIC_CLIENT_END_POINT}/boat/${vessel.documentId}/detail`}
          target="_blank"
          rel="noopener noreferrer"
        >
          <Button variant="table" size="table">
            <Eye className="h-4 w-4" />
            <span className="">View</span>
          </Button>
        </Link>
      </div>
    </>
  );
}

const WithActivatedVesselAction = withActivated(VesselAction);

export default WithActivatedVesselAction;
