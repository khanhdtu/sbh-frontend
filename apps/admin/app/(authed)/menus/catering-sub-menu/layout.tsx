import { CateringSubmenuTableStoreProvider } from "./_store/catering-sub-menu-provider";

export default function CateringSubMenuLayout({ children }: { children: React.ReactNode }) {
  return <CateringSubmenuTableStoreProvider>{children}</CateringSubmenuTableStoreProvider>;
}
