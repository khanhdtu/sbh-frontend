import { BeverageTableStoreProvider } from "./_store/beverage-provider";

export default function BeverageLayout({ children }: { children: React.ReactNode }) {
  return <BeverageTableStoreProvider>{children}</BeverageTableStoreProvider>;
}
