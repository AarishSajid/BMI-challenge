import type { Metadata } from "next";

import "@/app/globals.css";

export const metadata: Metadata = {
  title: "Summer Pixel Fitness Challenge",
  description: "Track weekly weigh-ins, proof photos, and a retro BMI race leaderboard.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
