import type { PackagesAndTickets } from "@workspace/schemas/vessel";
import { Vessel } from "@workspace/schemas/vessel";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@workspace/ui/components/dialog";
import type { ReactNode } from "react";

import { PackageContent } from "./package-content";

interface Props {
  children: ReactNode;
  data: PackagesAndTickets;
  asChild?: boolean;
  type: "TICKET" | "PACKAGE";
  vessel: Vessel;
}
export function PackageDialog({ children, asChild, data, type, vessel }: Props) {
  const title = type === "PACKAGE" ? "Package Details" : "Ticketed Charter Details";
  return (
    <Dialog>
      <DialogTrigger asChild={asChild}>{children}</DialogTrigger>
      <DialogContent className="max-h-[90vh] overflow-auto sm:max-w-[80%]">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription aria-describedby={undefined} />
        </DialogHeader>
        <PackageContent data={data} vessel={vessel} />
      </DialogContent>
    </Dialog>
  );
}
