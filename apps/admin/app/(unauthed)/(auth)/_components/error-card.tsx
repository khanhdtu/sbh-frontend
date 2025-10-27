import { Card, CardDescription, CardHeader, CardTitle } from "@workspace/ui/components/card";
import { X } from "lucide-react";

type ErrorCardProps = {
  title: string;
  description: string;
  subDescription?: string;
};

export default function ErrorCard({ title, description, subDescription }: ErrorCardProps) {
  return (
    <Card className="py-12">
      <CardHeader className="flex flex-col items-center gap-4 py-11">
        <div className="border-validation-negative size-25 flex items-center justify-center rounded-full border-2 p-2">
          <X className="text-validation-negative size-10" />
        </div>
        <CardTitle className="mt-4 text-center text-2xl font-normal text-black">{title}</CardTitle>
        <CardDescription className="text-neutral-gray text-center text-base font-normal">
          {description}
          {subDescription && <br />}
          {subDescription}
        </CardDescription>
      </CardHeader>
    </Card>
  );
}
