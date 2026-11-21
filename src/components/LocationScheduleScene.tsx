"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  MapPin,
  Navigation,
  CalendarPlus,
  Download,
  Sparkles,
  Droplets,
  Camera,
  Wine,
  Car,
  CheckCircle2,
  Users,
  Sun,
} from "lucide-react";
import { WEDDING_CONFIG, ScheduleItem } from "@/data/weddingConfig";

gsap.registerPlugin(ScrollTrigger);

export default function LocationScheduleScene() {
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const timelineWrapRef = useRef<HTMLDivElement | null>(null);
  const vinePathRef = useRef<SVGPathElement | null>(null);
  const sunOrbRef = useRef<HTMLDivElement | null>(null);
  const skyGlowRef = useRef<HTMLDivElement | null>(null);
  const scheduleCardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const scheduleNodeRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Glasshouse Sanctuary Gates Reveal Refs
  const venueStageRef = useRef<HTMLDivElement | null>(null);
  const leftGateRef = useRef<HTMLDivElement | null>(null);
  const rightGateRef = useRef<HTMLDivElement | null>(null);
  const gateCrestRef = useRef<HTMLDivElement | null>(null);
  const venueInnerRef = useRef<HTMLDivElement | null>(null);

  const [rsvpSubmitted, setRsvpSubmitted] = useState(false);
  const [rsvpName, setRsvpName] = useState("");
  const [rsvpGuests, setRsvpGuests] = useState("1");
  const [rsvpAttending, setRsvpAttending] = useState<"yes" | "no">("yes");
  const [rsvpDietary, setRsvpDietary] = useState("");

  const renderIcon = (icon: ScheduleItem["icon"]) => {
    switch (icon) {
      case "rings":
        return <Sparkles className="w-4 h-4 text-champagne-500" />;
      case "water":
        return <Droplets className="w-4 h-4 text-sage-600" />;
      case "camera":
        return <Camera className="w-4 h-4 text-earth-600" />;
      case "toast":
      default:
        return <Wine className="w-4 h-4 text-champagne-500" />;
    }
  };

  useEffect(() => {
    const ctx = gsap.context(() => {
      // =========================================================
      // 1. GROWING BOTANICAL VINE TIMELINE + SUN ARC SHIFT
      // =========================================================
      if (vinePathRef.current) {
        const pathLen = vinePathRef.current.getTotalLength();
        gsap.set(vinePathRef.current, {
          strokeDasharray: pathLen,
          strokeDashoffset: pathLen,
        });

        gsap.to(vinePathRef.current, {
          strokeDashoffset: 0,
          ease: "none",
          scrollTrigger: {
            trigger: timelineWrapRef.current,
            start: "top 72%",
            end: "bottom 55%",
            scrub: 0.8,
          },
        });
      }

      // Sun Orb & Morning-to-Noon Warmth Shift
      gsap.fromTo(
        sunOrbRef.current,
        { x: "-32vw", y: 60, scale: 0.85, opacity: 0.45 },
        {
          x: "28vw",
          y: -30,
          scale: 1.2,
          opacity: 0.9,
          ease: "none",
          scrollTrigger: {
            trigger: timelineWrapRef.current,
            start: "top bottom",
            end: "bottom top",
            scrub: 1,
          },
        }
      );

      gsap.fromTo(
        skyGlowRef.current,
        { backgroundColor: "rgba(197, 214, 198, 0.25)" },
        {
          backgroundColor: "rgba(243, 229, 171, 0.42)",
          ease: "none",
          scrollTrigger: {
            trigger: timelineWrapRef.current,
            start: "top 75%",
            end: "bottom 35%",
            scrub: 1,
          },
        }
      );

      // Each Schedule Card blooms open in 3D as the vine reaches it
      scheduleCardRefs.current.forEach((cardEl, idx) => {
        const nodeEl = scheduleNodeRefs.current[idx];
        if (!cardEl) return;

        const isEven = idx % 2 === 0;

        gsap.fromTo(
          cardEl,
          {
            opacity: 0,
            y: 40,
            x: isEven ? -24 : 24,
            scale: 0.92,
          },
          {
            opacity: 1,
            y: 0,
            x: 0,
            scale: 1,
            ease: "power3.out",
            scrollTrigger: {
              trigger: cardEl,
              start: "top 86%",
              end: "top 60%",
              scrub: 0.6,
            },
          }
        );

        if (nodeEl) {
          gsap.fromTo(
            nodeEl,
            { scale: 0.4, opacity: 0.2 },
            {
              scale: 1,
              opacity: 1,
              ease: "back.out(2)",
              scrollTrigger: {
                trigger: cardEl,
                start: "top 84%",
                end: "top 64%",
                scrub: 0.6,
              },
            }
          );
        }
      });

      // =========================================================
      // 2. GLASSHOUSE CONSERVATORY DOORS OPENING REVEAL
      // =========================================================
      if (venueStageRef.current && leftGateRef.current && rightGateRef.current) {
        const gateTl = gsap.timeline({
          scrollTrigger: {
            trigger: venueStageRef.current,
            start: "top 82%",
            end: "top 25%",
            scrub: 0.8,
          },
        });

        gateTl
          .to(
            gateCrestRef.current,
            {
              scale: 1.18,
              opacity: 0,
              duration: 0.25,
              ease: "power2.in",
            },
            0
          )
          .to(
            leftGateRef.current,
            {
              xPercent: -102,
              duration: 0.75,
              ease: "power2.inOut",
            },
            0.08
          )
          .to(
            rightGateRef.current,
            {
              xPercent: 102,
              duration: 0.75,
              ease: "power2.inOut",
            },
            0.08
          )
          .fromTo(
            venueInnerRef.current,
            { scale: 0.94, opacity: 0.5 },
            {
              scale: 1,
              opacity: 1,
              duration: 0.7,
              ease: "power2.out",
            },
            0.1
          );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  // Generate Google Calendar URL
  const getGoogleCalendarUrl = () => {
    const title = encodeURIComponent(
      `งานฉลองมงคลสมรส ${WEDDING_CONFIG.couple.bride.nickname} & ${WEDDING_CONFIG.couple.groom.nickname}`
    );
    const details = encodeURIComponent(
      `ร่วมแสดงความยินดีในงานมงคลสมรสของ ${WEDDING_CONFIG.couple.bride.thaiName} และ ${WEDDING_CONFIG.couple.groom.thaiName} ณ ${WEDDING_CONFIG.venue.thaiName}`
    );
    const location = encodeURIComponent(
      `${WEDDING_CONFIG.venue.name}, ${WEDDING_CONFIG.venue.address}`
    );
    const dates = `${WEDDING_CONFIG.date.calendarStart}/${WEDDING_CONFIG.date.calendarEnd}`;
    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${dates}&details=${details}&location=${location}`;
  };

  // Generate and download .ICS file for Apple Calendar / Outlook
  const handleDownloadIcs = () => {
    const icsContent = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//Wedding Invitation Scrollytelling//TH",
      "BEGIN:VEVENT",
      `DTSTART:${WEDDING_CONFIG.date.calendarStart}`,
      `DTEND:${WEDDING_CONFIG.date.calendarEnd}`,
      `SUMMARY:งานแต่งงาน ${WEDDING_CONFIG.couple.bride.nickname} & ${WEDDING_CONFIG.couple.groom.nickname}`,
      `DESCRIPTION:งานฉลองมงคลสมรส ณ ${WEDDING_CONFIG.venue.thaiName} (${WEDDING_CONFIG.venue.hall})`,
      `LOCATION:${WEDDING_CONFIG.venue.name} ${WEDDING_CONFIG.venue.address}`,
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");

    const blob = new Blob([icsContent], {
      type: "text/calendar;charset=utf-8",
    });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.setAttribute("download", "praw-napat-wedding.ics");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleRsvpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rsvpName.trim()) return;
    setRsvpSubmitted(true);
  };

  return (
    <section
      id="scene-location"
      ref={sectionRef}
      className="relative w-full py-24 sm:py-32 px-4 bg-gradient-to-b from-ivory-100 via-sage-50/80 to-ivory-100 overflow-hidden"
    >
      {/* Dynamic Sky Glow & Sun Orb that moves as you scroll from Morning (08:29) to Noon (12:00) */}
      <div
        ref={skyGlowRef}
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none transition-colors duration-700"
      />
      <div
        ref={sunOrbRef}
        aria-hidden="true"
        className="absolute top-28 left-1/2 -translate-x-1/2 w-56 h-56 sm:w-80 sm:h-80 rounded-full bg-gradient-to-br from-champagne-200/70 via-champagne-300/40 to-transparent blur-2xl pointer-events-none flex items-center justify-center"
      >
        <Sun className="w-10 h-10 text-champagne-400/40" />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto space-y-24">
        {/* ======================================================
            1. GROWING BOTANICAL VINE TIMELINE
           ====================================================== */}
        <div className="space-y-12">
          <div className="text-center space-y-3">
            <span className="inline-flex items-center gap-1.5 text-[11px] tracking-[0.28em] uppercase text-sage-600 font-semibold">
              <Sparkles className="w-3.5 h-3.5 text-champagne-500" />
              SCENE 05 &mdash; THE BLOOMING SCHEDULE
            </span>
            <h2 className="font-serif text-3xl sm:text-5xl text-sage-900">
              ลำดับพิธีการในสวนแห่งความรัก
            </h2>
            <p className="text-xs sm:text-sm text-earth-600">
              {WEDDING_CONFIG.date.displayThai}
            </p>
          </div>

          <div ref={timelineWrapRef} className="relative max-w-2xl mx-auto py-4">
            {/* Winding Gold & Sage Botanical Vine SVG (Draws itself on scroll) */}
            <svg
              viewBox="0 0 120 720"
              preserveAspectRatio="none"
              className="absolute left-5 sm:left-1/2 top-0 bottom-0 w-16 sm:w-28 h-full -translate-x-1/2 pointer-events-none overflow-visible"
              fill="none"
            >
              <path
                d="M60,0 C95,110 25,220 60,340 C95,460 25,580 60,720"
                stroke="#C5D6C6"
                strokeWidth="2"
                strokeDasharray="4 6"
              />
              <path
                ref={vinePathRef}
                d="M60,0 C95,110 25,220 60,340 C95,460 25,580 60,720"
                stroke="url(#vineGoldGrad)"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              <defs>
                <linearGradient id="vineGoldGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#78977A" />
                  <stop offset="50%" stopColor="#D4AF37" />
                  <stop offset="100%" stopColor="#5C7A5E" />
                </linearGradient>
              </defs>
            </svg>

            <div className="space-y-12">
              {WEDDING_CONFIG.venue.schedule.map((item, idx) => {
                const isEven = idx % 2 === 0;
                return (
                  <div
                    key={item.time}
                    className={`relative flex items-start sm:items-center ${
                      isEven ? "sm:flex-row" : "sm:flex-row-reverse"
                    }`}
                  >
                    {/* Desktop Half Spacer */}
                    <div className="hidden sm:block sm:w-1/2" />

                    {/* Center Blooming Flower Node */}
                    <div
                      ref={(el) => {
                        scheduleNodeRefs.current[idx] = el;
                      }}
                      className="absolute left-5 sm:left-1/2 -translate-x-1/2 w-11 h-11 rounded-full bg-ivory-50 border-2 border-champagne-400 shadow-[0_0_20px_rgba(212,175,55,0.35)] flex items-center justify-center z-20"
                    >
                      {renderIcon(item.icon)}
                    </div>

                    {/* Blooming Content Card */}
                    <div
                      ref={(el) => {
                        scheduleCardRefs.current[idx] = el;
                      }}
                      className={`w-full pl-14 sm:pl-0 sm:w-1/2 ${
                        isEven
                          ? "sm:pr-12 sm:text-right"
                          : "sm:pl-12 sm:text-left"
                      }`}
                    >
                      <div className="relative bg-ivory-50/95 backdrop-blur-md border border-champagne-300/80 rounded-2xl p-5 sm:p-6 shadow-card-3d overflow-hidden">
                        {/* Inner Gold Filigree Frame matching the invitation card */}
                        <div className="absolute inset-2 rounded-xl border border-champagne-400/30 pointer-events-none" />

                        <span className="inline-block px-3 py-1 rounded-full bg-gradient-to-r from-sage-700 to-sage-600 text-champagne-200 font-serif text-xs sm:text-sm font-bold mb-2 shadow-sm">
                          {item.time}
                        </span>
                        <h3 className="text-base sm:text-lg font-semibold text-sage-900">
                          {item.title}
                        </h3>
                        <p className="text-xs sm:text-sm text-earth-600 mt-1 leading-relaxed">
                          {item.subtitle}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* ======================================================
            2. GLASSHOUSE CONSERVATORY DOORS REVEALING THE VENUE & MAP
           ====================================================== */}
        <div ref={venueStageRef} className="space-y-6">
          <div className="text-center space-y-1.5">
            <span className="text-[10px] tracking-[0.25em] uppercase text-champagne-500 font-semibold">
              THE SANCTUARY DESTINATION
            </span>
            <h3 className="font-serif text-2xl sm:text-4xl text-sage-900">
              สถานที่จัดงานและแผนที่นำทาง
            </h3>
          </div>

          {/* Conservatory Frame with Sliding Glasshouse Doors */}
          <div className="relative rounded-3xl bg-ivory-50 border-2 border-champagne-300/80 shadow-card-3d overflow-hidden">
            {/* Inner Gold Filigree Frame */}
            <div className="absolute inset-2.5 rounded-2xl border border-champagne-400/35 pointer-events-none z-20" />

            {/* LEFT CONSERVATORY DOOR (Glides open to the left on scroll) */}
            <div
              ref={leftGateRef}
              aria-hidden="true"
              className="absolute inset-y-0 left-0 w-1/2 z-30 bg-gradient-to-br from-sage-700 via-sage-600 to-sage-800 border-r border-champagne-300/70 flex flex-col items-end justify-center p-6 pointer-events-none shadow-2xl"
            >
              <div className="w-full h-full rounded-l-2xl border border-champagne-300/40 flex items-center justify-end pr-4">
                <div className="w-2 h-24 rounded-full bg-champagne-300/60" />
              </div>
            </div>

            {/* RIGHT CONSERVATORY DOOR (Glides open to the right on scroll) */}
            <div
              ref={rightGateRef}
              aria-hidden="true"
              className="absolute inset-y-0 right-0 w-1/2 z-30 bg-gradient-to-bl from-sage-700 via-sage-600 to-sage-800 border-l border-champagne-300/70 flex flex-col items-start justify-center p-6 pointer-events-none shadow-2xl"
            >
              <div className="w-full h-full rounded-r-2xl border border-champagne-300/40 flex items-center justify-start pl-4">
                <div className="w-2 h-24 rounded-full bg-champagne-300/60" />
              </div>
            </div>

            {/* Center Monogram Seal on the Conservatory Doors */}
            <div
              ref={gateCrestRef}
              aria-hidden="true"
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-40 w-20 h-20 rounded-full bg-gradient-to-br from-champagne-200 via-champagne-400 to-earth-600 p-1 shadow-2xl flex items-center justify-center pointer-events-none"
            >
              <div className="w-full h-full rounded-full bg-ivory-50 flex flex-col items-center justify-center border border-champagne-400">
                <span className="font-serif text-base font-bold text-sage-900">
                  {WEDDING_CONFIG.couple.monogram}
                </span>
                <span className="text-[7px] uppercase tracking-widest text-earth-600">
                  THE VENUE
                </span>
              </div>
            </div>

            {/* Revealed Venue Content & Clean Map Inside */}
            <div ref={venueInnerRef} className="grid grid-cols-1 lg:grid-cols-12">
              {/* Venue Details Column */}
              <div className="lg:col-span-6 p-6 sm:p-10 flex flex-col justify-between space-y-6">
                <div className="space-y-3">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sage-100 text-sage-800 text-xs font-medium">
                    <MapPin className="w-3.5 h-3.5 text-champagne-500" />
                    <span>Wedding Venue &bull; เรือนกระจกในสวน</span>
                  </div>

                  <h3 className="font-serif text-2xl sm:text-3xl text-sage-900 font-semibold leading-snug">
                    {WEDDING_CONFIG.venue.name}
                  </h3>
                  <p className="text-sm font-medium text-sage-700">
                    {WEDDING_CONFIG.venue.thaiName}
                  </p>
                  <p className="text-xs text-champagne-500 font-semibold uppercase tracking-wider">
                    ห้องจัดเลี้ยง: {WEDDING_CONFIG.venue.hall}
                  </p>
                  <p className="text-xs sm:text-sm text-earth-700 leading-relaxed pt-1">
                    {WEDDING_CONFIG.venue.address}
                  </p>

                  <div className="flex items-start gap-2 pt-2 text-xs text-sage-700 bg-sage-50/90 p-3.5 rounded-xl border border-sage-200/70">
                    <Car className="w-4 h-4 text-sage-600 shrink-0 mt-0.5" />
                    <span>{WEDDING_CONFIG.venue.parkingNote}</span>
                  </div>
                </div>

                {/* Action Buttons: Google Maps + Add to Calendar */}
                <div className="space-y-2.5 pt-2">
                  <a
                    href={WEDDING_CONFIG.venue.googleMapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-3.5 px-4 rounded-xl bg-sage-700 hover:bg-sage-800 text-ivory-50 font-medium text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm transition-all"
                  >
                    <Navigation className="w-4 h-4 text-champagne-300" />
                    <span>เปิดนำทางด้วย Google Maps</span>
                  </a>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <a
                      href={getGoogleCalendarUrl()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="py-2.5 px-3 rounded-xl bg-ivory-100 hover:bg-sage-100/70 border border-sage-300 text-sage-800 font-medium text-xs flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <CalendarPlus className="w-3.5 h-3.5 text-sage-600" />
                      <span>Google Calendar</span>
                    </a>

                    <button
                      type="button"
                      onClick={handleDownloadIcs}
                      className="py-2.5 px-3 rounded-xl bg-ivory-100 hover:bg-sage-100/70 border border-sage-300 text-sage-800 font-medium text-xs flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <Download className="w-3.5 h-3.5 text-earth-600" />
                      <span>Apple Calendar (.ICS)</span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Clean Interactive Map Column */}
              <div className="lg:col-span-6 relative min-h-[340px] sm:min-h-[400px] bg-sage-100 flex items-end justify-center overflow-hidden border-t lg:border-t-0 lg:border-l border-sage-200/70 p-4">
                {(() => {
                  const { lat, lng } = WEDDING_CONFIG.venue.coordinates;
                  // Zoom radius (in degrees): 0.018 gives a comfortable wider overview with the pin dead-center
                  const deltaLat = 0.016;
                  const deltaLng = 0.02;
                  const bbox = `${(lng - deltaLng).toFixed(6)}%2C${(
                    lat - deltaLat
                  ).toFixed(6)}%2C${(lng + deltaLng).toFixed(6)}%2C${(
                    lat + deltaLat
                  ).toFixed(6)}`;
                  return (
                    <iframe
                      title="แผนที่สถานที่จัดงาน"
                      src={`https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat}%2C${lng}`}
                      className="absolute inset-0 w-full h-full border-0 opacity-90 contrast-95 sepia-[0.12] hue-rotate-[30deg]"
                      loading="lazy"
                    />
                  );
                })()}

                {/* Clean Floating Venue Pin Badge at Bottom of Map */}
                <div className="relative z-10 pointer-events-none px-4 py-2 rounded-2xl bg-ivory-50/95 backdrop-blur-md border border-champagne-300/80 shadow-lg flex items-center gap-2.5 max-w-[92%]">
                  <div className="relative flex items-center justify-center w-8 h-8 rounded-full bg-sage-700 text-champagne-200 shrink-0">
                    <span className="absolute inset-0 rounded-full bg-champagne-400/40 animate-ping" />
                    <MapPin className="w-4 h-4 relative z-10" />
                  </div>
                  <div className="text-left min-w-0">
                    <p className="text-xs font-semibold text-sage-900 leading-tight truncate">
                      {WEDDING_CONFIG.venue.thaiName}
                    </p>
                    <p className="text-[10px] text-earth-600 truncate">
                      {WEDDING_CONFIG.venue.address}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ======================================================
            3. QUICK ONLINE RSVP FORM (Matching Stationery Card)
           ====================================================== */}
        <div className="relative max-w-xl mx-auto rounded-3xl bg-ivory-50 border border-champagne-300/80 p-6 sm:p-9 shadow-card-3d overflow-hidden">
          <div className="absolute inset-2.5 rounded-2xl border border-champagne-400/35 pointer-events-none" />

          <div className="relative z-10">
            <div className="flex items-center justify-center gap-2 text-sage-700 text-xs uppercase tracking-[0.2em] font-semibold mb-1">
              <Users className="w-4 h-4 text-champagne-500" />
              <span>RSVP &mdash; ตอบรับเข้าร่วมงาน</span>
            </div>
            <h3 className="font-serif text-2xl sm:text-3xl text-center text-sage-900 mb-2">
              ยืนยันการมาร่วมเป็นเกียรติในงาน
            </h3>
            <p className="text-xs text-center text-earth-600 mb-6">
              เพื่อให้ทางเราจัดเตรียมที่นั่งและอาหารต้อนรับทุกท่านได้อย่างสมบูรณ์แบบที่สุด
            </p>

            {rsvpSubmitted ? (
              <div className="py-6 text-center space-y-2 bg-sage-50/90 rounded-2xl border border-sage-200 p-4">
                <CheckCircle2 className="w-10 h-10 text-sage-600 mx-auto" />
                <h4 className="font-serif text-xl text-sage-900 font-semibold">
                  ขอบคุณสำหรับคำตอบรับครับ/ค่ะคุณ {rsvpName}
                </h4>
                <p className="text-xs text-earth-700">
                  {rsvpAttending === "yes"
                    ? `ระบบบันทึกจำนวนผู้เข้าร่วม ${rsvpGuests} ท่านเรียบร้อยแล้ว แล้วพบกันในสวนสวยนะครับ/คะ`
                    : "ขอบคุณที่แจ้งให้เราทราบ ขอส่งความปรารถนาดีให้เช่นกันครับ/ค่ะ"}
                </p>
                <button
                  type="button"
                  onClick={() => setRsvpSubmitted(false)}
                  className="mt-2 text-xs text-sage-700 underline hover:text-sage-900"
                >
                  แก้ไขข้อมูลการตอบรับ
                </button>
              </div>
            ) : (
              <form onSubmit={handleRsvpSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-medium text-sage-800 mb-1">
                    ชื่อ - นามสกุล หรือ ชื่อเล่นของคุณ *
                  </label>
                  <input
                    type="text"
                    required
                    value={rsvpName}
                    onChange={(e) => setRsvpName(e.target.value)}
                    placeholder="เช่น คุณพลอย และครอบครัว"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-ivory-100/80 border border-sage-200 text-sm text-sage-900 focus:outline-none focus:border-sage-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setRsvpAttending("yes")}
                    className={`py-2.5 px-3 rounded-xl text-xs font-medium border transition-all ${
                      rsvpAttending === "yes"
                        ? "bg-sage-600 text-ivory-50 border-sage-600 shadow-sm"
                        : "bg-ivory-100 text-sage-800 border-sage-200"
                    }`}
                  >
                    🌿 ยินดีเข้าร่วมงาน
                  </button>
                  <button
                    type="button"
                    onClick={() => setRsvpAttending("no")}
                    className={`py-2.5 px-3 rounded-xl text-xs font-medium border transition-all ${
                      rsvpAttending === "no"
                        ? "bg-earth-600 text-ivory-50 border-earth-600 shadow-sm"
                        : "bg-ivory-100 text-earth-700 border-sage-200"
                    }`}
                  >
                    💌 ไม่สะดวกมาร่วมงาน
                  </button>
                </div>

                {rsvpAttending === "yes" && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-sage-800 mb-1">
                        จำนวนผู้เข้าร่วม (รวมตัวท่าน)
                      </label>
                      <select
                        value={rsvpGuests}
                        onChange={(e) => setRsvpGuests(e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-ivory-100/80 border border-sage-200 text-sm text-sage-900 focus:outline-none focus:border-sage-500"
                      >
                        <option value="1">1 ท่าน</option>
                        <option value="2">2 ท่าน</option>
                        <option value="3">3 ท่าน</option>
                        <option value="4">4 ท่าน</option>
                        <option value="5+">5 ท่านขึ้นไป</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-sage-800 mb-1">
                        อาหารที่แพ้ / ข้อจำกัด (ถ้ามี)
                      </label>
                      <input
                        type="text"
                        value={rsvpDietary}
                        onChange={(e) => setRsvpDietary(e.target.value)}
                        placeholder="เช่น มังสวิรัติ, แพ้กุ้ง"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-ivory-100/80 border border-sage-200 text-sm text-sage-900 focus:outline-none focus:border-sage-500"
                      />
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-sage-700 hover:bg-sage-800 text-ivory-50 font-medium text-xs sm:text-sm shadow-sm transition-colors"
                >
                  ส่งคำตอบรับเข้าร่วมงาน (Confirm RSVP)
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
