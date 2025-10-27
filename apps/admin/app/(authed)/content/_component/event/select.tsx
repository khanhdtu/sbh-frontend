import { getEventName } from "@admin/app/utils/event";
import { EventResponse } from "@admin/server/api/schemas/content/event-post";
import { api } from "@admin/trpc/react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@workspace/ui/components/select";
import { Skeleton } from "@workspace/ui/components/skeleton";

type Props = {
  onChange: (value: number) => void;
  value?: number;
  disabled?: boolean;
  readOnly?: boolean;
};

export default function EventSelect({ onChange, value, disabled, readOnly }: Props) {
  const { data: events, isLoading } = api.eventPost.getEvents.useQuery();

  const getEvent = (event: EventResponse) => {
    return getEventName(event.name ?? "");
  };

  return isLoading ? (
    <Skeleton className="h-12 w-full" />
  ) : (
    <Select
      onValueChange={(value) => {
        onChange(Number(value));
      }}
      value={value?.toString() ?? ""}
      disabled={disabled}
      readOnly={readOnly}
    >
      <SelectTrigger className="w-full">
        <SelectValue placeholder="Select an event" />
      </SelectTrigger>
      <SelectContent>
        {events?.map((event) => (
          <SelectItem key={event.id} value={event.id.toString()} disabled={!!event.post}>
            {getEvent(event)}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
