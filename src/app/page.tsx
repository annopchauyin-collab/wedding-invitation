import React from "react";
import ParticleBackground from "@/components/ParticleBackground";
import FloatingNav from "@/components/FloatingNav";
import EnvelopeHeroScene from "@/components/EnvelopeHeroScene";
import GalleryScene from "@/components/GalleryScene";
import LocationScheduleScene from "@/components/LocationScheduleScene";
import BlessingsRegistryScene from "@/components/BlessingsRegistryScene";

export default function WeddingInvitationPage() {
  return (
    <main className="relative min-h-screen w-full overflow-x-hidden bg-ivory-100">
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

      {/* Scene 6: Online Guestbook & Wedding Gift Registry (PromptPay QR Download & 1-Click Copy) */}
      <BlessingsRegistryScene />
    </main>
  );
}

