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
} from "@workspace/ui/components/alert-dialog";
import { usePathname, useRouter } from "next/navigation";

interface LoginCheckAlertProps {
  open: boolean;
  onClose: () => void;
}

export function LoginCheckAlert({ open, onClose }: LoginCheckAlertProps) {
  const router = useRouter();
  const pathname = usePathname();

  const handleLogin = () => {
    onClose();
    router.push(`/login?callbackUrl=${encodeURIComponent(pathname)}`);
  };

  return (
    <AlertDialog open={open} onOpenChange={onClose}>
      <AlertDialogContent className="w-full lg:max-w-2xl">
        <AlertDialogHeader>
          <AlertDialogTitle>Request Availability</AlertDialogTitle>
          <AlertDialogDescription>
            Please log in to request vessel availability, or continue without logging in
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={handleLogin}>Continue Login</AlertDialogCancel>
          <AlertDialogAction onClick={onClose}>Cancel</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
