import { BookingsTableStoreProvider } from "./_store/bookings-provider";

export default function BookingsLayout({ children }: { children: React.ReactNode }) {
  return <BookingsTableStoreProvider>{children}</BookingsTableStoreProvider>;
}
