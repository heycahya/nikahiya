import type { Metadata, Viewport } from "next";
import { GoogleAnalytics } from "@next/third-parties/google";
import { Analytics } from "@vercel/analytics/next";
import { Inter, JetBrains_Mono, Poppins } from "next/font/google";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { MotionProvider } from "@/components/ui/MotionProvider";
import {
  SITE_ASSETS,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TAGLINE,
} from "@/config/site";
import "./globals.css";

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-poppins",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

function resolveMetadataBase(): URL {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  try {
    return new URL(raw && raw.length > 0 ? raw : "http://localhost:3000");
  } catch {
    return new URL("http://localhost:3000");
  }
}

const googleSiteVerification = process.env.GOOGLE_SITE_VERIFICATION?.trim() ?? "";

export const metadata: Metadata = {
  metadataBase: resolveMetadataBase(),
  ...(googleSiteVerification
    ? { verification: { google: googleSiteVerification } }
    : {}),
  title: {
    default: `${SITE_NAME} — ${SITE_TAGLINE}`,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  manifest: SITE_ASSETS.manifest,
  icons: {
    icon: [
      { url: SITE_ASSETS.faviconSvg, type: "image/svg+xml" },
      { url: SITE_ASSETS.favicon32, sizes: "32x32", type: "image/png" },
      { url: SITE_ASSETS.faviconIco, sizes: "any" },
    ],
    apple: [{ url: SITE_ASSETS.appleTouchIcon, sizes: "180x180" }],
  },
  openGraph: {
    title: `${SITE_NAME} — ${SITE_TAGLINE}`,
    description: SITE_DESCRIPTION,
    locale: "id_ID",
    type: "website",
    images: [
      {
        url: SITE_ASSETS.ogImage,
        width: 1200,
        height: 630,
        alt: `${SITE_NAME} — ${SITE_TAGLINE}`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${SITE_NAME} — ${SITE_TAGLINE}`,
    description: SITE_DESCRIPTION,
    images: [SITE_ASSETS.ogImage],
  },
};

export const viewport: Viewport = {
  themeColor: "#A3381E",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const gaId = process.env.NEXT_PUBLIC_GOOGLE_ANALYTICS_ID?.trim() ?? "";

  return (
    <html
      lang="id"
      className={`${poppins.variable} ${inter.variable} ${jetbrainsMono.variable}`}
    >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        {/* Material Symbols subset for landing navigation and iconography; custom-font rule doesn't understand variable icon axes. */}
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Rounded:opsz,wght,FILL,GRAD@24,400,0..1,0&icon_names=arrow_downward,arrow_forward,arrow_upward,celebration,chat,check_circle,chevron_left,chevron_right,close,design_services,edit,edit_note,event_available,expand_more,help,home,link,mail,menu,open_in_new,palette,person,qr_code_2,receipt_long,route,schedule,star,style,task_alt,verified,waving_hand&display=swap"
        />
      </head>
      <body className="flex min-h-dvh flex-col bg-[var(--color-canvas)] text-[var(--color-body)]">
        <a href="#main-content" className="sr-skip-link">
          Loncat ke konten utama
        </a>
        <MotionProvider>
          <Navbar />
          <main id="main-content" className="flex-1">
            {children}
          </main>
          <Footer />
        </MotionProvider>
        <Analytics />
        {gaId ? <GoogleAnalytics gaId={gaId} /> : null}
      </body>
    </html>
  );
}
