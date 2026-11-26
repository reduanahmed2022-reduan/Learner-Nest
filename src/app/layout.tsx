import type { Metadata } from "next";
import { Toaster } from "sonner";
import { ThemeProvider } from "../components/shared/ThemeProvider";
import { SITE } from "../lib/site";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: SITE.title,
    template: `%s | ${SITE.name}`,
  },
  description: SITE.description,
};

// Runs before hydration so a saved dark theme never flashes white.
const themeInitScript = `
(function(){try{var t=localStorage.getItem('learnnest-theme');var d=t?t==='dark':window.matchMedia('(prefers-color-scheme: dark)').matches;document.documentElement.classList.toggle('dark',d);}catch(e){}})();
`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen bg-[var(--ml-bg)] font-sans text-[var(--ml-ink)] antialiased">
        <ThemeProvider>
          {children}
          <Toaster position="top-center" richColors closeButton />
        </ThemeProvider>
      </body>
    </html>
  );
}
