import { Suspense } from "react";

import { ContentTableStoreProvider } from "./_store/content-provider";

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <ContentTableStoreProvider>
      <Suspense>{children}</Suspense>
    </ContentTableStoreProvider>
  );
}
