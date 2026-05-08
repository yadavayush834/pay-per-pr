import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import '@solana/wallet-adapter-react-ui/styles.css';
import AppProviders from "@/components/AppProviders";
import { ThemeProvider } from "./theme-provider";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Pay-per-PR | Web3 Bounties",
  description: "A dead simple Solana program to fund and claim GitHub PR bounties.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.className} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <AppProviders>
          <ThemeProvider>
            {children}
          </ThemeProvider>
        </AppProviders>
      </body>
    </html>
  );
}
