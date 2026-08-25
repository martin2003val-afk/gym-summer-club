import type { Metadata } from "next";
import { Geist } from "next/font/google";

import "./globals.css";


const geistSans = Geist({
  subsets: ["latin"],
  display: "swap",
});


export const metadata: Metadata = {
  title: "GYM SUMMER CLUB",
  description: "Sistema de gestión GYM SUMMER CLUB",
};


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {

  return (
    <html lang="es">

      <body
        className={`${geistSans.className} antialiased`}
      >
        {children}
      </body>

    </html>
  );
}