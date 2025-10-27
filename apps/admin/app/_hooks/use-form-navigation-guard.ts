import { useUnsavedChanges } from "@admin/app/_store/unsaved-changes";
import { useRouter } from "next/navigation";

export const useFormNavigationGuard = () => {
  const router = useRouter();
  const { isDirty, setShowAlert, setOnConfirmCallback } = useUnsavedChanges();

  const navigateBack = () => {
    if (isDirty) {
      setOnConfirmCallback(() => {
        router.back();
      });
      setShowAlert(true);
    } else {
      router.back();
    }
  };

  return {
    navigateBack,
  };
};
