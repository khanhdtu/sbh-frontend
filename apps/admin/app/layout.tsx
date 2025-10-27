import { TRPCReactProvider } from "@admin/trpc/react";
import { Toaster } from "@workspace/ui/components/sonner";
import "@workspace/ui/globals.css";
import { Provider as JotaiProvider } from "jotai";
import type { Metadata } from "next";
import { Inter, Poppins, Roboto } from "next/font/google";
import { NuqsAdapter } from "nuqs/adapters/next/app";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const roboto = Roboto({
  variable: "--font-roboto",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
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
      className={`${poppins.variable} ${roboto.variable} ${inter.variable} antialiased`}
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
