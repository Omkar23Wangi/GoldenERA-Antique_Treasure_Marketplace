import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import localFont from "next/font/local";
import "./globals.css";
import { CartProvider } from "../lib/cartContext";
import { PopupProvider } from "../lib/PopupContext";
import NextTopLoader from 'nextjs-toploader';

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Load MedievalSharp font
const medievalSharp = localFont({
  src: "../public/font/MedievalSharp-Regular.ttf",
  variable: "--font-medieval",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Golden ERA",
    template: "%s | Golden ERA",
  },
  description: "Created by Omkar M. VeershaivWangi",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} ${medievalSharp.variable} antialiased`}
      >
        <NextTopLoader
          color="#d4af37"
          initialPosition={0.08}
          crawlSpeed={200}
          height={3}
          crawl={true}
          showSpinner={false}
          easing="ease"
          speed={200}
          shadow="0 0 10px #d4af37,0 0 5px #d4af37"
        />
        <CartProvider>
          <PopupProvider>
            {children}
          </PopupProvider>
        </CartProvider>
      </body>
    </html>
  );
}