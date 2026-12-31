import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "متجر لقطة — أحسن سعر في مصر",
  description:
    "متجر لقطة — أحسن سعر في مصر. منتجات أصلية بأسعار أقل من السوق، والدفع عند الاستلام.",
  themeColor: "#0e3a2e",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ar" dir="rtl">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&family=Kufam:wght@600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
