import { ClientsTableStoreProvider } from "./_store/clients-provider";

export default function ClientsLayout({ children }: { children: React.ReactNode }) {
  return <ClientsTableStoreProvider>{children}</ClientsTableStoreProvider>;
}
