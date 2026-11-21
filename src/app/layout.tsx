import type { Metadata } from "next";
import { Cormorant_Garamond, Noto_Serif_Thai, Prompt } from "next/font/google";
import "./globals.css";
import { WEDDING_CONFIG } from "@/data/weddingConfig";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
});

const notoSerifThai = Noto_Serif_Thai({
  subsets: ["thai"],
  weight: ["400", "600", "700"],
  variable: "--font-noto-serif-thai",
});

const prompt = Prompt({
  subsets: ["thai", "latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-prompt",
});

export const metadata: Metadata = {
  title: `${WEDDING_CONFIG.couple.bride.firstName} & ${WEDDING_CONFIG.couple.groom.firstName} | Wedding Invitation`,
  description: `ขอเรียนเชิญร่วมเป็นเกียรติในงานฉลองมงคลสมรสระหว่าง ${WEDDING_CONFIG.couple.bride.thaiName} และ ${WEDDING_CONFIG.couple.groom.thaiName} ณ ${WEDDING_CONFIG.venue.thaiName}`,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="th"
      className={`${cormorant.variable} ${notoSerifThai.variable} ${prompt.variable}`}
    >
      <body className="font-sans bg-ivory-100 text-sage-900 selection:bg-sage-200 selection:text-sage-900">
        {children}
      </body>
    </html>
  );
}

