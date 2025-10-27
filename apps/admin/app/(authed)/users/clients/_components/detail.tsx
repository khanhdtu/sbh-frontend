import { User } from "@workspace/schemas/user";
import { Detail } from "@workspace/ui/components/detail";
import { cn } from "@workspace/ui/lib/utils";
import { format } from "date-fns";

type Props = {
  client: User;
} & React.ComponentProps<"div">;

export const ClientDetail = ({ client, className, ...props }: Props) => {
  return (
    <div className={cn("grid-form", className)} {...props}>
      <Detail label="Name" value={client.name} />
      <Detail label="Company" value={client.companyName ?? ""} />
      <Detail label="Contact Number" value={client.phone ?? ""} />
      <Detail label="Email Address" value={client.email ?? ""} />
      <Detail
        label="Date of Birth"
        value={client.dateOfBirth ? format(client.dateOfBirth, "d MMMM yyyy") : ""}
      />
      <Detail label="Gender" value={client.gender ?? ""} className={{ value: "capitalize" }} />
      <Detail label="Home Address" value={client.homeAddress ?? ""} />
    </div>
  );
};
