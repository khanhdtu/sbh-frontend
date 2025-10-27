import { ZClient } from "@client/app/(authed)/bookings/_schemas/z-client";
import { Column as Box, Row } from "@workspace/ui/components/flex";
import { IconHeading } from "@workspace/ui/components/icon-heading";
import { Text } from "@workspace/ui/components/text";
import { User } from "lucide-react";

type Props = {
  client: ZClient | undefined;
};

export default function ClientInformation({ client }: Props) {
  if (!client) return null;

  return (
    <Box className="gap-4">
      <IconHeading icon={<User />} text={"Client Information"} />
      <div className="flex flex-col lg:flex-row gap-3 lg:gap-8">
        <Row className="items-start flex-col sm:flex-row sm:items-center w-full lg:w-1/2 min-w-0">
          <Text
            value={"Name"}
            className="min-w-[150px] sm:w-[150px] lg:w-[180px] shrink-0 text-sm lg:text-base text-gray-600"
          />
          <Text
            value={client.name || "N/A"}
            className="font-medium text-sm lg:text-base break-words min-w-0"
          />
        </Row>
        <Row className="items-start flex-col sm:flex-row sm:items-center w-full lg:w-1/2 min-w-0">
          <Text
            value={"Company"}
            className="min-w-[150px] sm:w-[150px] lg:w-[180px] shrink-0 text-sm lg:text-base text-gray-600"
          />
          <Text
            value={client.companyName || "N/A"}
            className="font-medium text-sm lg:text-base break-words min-w-0"
          />
        </Row>
      </div>

      <div className="flex flex-col lg:flex-row gap-3 lg:gap-8">
        <Row className="items-start flex-col sm:flex-row sm:items-center w-full lg:w-1/2 min-w-0">
          <Text
            value={"Contact Number"}
            className="min-w-[150px] sm:w-[150px] lg:w-[180px] shrink-0 text-sm lg:text-base text-gray-600"
          />
          <Text
            value={client.phone || "N/A"}
            className="font-medium text-sm lg:text-base break-all min-w-0"
          />
        </Row>
        <Row className="items-start flex-col sm:flex-row sm:items-center w-full lg:w-1/2 min-w-0">
          <Text
            value={"Email"}
            className="min-w-[150px] sm:w-[150px] lg:w-[180px] shrink-0 text-sm lg:text-base text-gray-600"
          />
          <Text
            value={client.email || "N/A"}
            className="font-medium text-sm lg:text-base break-all min-w-0"
          />
        </Row>
      </div>

      <Row className="w-10 h-10">
        <></>
      </Row>
    </Box>
  );
}
