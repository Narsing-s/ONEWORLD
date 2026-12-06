import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ONEWORLD — Your everyday AI companion",
  description: "One friendly place to plan, learn, create and get everyday help.",
  applicationName: "ONEWORLD",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
