import { Button } from "@workspace/ui/components/button";
import { ChevronLeft } from "lucide-react";
import { useRouter } from "next/navigation";

type Props = {
  title: string;
  onBack?: () => void;
  backable?: boolean;
} & React.ComponentProps<"h1">;

export default function PageTitle({ title, onBack, backable = true, ...props }: Props) {
  const router = useRouter();

  return (
    <div className="flex items-center gap-2">
      {backable && (
        <Button
          variant="icon"
          size="icon"
          className="text-black"
          onClick={onBack || (() => router.back())}
        >
          <ChevronLeft className="size-6" />
        </Button>
      )}
      <h1 className="text-[24px] font-medium text-black sm:text-[32px]" {...props}>
        {title}
      </h1>
    </div>
  );
}
