import { StaffTableStoreProvider } from "./_store/staff-provider";

export default function StaffLayout({ children }: { children: React.ReactNode }) {
  return <StaffTableStoreProvider>{children}</StaffTableStoreProvider>;
}
