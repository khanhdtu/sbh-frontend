import { TRPCReactProvider } from "@client/trpc/react";
import { Toaster } from "@workspace/ui/components/sonner";
import "@workspace/ui/globals.css";
import { cn } from "@workspace/ui/lib/utils";
import { Provider as JotaiProvider } from "jotai";
import type { Metadata } from "next";
import { Poppins, Roboto, Staatliches } from "next/font/google";
import { NuqsAdapter } from "nuqs/adapters/next/app";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["100", "200", "300", "400", "500", "600", "700"],
});

const roboto = Roboto({
  variable: "--font-roboto",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const staatliches = Staatliches({
  variable: "--font-staatliches",
  subsets: ["latin"],
  weight: "400",
});

export const metadata: Metadata = {
  title: "Sydney Boat Hire",
  description: "Admin",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={cn(poppins.variable, roboto.variable, staatliches.variable, "antialiased")}
      suppressHydrationWarning
    >
      <body className="h-screen antialiased">
        <main className="flex h-full flex-col">
          <JotaiProvider>
            <TRPCReactProvider>
              <NuqsAdapter>
                {children}
                <Toaster />
              </NuqsAdapter>
            </TRPCReactProvider>
          </JotaiProvider>
        </main>
      </body>
    </html>
  );
}
