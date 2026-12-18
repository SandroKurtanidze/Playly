import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Playly · Find your crew. Play anything.",
  description:
    "Find teammates and opponents for tennis, padel, football, basketball, running, gym, cycling and more.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0E141B" },
    { media: "(prefers-color-scheme: light)", color: "#F5F7FA" },
  ],
};

// Applies the saved theme before first paint to avoid a light/dark flash.
// Dark is the default unless the user picked light.
const themeScript = `(function(){try{var t=localStorage.getItem('playly:theme');if(t!=='"light"'){document.documentElement.classList.add('dark');}}catch(e){document.documentElement.classList.add('dark');}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-dvh">{children}</body>
    </html>
  );
}
