import { PromotionsTableStoreProvider } from "./_store/promotions-provider";

export default function PromotionsLayout({ children }: { children: React.ReactNode }) {
  return <PromotionsTableStoreProvider>{children}</PromotionsTableStoreProvider>;
}
