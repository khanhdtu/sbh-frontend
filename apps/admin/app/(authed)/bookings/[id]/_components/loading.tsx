import { Loader2 } from "lucide-react";

type Props = {
  isLoading: boolean;
  className?: string;
};

export default function Loading({ isLoading, className = "" }: Props) {
  if (!isLoading) {
    return null;
  }

  return (
    <div className={`absolute inset-0 flex justify-center z-50 py-100 ${className}`}>
      <Loader2
        className="size-10 animate-spin text-gray-500"
        style={{ animationDuration: "0.5s" }}
      />
      <div className={`absolute inset-0 items-center justify-center z-50 bg-black opacity-10`} />
    </div>
  );
}
