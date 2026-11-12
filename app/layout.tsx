import type { Metadata } from "next";
import { Instrument_Sans, Source_Code_Pro } from "next/font/google";
import "./globals.css";
import { PRODUCT_NAME } from "@/lib/brand";

const sourceCode = Source_Code_Pro({
  variable: "--font-source-code",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const instrumentSans = Instrument_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-instrument-sans",
});

export const metadata: Metadata = {
  title: PRODUCT_NAME,
  description:
    "Property management built for independent landlords. See how each rental is performing — rent, vacancies, utilities, expenses, mortgage, and cash flow.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${instrumentSans.variable} ${sourceCode.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
