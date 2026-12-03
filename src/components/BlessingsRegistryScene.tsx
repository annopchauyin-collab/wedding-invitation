"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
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
  Loader2,
  ChevronDown,
} from "lucide-react";
import type { GuestWish } from "@/lib/types";
import { generatePromptPayQrDataUrl } from "@/lib/promptpay";
import { getThemeDerivedHexColors } from "@/lib/theme";
import { useWeddingConfig } from "./WeddingConfigProvider";

gsap.registerPlugin(ScrollTrigger);

const PAGE_SIZE = 9;

function formatThaiTime(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;

  const diffMs = Date.now() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return "เมื่อสักครู่";
  if (diffMin < 60) return `${diffMin} นาทีที่แล้ว`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr} ชั่วโมงที่แล้ว`;
  const diffDays = Math.floor(diffHr / 24);
  if (diffDays === 1) return "เมื่อวานนี้";
  if (diffDays < 7) return `${diffDays} วันที่แล้ว`;

  return date.toLocaleDateString("th-TH", {
    day: "numeric",
    month: "short",
    year: "2-digit",
  });
}

export default function BlessingsRegistryScene() {
  const { site, theme } = useWeddingConfig();

  const sectionRef = useRef<HTMLDivElement | null>(null);
  const giftCardTriggerRef = useRef<HTMLDivElement | null>(null);

  const [wishes, setWishes] = useState<GuestWish[]>([]);
  const [totalWishes, setTotalWishes] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loadingWishes, setLoadingWishes] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  const [guestName, setGuestName] = useState("");
  const [guestRelation, setGuestRelation] = useState("เพื่อนบ่าวสาว");
  const [guestMessage, setGuestMessage] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [submittingWish, setSubmittingWish] = useState(false);
  const [wishError, setWishError] = useState("");
  const [justSent, setJustSent] = useState(false);

  const [isGiftFlipped, setIsGiftFlipped] = useState(false);
  const [copiedAccount, setCopiedAccount] = useState(false);
  const [copiedPromptPay, setCopiedPromptPay] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string | null>(null);

  const fetchWishes = useCallback(async (offset = 0, append = false) => {
    try {
      if (append) setLoadingMore(true);
      else setLoadingWishes(true);

      const res = await fetch(
        `/api/wishes?limit=${PAGE_SIZE}&offset=${offset}`,
        { cache: "no-store" }
      );
      if (!res.ok) return;
      const data = await res.json();
      const items: GuestWish[] = Array.isArray(data.items) ? data.items : [];
      setWishes((prev) => (append ? [...prev, ...items] : items));
      setTotalWishes(data.total ?? items.length);
      setHasMore(Boolean(data.hasMore));
    } catch {
      // Ignore transient network errors
    } finally {
      setLoadingWishes(false);
      setLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    fetchWishes(0, false);
  }, [fetchWishes]);

  // Generate real scannable EMVCo PromptPay QR code matching the active theme
  useEffect(() => {
    let active = true;
    const colors = getThemeDerivedHexColors(theme);

    generatePromptPayQrDataUrl(site.registry.promptPayId, {
      darkColor: colors.primaryDeep,
      lightColor: "#FFFFFF",
      width: 440,
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl(null);
      });

    return () => {
      active = false;
    };
  }, [site.registry.promptPayId, theme]);

  // GSAP 3D Gift Card Auto-Flip on scroll
  useEffect(() => {
    const ctx = gsap.context(() => {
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

  const handleAddWish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName.trim() || !guestMessage.trim() || submittingWish) return;

    setSubmittingWish(true);
    setWishError("");

    try {
      const res = await fetch("/api/wishes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: guestName.trim(),
          relation: guestRelation,
          message: guestMessage.trim(),
          website: honeypot,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setWishError(data.error || "ไม่สามารถบันทึกคำอวยพรได้ กรุณาลองใหม่");
        return;
      }

      if (data.item) {
        setWishes((prev) => [data.item, ...prev]);
        setTotalWishes((prev) => prev + 1);
      }
      setGuestName("");
      setGuestMessage("");
      setJustSent(true);
      setTimeout(() => setJustSent(false), 4000);
    } catch {
      setWishError("เกิดข้อผิดพลาดในการเชื่อมต่อ กรุณาลองใหม่อีกครั้ง");
    } finally {
      setSubmittingWish(false);
    }
  };

  const handleCopyText = async (text: string, type: "account" | "promptpay") => {
    const clean = text.replace(/-/g, "");
    try {
      await navigator.clipboard.writeText(clean);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = clean;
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

  // Download a theme-matched luxury PNG card containing the REAL scannable EMVCo PromptPay QR
  const handleDownloadQrCard = async () => {
    const colors = getThemeDerivedHexColors(theme);
    const qrSrc =
      qrDataUrl ||
      (await generatePromptPayQrDataUrl(site.registry.promptPayId, {
        darkColor: colors.primaryDeep,
        lightColor: "#FFFFFF",
        width: 440,
      }));

    const canvas = document.createElement("canvas");
    canvas.width = 800;
    canvas.height = 1060;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Background & Double Frame using active theme colors
    ctx.fillStyle = colors.bgLight;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = colors.primaryMain;
    ctx.lineWidth = 6;
    ctx.strokeRect(28, 28, canvas.width - 56, canvas.height - 56);

    ctx.strokeStyle = colors.accentMain;
    ctx.lineWidth = 2;
    ctx.strokeRect(42, 42, canvas.width - 84, canvas.height - 84);

    // Header
    ctx.fillStyle = colors.primaryDark;
    ctx.font = "bold 34px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("WEDDING GIFT REGISTRY", 400, 118);

    ctx.fillStyle = colors.primaryMain;
    ctx.font = "25px sans-serif";
    ctx.fillText(
      `${site.couple.bride.thaiName} & ${site.couple.groom.thaiName}`,
      400,
      166
    );

    // PromptPay Header Strip
    ctx.fillStyle = colors.primaryDark;
    ctx.fillRect(190, 206, 420, 62);
    ctx.fillStyle = colors.accentLight;
    ctx.font = "bold 23px sans-serif";
    ctx.fillText("THAI QR PROMPTPAY", 400, 246);

    // White QR Container
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(190, 268, 420, 420);
    ctx.strokeStyle = colors.bgBorder;
    ctx.lineWidth = 2;
    ctx.strokeRect(190, 268, 420, 420);

    // Draw real scannable QR image
    if (qrSrc) {
      await new Promise<void>((resolve) => {
        const img = new Image();
        img.onload = () => {
          ctx.drawImage(img, 210, 288, 380, 380);
          resolve();
        };
        img.onerror = () => resolve();
        img.src = qrSrc;
      });
    }

    // Center Monogram Badge (Safe with Error Correction Level H)
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.arc(400, 478, 34, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = colors.accentMain;
    ctx.beginPath();
    ctx.arc(400, 478, 29, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 19px Georgia, serif";
    ctx.fillText(site.couple.monogram, 400, 485);

    // Bank & Account Details
    ctx.fillStyle = colors.primaryDark;
    ctx.font = "bold 27px sans-serif";
    ctx.fillText(site.registry.bankName, 400, 756);

    ctx.fillStyle = colors.secondaryDark;
    ctx.font = "23px sans-serif";
    ctx.fillText(`ชื่อบัญชี: ${site.registry.accountName}`, 400, 806);

    ctx.fillStyle = colors.primaryDeep;
    ctx.font = "bold 33px monospace";
    ctx.fillText(`เลขที่บัญชี: ${site.registry.accountNumber}`, 400, 866);

    ctx.fillStyle = colors.primaryMain;
    ctx.font = "22px sans-serif";
    ctx.fillText(`PromptPay ID: ${site.registry.promptPayId}`, 400, 916);

    ctx.fillStyle = colors.secondaryMuted;
    ctx.font = "italic 20px Georgia, serif";
    ctx.fillText(site.couple.hashtag, 400, 982);

    const slug = `${site.couple.bride.firstName}-${site.couple.groom.firstName}`
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/^-|-$/g, "");

    const link = document.createElement("a");
    link.download = `wedding-promptpay-${slug || "gift"}.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  return (
    <section
      id="scene-blessings"
      ref={sectionRef}
      className="relative w-full pt-16 pb-36 px-4 bg-gradient-to-b from-ivory-100 via-sage-50/90 to-sage-100/70 overflow-hidden"
    >
      <div className="max-w-5xl mx-auto space-y-24">
        {/* 1. ONLINE GUESTBOOK & RESPONSIVE POSTCARD GRID */}
        <div className="space-y-10">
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
            {totalWishes > 0 && (
              <div className="pt-1">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sage-100/90 border border-sage-200 text-xs font-medium text-sage-800">
                  <Heart className="w-3 h-3 text-champagne-500 fill-champagne-400" />
                  <span>{totalWishes} คำอวยพรจากแขกผู้มีเกียรติ</span>
                </span>
              </div>
            )}
          </div>

          {/* Guestbook Form */}
          <form
            onSubmit={handleAddWish}
            className="relative max-w-xl mx-auto rounded-3xl bg-ivory-50 border border-champagne-300/80 p-6 sm:p-9 shadow-card-3d space-y-4 overflow-hidden"
          >
            <div className="absolute inset-2.5 rounded-2xl border border-champagne-400/35 pointer-events-none" />

            {/* Honeypot */}
            <input
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
              className="hidden"
              aria-hidden="true"
            />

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
                  maxLength={80}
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
                คำอวยพรถึง {site.couple.bride.nickname} &amp;{" "}
                {site.couple.groom.nickname} *
              </label>
              <textarea
                rows={3}
                required
                maxLength={600}
                value={guestMessage}
                onChange={(e) => setGuestMessage(e.target.value)}
                placeholder="เขียนความรู้สึกหรือคำอวยพรดีๆ ให้คู่บ่าวสาว..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-ivory-100/90 border border-sage-200 text-sm text-sage-900 focus:outline-none focus:border-sage-500 resize-none"
              />
            </div>

            {wishError && (
              <p className="relative z-10 text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2 text-center">
                {wishError}
              </p>
            )}

            <div className="relative z-10 pt-1">
              <button
                type="submit"
                disabled={submittingWish}
                className="w-full py-3.5 px-4 rounded-xl bg-sage-700 hover:bg-sage-800 disabled:opacity-60 text-ivory-50 font-medium text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm transition-all"
              >
                {submittingWish ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4 text-champagne-300" />
                )}
                <span>ส่งโปสการ์ดคำอวยพร</span>
              </button>

              {justSent && (
                <p className="mt-2.5 text-xs text-center text-sage-700 font-medium animate-fade-in">
                  ✨ บันทึกคำอวยพรลงระบบเรียบร้อยแล้ว ขอบคุณมากครับ/ค่ะ!
                </p>
              )}
            </div>
          </form>

          {/* Responsive Editorial Postcard Grid */}
          {loadingWishes ? (
            <div className="flex justify-center py-10">
              <Loader2 className="w-6 h-6 animate-spin text-sage-600" />
            </div>
          ) : wishes.length === 0 ? (
            <p className="text-center text-sm text-earth-600 py-8">
              ยังไม่มีคำอวยพร ร่วมเขียนคำอวยพรใบแรกให้คู่บ่าวสาวกันนะครับ
            </p>
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {wishes.map((wish) => (
                  <article
                    key={wish.id}
                    className="relative rounded-2xl bg-ivory-50 border border-champagne-300/80 shadow-card-3d p-6 flex flex-col justify-between animate-fade-in"
                  >
                    <div className="absolute inset-2.5 rounded-xl border border-champagne-400/35 pointer-events-none" />

                    <div className="relative z-10 space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-champagne-200 via-champagne-400 to-earth-600 p-0.5 shadow-sm flex items-center justify-center shrink-0">
                            <div className="w-full h-full rounded-full bg-champagne-300 flex items-center justify-center font-serif text-xs font-bold text-earth-800">
                              {wish.name.charAt(0)}
                            </div>
                          </div>
                          <div className="min-w-0">
                            <h4 className="text-sm font-semibold text-sage-900 leading-tight truncate">
                              {wish.name}
                            </h4>
                            <span className="inline-block text-[10px] px-2 py-0.5 rounded-full bg-sage-100 text-sage-700 font-medium mt-0.5">
                              {wish.relation}
                            </span>
                          </div>
                        </div>
                        <span className="text-[10px] text-earth-500 shrink-0">
                          {formatThaiTime(wish.createdAt)}
                        </span>
                      </div>

                      <p className="text-xs sm:text-sm text-earth-700 leading-relaxed pt-1 whitespace-pre-line break-words">
                        “{wish.message}”
                      </p>
                    </div>

                    <div className="relative z-10 mt-5 pt-3 border-t border-sage-200/60 flex items-center justify-between text-[10px] tracking-widest uppercase text-sage-600/80">
                      <span>{site.couple.monogram} &bull; BLESSING CARD</span>
                      <Heart className="w-3.5 h-3.5 text-champagne-500 fill-champagne-300" />
                    </div>
                  </article>
                ))}
              </div>

              {hasMore && (
                <div className="text-center pt-2">
                  <button
                    type="button"
                    disabled={loadingMore}
                    onClick={() => fetchWishes(wishes.length, true)}
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-ivory-50 hover:bg-sage-100 border border-sage-300 text-sage-800 text-xs sm:text-sm font-medium shadow-sm transition-colors disabled:opacity-60"
                  >
                    {loadingMore ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <ChevronDown className="w-4 h-4" />
                    )}
                    <span>ดูคำอวยพรเพิ่มเติม</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

        {/* 2. 3D FLIP-TO-REVEAL WEDDING GIFT CARD WITH REAL PROMPTPAY QR */}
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
              {site.registry.blessingSubtitle}
            </p>
          </div>

          <div
            className="relative w-full min-h-[460px] sm:min-h-[410px]"
            style={{ perspective: "1600px" }}
          >
            <div
              className="relative w-full h-full min-h-[460px] sm:min-h-[410px] transition-transform duration-1000 ease-out"
              style={{
                transformStyle: "preserve-3d",
                transform: isGiftFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
              }}
            >
              {/* FRONT */}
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
                    {site.couple.monogram}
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

              {/* BACK */}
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
                <div className="absolute inset-2.5 rounded-2xl border border-champagne-400/40 pointer-events-none" />

                <button
                  type="button"
                  onClick={() => setIsGiftFlipped(false)}
                  className="absolute top-5 right-5 z-20 inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-sage-100/80 hover:bg-sage-200 text-sage-800 text-[11px] font-medium transition-colors"
                >
                  <RotateCw className="w-3 h-3" />
                  <span>พลิกกลับ</span>
                </button>

                <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-8 items-center pt-2">
                  {/* Real EMVCo PromptPay QR Card */}
                  <div className="md:col-span-5 flex flex-col items-center">
                    <div className="w-56 sm:w-64 rounded-2xl bg-white border border-sage-200 shadow-md overflow-hidden">
                      <div className="bg-sage-800 text-champagne-200 py-2 px-4 text-center text-xs font-semibold tracking-wider flex items-center justify-center gap-1.5">
                        <QrCode className="w-4 h-4" />
                        <span>THAI QR PROMPTPAY</span>
                      </div>

                      <div className="p-4 flex flex-col items-center">
                        <div className="relative w-48 h-48 bg-white p-1.5 rounded-xl border border-sage-100 flex items-center justify-center">
                          {qrDataUrl ? (
                            <>
                              <img
                                src={qrDataUrl}
                                alt="Thai PromptPay QR Code"
                                className="w-full h-full object-contain rounded-lg"
                              />
                              <div className="absolute w-10 h-10 rounded-full bg-champagne-400 border-2 border-white shadow flex items-center justify-center pointer-events-none">
                                <span className="font-serif text-[11px] font-bold text-white">
                                  {site.couple.monogram}
                                </span>
                              </div>
                            </>
                          ) : (
                            <div className="text-center text-xs text-earth-500 px-3">
                              กรุณาตั้งค่าหมายเลขพร้อมเพย์ในหน้าจัดการ
                            </div>
                          )}
                        </div>
                        <span className="mt-2 text-[11px] text-earth-600 font-medium">
                          สแกนผ่านแอปธนาคารได้ทุกธนาคาร
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Bank Details & Copy/Download */}
                  <div className="md:col-span-7 space-y-4">
                    <div className="rounded-2xl bg-sage-50/90 border border-sage-200 p-5 space-y-2.5">
                      <div className="text-xs font-semibold text-sage-700 uppercase tracking-wider">
                        {site.registry.bankName}
                      </div>
                      <div className="text-sm sm:text-base font-semibold text-sage-900">
                        ชื่อบัญชี: {site.registry.accountName}
                      </div>

                      <div className="pt-1 flex flex-wrap items-center justify-between gap-2 bg-ivory-50 p-3 rounded-xl border border-sage-200/80">
                        <div>
                          <span className="block text-[10px] text-earth-500 uppercase">
                            เลขที่บัญชี (Account No.)
                          </span>
                          <span className="font-mono text-base sm:text-lg font-bold text-sage-900 tracking-wider">
                            {site.registry.accountNumber}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            handleCopyText(
                              site.registry.accountNumber,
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

                      <div className="flex flex-wrap items-center justify-between gap-2 bg-ivory-50 p-3 rounded-xl border border-sage-200/80">
                        <div>
                          <span className="block text-[10px] text-earth-500 uppercase">
                            หมายเลขพร้อมเพย์ (PromptPay ID)
                          </span>
                          <span className="font-mono text-sm sm:text-base font-semibold text-sage-800 tracking-wider">
                            {site.registry.promptPayId}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            handleCopyText(
                              site.registry.promptPayId,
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

        {/* 3. FOOTER CLOSING SIGNATURE */}
        <footer className="text-center pt-6 pb-8 space-y-2 border-t border-sage-200/70">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-ivory-50 border border-champagne-300 shadow-sm mb-1">
            <Heart className="w-5 h-5 text-champagne-500 fill-champagne-300" />
          </div>
          <p className="font-serif text-2xl sm:text-3xl text-sage-900">
            {site.couple.bride.firstName} &amp; {site.couple.groom.firstName}
          </p>
          <p className="text-xs text-sage-700 font-medium tracking-widest">
            {site.couple.hashtag}
          </p>
          <p className="text-[11px] text-earth-500 pt-2">
            With Love &amp; Gratitude &bull; {site.date.displayEng}
          </p>
        </footer>
      </div>
    </section>
  );
}
