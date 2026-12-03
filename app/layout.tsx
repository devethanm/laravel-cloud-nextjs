import type { Metadata } from "next";
import site from "@/site.json";

export const metadata: Metadata = {
  title: { default: site.title, template: `%s · ${site.title}` },
  description: site.tagline,
  icons: { icon: "/icon.svg" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <link rel="stylesheet" href="/demo.css" />
      </head>
      <body data-ink="" style={{ "--accent": site.accent, "--on-accent": site.on_accent } as React.CSSProperties}>
        <main className="wrap">{children}</main>
      </body>
    </html>
  );
}
