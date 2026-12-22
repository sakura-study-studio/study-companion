import type { Metadata, Viewport } from "next";
import "./globals.css";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";

export const metadata: Metadata = {
  title: "Sakura Desk — My Study Studio",
  description:
    "Offline-first independent study companion for Hong Kong primary learners: daily missions, textbook Knowledge Vault, mistake mastery, bookshelf, and exam revision.",
  manifest: `${basePath}/manifest.json`,
  appleWebApp: {
    capable: true,
    title: "Sakura Desk",
    statusBarStyle: "default",
  },
  icons: {
    icon: [
      { url: `${basePath}/icon-192.png`, sizes: "192x192", type: "image/png" },
      { url: `${basePath}/icon.svg`, type: "image/svg+xml" },
    ],
    apple: [
      {
        url: `${basePath}/apple-touch-icon.png`,
        sizes: "180x180",
        type: "image/png",
      },
    ],
  },
};

export const viewport: Viewport = {
  themeColor: "#9B6DF0",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en-GB">
      <body className="antialiased selection:bg-lavender-200 selection:text-lavender-900">
        {children}
      </body>
    </html>
  );
}
