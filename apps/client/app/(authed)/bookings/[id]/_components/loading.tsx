import { Loader2 } from "lucide-react";

type Props = {
  isLoading: boolean;
  opacity?: number; // Opacity value from 0 to 1
  className?: string;
};

export default function Loading({ isLoading, opacity = 0.1, className = "" }: Props) {
  if (!isLoading) {
    return null;
  }

  return (
    <div className={`absolute inset-0 flex items-center justify-center z-50 ${className}`}>
      <Loader2
        className="size-10 animate-spin text-gray-500"
        style={{ animationDuration: "0.5s" }}
      />
      <div
        className={`absolute inset-0 items-center justify-center z-50 bg-black opacity-${opacity * 100}`}
      />
    </div>
  );
}
