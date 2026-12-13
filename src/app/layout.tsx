import type { Metadata } from "next";
import { Archivo, Dela_Gothic_One } from "next/font/google";
import "./globals.css";

const delaGothicOne = Dela_Gothic_One({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-dela-gothic-one",
  display: "swap",
});

const archivo = Archivo({
  weight: ["500", "600", "700"],
  subsets: ["latin"],
  variable: "--font-archivo",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Gelato Lab",
  description: "Artisan gelato marble lazy-susan flavour carousel hero.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${delaGothicOne.variable} ${archivo.variable}`}
    >
      <body>{children}</body>
    </html>
  );
}
