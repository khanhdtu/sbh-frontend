import { VesselsTableStoreProvider } from "./_store/vessels-provider";

export default function VesselsLayout({ children }: { children: React.ReactNode }) {
  return <VesselsTableStoreProvider>{children}</VesselsTableStoreProvider>;
}
