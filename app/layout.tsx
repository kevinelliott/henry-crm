import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Henry CRM — Your CRM, not your accountant's",
  description: "Manage contacts, track companies, and close deals with a visual kanban pipeline.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <style>{`
          *, *::before, *::after { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', system-ui, sans-serif; }
          .font-mono, code, pre { font-family: ui-monospace, 'SF Mono', 'Cascadia Code', monospace; }
        `}</style>
      </head>
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
