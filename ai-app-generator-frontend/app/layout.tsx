import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Schema Runtime — JSON in, app out",
  description:
    "A metadata-driven frontend runtime. Paste a JSON config and it renders forms, tables, and dashboards — gracefully, even when the config is broken.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
