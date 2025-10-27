import { EventsTableStoreProvider } from "./_store/events-provider";

export default function EventsLayout({ children }: { children: React.ReactNode }) {
  return <EventsTableStoreProvider>{children}</EventsTableStoreProvider>;
}
