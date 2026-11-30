import "./globals.css";
import type { Metadata } from "next";
import { Instrument_Serif, Inter_Tight } from "next/font/google";
import { ThemeProvider } from "@/components/theme-provider";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { Toaster } from "@/components/ui/sonner";
import { UserRoleProvider } from "@/context/user-role";
import { HideOnAdmin } from "@/components/layout/hide-on-admin";

const display = Instrument_Serif({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--font-display", display: "swap" });
const body = Inter_Tight({ subsets: ["latin"], variable: "--font-body", display: "swap" });

export const metadata: Metadata = {
  title: "La Safari Hotel · Mombasa, Kenya",
  description: "A white house on the Swahili coast. Rooms, pool, spa and a private beach in Mombasa, Kenya. Book direct.",
  icons: {
    icon: '/ls-logo.svg',
    apple: '/ls-logo.svg',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
      <html lang="en" suppressHydrationWarning>
        <body className={`${display.variable} ${body.variable} font-sans`}>
          <ThemeProvider attribute="class" defaultTheme="light">
            <UserRoleProvider>
              <SiteHeader />
              <main className="flex-1">{children}</main>
              <HideOnAdmin>
                <SiteFooter />
              </HideOnAdmin>
              <Toaster />
            </UserRoleProvider>
          </ThemeProvider>
        </body>
      </html>
  );
}