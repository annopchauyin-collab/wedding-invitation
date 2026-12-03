import React from "react";
import { getWeddingSettings } from "@/lib/db";
import { WeddingConfigProvider } from "@/components/WeddingConfigProvider";
import ParticleBackground from "@/components/ParticleBackground";
import FloatingNav from "@/components/FloatingNav";
import EnvelopeHeroScene from "@/components/EnvelopeHeroScene";
import GalleryScene from "@/components/GalleryScene";
import LocationScheduleScene from "@/components/LocationScheduleScene";
import BlessingsRegistryScene from "@/components/BlessingsRegistryScene";

export const dynamic = "force-dynamic";

export default function WeddingInvitationPage() {
  const settings = getWeddingSettings();

  return (
    <WeddingConfigProvider settings={settings}>
      <main className="relative min-h-[100dvh] w-full overflow-x-hidden bg-ivory-100">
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
