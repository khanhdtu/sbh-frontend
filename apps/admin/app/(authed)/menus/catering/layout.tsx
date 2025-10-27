import { CateringTableStoreProvider } from "./_store/catering-provider";

export default function CateringLayout({ children }: { children: React.ReactNode }) {
  return <CateringTableStoreProvider>{children}</CateringTableStoreProvider>;
}
