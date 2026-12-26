// src/app/layout.tsx
import { Analytics } from "@vercel/analytics/next";
import { SpeedInsights } from "@vercel/speed-insights/next";
import type { Metadata, Viewport } from "next";
import Clarity from "@/components/insights/Clarity";
import Ripple from "@/components/ui/Ripple/Ripple";
import { instrumentSerif, manrope } from "@/config/fonts";
import { LOCATION, siteConfig, THEME_KEY } from "@/config/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: { default: siteConfig.title, template: `%s | ${siteConfig.name}` },
  description: siteConfig.description,
  applicationName: siteConfig.name,
  appleWebApp: { title: siteConfig.name },
  authors: [{ name: siteConfig.author, url: siteConfig.url }],
  creator: siteConfig.author,
  publisher: siteConfig.name,
  category: "photography",
  icons: {
    icon: [
      { url: "/branding/favicon.ico", sizes: "32x32" },
      { url: "/branding/favicon.svg", type: "image/svg+xml" },
      { url: "/branding/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: [{ url: "/branding/apple-touch-icon.png", sizes: "512x512" }],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  formatDetection: { email: false, address: false, telephone: false },
  verification: {
    google: [process.env.GOOGLE_SITE_VERIFICATION, "iKhuoAX_GUPcDbl-uFnwMv8mCXDoFeKCx0jeQ0Q9Vu0"].filter(
      (value): value is string => Boolean(value),
    ),
    other: process.env.BING_SITE_VERIFICATION
      ? { "msvalidate.01": process.env.BING_SITE_VERIFICATION }
      : undefined,
  },
  openGraph: {
    title: siteConfig.title,
    description: siteConfig.description,
    siteName: siteConfig.name,
    locale: "en_IN",
    type: "website",
    images: [
      {
        url: siteConfig.ogImage,
        width: siteConfig.ogImageSize.width,
        height: siteConfig.ogImageSize.height,
        type: "image/jpeg",
        alt: `${siteConfig.name} – ${siteConfig.headline}`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.title,
    description: siteConfig.description,
    images: [{ url: siteConfig.ogImage, alt: `${siteConfig.name} – ${siteConfig.headline}` }],
  },
  other: {
    "geo.region": LOCATION.regionCode,
    "geo.placename": LOCATION.locality,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  colorScheme: "light dark",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: siteConfig.themeColor.light },
    { media: "(prefers-color-scheme: dark)", color: siteConfig.themeColor.dark },
  ],
};

const themeScript = `try{var t=localStorage.getItem("${THEME_KEY}");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en-IN"
      className={`${instrumentSerif.variable} ${manrope.variable}`}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <a className="skip-link" href="#main">
          Skip to main content
        </a>
        {children}
        <Ripple />
        <Analytics />
        <SpeedInsights />
        <Clarity />
      </body>
    </html>
  );
}