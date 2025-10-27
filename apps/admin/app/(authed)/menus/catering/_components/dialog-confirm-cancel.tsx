import { Button } from "@workspace/ui/components/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@workspace/ui/components/dialog";
import React from "react";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  handleCancel: () => void;
  title: string;
  message: string;
}

export function DialogConfirmCancel({ open, onOpenChange, handleCancel, title, message }: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{message}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button className="w-28" onClick={handleCancel}>
            Yes
          </Button>
          <DialogClose asChild>
            <Button variant="secondary" className="w-28">
              No
            </Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
