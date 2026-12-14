import localFont from "next/font/local";
import { product as p } from "@/content/product";
import "./globals.css";

const manrope = localFont({
  src: "../../node_modules/@fontsource-variable/manrope/files/manrope-latin-wght-normal.woff2",
  variable: "--display",
  weight: "200 800",
});
const inter = localFont({
  src: "../../node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2",
  variable: "--sans",
  weight: "100 900",
});
const mono = localFont({
  src: "../../node_modules/@fontsource-variable/jetbrains-mono/files/jetbrains-mono-latin-wght-normal.woff2",
  variable: "--mono",
  weight: "100 800",
});

const title = "CamStage — Present, draw and record on Android";
const url = p.site + "/";
const og = p.site + "/og-image.png";
const schema = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  name: p.name,
  url,
  description: p.description,
  operatingSystem: "Android 10–15",
  applicationCategory: "MultimediaApplication",
  softwareVersion: p.versionName,
  license: p.licenseUrl,
  downloadUrl: p.apk,
  codeRepository: p.repo,
  image: og,
  screenshot: p.site + p.stage,
  author: { "@type": "Person", name: p.creator, url: p.portfolio },
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
};
export const metadata = {
  title,
  metadataBase: new URL(url),
  openGraph: {
    title,
    description: p.description,
    type: "website",
    siteName: p.name,
    url,
    images: [
      {
        url: og,
        width: 1200,
        height: 630,
        alt: "CamStage on Android showing a solar power lesson with live annotations",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description: p.description,
    images: [og],
  },
  description: p.description,
  alternates: { canonical: url },
  icons: { icon: { url: "/favicon.png", type: "image/png", sizes: "64x64" } },
  authors: [{ name: p.creator, url: p.portfolio }],
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      suppressHydrationWarning
      className={`${manrope.variable} ${inter.variable} ${mono.variable}`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{if(localStorage.theme==='light')document.documentElement.dataset.theme='light'}catch{}`,
          }}
        />
      </head>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(schema).replace(/</g, "\\u003c"),
          }}
        />
        {children}
      </body>
    </html>
  );
}
