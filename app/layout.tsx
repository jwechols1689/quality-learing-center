import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Quality Learing Center — We Actually Leare",
  description:
    "Unlike other learing centers, we actually leare. World-class classical education from Pre-K through High School. Rated #1 by Zero Government Agencies.",
  keywords: ["learing", "education", "classical", "Christian", "homeschool"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body
        className="min-h-full flex flex-col"
        style={{ background: "#1a5c38", margin: 0, padding: 0 }}
      >
        {children}
      </body>
    </html>
  );
}
