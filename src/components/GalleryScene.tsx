"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Sparkles, Heart } from "lucide-react";
import { useWeddingConfig } from "./WeddingConfigProvider";

gsap.registerPlugin(ScrollTrigger);

export default function GalleryScene() {
  const { site } = useWeddingConfig();
  const cards = site.gallery.cards;

  const zoomSectionRef = useRef<HTMLDivElement | null>(null);
  const zoomPinRef = useRef<HTMLDivElement | null>(null);
  const archFrameRef = useRef<HTMLDivElement | null>(null);
  const zoomImgRef = useRef<HTMLImageElement | null>(null);
  const fgLayerLeftRef = useRef<HTMLDivElement | null>(null);
  const fgLayerRightRef = useRef<HTMLDivElement | null>(null);
  const quoteOverlayRef = useRef<HTMLDivElement | null>(null);

  const stackSectionRef = useRef<HTMLDivElement | null>(null);
  const stackPinRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [activeCardIndex, setActiveCardIndex] = useState(0);

  // Part A: Zoom & Morph Parallax
  useEffect(() => {
    ScrollTrigger.config({ ignoreMobileResize: true });

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: zoomSectionRef.current,
          start: "top top",
          end: "+=180%",
          pin: zoomPinRef.current,
          scrub: 1,
          anticipatePin: 1,
        },
      });

      gsap.set(archFrameRef.current, {
        width: "min(84vw, 300px)",
        height: "min(56dvh, 420px)",
        borderRadius: "180px 180px 24px 24px",
      });
      gsap.set(zoomImgRef.current, { scale: 1.25 });
      gsap.set(quoteOverlayRef.current, { opacity: 0, y: 40 });

      tl.to(
        archFrameRef.current,
        {
          width: "94vw",
          height: "82dvh",
          borderRadius: "28px 28px 28px 28px",
          duration: 0.6,
          ease: "power2.inOut",
        },
        0
      )
        .to(zoomImgRef.current, { scale: 1, duration: 0.6, ease: "power2.out" }, 0)
        .to(
          fgLayerLeftRef.current,
          { x: -110, y: -80, rotate: -12, scale: 1.25, duration: 0.7, ease: "none" },
          0
        )
        .to(
          fgLayerRightRef.current,
          { x: 110, y: 70, rotate: 14, scale: 1.25, duration: 0.7, ease: "none" },
          0
        )
        .to(
          quoteOverlayRef.current,
          { opacity: 1, y: 0, duration: 0.3, ease: "power2.out" },
          0.35
        );
    }, zoomSectionRef);

    return () => ctx.revert();
  }, []);

  // Part B: 3D Scrubbing Card Stack
  useEffect(() => {
    if (cards.length === 0) return;

    const ctx = gsap.context(() => {
      cardRefs.current.forEach((el, idx) => {
        if (!el) return;
        gsap.set(el, {
          zIndex: cards.length - idx,
          scale: 1 - idx * 0.055,
          y: idx * 18,
          rotateZ: idx % 2 === 0 ? idx * 1.5 : -idx * 1.5,
          opacity: idx > 2 ? 0 : 1 - idx * 0.15,
        });
      });

      if (cards.length <= 1) return;

      const stackTl = gsap.timeline({
        scrollTrigger: {
          trigger: stackSectionRef.current,
          start: "top top",
          end: `+=${(cards.length - 1) * 110}%`,
          pin: stackPinRef.current,
          scrub: 1,
          anticipatePin: 1,
          onUpdate: (self) => {
            const idx = Math.min(
              cards.length - 1,
              Math.floor(self.progress * cards.length)
            );
            setActiveCardIndex(idx);
          },
        },
      });

      cards.forEach((_, idx) => {
        if (idx === cards.length - 1) return;
        const currentCard = cardRefs.current[idx];
        const nextCard = cardRefs.current[idx + 1];
        const thirdCard = cardRefs.current[idx + 2];
        const stepStart = idx;

        if (currentCard) {
          stackTl.to(
            currentCard,
            {
              x: idx % 2 === 0 ? "-115%" : "115%",
              y: -50,
              rotateZ: idx % 2 === 0 ? -18 : 18,
              scale: 1.08,
              opacity: 0,
              duration: 0.9,
              ease: "power2.inOut",
            },
            stepStart
          );
        }

        if (nextCard) {
          stackTl.to(
            nextCard,
            {
              scale: 1,
              y: 0,
              rotateZ: 0,
              opacity: 1,
              duration: 0.9,
              ease: "power2.out",
            },
            stepStart
          );
        }

        if (thirdCard) {
          stackTl.to(
            thirdCard,
            {
              scale: 0.945,
              y: 18,
              opacity: 0.85,
              duration: 0.9,
              ease: "power2.out",
            },
            stepStart
          );
        }
      });
    }, stackSectionRef);

    return () => ctx.revert();
  }, [cards]);

  const activeStory = cards[activeCardIndex] ?? cards[0];

  return (
    <div id="scene-gallery" className="relative w-full bg-ivory-100">
      {/* PART 4A: ZOOM & MORPH PARALLAX STAGE */}
      <div ref={zoomSectionRef} className="relative w-full">
        <div
          ref={zoomPinRef}
          className="relative w-full h-[100dvh] flex flex-col items-center justify-center overflow-hidden px-4"
        >
          <div className="mb-4 text-center z-20">
            <span className="inline-flex items-center gap-1.5 text-[10px] sm:text-xs tracking-[0.26em] uppercase text-sage-700 font-medium">
              <Sparkles className="w-3.5 h-3.5 text-champagne-500" />
              {site.gallery.heroFeature.subcaption}
            </span>
          </div>

          <div
            ref={fgLayerLeftRef}
            aria-hidden="true"
            className="absolute top-16 left-4 sm:left-16 z-30 pointer-events-none opacity-80"
          >
            <div className="w-28 h-28 sm:w-40 sm:h-40 rounded-full bg-sage-300/35 blur-2xl" />
          </div>
          <div
            ref={fgLayerRightRef}
            aria-hidden="true"
            className="absolute bottom-16 right-4 sm:right-16 z-30 pointer-events-none opacity-80"
          >
            <div className="w-32 h-32 sm:w-48 sm:h-48 rounded-full bg-champagne-300/35 blur-2xl" />
          </div>

          <div
            ref={archFrameRef}
            className="relative overflow-hidden shadow-card-3d border-2 border-champagne-300/80 bg-sage-900 flex items-end justify-center max-w-6xl"
          >
            <img
              ref={zoomImgRef}
              src={site.gallery.heroFeature.url}
              alt="Pre-wedding Hero Portrait"
              loading="eager"
              decoding="async"
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-sage-900/85 via-sage-900/25 to-transparent" />

            <div
              ref={quoteOverlayRef}
              className="relative z-20 max-w-2xl p-6 sm:p-12 text-center text-ivory-50 space-y-3"
            >
              <p className="font-serif italic text-lg sm:text-3xl leading-relaxed text-champagne-200">
                {site.gallery.heroFeature.quote}
              </p>
              <p className="text-xs sm:text-base text-ivory-100/90 font-light">
                {site.gallery.heroFeature.thaiQuote}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* PART 4B: 3D SCRUBBING CARD STACK & LOVE TIMELINE */}
      {cards.length > 0 && activeStory && (
        <div
          ref={stackSectionRef}
          className="relative w-full bg-gradient-to-b from-ivory-100 via-sage-50 to-ivory-100"
        >
          <div
            ref={stackPinRef}
            className="relative w-full h-[100dvh] flex flex-col items-center justify-center overflow-hidden px-4 py-8"
          >
            <div className="text-center mb-4 sm:mb-6 z-20">
              <span className="text-[10px] sm:text-xs tracking-[0.25em] uppercase text-sage-600 font-semibold">
                OUR JOURNEY IN FRAMES
              </span>
              <h2 className="font-serif text-2xl sm:text-4xl text-sage-900 mt-1">
                เรื่องราวความรักของเรา
              </h2>
            </div>

            <div
              className="relative w-full max-w-[310px] sm:max-w-[400px] h-[340px] sm:h-[420px] flex items-center justify-center"
              style={{ perspective: "1200px" }}
            >
              {cards.map((card, index) => (
                <div
                  key={card.id}
                  ref={(el) => {
                    cardRefs.current[index] = el;
                  }}
                  className="absolute inset-0 rounded-2xl bg-ivory-50 p-3 sm:p-4 shadow-card-3d border border-champagne-300/70 flex flex-col justify-between select-none"
                >
                  <div className="relative w-full h-[240px] sm:h-[305px] rounded-xl overflow-hidden bg-sage-200">
                    <img
                      src={card.url}
                      alt={card.title}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-ivory-50/90 backdrop-blur-md text-[10px] font-medium text-sage-800 border border-champagne-300/60">
                      {card.date}
                    </div>
                  </div>

                  <div className="pt-2.5 pb-1 px-1 flex items-center justify-between gap-2">
                    <p className="font-serif text-base sm:text-xl text-sage-900 font-semibold truncate">
                      {card.title}
                    </p>
                    <span className="text-xs font-serif text-champagne-500 shrink-0">
                      {String(index + 1).padStart(2, "0")} /{" "}
                      {String(cards.length).padStart(2, "0")}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 sm:mt-9 max-w-md text-center z-20 px-4 min-h-[84px]">
              <div className="inline-flex items-center gap-1.5 text-xs text-champagne-500 font-medium mb-1">
                <Heart className="w-3.5 h-3.5 fill-champagne-400 text-champagne-500" />
                <span>
                  {activeStory.date} &mdash; {activeStory.title}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-earth-700 leading-relaxed transition-all duration-300">
                “{activeStory.caption}”
              </p>

              <div className="flex items-center justify-center gap-2 mt-4">
                {cards.map((c, i) => (
                  <span
                    key={c.id}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      i === activeCardIndex
                        ? "w-7 bg-sage-600"
                        : "w-1.5 bg-sage-300"
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
