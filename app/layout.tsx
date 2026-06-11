import type { Metadata } from "next";
import "@/styles/globals.css";

export const metadata: Metadata = {
  title: "CLAY YetiVerse",
  description:
    "A unified lo-fi platform on Sui — music NFTs, staking, idle clicker, decentralised code storage, and prediction markets, bound by an evolving Yeti avatar.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="grain">{children}</body>
    </html>
  );
}
