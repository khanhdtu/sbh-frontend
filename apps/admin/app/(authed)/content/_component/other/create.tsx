import OtherPostDetailForm from "@admin/app/(authed)/content/_component/other/form";
import { ContentType } from "@workspace/schemas/content";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { toast } from "sonner";

import { useOtherTypeEnabled } from "./hooks/watch-type";

function OtherCreatePage() {
  const isEnabled = useOtherTypeEnabled();

  const router = useRouter();
  const type: ContentType = "other";

  useEffect(() => {
    if (!isEnabled) {
      toast.error("Content has already been added to all pages.");
      router.push(`/content?type=${type}`);
    }
  }, [isEnabled, router, type]);

  return <OtherPostDetailForm mode="create" />;
}

export default OtherCreatePage;
