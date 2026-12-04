"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ChevronDown, Sparkles, Calendar, Clock, MapPin } from "lucide-react";
import { soundEngine } from "@/utils/soundEngine";
import { useWeddingConfig } from "./WeddingConfigProvider";

gsap.registerPlugin(ScrollTrigger);

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

export default function EnvelopeHeroScene() {
  const { site } = useWeddingConfig();

  const sectionRef = useRef<HTMLDivElement | null>(null);
  const pinViewportRef = useRef<HTMLDivElement | null>(null);
  const stageWrapperRef = useRef<HTMLDivElement | null>(null);

  const envBackRef = useRef<HTMLDivElement | null>(null);
  const envPocketRef = useRef<HTMLDivElement | null>(null);
  const flapRef = useRef<HTMLDivElement | null>(null);
  const waxSealRef = useRef<HTMLDivElement | null>(null);

  const cardContainerRef = useRef<HTMLDivElement | null>(null);
  const cardInner3DRef = useRef<HTMLDivElement | null>(null);
  const cardFrontFaceRef = useRef<HTMLDivElement | null>(null);
  const cardBackFaceRef = useRef<HTMLDivElement | null>(null);
  const scrollPromptRef = useRef<HTMLDivElement | null>(null);
  const ambientRibbonRef = useRef<HTMLDivElement | null>(null);
  const stageBadgeRef = useRef<HTMLDivElement | null>(null);
  const scrollTriggerRef = useRef<ScrollTrigger | null>(null);
  const autoScrollTweenRef = useRef<gsap.core.Tween | null>(null);

  const [currentStageLabel, setCurrentStageLabel] = useState(
    "SCENE 01 — THE INVITATION"
  );
  const [selectedSwatch, setSelectedSwatch] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState<TimeLeft>({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });

  // Live Countdown Timer
  useEffect(() => {
    const target = new Date(site.date.iso).getTime();

    const updateTimer = () => {
      const now = Date.now();
      const diff = Number.isNaN(target) ? 0 : Math.max(0, target - now);
      setTimeLeft({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((diff / 1000 / 60) % 60),
        seconds: Math.floor((diff / 1000) % 60),
      });
    };

    updateTimer();
    const timer = setInterval(updateTimer, 1000);
    return () => clearInterval(timer);
  }, [site.date.iso]);

  // GSAP Scrollytelling Timeline (LINE / Mobile WebView friendly)
  useEffect(() => {
    ScrollTrigger.config({ ignoreMobileResize: true });

    const ctx = gsap.context(() => {
      const envelopeParts = [
        envBackRef.current,
        envPocketRef.current,
        flapRef.current,
      ];

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top top",
          end: "+=330%",
          pin: pinViewportRef.current,
          scrub: 1,
          anticipatePin: 1,
          onUpdate: (self) => {
            const p = self.progress;
            if (p < 0.12) {
              setCurrentStageLabel("SCENE 01 — THE FIRST IMPRESSION");
            } else if (p < 0.48) {
              setCurrentStageLabel("SCENE 02 — THE UNFOLDING");
              soundEngine.playStageSfx(2);
            } else if (p < 0.85) {
              setCurrentStageLabel("SCENE 03 — THE REVELATION");
              soundEngine.playStageSfx(3);
            } else {
              setCurrentStageLabel("SCENE 04 — INTO THE MEMORIES");
            }
          },
        },
      });

      gsap.set(envBackRef.current, { zIndex: 10, y: 0, scale: 1, opacity: 1 });
      gsap.set(envPocketRef.current, { zIndex: 30, y: 0, scale: 1, opacity: 1 });
      gsap.set(flapRef.current, {
        rotateX: 0,
        transformOrigin: "top center",
        zIndex: 35,
        y: 0,
        scale: 1,
        opacity: 1,
      });
      gsap.set(waxSealRef.current, { zIndex: 40, scale: 1, opacity: 1, y: 0 });

      gsap.set(cardContainerRef.current, {
        zIndex: 20,
        y: 10,
        scaleX: 0.84,
        scaleY: 0.4,
        opacity: 0,
      });
      gsap.set(cardInner3DRef.current, {
        rotateY: 0,
        rotateZ: 0,
      });
      gsap.set(cardFrontFaceRef.current, { autoAlpha: 1 });
      gsap.set(cardBackFaceRef.current, { autoAlpha: 0 });
      gsap.set(ambientRibbonRef.current, {
        opacity: 0,
        scale: 0.85,
      });

      // PHASE 1: Unseal wax & open 3D flap
      tl.to(
        scrollPromptRef.current,
        { opacity: 0, y: 20, duration: 0.1, ease: "power2.out" },
        0
      )
        .to(
          waxSealRef.current,
          { scale: 1.22, opacity: 0, y: -18, duration: 0.12, ease: "back.in(1.7)" },
          0.02
        )
        .to(
          cardContainerRef.current,
          { opacity: 1, scaleX: 0.86, scaleY: 0.42, y: 6, duration: 0.1, ease: "power1.out" },
          0.05
        )
        .to(
          flapRef.current,
          { rotateX: 180, duration: 0.18, ease: "power2.inOut" },
          0.04
        )
        .set(flapRef.current, { zIndex: 15 }, 0.13);

      // PHASE 2: Card pulls up from inside pocket
      tl.to(
        cardContainerRef.current,
        { y: -95, scaleX: 0.92, scaleY: 0.72, duration: 0.18, ease: "power2.inOut" },
        0.16
      ).to(
        envelopeParts,
        { y: 45, scale: 0.95, duration: 0.18, ease: "power2.inOut" },
        0.16
      );

      // PHASE 3: Card comes to foreground & envelope fades
      tl.set(cardContainerRef.current, { zIndex: 45 }, 0.34)
        .to(
          envelopeParts,
          {
            opacity: 0,
            scale: 0.82,
            y: 120,
            filter: "blur(14px)",
            duration: 0.16,
            ease: "power2.inOut",
          },
          0.34
        )
        .to(
          cardContainerRef.current,
          { y: 0, scaleX: 1, scaleY: 1, duration: 0.18, ease: "power3.out" },
          0.34
        );

      // PHASE 4: 180-deg Card Flip Revelation
      tl.to(
        cardInner3DRef.current,
        { rotateY: 180, duration: 0.24, ease: "power2.inOut" },
        0.54
      )
        .set(cardFrontFaceRef.current, { autoAlpha: 0 }, 0.66)
        .set(cardBackFaceRef.current, { autoAlpha: 1 }, 0.66)
        .to(
          ambientRibbonRef.current,
          { opacity: 1, scale: 1.04, rotate: 6, duration: 0.24, ease: "power2.out" },
          0.55
        )
        .to(cardContainerRef.current, { y: -4, duration: 0.12 }, 0.78);

      // PHASE 5: Float away into Gallery
      tl.to(
        cardContainerRef.current,
        {
          x: "28vw",
          y: "-42vh",
          scaleX: 0.52,
          scaleY: 0.52,
          rotateZ: 14,
          opacity: 0,
          duration: 0.14,
          ease: "power2.in",
        },
        0.88
      ).to(
        ambientRibbonRef.current,
        { opacity: 0, scale: 1.25, duration: 0.14 },
        0.88
      );

      scrollTriggerRef.current = tl.scrollTrigger ?? null;
    }, sectionRef);

    return () => {
      autoScrollTweenRef.current?.kill();
      document.documentElement.style.scrollBehavior = "";
      ctx.revert();
    };
  }, []);

  // 1-tap cinematic auto-scroll: starts music (valid user gesture) & glides through flap open -> 180° flip
  const handleOpenEnvelopeClick = () => {
    if (typeof window === "undefined") return;

    if (!soundEngine.getIsPlaying()) {
      soundEngine.startMusic();
    }

    autoScrollTweenRef.current?.kill();

    const st = scrollTriggerRef.current;
    const totalScroll = st ? st.end - st.start : window.innerHeight * 3.3;
    const targetY = st
      ? st.start + totalScroll * 0.8
      : (sectionRef.current?.offsetTop ?? 0) + window.innerHeight * 2.55;

    const startY = window.scrollY;
    const distance = Math.abs(targetY - startY);
    if (distance < 10) return;

    // Proportional duration (~3.6s from top) so guests clearly enjoy every stage of the animation
    const duration = Math.max(1.2, Math.min(3.6, (distance / Math.max(1, totalScroll * 0.8)) * 3.6));

    const htmlEl = document.documentElement;
    const prevScrollBehavior = htmlEl.style.scrollBehavior;
    htmlEl.style.scrollBehavior = "auto";

    const scrollProxy = { y: startY };

    const cleanup = () => {
      htmlEl.style.scrollBehavior = prevScrollBehavior;
      window.removeEventListener("wheel", cancelOnUserInput);
      window.removeEventListener("touchstart", cancelOnUserInput);
      window.removeEventListener("keydown", cancelOnUserInput);
    };

    const cancelOnUserInput = () => {
      autoScrollTweenRef.current?.kill();
      autoScrollTweenRef.current = null;
      cleanup();
    };

    window.addEventListener("wheel", cancelOnUserInput, { passive: true });
    window.addEventListener("touchstart", cancelOnUserInput, { passive: true });
    window.addEventListener("keydown", cancelOnUserInput);

    autoScrollTweenRef.current = gsap.to(scrollProxy, {
      y: targetY,
      duration,
      ease: "power1.inOut",
      onUpdate: () => {
        window.scrollTo(0, scrollProxy.y);
      },
      onComplete: () => {
        autoScrollTweenRef.current = null;
        cleanup();
      },
    });
  };

  return (
    <section
      id="scene-envelope"
      ref={sectionRef}
      className="relative w-full bg-gradient-to-b from-ivory-100 via-sage-50/70 to-ivory-100 overflow-hidden"
    >
      <div
        ref={pinViewportRef}
        className="relative w-full h-[100dvh] flex flex-col items-center justify-center overflow-hidden px-4 select-none"
      >
        {/* Ambient Glow Orbs */}
        <div
          aria-hidden="true"
          className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] sm:w-[520px] h-[300px] sm:h-[520px] rounded-full bg-champagne-200/35 blur-[90px] pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute bottom-1/4 left-1/3 w-[260px] sm:w-[420px] h-[260px] sm:h-[420px] rounded-full bg-sage-200/45 blur-[85px] pointer-events-none"
        />

        {/* Top Scene Progress Pill */}
        <div
          ref={stageBadgeRef}
          className="absolute top-5 left-4 sm:left-8 z-30 flex items-center gap-2 px-3 py-1.5 rounded-full bg-ivory-50/75 backdrop-blur-md border border-sage-200/80 text-[10px] sm:text-xs tracking-[0.16em] sm:tracking-[0.2em] uppercase text-sage-700 font-medium max-w-[70vw] truncate"
        >
          <Sparkles className="w-3 h-3 text-champagne-500 shrink-0" />
          <span className="truncate">{currentStageLabel}</span>
        </div>

        {/* Scene 3 Ambient Botanical Ribbon SVG */}
        <div
          ref={ambientRibbonRef}
          aria-hidden="true"
          className="absolute inset-0 flex items-center justify-center pointer-events-none z-10"
        >
          <svg
            viewBox="0 0 600 600"
            className="w-[340px] sm:w-[540px] h-[340px] sm:h-[540px] opacity-75"
            fill="none"
          >
            <path
              d="M40,320 C140,120 460,480 560,260"
              stroke="rgb(var(--color-champagne-400))"
              strokeOpacity="0.45"
              strokeWidth="2"
              strokeDasharray="6 6"
            />
            <path
              d="M70,190 C220,430 390,110 540,390"
              stroke="rgb(var(--color-sage-500))"
              strokeOpacity="0.35"
              strokeWidth="1.5"
            />
            <circle
              cx="300"
              cy="300"
              r="235"
              stroke="rgb(var(--color-champagne-400))"
              strokeOpacity="0.4"
              strokeWidth="1"
              strokeDasharray="3 8"
            />
          </svg>
        </div>

        {/* CENTRAL 3D STAGE WRAPPER */}
        <div
          ref={stageWrapperRef}
          className="relative flex items-center justify-center w-full max-w-[350px] sm:max-w-[420px] h-[460px] sm:h-[540px] animate-float-slow"
          style={{ perspective: "1400px" }}
        >
          {/* LAYER 1: ENVELOPE BACK WALL */}
          <div
            ref={envBackRef}
            onClick={handleOpenEnvelopeClick}
            className="absolute w-[315px] sm:w-[395px] h-[220px] sm:h-[270px] rounded-xl bg-sage-700 border border-sage-800/40 shadow-envelope overflow-hidden cursor-pointer"
            style={{ zIndex: 10 }}
          >
            <div className="absolute inset-2 rounded-lg bg-gradient-to-b from-ivory-200/95 via-ivory-100/80 to-sage-200/50" />
          </div>

          {/* LAYER 2: THE INVITATION CARD */}
          <div
            ref={cardContainerRef}
            className="absolute w-[305px] sm:w-[370px] h-[435px] sm:h-[500px]"
            style={{
              perspective: "1600px",
              zIndex: 20,
              opacity: 0,
              transform: "translateY(10px) scale(0.84, 0.4)",
            }}
          >
            <div
              ref={cardInner3DRef}
              className="relative w-full h-full transition-shadow duration-500"
              style={{ transformStyle: "preserve-3d" }}
            >
              {/* CARD FRONT */}
              <div
                ref={cardFrontFaceRef}
                className="absolute inset-0 w-full h-full rounded-2xl bg-ivory-50 border border-champagne-300/80 shadow-card-3d p-6 sm:p-8 flex flex-col items-center justify-between text-center"
                style={{
                  backfaceVisibility: "hidden",
                  WebkitBackfaceVisibility: "hidden",
                  transform: "rotateY(0deg) translateZ(2px)",
                }}
              >
                <div className="absolute inset-3 rounded-xl border border-champagne-400/40 pointer-events-none" />
                <div className="absolute inset-4 rounded-lg border border-sage-300/30 pointer-events-none" />

                <div className="relative flex flex-col items-center pt-2">
                  <span className="text-[10px] tracking-[0.28em] uppercase text-sage-600 font-medium">
                    Together With Their Families
                  </span>
                  <div className="mt-2 w-12 h-[1px] bg-champagne-400/70" />
                </div>

                <div className="relative my-auto flex flex-col items-center">
                  <div className="w-20 h-20 rounded-full border border-champagne-400/60 bg-sage-50/60 flex items-center justify-center mb-4 sm:mb-5 shadow-inner">
                    <span className="font-serif text-2xl sm:text-3xl text-sage-800 tracking-wider">
                      {site.couple.monogram}
                    </span>
                  </div>

                  <h1 className="font-serif text-3xl sm:text-4xl text-sage-900 tracking-wide leading-tight">
                    {site.couple.bride.firstName}
                    <span className="block text-xl sm:text-2xl text-champagne-500 italic my-1">
                      &amp;
                    </span>
                    {site.couple.groom.firstName}
                  </h1>

                  <p className="mt-3 text-xs sm:text-sm text-sage-700 font-light">
                    {site.couple.bride.thaiName} &bull;{" "}
                    {site.couple.groom.thaiName}
                  </p>
                </div>

                <div className="relative pb-2 flex flex-col items-center">
                  <p className="font-serif text-sm sm:text-base tracking-[0.25em] text-earth-700 font-semibold">
                    {site.date.shortDate}
                  </p>
                  <p className="mt-1.5 text-[11px] text-sage-600/80">
                    เลื่อนต่อเพื่อพลิกดูรายละเอียดการ์ดเชิญ &rarr;
                  </p>
                </div>
              </div>

              {/* CARD BACK */}
              <div
                ref={cardBackFaceRef}
                className="absolute inset-0 w-full h-full rounded-2xl bg-ivory-50 border border-champagne-400/80 shadow-card-3d p-5 sm:p-7 flex flex-col justify-between text-center"
                style={{
                  backfaceVisibility: "hidden",
                  WebkitBackfaceVisibility: "hidden",
                  transform: "rotateY(180deg) translateZ(2px)",
                  opacity: 0,
                  visibility: "hidden",
                }}
              >
                <div className="absolute inset-2.5 rounded-xl border border-champagne-400/45 pointer-events-none" />

                <div className="relative z-10 space-y-1 pt-1">
                  <p className="text-[10px] tracking-[0.22em] uppercase text-champagne-500 font-semibold">
                    THE WEDDING CELEBRATION OF
                  </p>
                  <h2 className="font-serif text-2xl sm:text-3xl text-sage-900 font-semibold">
                    {site.couple.bride.nickname} &amp;{" "}
                    {site.couple.groom.nickname}
                  </h2>
                  <p className="text-[11px] text-earth-600 leading-relaxed">
                    {site.couple.bride.thaiName} &amp;{" "}
                    {site.couple.groom.thaiName}
                  </p>
                </div>

                {/* Date, Time & Venue Pill */}
                <div className="relative z-10 bg-sage-50/90 border border-sage-200/80 rounded-xl p-3 space-y-1.5">
                  <div className="flex items-center justify-center gap-1.5 text-xs font-medium text-sage-800">
                    <Calendar className="w-3.5 h-3.5 text-champagne-500 shrink-0" />
                    <span>{site.date.displayThai}</span>
                  </div>
                  <div className="flex items-center justify-center gap-1.5 text-[11px] text-earth-700">
                    <Clock className="w-3.5 h-3.5 text-sage-600 shrink-0" />
                    <span>{site.date.summaryTime}</span>
                  </div>
                  <div className="flex items-center justify-center gap-1.5 text-[11px] text-sage-700">
                    <MapPin className="w-3.5 h-3.5 text-sage-600 shrink-0" />
                    <span className="truncate">{site.venue.thaiName}</span>
                  </div>
                </div>

                {/* Live Countdown Timer */}
                <div className="relative z-10">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-earth-500 mb-1.5">
                    Counting Down To Forever
                  </p>
                  <div className="grid grid-cols-4 gap-2 max-w-[260px] mx-auto">
                    {[
                      { label: "วัน", val: timeLeft.days },
                      { label: "ชั่วโมง", val: timeLeft.hours },
                      { label: "นาที", val: timeLeft.minutes },
                      { label: "วินาที", val: timeLeft.seconds },
                    ].map((unit) => (
                      <div
                        key={unit.label}
                        className="bg-ivory-100 border border-champagne-300/60 rounded-lg py-1.5 px-1 flex flex-col items-center"
                      >
                        <span className="font-serif text-lg sm:text-xl font-bold text-sage-800 leading-none">
                          {String(unit.val).padStart(2, "0")}
                        </span>
                        <span className="text-[9px] text-earth-600 mt-0.5">
                          {unit.label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Dress Code Swatches */}
                <div className="relative z-10 pb-1">
                  <p className="text-[10px] uppercase tracking-[0.16em] text-sage-700 font-medium mb-2 truncate">
                    Dress Code &bull; {site.theme.name}
                  </p>
                  <div className="flex items-center justify-center gap-2.5 flex-wrap">
                    {site.theme.swatches.map((swatch) => (
                      <button
                        key={swatch.name}
                        type="button"
                        onClick={() =>
                          setSelectedSwatch(
                            `${swatch.thaiName} (${swatch.name})`
                          )
                        }
                        title={`${swatch.thaiName} (${swatch.name})`}
                        className="group relative w-7 h-7 rounded-full border-2 border-white shadow-md transition-transform hover:scale-125 focus:scale-125 focus:outline-none"
                        style={{ backgroundColor: swatch.hex }}
                      />
                    ))}
                  </div>
                  <p className="mt-1.5 text-[10px] text-earth-600 h-3.5">
                    {selectedSwatch
                      ? `สีที่เลือก: ${selectedSwatch}`
                      : "แตะที่วงกลมเพื่อดูชื่อโทนสี"}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* LAYER 3: ENVELOPE FRONT POCKET */}
          <div
            ref={envPocketRef}
            onClick={handleOpenEnvelopeClick}
            className="absolute w-[315px] sm:w-[395px] h-[220px] sm:h-[270px] rounded-xl overflow-hidden cursor-pointer pointer-events-auto"
            style={{ zIndex: 30 }}
          >
            <div
              className="absolute inset-0 bg-sage-600"
              style={{ clipPath: "polygon(0 0, 52% 52%, 0 100%)" }}
            />
            <div
              className="absolute inset-0 bg-sage-600/95"
              style={{ clipPath: "polygon(100% 0, 48% 52%, 100% 100%)" }}
            />
            <div
              className="absolute inset-0 bg-gradient-to-t from-sage-700 via-sage-600 to-sage-500"
              style={{ clipPath: "polygon(0 100%, 50% 44%, 100% 100%)" }}
            />
            <svg
              viewBox="0 0 400 270"
              className="absolute inset-0 w-full h-full opacity-60 pointer-events-none"
              preserveAspectRatio="none"
            >
              <polyline
                points="0,0 200,140 400,0"
                fill="none"
                stroke="rgb(var(--color-sage-800))"
                strokeOpacity="0.35"
                strokeWidth="1.5"
              />
              <polyline
                points="0,270 200,120 400,270"
                fill="none"
                stroke="rgb(var(--color-champagne-300))"
                strokeWidth="1.5"
              />
            </svg>
          </div>

          {/* LAYER 4: ENVELOPE TOP FLAP */}
          <div
            ref={flapRef}
            onClick={handleOpenEnvelopeClick}
            className="absolute w-[315px] sm:w-[395px] h-[220px] sm:h-[270px] pointer-events-none"
            style={{ transformStyle: "preserve-3d", zIndex: 35 }}
          >
            <div className="relative w-full h-[132px] sm:h-[160px] origin-top">
              <div
                className="w-full h-full bg-gradient-to-b from-sage-500 to-sage-600 shadow-md rounded-t-xl"
                style={{ clipPath: "polygon(0 0, 100% 0, 50% 100%)" }}
              />
              <svg
                viewBox="0 0 400 160"
                className="absolute inset-0 w-full h-full opacity-75"
                preserveAspectRatio="none"
              >
                <polyline
                  points="3,0 200,156 397,0"
                  fill="none"
                  stroke="rgb(var(--color-champagne-300))"
                  strokeWidth="2.2"
                />
              </svg>
            </div>
          </div>

          {/* LAYER 5: 3D WAX SEAL */}
          <div
            ref={waxSealRef}
            onClick={handleOpenEnvelopeClick}
            style={{ zIndex: 40 }}
            className="absolute w-16 h-16 sm:w-[72px] sm:h-[72px] translate-y-3 rounded-full bg-gradient-to-br from-champagne-200 via-champagne-400 to-earth-600 p-1 shadow-[0_8px_20px_rgba(61,49,38,0.45)] flex items-center justify-center border border-champagne-200 cursor-pointer"
          >
            <div className="w-full h-full rounded-full border border-earth-700/30 bg-gradient-to-tl from-champagne-400 via-champagne-300 to-champagne-200 flex flex-col items-center justify-center shadow-inner">
              <span className="font-serif text-sm sm:text-base font-bold text-earth-800 tracking-tighter">
                {site.couple.monogram}
              </span>
              <span className="text-[7px] uppercase tracking-widest text-earth-700">
                {site.date.sealDate}
              </span>
            </div>
          </div>
        </div>

        {/* Scene 1 Bottom Prompt */}
        <div
          ref={scrollPromptRef}
          onClick={handleOpenEnvelopeClick}
          className="absolute bottom-24 sm:bottom-20 left-1/2 -translate-x-1/2 z-30 flex flex-col items-center gap-1.5 cursor-pointer group w-[90%] text-center"
        >
          <span className="text-xs sm:text-sm tracking-[0.26em] uppercase text-sage-800/90 font-medium group-hover:text-sage-900 transition-colors">
            Scroll or Tap to Open
          </span>
          <span className="text-[11px] text-earth-600 font-light">
            เลื่อนหน้าจอลง หรือแตะที่ซองเพื่อเปิดอ่านการ์ดทันที
          </span>
          <div className="mt-1 w-8 h-8 rounded-full border border-sage-400/60 bg-ivory-50/70 flex items-center justify-center animate-bounce shadow-sm">
            <ChevronDown className="w-4 h-4 text-sage-700" />
          </div>
        </div>
      </div>
    </section>
  );
}
