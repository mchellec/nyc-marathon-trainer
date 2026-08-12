import type { Metadata } from "next";
import { Fraunces, Manrope } from "next/font/google";
import { AppNav } from "@/components/AppNav";
import { PlanProvider } from "@/context/PlanProvider";
import "./globals.css";

const manrope = Manrope({
  variable: "--font-body",
  subsets: ["latin"],
  display: "swap",
});

const fraunces = Fraunces({
  variable: "--font-display",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Michelle · NYC Marathon '26",
  description:
    "Interactive training plan for Michelle Chou's TCS New York City Marathon — track workouts, log runs, and watch the careful ramp to Nov 1, 2026.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${manrope.variable} ${fraunces.variable} h-full`}>
      <body className="min-h-full antialiased">
        <PlanProvider>
          <div className="mx-auto flex min-h-full w-full max-w-lg flex-col px-4 pb-24 pt-6 sm:px-5">
            {children}
          </div>
          <AppNav />
        </PlanProvider>
      </body>
    </html>
  );
}
