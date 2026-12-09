import type { Metadata, Viewport } from "next";
import { Inter, Noto_Sans_Arabic, Space_Grotesk } from "next/font/google";
import { i18n } from "@/lib/i18n";
import { I18nProvider } from "@/lib/i18n/client";
import { getPreferences } from "@/lib/i18n/server";
import "./globals.css";

// Self-hosted by Next at build time: no request to Google from the browser, and nothing to allow in the CSP.
const inter = Inter({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--nf-inter", display: "swap" });
const grotesk = Space_Grotesk({ subsets: ["latin"], weight: ["500", "600"], variable: "--nf-grotesk", display: "swap" });
const arabic = Noto_Sans_Arabic({ subsets: ["arabic"], weight: ["400", "500", "600"], variable: "--nf-arabic", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Neuravic Portal", template: "%s — Neuravic Portal" },
  description: "The Neuravic internal portal: your profile, tools, benefits, calendar and IT support.",
  robots: { index: false, follow: false },
  icons: { icon: "/assets/neuravic-mark.png" },
};

export const viewport: Viewport = {
  themeColor: "#070A12",
  width: "device-width",
  initialScale: 1,
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  // Language and theme come from cookies so the server renders them, with no flash of the wrong ones.
  const { lang, theme } = await getPreferences();
  const { dir } = i18n(lang);
  return (
    <html lang={lang} dir={dir} data-theme={theme} className={`${inter.variable} ${grotesk.variable} ${arabic.variable}`}>
      <body>
        <I18nProvider lang={lang}>{children}</I18nProvider>
      </body>
    </html>
  );
}
