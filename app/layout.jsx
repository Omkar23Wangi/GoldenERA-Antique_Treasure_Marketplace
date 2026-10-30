
import localFont from "next/font/local";
import "./globals.css";
import { CartProvider } from "../lib/cartContext";
import { PopupProvider } from "../lib/PopupContext";
import NextTopLoader from 'nextjs-toploader';


// Load MedievalSharp font
const medievalSharp = localFont({
  src: "../public/font/MedievalSharp-Regular.ttf",
  variable: "--font-medieval",
  display: "swap",
});

export const metadata = {
  title: {
    default: "Golden ERA",
    template: "%s | Golden ERA",
  },
  description: "Created by Omkar M. VeershaivWangi",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body
       className={medievalSharp.variable}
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
