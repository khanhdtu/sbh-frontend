import { Card, CardContent, CardHeader, CardTitle } from "@workspace/ui/components/card";

import { LoginForm } from "./form";

export default function LoginCard() {
  return (
    <Card className="py-12">
      <CardHeader>
        <CardTitle className="text-3xl font-medium text-black">Log in</CardTitle>
      </CardHeader>
      <CardContent>
        <LoginForm />
      </CardContent>
    </Card>
  );
}
