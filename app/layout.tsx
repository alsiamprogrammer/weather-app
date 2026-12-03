import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Weather App | Real-Time Weather Forecast",
    template: "%s | Weather App",
  },
  description:
    "Get real-time weather updates, accurate forecasts, temperature, air quality, humidity, wind speed, and more for your current location or any city worldwide.",
  keywords: [
    "Weather App",
    "Live Weather",
    "Weather Forecast",
    "Real-Time Weather",
    "Air Quality Index",
    "Temperature",
    "Weather Updates",
    "Global Weather",
  ],
  applicationName: "Weather App",
  authors: [{ name: "Al Siam Programmer" }],
  creator: "Al Siam Programmer",
  openGraph: {
    title: "Weather App | Real-Time Weather Forecast",
    description:
      "Check real-time weather conditions, forecasts, air quality, and more for any location worldwide.",
    siteName: "Weather App",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Weather App | Real-Time Weather Forecast",
    description:
      "Explore real-time weather updates, forecasts, and air quality information worldwide.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
