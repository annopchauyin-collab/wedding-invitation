import type { Metadata, Viewport } from "next";
import {
  Bai_Jamjuree,
  Cormorant_Garamond,
  IBM_Plex_Sans_Thai,
  Kanit,
  Noto_Sans_Thai,
  Noto_Serif_Thai,
  Playfair_Display,
  Prompt,
  Sarabun,
} from "next/font/google";
import "./globals.css";
import { getWeddingSettings } from "@/lib/db";
import { buildThemeStyleString } from "@/lib/theme";

export const dynamic = "force-dynamic";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-playfair",
  preload: false,
});

const notoSerifThai = Noto_Serif_Thai({
  subsets: ["thai"],
  weight: ["400", "600", "700"],
  variable: "--font-noto-serif-thai",
});

const baiJamjuree = Bai_Jamjuree({
  subsets: ["thai", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-bai-jamjuree",
});

const prompt = Prompt({
  subsets: ["thai", "latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-prompt",
  preload: false,
});

const notoSansThai = Noto_Sans_Thai({
  subsets: ["thai", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-noto-sans-thai",
  preload: false,
});

const ibmPlexSansThai = IBM_Plex_Sans_Thai({
  subsets: ["thai", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-ibm-plex-sans-thai",
  preload: false,
});

const kanit = Kanit({
  subsets: ["thai", "latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-kanit",
  preload: false,
});

const sarabun = Sarabun({
  subsets: ["thai", "latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-sarabun",
  preload: false,
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export async function generateMetadata(): Promise<Metadata> {
  const { site } = getWeddingSettings();
  const title = `${site.couple.bride.firstName} & ${site.couple.groom.firstName} | Wedding Invitation`;
  const description = `ขอเรียนเชิญร่วมเป็นเกียรติในงานฉลองมงคลสมรสระหว่าง ${site.couple.bride.thaiName} และ ${site.couple.groom.thaiName} ${site.date.displayThai} ณ ${site.venue.thaiName}`;

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "";
  const rawOg = site.media.ogImageUrl || site.gallery.heroFeature.url;
  const ogImageUrl =
    rawOg.startsWith("/") && siteUrl ? `${siteUrl.replace(/\/$/, "")}${rawOg}` : rawOg;

  return {
    title,
    description,
    openGraph: {
      type: "website",
      locale: "th_TH",
      title,
      description,
      images: ogImageUrl
        ? [
            {
              url: ogImageUrl,
              width: 1200,
              height: 630,
              alt: title,
            },
          ]
        : [],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ogImageUrl ? [ogImageUrl] : [],
    },
  };
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { theme } = getWeddingSettings();
  const themeCss = buildThemeStyleString(theme);

  return (
    <html
      lang="th"
      className={`${cormorant.variable} ${playfair.variable} ${notoSerifThai.variable} ${baiJamjuree.variable} ${prompt.variable} ${notoSansThai.variable} ${ibmPlexSansThai.variable} ${kanit.variable} ${sarabun.variable}`}
    >
      <head>
        <style id="wedding-dynamic-theme" dangerouslySetInnerHTML={{ __html: themeCss }} />
      </head>
      <body className="font-sans bg-ivory-100 text-sage-900 selection:bg-sage-200 selection:text-sage-900">
        {children}
      </body>
    </html>
  );
}
