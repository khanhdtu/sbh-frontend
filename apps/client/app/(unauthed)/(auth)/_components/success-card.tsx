import { Button } from "@workspace/ui/components/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card";
import { Check } from "lucide-react";

type SuccessCardProps = {
  title: string;
  description: string;
  subDescription: string;
  onClickLogin: () => void;
};

export default function SuccessCard({
  title,
  description,
  subDescription,
  onClickLogin,
}: SuccessCardProps) {
  return (
    <Card className="py-12">
      <CardHeader className="flex flex-col items-center gap-4 py-11">
        <div className="border-validation-positive size-25 flex items-center justify-center rounded-full border-2 p-2">
          <Check className="text-validation-positive size-10" />
        </div>
        <CardTitle className="mt-4 text-center text-2xl font-normal text-black">{title}</CardTitle>
        <CardDescription className="text-neutral-gray text-center text-base font-normal">
          {description}
          <br />
          {subDescription}
        </CardDescription>
      </CardHeader>
      <CardContent className="flex w-full justify-center">
        <Button className="w-full" onClick={onClickLogin}>
          Login Now
        </Button>
      </CardContent>
    </Card>
  );
}
