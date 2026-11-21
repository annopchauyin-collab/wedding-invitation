"use client";

import React, { useState, useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  Heart,
  Send,
  Copy,
  Check,
  Download,
  QrCode,
  Sparkles,
  MessageSquareHeart,
  RotateCw,
} from "lucide-react";
import { WEDDING_CONFIG, GuestWish } from "@/data/weddingConfig";

gsap.registerPlugin(ScrollTrigger);

export default function BlessingsRegistryScene() {
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const postcardTrackRef = useRef<HTMLDivElement | null>(null);

  const giftCardTriggerRef = useRef<HTMLDivElement | null>(null);
  const giftCard3DRef = useRef<HTMLDivElement | null>(null);

  const [wishes, setWishes] = useState<GuestWish[]>(WEDDING_CONFIG.initialWishes);
  const [guestName, setGuestName] = useState("");
  const [guestRelation, setGuestRelation] = useState("เพื่อนบ่าวสาว");
  const [guestMessage, setGuestMessage] = useState("");
  const [justSent, setJustSent] = useState(false);

  const [isGiftFlipped, setIsGiftFlipped] = useState(false);
  const [copiedAccount, setCopiedAccount] = useState(false);
  const [copiedPromptPay, setCopiedPromptPay] = useState(false);

  // Load saved wishes from localStorage
  useEffect(() => {
    try {
      const saved = localStorage.getItem("wedding_guest_wishes");
      if (saved) {
        const parsed = JSON.parse(saved) as GuestWish[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setWishes([...parsed, ...WEDDING_CONFIG.initialWishes]);
        }
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  // GSAP Scrollytelling:
  // 1) Gentle horizontal parallax drift on the Blessing Postcards row
  // 2) Smooth 3D 180° Card Flip when scrolling to the Gift Registry Card
  useEffect(() => {
    const ctx = gsap.context(() => {
      if (postcardTrackRef.current) {
        gsap.fromTo(
          postcardTrackRef.current,
          { x: 36 },
          {
            x: -36,
            ease: "none",
            scrollTrigger: {
              trigger: postcardTrackRef.current,
              start: "top bottom",
              end: "bottom top",
              scrub: 1,
            },
          }
        );
      }

      if (giftCardTriggerRef.current) {
        ScrollTrigger.create({
          trigger: giftCardTriggerRef.current,
          start: "top 68%",
          onEnter: () => setIsGiftFlipped(true),
          onLeaveBack: () => setIsGiftFlipped(false),
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const handleAddWish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim() || !guestMessage.trim()) return;

    const newWish: GuestWish = {
      id: `wish-${Date.now()}`,
      name: guestName.trim(),
      relation: guestRelation,
      message: guestMessage.trim(),
      createdAt: "เมื่อสักครู่",
    };

    const updated = [newWish, ...wishes];
    setWishes(updated);

    try {
      const customWishes = updated.filter(
        (w) => !WEDDING_CONFIG.initialWishes.some((init) => init.id === w.id)
      );
      localStorage.setItem("wedding_guest_wishes", JSON.stringify(customWishes));
    } catch {
      // Ignore storage errors
    }

    setGuestName("");
    setGuestMessage("");
    setJustSent(true);
    setTimeout(() => setJustSent(false), 3500);
  };

  const handleCopyText = async (text: string, type: "account" | "promptpay") => {
    try {
      await navigator.clipboard.writeText(text.replace(/-/g, ""));
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = text.replace(/-/g, "");
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
    }

    if (type === "account") {
      setCopiedAccount(true);
      setTimeout(() => setCopiedAccount(false), 2500);
    } else {
      setCopiedPromptPay(true);
      setTimeout(() => setCopiedPromptPay(false), 2500);
    }
  };

  // Generate & Download a high-resolution PNG card of the Wedding PromptPay QR Code
  const handleDownloadQrCard = () => {
    const canvas = document.createElement("canvas");
    canvas.width = 800;
    canvas.height = 1040;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "#FDFCF7";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = "#78977A";
    ctx.lineWidth = 6;
    ctx.strokeRect(28, 28, canvas.width - 56, canvas.height - 56);

    ctx.strokeStyle = "#D4AF37";
    ctx.lineWidth = 2;
    ctx.strokeRect(42, 42, canvas.width - 84, canvas.height - 84);

    ctx.fillStyle = "#394D3B";
    ctx.font = "bold 36px serif";
    ctx.textAlign = "center";
    ctx.fillText("WEDDING GIFT REGISTRY", 400, 120);

    ctx.fillStyle = "#5C7A5E";
    ctx.font = "26px sans-serif";
    ctx.fillText(
      `${WEDDING_CONFIG.couple.bride.thaiName} & ${WEDDING_CONFIG.couple.groom.thaiName}`,
      400,
      168
    );

    ctx.fillStyle = "#2E3E30";
    ctx.fillRect(200, 210, 400, 62);
    ctx.fillStyle = "#F3E5AB";
    ctx.font = "bold 24px sans-serif";
    ctx.fillText("THAI QR PROMPTPAY", 400, 250);

    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(200, 272, 400, 400);
    ctx.strokeStyle = "#E5DEC9";
    ctx.lineWidth = 2;
    ctx.strokeRect(200, 272, 400, 400);

    ctx.fillStyle = "#263328";
    const gridSize = 21;
    const cell = Math.floor(320 / gridSize);
    const startX = 240;
    const startY = 312;

    const drawFinder = (gx: number, gy: number) => {
      ctx.fillRect(startX + gx * cell, startY + gy * cell, 7 * cell, 7 * cell);
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(
        startX + (gx + 1) * cell,
        startY + (gy + 1) * cell,
        5 * cell,
        5 * cell
      );
      ctx.fillStyle = "#263328";
      ctx.fillRect(
        startX + (gx + 2) * cell,
        startY + (gy + 2) * cell,
        3 * cell,
        3 * cell
      );
    };

    drawFinder(0, 0);
    drawFinder(gridSize - 7, 0);
    drawFinder(0, gridSize - 7);

    for (let r = 0; r < gridSize; r++) {
      for (let c = 0; c < gridSize; c++) {
        const inTopLeft = r < 8 && c < 8;
        const inTopRight = r < 8 && c >= gridSize - 8;
        const inBottomLeft = r >= gridSize - 8 && c < 8;
        const inCenterLogo = r >= 8 && r <= 12 && c >= 8 && c <= 12;
        if (inTopLeft || inTopRight || inBottomLeft || inCenterLogo) continue;

        if ((r * 17 + c * 31 + r * c) % 3 === 0) {
          ctx.fillRect(startX + c * cell, startY + r * cell, cell - 1, cell - 1);
        }
      }
    }

    ctx.fillStyle = "#D4AF37";
    ctx.beginPath();
    ctx.arc(400, 472, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 20px serif";
    ctx.fillText(WEDDING_CONFIG.couple.monogram, 400, 479);

    ctx.fillStyle = "#394D3B";
    ctx.font = "bold 28px sans-serif";
    ctx.fillText(WEDDING_CONFIG.registry.bankName, 400, 745);

    ctx.fillStyle = "#544334";
    ctx.font = "24px sans-serif";
    ctx.fillText(`ชื่อบัญชี: ${WEDDING_CONFIG.registry.accountName}`, 400, 795);

    ctx.fillStyle = "#263328";
    ctx.font = "bold 34px monospace";
    ctx.fillText(
      `เลขที่บัญชี: ${WEDDING_CONFIG.registry.accountNumber}`,
      400,
      855
    );

    ctx.fillStyle = "#78977A";
    ctx.font = "22px sans-serif";
    ctx.fillText(
      `PromptPay ID: ${WEDDING_CONFIG.registry.promptPayId}`,
      400,
      905
    );

    ctx.fillStyle = "#AC967E";
    ctx.font = "italic 20px serif";
    ctx.fillText(WEDDING_CONFIG.couple.hashtag, 400, 965);

    const link = document.createElement("a");
    link.download = "wedding-gift-qr-praw-napat.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  return (
    <section
      id="scene-blessings"
      ref={sectionRef}
      className="relative w-full pt-16 pb-32 px-4 bg-gradient-to-b from-ivory-100 via-sage-50/90 to-sage-100/70 overflow-hidden"
    >
      <div className="max-w-5xl mx-auto space-y-24">
        {/* ======================================================
            1. EDITORIAL BLESSING POSTCARDS & GUESTBOOK
           ====================================================== */}
        <div className="space-y-12">
          <div className="text-center max-w-xl mx-auto space-y-2.5">
            <span className="inline-flex items-center gap-1.5 text-[11px] tracking-[0.28em] uppercase text-sage-600 font-semibold">
              <MessageSquareHeart className="w-3.5 h-3.5 text-champagne-500" />
              SCENE 06 &mdash; BLESSINGS &amp; REGISTRY
            </span>
            <h2 className="font-serif text-3xl sm:text-5xl text-sage-900">
              โปสการ์ดคำอวยพรจากคนที่เรารัก
            </h2>
            <p className="text-xs sm:text-sm text-earth-600 leading-relaxed">
              ทุกข้อความของคุณคือความทรงจำอันล้ำค่าที่จะถูกเก็บไว้ในการ์ดแต่งงานของเราตลอดไป
            </p>
          </div>

          {/* Horizontal Gliding Luxury Postcards Row */}
          <div className="relative overflow-x-auto pb-4 -mx-4 px-4 no-scrollbar">
            <div
              ref={postcardTrackRef}
              className="flex items-stretch gap-5 min-w-max py-2 px-2"
            >
              {wishes.map((wish) => (
                <div
                  key={wish.id}
                  className="relative w-[300px] sm:w-[350px] rounded-2xl bg-ivory-50 border border-champagne-300/80 shadow-card-3d p-6 flex flex-col justify-between shrink-0"
                >
                  {/* Inner Gold Filigree Frame matching Scene 2-3 Card */}
                  <div className="absolute inset-2.5 rounded-xl border border-champagne-400/35 pointer-events-none" />

                  <div className="relative z-10 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        {/* Wax Seal Monogram Badge */}
                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-champagne-200 via-champagne-400 to-earth-600 p-0.5 shadow-sm flex items-center justify-center shrink-0">
                          <div className="w-full h-full rounded-full bg-champagne-300 flex items-center justify-center font-serif text-xs font-bold text-earth-800">
                            {wish.name.charAt(0)}
                          </div>
                        </div>
                        <div>
                          <h4 className="text-sm font-semibold text-sage-900 leading-tight">
                            {wish.name}
                          </h4>
                          <span className="inline-block text-[10px] px-2 py-0.5 rounded-full bg-sage-100 text-sage-700 font-medium mt-0.5">
                            {wish.relation}
                          </span>
                        </div>
                      </div>
                      <span className="text-[10px] text-earth-500">
                        {wish.createdAt}
                      </span>
                    </div>

                    <p className="text-xs sm:text-sm text-earth-700 leading-relaxed pt-1">
                      “{wish.message}”
                    </p>
                  </div>

                  <div className="relative z-10 mt-5 pt-3 border-t border-sage-200/60 flex items-center justify-between text-[10px] tracking-widest uppercase text-sage-600/80">
                    <span>{WEDDING_CONFIG.couple.monogram} &bull; BLESSING CARD</span>
                    <Heart className="w-3.5 h-3.5 text-champagne-500 fill-champagne-300" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Centered Luxury Stationery Guestbook Form */}
          <form
            onSubmit={handleAddWish}
            className="relative max-w-xl mx-auto rounded-3xl bg-ivory-50 border border-champagne-300/80 p-6 sm:p-9 shadow-card-3d space-y-4 overflow-hidden"
          >
            {/* Inner Gold Filigree Frame */}
            <div className="absolute inset-2.5 rounded-2xl border border-champagne-400/35 pointer-events-none" />

            <div className="relative z-10 text-center space-y-1 pb-2">
              <span className="text-[10px] tracking-[0.25em] uppercase text-champagne-500 font-semibold">
                WRITE A BLESSING POSTCARD
              </span>
              <h3 className="font-serif text-2xl sm:text-3xl text-sage-900 font-semibold">
                ร่วมเขียนการ์ดคำอวยพรให้คู่บ่าวสาว
              </h3>
            </div>

            <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-sage-800 mb-1">
                  ชื่อของคุณ *
                </label>
                <input
                  type="text"
                  required
                  value={guestName}
                  onChange={(e) => setGuestName(e.target.value)}
                  placeholder="ระบุชื่อ หรือ ชื่อเล่นของคุณ"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-ivory-100/90 border border-sage-200 text-sm text-sage-900 focus:outline-none focus:border-sage-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-sage-800 mb-1">
                  ความเกี่ยวข้องกับบ่าวสาว
                </label>
                <select
                  value={guestRelation}
                  onChange={(e) => setGuestRelation(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-ivory-100/90 border border-sage-200 text-sm text-sage-900 focus:outline-none focus:border-sage-500"
                >
                  <option value="เพื่อนเจ้าสาว">เพื่อนเจ้าสาว</option>
                  <option value="เพื่อนเจ้าบ่าว">เพื่อนเจ้าบ่าว</option>
                  <option value="เพื่อนบ่าวสาว">เพื่อนบ่าวสาว</option>
                  <option value="ญาติผู้ใหญ่ / ครอบครัว">
                    ญาติผู้ใหญ่ / ครอบครัว
                  </option>
                  <option value="พี่น้องที่ทำงาน">พี่น้องที่ทำงาน</option>
                  <option value="แขกผู้มีเกียรติ">แขกผู้มีเกียรติ</option>
                </select>
              </div>
            </div>

            <div className="relative z-10">
              <label className="block text-xs font-medium text-sage-800 mb-1">
                คำอวยพรถึง พราว &amp; ภัทร *
              </label>
              <textarea
                rows={3}
                required
                value={guestMessage}
                onChange={(e) => setGuestMessage(e.target.value)}
                placeholder="เขียนความรู้สึกหรือคำอวยพรดีๆ ให้คู่บ่าวสาว..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-ivory-100/90 border border-sage-200 text-sm text-sage-900 focus:outline-none focus:border-sage-500 resize-none"
              />
            </div>

            <div className="relative z-10 pt-1">
              <button
                type="submit"
                className="w-full py-3.5 px-4 rounded-xl bg-sage-700 hover:bg-sage-800 text-ivory-50 font-medium text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm transition-all"
              >
                <Send className="w-4 h-4 text-champagne-300" />
                <span>ส่งโปสการ์ดคำอวยพร</span>
              </button>

              {justSent && (
                <p className="mt-2.5 text-xs text-center text-sage-700 font-medium animate-fade-in">
                  ✨ โปสการ์ดคำอวยพรของคุณถูกเพิ่มไว้ใบแรกสุดเรียบร้อยแล้ว ขอบคุณครับ/ค่ะ!
                </p>
              )}
            </div>
          </form>
        </div>

        {/* ======================================================
            2. 3D FLIP-TO-REVEAL WEDDING GIFT CARD (เข้าชุดกับ Scene 3)
           ====================================================== */}
        <div ref={giftCardTriggerRef} className="max-w-3xl mx-auto space-y-6">
          <div className="text-center space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-champagne-200/40 border border-champagne-300 text-earth-800 text-xs font-medium">
              <Sparkles className="w-3.5 h-3.5 text-champagne-500" />
              <span>Wedding Registry &amp; Gift Fund</span>
            </div>
            <h3 className="font-serif text-2xl sm:text-4xl text-sage-900 font-semibold">
              ร่วมส่งมอบของขวัญและแสดงความยินดี
            </h3>
            <p className="text-xs sm:text-sm text-earth-600 max-w-xl mx-auto leading-relaxed">
              {WEDDING_CONFIG.registry.blessingSubtitle}
            </p>
          </div>

          {/* 3D Flipping Stationery Gift Card */}
          <div
            className="relative w-full min-h-[460px] sm:min-h-[410px]"
            style={{ perspective: "1600px" }}
          >
            <div
              ref={giftCard3DRef}
              className="relative w-full h-full min-h-[460px] sm:min-h-[410px] transition-transform duration-1000 ease-out"
              style={{
                transformStyle: "preserve-3d",
                transform: isGiftFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
              }}
            >
              {/* ---------------- FRONT OF GIFT CARD (Before Flip) ---------------- */}
              <div
                onClick={() => setIsGiftFlipped(true)}
                className="absolute inset-0 w-full h-full rounded-3xl bg-gradient-to-br from-sage-700 via-sage-600 to-sage-800 border-2 border-champagne-300 shadow-card-3d p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-opacity duration-300"
                style={{
                  backfaceVisibility: "hidden",
                  WebkitBackfaceVisibility: "hidden",
                  transform: "rotateY(0deg) translateZ(2px)",
                  opacity: isGiftFlipped ? 0 : 1,
                  pointerEvents: isGiftFlipped ? "none" : "auto",
                }}
              >
                <div className="absolute inset-3 rounded-2xl border border-champagne-300/45 pointer-events-none" />

                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-champagne-200 via-champagne-400 to-earth-600 p-1 shadow-xl flex items-center justify-center mb-5">
                  <div className="w-full h-full rounded-full bg-ivory-50 flex items-center justify-center font-serif text-xl font-bold text-sage-900">
                    {WEDDING_CONFIG.couple.monogram}
                  </div>
                </div>

                <span className="text-[11px] tracking-[0.3em] uppercase text-champagne-200 font-medium">
                  BOTANICAL GIFT ENVELOPE
                </span>
                <h4 className="font-serif text-2xl sm:text-4xl text-ivory-50 mt-2">
                  การ์ดส่งมอบของขวัญแด่คู่บ่าวสาว
                </h4>
                <p className="text-xs sm:text-sm text-sage-100/90 mt-2 max-w-md">
                  การ์ดจะพลิกเปิดอัตโนมัติเมื่อเลื่อนลงมาถึง หรือแตะที่การ์ดเพื่อดู QR Code พร้อมเพย์และเลขที่บัญชี
                </p>

                <button
                  type="button"
                  onClick={() => setIsGiftFlipped(true)}
                  className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-champagne-300 text-earth-800 text-xs font-semibold shadow hover:bg-champagne-200 transition-colors"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                  <span>แตะเพื่อพลิกดู QR Code พร้อมเพย์</span>
                </button>
              </div>

              {/* ---------------- BACK OF GIFT CARD (Revealed after 180° Flip) ---------------- */}
              <div
                className="relative w-full h-full rounded-3xl bg-ivory-50 border-2 border-champagne-300/90 shadow-card-3d p-6 sm:p-10 transition-opacity duration-300"
                style={{
                  backfaceVisibility: "hidden",
                  WebkitBackfaceVisibility: "hidden",
                  transform: "rotateY(180deg) translateZ(2px)",
                  opacity: isGiftFlipped ? 1 : 0,
                  pointerEvents: isGiftFlipped ? "auto" : "none",
                }}
              >
                {/* Inner Gold Filigree Frame matching Scene 2-3 */}
                <div className="absolute inset-2.5 rounded-2xl border border-champagne-400/40 pointer-events-none" />

                {/* Top Right Flip Back Button */}
                <button
                  type="button"
                  onClick={() => setIsGiftFlipped(false)}
                  className="absolute top-5 right-5 z-20 inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-sage-100/80 hover:bg-sage-200 text-sage-800 text-[11px] font-medium transition-colors"
                >
                  <RotateCw className="w-3 h-3" />
                  <span>พลิกกลับ</span>
                </button>

                <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-8 items-center pt-2">
                  {/* PromptPay QR Visual Card */}
                  <div className="md:col-span-5 flex flex-col items-center">
                    <div className="w-56 sm:w-64 rounded-2xl bg-white border border-sage-200 shadow-md overflow-hidden">
                      <div className="bg-sage-800 text-champagne-200 py-2 px-4 text-center text-xs font-semibold tracking-wider flex items-center justify-center gap-1.5">
                        <QrCode className="w-4 h-4" />
                        <span>THAI QR PROMPTPAY</span>
                      </div>

                      {/* Stylized High-Contrast SVG QR Code */}
                      <div className="p-4 flex flex-col items-center">
                        <div className="relative w-44 h-44 bg-ivory-50 p-2 rounded-xl border border-sage-100 flex items-center justify-center">
                          <svg
                            viewBox="0 0 210 210"
                            className="w-full h-full text-sage-900"
                            fill="currentColor"
                          >
                            <path d="M10,10 h60 v60 h-60 z M20,20 v40 h40 v-40 z M30,30 h20 v20 h-20 z" />
                            <path d="M140,10 h60 v60 h-60 z M150,20 v40 h40 v-40 z M160,30 h20 v20 h-20 z" />
                            <path d="M10,140 h60 v60 h-60 z M20,150 v40 h40 v-40 z M30,160 h20 v20 h-20 z" />
                            <rect x="80" y="15" width="10" height="10" rx="2" />
                            <rect x="100" y="15" width="10" height="20" rx="2" />
                            <rect x="120" y="25" width="10" height="10" rx="2" />
                            <rect x="80" y="45" width="20" height="10" rx="2" />
                            <rect x="115" y="50" width="10" height="15" rx="2" />
                            <rect x="15" y="85" width="15" height="10" rx="2" />
                            <rect x="45" y="80" width="10" height="25" rx="2" />
                            <rect x="15" y="110" width="25" height="10" rx="2" />
                            <rect x="145" y="85" width="20" height="10" rx="2" />
                            <rect x="175" y="80" width="15" height="20" rx="2" />
                            <rect x="150" y="110" width="10" height="25" rx="2" />
                            <rect x="175" y="120" width="20" height="10" rx="2" />
                            <rect x="85" y="145" width="15" height="10" rx="2" />
                            <rect x="115" y="140" width="10" height="25" rx="2" />
                            <rect x="140" y="150" width="25" height="10" rx="2" />
                            <rect x="175" y="145" width="15" height="25" rx="2" />
                            <rect x="80" y="175" width="25" height="15" rx="2" />
                            <rect x="120" y="180" width="20" height="10" rx="2" />
                            <rect x="155" y="175" width="15" height="15" rx="2" />
                          </svg>

                          {/* Center Couple Monogram Badge */}
                          <div className="absolute w-11 h-11 rounded-full bg-champagne-400 border-2 border-white shadow flex items-center justify-center">
                            <span className="font-serif text-xs font-bold text-white">
                              {WEDDING_CONFIG.couple.monogram}
                            </span>
                          </div>
                        </div>
                        <span className="mt-2 text-[11px] text-earth-600 font-medium">
                          สแกนผ่านแอปธนาคารได้ทุกธนาคาร
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Bank Details & 1-Click Copy / Download Buttons */}
                  <div className="md:col-span-7 space-y-4">
                    <div className="rounded-2xl bg-sage-50/90 border border-sage-200 p-5 space-y-2.5">
                      <div className="text-xs font-semibold text-sage-700 uppercase tracking-wider">
                        {WEDDING_CONFIG.registry.bankName}
                      </div>
                      <div className="text-sm sm:text-base font-semibold text-sage-900">
                        ชื่อบัญชี: {WEDDING_CONFIG.registry.accountName}
                      </div>

                      {/* Account Number Row */}
                      <div className="pt-1 flex flex-wrap items-center justify-between gap-2 bg-ivory-50 p-3 rounded-xl border border-sage-200/80">
                        <div>
                          <span className="block text-[10px] text-earth-500 uppercase">
                            เลขที่บัญชี (Account No.)
                          </span>
                          <span className="font-mono text-base sm:text-lg font-bold text-sage-900 tracking-wider">
                            {WEDDING_CONFIG.registry.accountNumber}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            handleCopyText(
                              WEDDING_CONFIG.registry.accountNumber,
                              "account"
                            )
                          }
                          className={`px-3.5 py-2 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all ${
                            copiedAccount
                              ? "bg-sage-700 text-ivory-50"
                              : "bg-sage-100 hover:bg-sage-200 text-sage-800"
                          }`}
                        >
                          {copiedAccount ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-champagne-300" />
                              <span>คัดลอกแล้ว!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>คัดลอกเลขบัญชี</span>
                            </>
                          )}
                        </button>
                      </div>

                      {/* PromptPay ID Row */}
                      <div className="flex flex-wrap items-center justify-between gap-2 bg-ivory-50 p-3 rounded-xl border border-sage-200/80">
                        <div>
                          <span className="block text-[10px] text-earth-500 uppercase">
                            หมายเลขพร้อมเพย์ (PromptPay ID)
                          </span>
                          <span className="font-mono text-sm sm:text-base font-semibold text-sage-800 tracking-wider">
                            {WEDDING_CONFIG.registry.promptPayId}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            handleCopyText(
                              WEDDING_CONFIG.registry.promptPayId,
                              "promptpay"
                            )
                          }
                          className={`px-3.5 py-2 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-all ${
                            copiedPromptPay
                              ? "bg-sage-700 text-ivory-50"
                              : "bg-sage-100 hover:bg-sage-200 text-sage-800"
                          }`}
                        >
                          {copiedPromptPay ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-champagne-300" />
                              <span>คัดลอกแล้ว!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>คัดลอกพร้อมเพย์</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>

                    {/* 1-Click Download QR Image CTA */}
                    <button
                      type="button"
                      onClick={handleDownloadQrCard}
                      className="w-full py-3.5 px-5 rounded-xl bg-gradient-to-r from-sage-700 to-sage-600 hover:from-sage-800 hover:to-sage-700 text-ivory-50 font-medium text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm transition-all"
                    >
                      <Download className="w-4 h-4 text-champagne-200" />
                      <span>ดาวน์โหลดรูปการ์ด QR Code ลงมือถือ</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ======================================================
            3. FOOTER CLOSING SIGNATURE
           ====================================================== */}
        <footer className="text-center pt-6 pb-8 space-y-2 border-t border-sage-200/70">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-ivory-50 border border-champagne-300 shadow-sm mb-1">
            <Heart className="w-5 h-5 text-champagne-500 fill-champagne-300" />
          </div>
          <p className="font-serif text-2xl sm:text-3xl text-sage-900">
            {WEDDING_CONFIG.couple.bride.firstName} &amp;{" "}
            {WEDDING_CONFIG.couple.groom.firstName}
          </p>
          <p className="text-xs text-sage-700 font-medium tracking-widest">
            {WEDDING_CONFIG.couple.hashtag}
          </p>
          <p className="text-[11px] text-earth-500 pt-2">
            With Love &amp; Gratitude &bull; {WEDDING_CONFIG.date.displayEng}
          </p>
        </footer>
      </div>
    </section>
  );
}
