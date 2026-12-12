import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CollabOS — Creator partnerships, organized",
  description: "The operating system for brand and creator collaborations.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
