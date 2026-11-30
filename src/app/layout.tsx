import type { Metadata } from "next";
import { Fraunces, Manrope } from "next/font/google";
import "./globals.css";

const manrope = Manrope({
  variable: "--font-sans",
  subsets: ["latin"],
});

const fraunces = Fraunces({
  variable: "--font-display",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "NCR Radar — India B2B events for Darveo",
  description:
    "Dashboard of design, CXO, logistics, food-distribution and AI networking events across Delhi NCR, Mumbai, Pune, Bengaluru and Kolkata.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${manrope.variable} ${fraunces.variable} font-sans-ui antialiased`}>
        {children}
      </body>
    </html>
  );
}
