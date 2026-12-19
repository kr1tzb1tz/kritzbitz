import { Geist, Geist_Mono } from "next/font/google";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { LogoModeProvider } from "@/components/LogoModeProvider";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "Kritz Bitz — Software & Security Engineering",
  description:
    "01000011 01101000 01110010 01101001 01110011 01110100 00100000 01101001 01110011 00100000 01001011 01101001 01101110 01100111",
  icons: {
    icon: [
      { url: "/kritzbitz-mark.svg", type: "image/svg+xml" },
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png",
  },
  manifest: "/site.webmanifest",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable}`}>
      <body className="min-h-screen antialiased">
        <LogoModeProvider>
          <Navbar />
          <main>{children}</main>
          <Footer />
        </LogoModeProvider>
      </body>
    </html>
  );
}
