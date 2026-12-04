"use client";

import React, { useState, useEffect } from "react";
import {
  Volume2,
  VolumeX,
  Mail,
  Images,
  MapPin,
  HeartHandshake,
} from "lucide-react";
import { soundEngine } from "@/utils/soundEngine";
import { useWeddingConfig } from "./WeddingConfigProvider";

export default function FloatingNav() {
  const { site } = useWeddingConfig();
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeSection, setActiveSection] = useState("scene-envelope");
  const [showSoundHint, setShowSoundHint] = useState(true);

  useEffect(() => {
    soundEngine.setAudioUrl(site.media.bgmUrl || "");
  }, [site.media.bgmUrl]);

  useEffect(() => {
    setIsPlaying(soundEngine.getIsPlaying());
    return soundEngine.subscribe((playing) => {
      setIsPlaying(playing);
      if (playing) setShowSoundHint(false);
    });
  }, []);

  const handleToggleSound = () => {
    const playing = soundEngine.toggleMusic();
    setIsPlaying(playing);
    setShowSoundHint(false);
  };

  useEffect(() => {
    const sections = [
      "scene-envelope",
      "scene-gallery",
      "scene-location",
      "scene-blessings",
    ];

    const handleScroll = () => {
      const scrollPos = window.scrollY + window.innerHeight * 0.4;
      for (let i = sections.length - 1; i >= 0; i--) {
        const el = document.getElementById(sections[i]);
        if (el && el.offsetTop <= scrollPos) {
          setActiveSection(sections[i]);
          break;
        }
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  const navItems = [
    { id: "scene-envelope", label: "การ์ดเชิญ", shortLabel: "การ์ด", icon: Mail },
    { id: "scene-gallery", label: "แกลเลอรี", shortLabel: "รูปภาพ", icon: Images },
    {
      id: "scene-location",
      label: "กำหนดการ & แผนที่",
      shortLabel: "กำหนดการ",
      icon: MapPin,
    },
    {
      id: "scene-blessings",
      label: "อวยพร & ของขวัญ",
      shortLabel: "อวยพร",
      icon: HeartHandshake,
    },
  ];

  return (
    <>
      {/* Top Right Floating Audio Button */}
      <div className="fixed top-4 right-4 z-50 flex items-center gap-2">
        {showSoundHint && !isPlaying && (
          <button
            type="button"
            onClick={handleToggleSound}
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-ivory-50/90 backdrop-blur-md border border-sage-200/80 text-sage-800 text-xs font-medium shadow-sm hover:bg-ivory-100 transition-all animate-pulse"
          >
            <span>เปิดเพลงบรรเลง</span>
          </button>
        )}
        <button
          type="button"
          onClick={handleToggleSound}
          aria-label={isPlaying ? "ปิดเสียงเพลง" : "เปิดเสียงเพลง"}
          className={`relative group flex items-center justify-center w-11 h-11 rounded-full backdrop-blur-md border transition-all duration-300 shadow-glass ${
            isPlaying
              ? "bg-sage-600/90 border-champagne-300 text-ivory-50"
              : "bg-ivory-50/85 border-sage-300/70 text-sage-800 hover:bg-ivory-100"
          }`}
        >
          {isPlaying ? (
            <div className="flex items-center gap-0.5">
              <Volume2 className="w-4 h-4 mr-0.5" />
              <span className="flex items-end gap-[2px] h-3">
                <span className="w-[2px] bg-champagne-200 animate-[bounce_0.8s_infinite] h-2.5 rounded-full" />
                <span className="w-[2px] bg-champagne-200 animate-[bounce_1.1s_infinite] h-3.5 rounded-full" />
                <span className="w-[2px] bg-champagne-200 animate-[bounce_0.9s_infinite] h-2 rounded-full" />
              </span>
            </div>
          ) : (
            <VolumeX className="w-5 h-5 opacity-75" />
          )}
        </button>
      </div>

      {/* Bottom Floating Quick Navigation Bar (Safe-area aware for iOS / LINE WebView) */}
      <nav
        aria-label="เมนูลัดการ์ดแต่งงาน"
        style={{ bottom: "max(1rem, env(safe-area-inset-bottom))" }}
        className="fixed left-1/2 -translate-x-1/2 z-50 w-[94%] max-w-md px-1.5 py-1.5 rounded-full bg-ivory-50/90 backdrop-blur-xl border border-sage-200/80 shadow-glass flex items-center justify-between gap-0.5"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => scrollToSection(item.id)}
              className={`flex-1 min-h-[40px] flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1 py-1.5 px-1.5 sm:px-2 rounded-full text-[10px] sm:text-xs font-medium transition-all duration-300 ${
                isActive
                  ? "bg-sage-600 text-ivory-50 shadow-sm scale-[1.02]"
                  : "text-sage-800/80 hover:text-sage-900 hover:bg-sage-100/60"
              }`}
            >
              <Icon
                className={`w-3.5 h-3.5 shrink-0 ${
                  isActive ? "text-champagne-200" : "text-sage-600"
                }`}
              />
              <span className="sm:hidden truncate">{item.shortLabel}</span>
              <span className="hidden sm:inline truncate">{item.label}</span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
