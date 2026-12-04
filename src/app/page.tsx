import React from "react";
import Link from "next/link";
import { getWeddingSettings } from "@/lib/db";
import { isAdminAuthenticated } from "@/lib/auth";
import { WeddingConfigProvider } from "@/components/WeddingConfigProvider";
import ParticleBackground from "@/components/ParticleBackground";
import FloatingNav from "@/components/FloatingNav";
import EnvelopeHeroScene from "@/components/EnvelopeHeroScene";
import GalleryScene from "@/components/GalleryScene";
import LocationScheduleScene from "@/components/LocationScheduleScene";
import BlessingsRegistryScene from "@/components/BlessingsRegistryScene";

export const dynamic = "force-dynamic";

export default async function WeddingInvitationPage() {
  const settings = getWeddingSettings();
  const isAdmin = await isAdminAuthenticated();

  if (!settings.site.siteEnabled && !isAdmin) {
    const { couple, maintenanceMessage } = settings.site;
    return (
      <main className="relative min-h-[100dvh] w-full flex items-center justify-center bg-ivory-100 px-6 py-12 text-sage-900">
        <ParticleBackground />
        <div className="relative z-10 max-w-md w-full bg-white/85 backdrop-blur-md border border-sage-200 rounded-3xl p-8 sm:p-10 text-center shadow-sm space-y-5">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-ivory-50 border border-champagne-300 font-serif text-xl text-sage-800">
            {couple.monogram}
          </div>
          <div className="space-y-2">
            <p className="text-xs uppercase tracking-[0.25em] text-earth-600">
              {couple.bride.firstName} &amp; {couple.groom.firstName}
            </p>
            <h1 className="text-xl sm:text-2xl font-serif font-semibold text-sage-900">
              เว็บไซต์ยังไม่พร้อมใช้งาน
            </h1>
          </div>
          <p className="text-sm leading-relaxed text-earth-700 whitespace-pre-line">
            {maintenanceMessage ||
              "ขณะนี้เว็บไซต์กำลังอยู่ในระหว่างการปรับปรุงและเตรียมความพร้อม กรุณากลับมาใหม่อีกครั้งในภายหลัง"}
          </p>
        </div>
      </main>
    );
  }

  return (
    <WeddingConfigProvider settings={settings}>
      <main className="relative min-h-[100dvh] w-full overflow-x-hidden bg-ivory-100">
        {!settings.site.siteEnabled && isAdmin && (
          <div className="fixed top-3 left-1/2 -translate-x-1/2 z-50 flex items-center gap-3 px-4 py-1.5 rounded-full bg-amber-900/90 text-amber-50 text-xs shadow-lg backdrop-blur-md border border-amber-400/40 whitespace-nowrap">
            <span>โหมดปิดปรับปรุง (กำลังดูตัวอย่างในฐานะผู้ดูแล)</span>
            <Link
              href="/admin"
              className="underline font-medium hover:text-white"
            >
              กลับหน้าจัดการ
            </Link>
          </div>
        )}

        {/* Ambient Botanical Particle & Glow Canvas */}
        <ParticleBackground />

        {/* Top Audio Control & Bottom Floating Navigation Bar */}
        <FloatingNav />

        {/* Scene 1, 2, 3: 3D Envelope -> Unfolding -> 180° Card Flip Revelation + Countdown */}
        <EnvelopeHeroScene />

        {/* Scene 4: Hybrid Pre-Wedding Gallery (Zoom & Morph Parallax + 3D Scrubbing Card Stack) */}
        <GalleryScene />

        {/* Scene 5: Ceremony Schedule, Venue Map Pin, Google Maps / Calendar CTA & RSVP */}
        <LocationScheduleScene />

        {/* Scene 6: Online Guestbook & Wedding Gift Registry (Real PromptPay QR & 1-Click Copy) */}
        <BlessingsRegistryScene />
      </main>
    </WeddingConfigProvider>
  );
}
