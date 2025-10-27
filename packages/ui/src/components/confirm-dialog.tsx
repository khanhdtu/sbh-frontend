"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@workspace/ui/components/alert-dialog";
import { ReactNode } from "react";

interface TextShape {
  header: ReactNode;
  description: ReactNode;
  action: ReactNode;
  cancel: ReactNode;
}

interface Prop {
  children?: ReactNode;
  text?: Partial<TextShape>;
  asChild?: boolean;
  onConfirm?: () => void;
}

export function ConfirmDialog({ children, asChild, text, onConfirm }: Prop) {
  return (
    <AlertDialog>
      {children ? (
        <AlertDialogTrigger asChild={asChild} className="w-full">
          {children}
        </AlertDialogTrigger>
      ) : null}
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{text?.header ?? "Are you absolutely sure?"}</AlertDialogTitle>
          <AlertDialogDescription>
            {text?.description ?? "This action cannot be undone."}
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter>
          <AlertDialogAction onClick={onConfirm}>{text?.action ?? "Continue"}</AlertDialogAction>
          <AlertDialogCancel>{text?.cancel ?? "Cancel"}</AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
