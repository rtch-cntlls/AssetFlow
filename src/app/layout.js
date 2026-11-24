import { Inter, Geist_Mono } from "next/font/google";
import { Analytics } from "@vercel/analytics/react";
import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import "../style/login.css";
import "../style/sidebar.css";
import "../style/dashboard.css";
import "../style/inventory.css";
import "../style/issuance.css";
import "../style/maintenance.css";
import "../style/disposal.css";
import "../style/supplier.css";
import "../style/settings.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata = {
  title: "AssetFlow",
  description: "Effortless School Inventory Management",
  icons: {
    icon: "/images/logo.png",
  },
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${geistMono.variable} h-100`}
    >
      <body className="min-vh-100 d-flex flex-column">
        {children}
        <Analytics />
      </body>
    </html>
  );
}