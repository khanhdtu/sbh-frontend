import { ZClient } from "@admin/app/(authed)/bookings/_schemas/z-client";
import { Column as Box, Row } from "@workspace/ui/components/flex";
import { IconHeading } from "@workspace/ui/components/icon-heading";
import { Text } from "@workspace/ui/components/text";
import { User } from "lucide-react";

type Props = {
  client: ZClient | undefined;
  currentUser: any;
};

export default function ClientInformation({ client, currentUser }: Props) {
  if (!client) return null;

  return (
    <Box className="gap-4">
      <IconHeading icon={<User />} text={"Client Information"} />
      <Row className="gap-8">
        <Row className="items-center w-1/2">
          <Text value={"Name"} className="min-w-[220px]" />
          <Text value={client.name || "N/A"} className="font-medium" />
        </Row>
        <Row className="items-center w-1/2">
          <Text value={"Company"} className="min-w-[220px]" />
          <Text value={client.companyName || "N/A"} className="font-medium" />
        </Row>
      </Row>

      <Row className="gap-8">
        <Row className="items-center w-1/2">
          <Text value={"Contact Number"} className="min-w-[220px]" />
          <Text value={client.phone || "N/A"} className="font-medium" />
        </Row>
        {currentUser?.role?.name !== "Vessel Manager" &&
          currentUser?.role?.name !== "Service Provider" && (
            <Row className="items-center w-1/2">
              <Text value={"Email"} className="min-w-[220px]" />
              <Text value={client.email || "N/A"} className="font-medium" />
            </Row>
          )}
      </Row>

      <Row className="w-10 h-10">
        <></>
      </Row>
    </Box>
  );
}
