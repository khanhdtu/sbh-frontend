import { Suspense } from "react";

export default function BlogLayout({ children }: { children: React.ReactNode }) {
  return <Suspense>{children}</Suspense>;
}
