import { ExtrasTableStoreProvider } from "./_store/extras-provider";

export default function ExtrasLayout({ children }: { children: React.ReactNode }) {
  return <ExtrasTableStoreProvider>{children}</ExtrasTableStoreProvider>;
}
