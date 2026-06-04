import "./globals.css";
import type { Metadata } from "next";
import { OfflineNotice } from "@/components/OfflineNotice";

export const metadata: Metadata = {
  title: "Auto Pulse is offline",
  description: "Auto Pulse has been taken offline.",
  robots: { index: false, follow: false }, // private demo build
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  void children;

  return (
    <html lang="en">
      <body className="font-sans selection:bg-apple-blue/20 selection:text-apple-blue">
        <OfflineNotice />
      </body>
    </html>
  );
}
