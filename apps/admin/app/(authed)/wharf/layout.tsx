import { CustomWharfTableStoreProvider } from "./_store/wharves-provider";

export default function CustomWharfLayout({ children }: { children: React.ReactNode }) {
  return <CustomWharfTableStoreProvider>{children}</CustomWharfTableStoreProvider>;
}
