import { EVENT_LIST, HOLIDAY_LIST } from "./constants/event";

export const getEventName = (event: string) => {
  return (
    EVENT_LIST.find((e) => e.key === event)?.value ||
    HOLIDAY_LIST.find((h) => h.key === event)?.value ||
    event
  );
};
