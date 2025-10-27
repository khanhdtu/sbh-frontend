import { AdminsTableStoreProvider } from "./_store/admins-provider";

export default function AdminsLayout({ children }: { children: React.ReactNode }) {
  return <AdminsTableStoreProvider>{children}</AdminsTableStoreProvider>;
}
