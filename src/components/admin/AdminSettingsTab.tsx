"use client";

import React, { useState } from "react";
import {
  Upload,
  Plus,
  Trash2,
  Loader2,
  Image as ImageIcon,
  Music,
  Calendar,
  MapPin,
  QrCode,
  Heart,
  Globe,
} from "lucide-react";
import type {
  GalleryPhoto,
  ScheduleItem,
  WeddingSiteConfig,
} from "@/lib/types";

interface Props {
  site: WeddingSiteConfig;
  onChangeSite: (next: WeddingSiteConfig) => void;
}

export default function AdminSettingsTab({ site, onChangeSite }: Props) {
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);
  const [uploadErr, setUploadErr] = useState("");

  const uploadFile = async (
    file: File,
    kind: "image" | "og" | "audio",
    key: string,
    onDone: (url: string) => void
  ) => {
    setUploadingKey(key);
    setUploadErr("");
    try {
      const form = new FormData();
      form.append("file", file);
      form.append("kind", kind);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: form,
      });
      const data = await res.json();
      if (!res.ok) {
        setUploadErr(data.error || "อัปโหลดไม่สำเร็จ");
        return;
      }
      onDone(data.url);
    } catch {
      setUploadErr("เกิดข้อผิดพลาดระหว่างอัปโหลดไฟล์");
    } finally {
      setUploadingKey(null);
    }
  };

  const updateSchedule = (idx: number, patch: Partial<ScheduleItem>) => {
    const next = site.venue.schedule.map((item, i) =>
      i === idx ? { ...item, ...patch } : item
    );
    onChangeSite({ ...site, venue: { ...site.venue, schedule: next } });
  };

  const updateCard = (idx: number, patch: Partial<GalleryPhoto>) => {
    const next = site.gallery.cards.map((c, i) =>
      i === idx ? { ...c, ...patch } : c
    );
    onChangeSite({ ...site, gallery: { ...site.gallery, cards: next } });
  };

  return (
    <div className="space-y-8">
      {uploadErr && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
          {uploadErr}
        </div>
      )}

      {/* 0. Site Mode (Public / Maintenance) */}
      <div className="bg-white rounded-2xl border border-sage-200 p-6 space-y-4 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-center gap-2">
            <Globe className="w-5 h-5 text-sage-700" />
            <div>
              <h3 className="font-semibold text-sage-900">
                โหมดการใช้งานเว็บไซต์ (Site Status)
              </h3>
              <p className="text-xs text-earth-600">
                ควบคุมการเข้าชมหน้าเว็บการ์ดเชิญสำหรับผู้มาเยือนทั่วไป
              </p>
            </div>
          </div>

          <label className="inline-flex items-center gap-3 cursor-pointer select-none px-4 py-2 rounded-xl border border-sage-200 bg-ivory-50">
            <input
              type="checkbox"
              checked={site.siteEnabled}
              onChange={(e) =>
                onChangeSite({
                  ...site,
                  siteEnabled: e.target.checked,
                })
              }
              className="w-4 h-4 accent-sage-700 rounded cursor-pointer"
            />
            <span className="text-sm font-medium text-sage-900">
              {site.siteEnabled ? "เปิดใช้งานเว็บไซต์ (Public)" : "ปิดปรับปรุงชั่วคราว"}
            </span>
          </label>
        </div>

        <div
          className={`px-4 py-2.5 rounded-xl text-xs border ${
            site.siteEnabled
              ? "bg-emerald-50 border-emerald-200 text-emerald-800"
              : "bg-amber-50 border-amber-200 text-amber-800"
          }`}
        >
          {site.siteEnabled
            ? "สถานะปัจจุบัน: เปิดใช้งานปกติ — แขกและผู้มาเยือนสามารถเข้าชมการ์ดเชิญได้"
            : "สถานะปัจจุบัน: ปิดปรับปรุง — ผู้มาเยือนทั่วไปจะเห็นหน้าแจ้งปิดปรับปรุง (ผู้ดูแลระบบที่ Login แล้วยังสามารถเปิดดูหน้าเว็บจริงเพื่อตรวจสอบระหว่างแก้ไขได้)"}
        </div>

        {!site.siteEnabled && (
          <div>
            <label className="block text-xs font-medium text-sage-800 mb-1">
              ข้อความแจ้งผู้มาเยือนเมื่อปิดเว็บไซต์
            </label>
            <textarea
              rows={2}
              value={site.maintenanceMessage}
              onChange={(e) =>
                onChangeSite({
                  ...site,
                  maintenanceMessage: e.target.value,
                })
              }
              placeholder="ขณะนี้เว็บไซต์กำลังอยู่ในระหว่างการปรับปรุง..."
              className="w-full px-3 py-2 rounded-lg border border-sage-200 text-sm"
            />
          </div>
        )}
      </div>

      {/* 1. Couple Info */}
      <div className="bg-white rounded-2xl border border-sage-200 p-6 space-y-4 shadow-sm">
        <div className="flex items-center gap-2">
          <Heart className="w-5 h-5 text-champagne-500" />
          <h3 className="font-semibold text-sage-900">ข้อมูลคู่บ่าวสาว</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Bride */}
          <div className="space-y-3 p-4 rounded-xl bg-ivory-50 border border-sage-200/80">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-sage-700">
              ข้อมูลเจ้าสาว (Bride)
            </h4>
            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="text"
                placeholder="ชื่อ (EN)"
                value={site.couple.bride.firstName}
                onChange={(e) =>
                  onChangeSite({
                    ...site,
                    couple: {
                      ...site.couple,
                      bride: { ...site.couple.bride, firstName: e.target.value },
                    },
                  })
                }
                className="px-3 py-2 rounded-lg bg-white border border-sage-200 text-sm"
              />
              <input
                type="text"
                placeholder="นามสกุล (EN)"
                value={site.couple.bride.lastName}
                onChange={(e) =>
                  onChangeSite({
                    ...site,
                    couple: {
                      ...site.couple,
                      bride: { ...site.couple.bride, lastName: e.target.value },
                    },
                  })
                }
                className="px-3 py-2 rounded-lg bg-white border border-sage-200 text-sm"
              />
            </div>
            <input
              type="text"
              placeholder="ชื่อ-นามสกุล (ไทย)"
              value={site.couple.bride.thaiName}
              onChange={(e) =>
                onChangeSite({
                  ...site,
                  couple: {
                    ...site.couple,
                    bride: { ...site.couple.bride, thaiName: e.target.value },
                  },
                })
              }
              className="w-full px-3 py-2 rounded-lg bg-white border border-sage-200 text-sm"
            />
            <input
              type="text"
              placeholder="ชื่อเล่น เช่น เจน (Jane)"
              value={site.couple.bride.nickname}
              onChange={(e) =>
                onChangeSite({
                  ...site,
                  couple: {
                    ...site.couple,
                    bride: { ...site.couple.bride, nickname: e.target.value },
                  },
                })
              }
              className="w-full px-3 py-2 rounded-lg bg-white border border-sage-200 text-sm"
            />
          </div>

          {/* Groom */}
          <div className="space-y-3 p-4 rounded-xl bg-ivory-50 border border-sage-200/80">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-sage-700">
              ข้อมูลเจ้าบ่าว (Groom)
            </h4>
            <div className="grid grid-cols-2 gap-2.5">
              <input
                type="text"
                placeholder="ชื่อ (EN)"
                value={site.couple.groom.firstName}
                onChange={(e) =>
                  onChangeSite({
                    ...site,
                    couple: {
                      ...site.couple,
                      groom: { ...site.couple.groom, firstName: e.target.value },
                    },
                  })
                }
                className="px-3 py-2 rounded-lg bg-white border border-sage-200 text-sm"
              />
              <input
                type="text"
                placeholder="นามสกุล (EN)"
                value={site.couple.groom.lastName}
                onChange={(e) =>
                  onChangeSite({
                    ...site,
                    couple: {
                      ...site.couple,
                      groom: { ...site.couple.groom, lastName: e.target.value },
                    },
                  })
                }
                className="px-3 py-2 rounded-lg bg-white border border-sage-200 text-sm"
              />
            </div>
            <input
              type="text"
              placeholder="ชื่อ-นามสกุล (ไทย)"
              value={site.couple.groom.thaiName}
              onChange={(e) =>
                onChangeSite({
                  ...site,
                  couple: {
                    ...site.couple,
                    groom: { ...site.couple.groom, thaiName: e.target.value },
                  },
                })
              }
              className="w-full px-3 py-2 rounded-lg bg-white border border-sage-200 text-sm"
            />
            <input
              type="text"
              placeholder="ชื่อเล่น เช่น จอห์น (John)"
              value={site.couple.groom.nickname}
              onChange={(e) =>
                onChangeSite({
                  ...site,
                  couple: {
                    ...site.couple,
                    groom: { ...site.couple.groom, nickname: e.target.value },
                  },
                })
              }
              className="w-full px-3 py-2 rounded-lg bg-white border border-sage-200 text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-sage-800 mb-1">
              ตัวย่อบนตราครั่ง / การ์ด (Monogram)
            </label>
            <input
              type="text"
              value={site.couple.monogram}
              onChange={(e) =>
                onChangeSite({
                  ...site,
                  couple: { ...site.couple, monogram: e.target.value },
                })
              }
              className="w-full px-3 py-2 rounded-lg border border-sage-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-sage-800 mb-1">
              แฮชแท็กงานแต่ง (Hashtag)
            </label>
            <input
              type="text"
              value={site.couple.hashtag}
              onChange={(e) =>
                onChangeSite({
                  ...site,
                  couple: { ...site.couple, hashtag: e.target.value },
                })
              }
              className="w-full px-3 py-2 rounded-lg border border-sage-200 text-sm"
            />
          </div>
        </div>
      </div>

      {/* 2. Date & Time */}
      <div className="bg-white rounded-2xl border border-sage-200 p-6 space-y-4 shadow-sm">
        <div className="flex items-center gap-2">
          <Calendar className="w-5 h-5 text-sage-700" />
          <h3 className="font-semibold text-sage-900">วันและเวลางาน</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-sage-800 mb-1">
              วันเวลานับถอยหลัง (ISO 8601)
            </label>
            <input
              type="text"
              value={site.date.iso}
              onChange={(e) =>
                onChangeSite({
                  ...site,
                  date: { ...site.date, iso: e.target.value },
                })
              }
              className="w-full px-3 py-2 rounded-lg border border-sage-200 font-mono text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-sage-800 mb-1">
              วันที่แสดงผล (ภาษาไทย)
            </label>
            <input
              type="text"
              value={site.date.displayThai}
              onChange={(e) =>
                onChangeSite({
                  ...site,
                  date: { ...site.date, displayThai: e.target.value },
                })
              }
              className="w-full px-3 py-2 rounded-lg border border-sage-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-sage-800 mb-1">
              วันที่แสดงผล (ภาษาอังกฤษ)
            </label>
            <input
              type="text"
              value={site.date.displayEng}
              onChange={(e) =>
                onChangeSite({
                  ...site,
                  date: { ...site.date, displayEng: e.target.value },
                })
              }
              className="w-full px-3 py-2 rounded-lg border border-sage-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-sage-800 mb-1">
              วันที่แบบย่อหน้าการ์ด
            </label>
            <input
              type="text"
              value={site.date.shortDate}
              onChange={(e) =>
                onChangeSite({
                  ...site,
                  date: { ...site.date, shortDate: e.target.value },
                })
              }
              className="w-full px-3 py-2 rounded-lg border border-sage-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-sage-800 mb-1">
              วันที่บนตราครั่ง (เช่น 20.11.27)
            </label>
            <input
              type="text"
              value={site.date.sealDate}
              onChange={(e) =>
                onChangeSite({
                  ...site,
                  date: { ...site.date, sealDate: e.target.value },
                })
              }
              className="w-full px-3 py-2 rounded-lg border border-sage-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-sage-800 mb-1">
              สรุปเวลาหลังการ์ดเชิญ
            </label>
            <input
              type="text"
              value={site.date.summaryTime}
              onChange={(e) =>
                onChangeSite({
                  ...site,
                  date: { ...site.date, summaryTime: e.target.value },
                })
              }
              className="w-full px-3 py-2 rounded-lg border border-sage-200 text-sm"
            />
          </div>
        </div>
      </div>

      {/* 3. Venue & Schedule */}
      <div className="bg-white rounded-2xl border border-sage-200 p-6 space-y-4 shadow-sm">
        <div className="flex items-center gap-2">
          <MapPin className="w-5 h-5 text-sage-700" />
          <h3 className="font-semibold text-sage-900">สถานที่และลำดับพิธีการ</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-sage-800 mb-1">
              ชื่อสถานที่ (EN)
            </label>
            <input
              type="text"
              value={site.venue.name}
              onChange={(e) =>
                onChangeSite({
                  ...site,
                  venue: { ...site.venue, name: e.target.value },
                })
              }
              className="w-full px-3 py-2 rounded-lg border border-sage-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-sage-800 mb-1">
              ชื่อสถานที่ (ไทย)
            </label>
            <input
              type="text"
              value={site.venue.thaiName}
              onChange={(e) =>
                onChangeSite({
                  ...site,
                  venue: { ...site.venue, thaiName: e.target.value },
                })
              }
              className="w-full px-3 py-2 rounded-lg border border-sage-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-sage-800 mb-1">
              ห้องจัดเลี้ยง / โซน
            </label>
            <input
              type="text"
              value={site.venue.hall}
              onChange={(e) =>
                onChangeSite({
                  ...site,
                  venue: { ...site.venue, hall: e.target.value },
                })
              }
              className="w-full px-3 py-2 rounded-lg border border-sage-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-sage-800 mb-1">
              ลิงก์ Google Maps
            </label>
            <input
              type="url"
              value={site.venue.googleMapsUrl}
              onChange={(e) =>
                onChangeSite({
                  ...site,
                  venue: { ...site.venue, googleMapsUrl: e.target.value },
                })
              }
              className="w-full px-3 py-2 rounded-lg border border-sage-200 text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-sage-800 mb-1">
              ที่อยู่เต็ม
            </label>
            <input
              type="text"
              value={site.venue.address}
              onChange={(e) =>
                onChangeSite({
                  ...site,
                  venue: { ...site.venue, address: e.target.value },
                })
              }
              className="w-full px-3 py-2 rounded-lg border border-sage-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-sage-800 mb-1">
              พิกัด Latitude
            </label>
            <input
              type="number"
              step="0.000001"
              value={site.venue.coordinates.lat}
              onChange={(e) =>
                onChangeSite({
                  ...site,
                  venue: {
                    ...site.venue,
                    coordinates: {
                      ...site.venue.coordinates,
                      lat: Number(e.target.value) || 0,
                    },
                  },
                })
              }
              className="w-full px-3 py-2 rounded-lg border border-sage-200 font-mono text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-sage-800 mb-1">
              พิกัด Longitude
            </label>
            <input
              type="number"
              step="0.000001"
              value={site.venue.coordinates.lng}
              onChange={(e) =>
                onChangeSite({
                  ...site,
                  venue: {
                    ...site.venue,
                    coordinates: {
                      ...site.venue.coordinates,
                      lng: Number(e.target.value) || 0,
                    },
                  },
                })
              }
              className="w-full px-3 py-2 rounded-lg border border-sage-200 font-mono text-xs"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-sage-800 mb-1">
              หมายเหตุการจอดรถ / การเดินทาง
            </label>
            <input
              type="text"
              value={site.venue.parkingNote}
              onChange={(e) =>
                onChangeSite({
                  ...site,
                  venue: { ...site.venue, parkingNote: e.target.value },
                })
              }
              className="w-full px-3 py-2 rounded-lg border border-sage-200 text-sm"
            />
          </div>
        </div>

        {/* Schedule List */}
        <div className="pt-3 border-t border-sage-200 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-sage-700">
              ลำดับพิธีการ
            </h4>
            <button
              type="button"
              onClick={() =>
                onChangeSite({
                  ...site,
                  venue: {
                    ...site.venue,
                    schedule: [
                      ...site.venue.schedule,
                      {
                        time: "18:00 น.",
                        title: "พิธีการใหม่",
                        subtitle: "รายละเอียดเพิ่มเติม",
                        icon: "toast",
                      },
                    ],
                  },
                })
              }
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-sage-100 hover:bg-sage-200 text-sage-800 text-xs font-medium"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>เพิ่มกำหนดการ</span>
            </button>
          </div>

          {site.venue.schedule.map((item, idx) => (
            <div
              key={idx}
              className="grid grid-cols-12 gap-2 items-center p-3 rounded-xl bg-ivory-50 border border-sage-200"
            >
              <input
                type="text"
                value={item.time}
                onChange={(e) => updateSchedule(idx, { time: e.target.value })}
                placeholder="เวลา"
                className="col-span-4 sm:col-span-2 px-2.5 py-1.5 rounded-lg bg-white border border-sage-200 text-xs"
              />
              <select
                value={item.icon}
                onChange={(e) =>
                  updateSchedule(idx, {
                    icon: e.target.value as ScheduleItem["icon"],
                  })
                }
                className="col-span-4 sm:col-span-2 px-2 py-1.5 rounded-lg bg-white border border-sage-200 text-xs"
              >
                <option value="procession">แห่ขันหมาก / กั้นประตู</option>
                <option value="rings">พิธีสู่ขอ / สวมแหวน</option>
                <option value="water">รดน้ำสังข์</option>
                <option value="tea">พิธียกน้ำชา / รับไหว้</option>
                <option value="dining">อาหารกลางวัน / เย็น</option>
                <option value="camera">ถ่ายภาพหมู่ / Backdrop</option>
                <option value="checkin">ลงทะเบียนแขก</option>
                <option value="toast">เปิดตัว / ฉลอง</option>
                <option value="cake">ตัดเค้กมงคล</option>
                <option value="bouquet">โยนช่อดอกไม้</option>
                <option value="singer">นักร้อง / ดนตรีสด</option>
                <option value="music">ดนตรีบรรเลง</option>
                <option value="party">After Party</option>
              </select>
              <input
                type="text"
                value={item.title}
                onChange={(e) => updateSchedule(idx, { title: e.target.value })}
                placeholder="ชื่อพิธีการ"
                className="col-span-12 sm:col-span-3 px-2.5 py-1.5 rounded-lg bg-white border border-sage-200 text-xs"
              />
              <input
                type="text"
                value={item.subtitle}
                onChange={(e) =>
                  updateSchedule(idx, { subtitle: e.target.value })
                }
                placeholder="รายละเอียด"
                className="col-span-10 sm:col-span-4 px-2.5 py-1.5 rounded-lg bg-white border border-sage-200 text-xs"
              />
              <button
                type="button"
                onClick={() =>
                  onChangeSite({
                    ...site,
                    venue: {
                      ...site.venue,
                      schedule: site.venue.schedule.filter((_, i) => i !== idx),
                    },
                  })
                }
                className="col-span-2 sm:col-span-1 flex justify-end p-1.5 text-red-600 hover:bg-red-50 rounded-lg"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* 4. PromptPay & Gift Registry */}
      <div className="bg-white rounded-2xl border border-sage-200 p-6 space-y-4 shadow-sm">
        <div className="flex items-center gap-2">
          <QrCode className="w-5 h-5 text-sage-700" />
          <h3 className="font-semibold text-sage-900">
            ช่องทางรับของขวัญ &amp; PromptPay QR จริง
          </h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-sage-800 mb-1">
              ชื่อธนาคาร
            </label>
            <input
              type="text"
              value={site.registry.bankName}
              onChange={(e) =>
                onChangeSite({
                  ...site,
                  registry: { ...site.registry, bankName: e.target.value },
                })
              }
              className="w-full px-3 py-2 rounded-lg border border-sage-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-sage-800 mb-1">
              ชื่อบัญชี
            </label>
            <input
              type="text"
              value={site.registry.accountName}
              onChange={(e) =>
                onChangeSite({
                  ...site,
                  registry: { ...site.registry, accountName: e.target.value },
                })
              }
              className="w-full px-3 py-2 rounded-lg border border-sage-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-sage-800 mb-1">
              เลขที่บัญชี (แสดงและคัดลอก)
            </label>
            <input
              type="text"
              value={site.registry.accountNumber}
              onChange={(e) =>
                onChangeSite({
                  ...site,
                  registry: { ...site.registry, accountNumber: e.target.value },
                })
              }
              className="w-full px-3 py-2 rounded-lg border border-sage-200 font-mono text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-sage-800 mb-1">
              หมายเลขพร้อมเพย์ (เบอร์โทร 10 หลัก หรือ บัตร ปชช. 13 หลัก)
            </label>
            <input
              type="text"
              value={site.registry.promptPayId}
              onChange={(e) =>
                onChangeSite({
                  ...site,
                  registry: { ...site.registry, promptPayId: e.target.value },
                })
              }
              className="w-full px-3 py-2 rounded-lg border border-sage-200 font-mono text-sm"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-sage-800 mb-1">
              ข้อความเชิญชวนอวยพร / ของขวัญ
            </label>
            <textarea
              rows={2}
              value={site.registry.blessingSubtitle}
              onChange={(e) =>
                onChangeSite({
                  ...site,
                  registry: {
                    ...site.registry,
                    blessingSubtitle: e.target.value,
                  },
                })
              }
              className="w-full px-3 py-2 rounded-lg border border-sage-200 text-sm"
            />
          </div>
        </div>
      </div>

      {/* 5. Gallery, OG Image & BGM Upload */}
      <div className="bg-white rounded-2xl border border-sage-200 p-6 space-y-6 shadow-sm">
        <div className="flex items-center gap-2">
          <ImageIcon className="w-5 h-5 text-sage-700" />
          <h3 className="font-semibold text-sage-900">
            แกลเลอรีรูปพรีเวดดิ้ง รูปแชร์ LINE (OG) และเพลงประกอบ
          </h3>
        </div>
        <p className="text-xs text-earth-600">
          รูปที่อัปโหลดจะถูกย่อขนาดและแปลงเป็น WebP อัตโนมัติและเก็บลง PVC (`/app/data/uploads`) เมื่อกดบันทึกการตั้งค่า ระบบจะลบไฟล์เก่าที่ไม่ได้ใช้งานแล้วออกจากเซิร์ฟเวอร์โดยอัตโนมัติ
        </p>

        {/* Hero Feature Image */}
        <div className="p-4 rounded-xl bg-ivory-50 border border-sage-200 space-y-3">
          <h4 className="text-xs font-semibold text-sage-800">
            ภาพไฮไลต์หลัก (Scene 4A — Zoom Arch)
          </h4>
          <div className="flex flex-col sm:flex-row gap-4 items-start">
            {site.gallery.heroFeature.url && (
              <img
                src={site.gallery.heroFeature.url}
                alt="Hero preview"
                className="w-28 h-28 object-cover rounded-xl border border-sage-200 shrink-0"
              />
            )}
            <div className="flex-1 w-full space-y-2">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={site.gallery.heroFeature.url}
                  onChange={(e) =>
                    onChangeSite({
                      ...site,
                      gallery: {
                        ...site.gallery,
                        heroFeature: {
                          ...site.gallery.heroFeature,
                          url: e.target.value,
                        },
                      },
                    })
                  }
                  placeholder="URL รูปภาพ หรืออัปโหลดไฟล์"
                  className="flex-1 px-3 py-2 rounded-lg bg-white border border-sage-200 text-xs"
                />
                <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-sage-700 hover:bg-sage-800 text-white text-xs font-medium cursor-pointer shrink-0">
                  {uploadingKey === "hero" ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Upload className="w-3.5 h-3.5" />
                  )}
                  <span>อัปโหลดรูป</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        uploadFile(f, "image", "hero", (url) =>
                          onChangeSite({
                            ...site,
                            gallery: {
                              ...site.gallery,
                              heroFeature: {
                                ...site.gallery.heroFeature,
                                url,
                              },
                            },
                          })
                        );
                      }
                    }}
                  />
                </label>
              </div>
              <input
                type="text"
                value={site.gallery.heroFeature.quote}
                onChange={(e) =>
                  onChangeSite({
                    ...site,
                    gallery: {
                      ...site.gallery,
                      heroFeature: {
                        ...site.gallery.heroFeature,
                        quote: e.target.value,
                      },
                    },
                  })
                }
                placeholder="โควทภาษาอังกฤษ"
                className="w-full px-3 py-1.5 rounded-lg bg-white border border-sage-200 text-xs"
              />
              <input
                type="text"
                value={site.gallery.heroFeature.thaiQuote}
                onChange={(e) =>
                  onChangeSite({
                    ...site,
                    gallery: {
                      ...site.gallery,
                      heroFeature: {
                        ...site.gallery.heroFeature,
                        thaiQuote: e.target.value,
                      },
                    },
                  })
                }
                placeholder="คำบรรยายภาษาไทย"
                className="w-full px-3 py-1.5 rounded-lg bg-white border border-sage-200 text-xs"
              />
            </div>
          </div>
        </div>

        {/* OG Image & BGM */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-ivory-50 border border-sage-200 space-y-2">
            <label className="block text-xs font-semibold text-sage-800">
              รูปพรีวิวแชร์ลิงก์ LINE / Facebook (1200×630)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={site.media.ogImageUrl}
                onChange={(e) =>
                  onChangeSite({
                    ...site,
                    media: { ...site.media, ogImageUrl: e.target.value },
                  })
                }
                className="flex-1 px-2.5 py-1.5 rounded-lg bg-white border border-sage-200 text-xs"
              />
              <label className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-sage-700 text-white text-xs cursor-pointer">
                {uploadingKey === "og" ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Upload className="w-3.5 h-3.5" />
                )}
                <span>อัปโหลด</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      uploadFile(f, "og", "og", (url) =>
                        onChangeSite({
                          ...site,
                          media: { ...site.media, ogImageUrl: url },
                        })
                      );
                    }
                  }}
                />
              </label>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-ivory-50 border border-sage-200 space-y-2">
            <label className="flex items-center gap-1.5 text-xs font-semibold text-sage-800">
              <Music className="w-3.5 h-3.5 text-sage-600" />
              <span>เพลงประกอบ MP3/OGG (เว้นว่างเพื่อใช้เสียงพิณสังเคราะห์)</span>
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={site.media.bgmUrl}
                placeholder="เว้นว่าง หรืออัปโหลดไฟล์ MP3"
                onChange={(e) =>
                  onChangeSite({
                    ...site,
                    media: { ...site.media, bgmUrl: e.target.value },
                  })
                }
                className="flex-1 px-2.5 py-1.5 rounded-lg bg-white border border-sage-200 text-xs"
              />
              <label className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-sage-700 text-white text-xs cursor-pointer">
                {uploadingKey === "audio" ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Upload className="w-3.5 h-3.5" />
                )}
                <span>อัปโหลด</span>
                <input
                  type="file"
                  accept="audio/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      uploadFile(f, "audio", "audio", (url) =>
                        onChangeSite({
                          ...site,
                          media: { ...site.media, bgmUrl: url },
                        })
                      );
                    }
                  }}
                />
              </label>
            </div>
          </div>
        </div>

        {/* Gallery Story Cards */}
        <div className="space-y-3 pt-2 border-t border-sage-200">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-sage-700">
              ชุดการ์ดภาพเรื่องราวความรัก (Scene 4B)
            </h4>
            <button
              type="button"
              onClick={() =>
                onChangeSite({
                  ...site,
                  gallery: {
                    ...site.gallery,
                    cards: [
                      ...site.gallery.cards,
                      {
                        id: `story-${Date.now()}`,
                        url: site.gallery.heroFeature.url,
                        title: "Our Memory",
                        date: "2026",
                        caption: "ความทรงจำดีๆ ของเราสองคน",
                      },
                    ],
                  },
                })
              }
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-sage-100 hover:bg-sage-200 text-sage-800 text-xs font-medium"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>เพิ่มการ์ดรูปภาพ</span>
            </button>
          </div>

          <div className="space-y-3">
            {site.gallery.cards.map((card, idx) => (
              <div
                key={card.id}
                className="flex flex-col sm:flex-row gap-3 p-3.5 rounded-xl bg-ivory-50 border border-sage-200"
              >
                <img
                  src={card.url}
                  alt={card.title}
                  className="w-24 h-24 object-cover rounded-lg border border-sage-200 shrink-0"
                />
                <div className="flex-1 space-y-2">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={card.title}
                      onChange={(e) =>
                        updateCard(idx, { title: e.target.value })
                      }
                      placeholder="ชื่อภาพ"
                      className="px-2.5 py-1.5 rounded-lg bg-white border border-sage-200 text-xs"
                    />
                    <input
                      type="text"
                      value={card.date}
                      onChange={(e) =>
                        updateCard(idx, { date: e.target.value })
                      }
                      placeholder="ช่วงเวลา เช่น Winter 2025"
                      className="px-2.5 py-1.5 rounded-lg bg-white border border-sage-200 text-xs"
                    />
                  </div>
                  <input
                    type="text"
                    value={card.caption}
                    onChange={(e) =>
                      updateCard(idx, { caption: e.target.value })
                    }
                    placeholder="คำบรรยายใต้ภาพ"
                    className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-sage-200 text-xs"
                  />
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={card.url}
                      onChange={(e) => updateCard(idx, { url: e.target.value })}
                      className="flex-1 px-2.5 py-1.5 rounded-lg bg-white border border-sage-200 text-xs"
                    />
                    <label className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-sage-700 text-white text-xs cursor-pointer">
                      {uploadingKey === card.id ? (
                        <Loader2 className="w-3 h-3 animate-spin" />
                      ) : (
                        <Upload className="w-3 h-3" />
                      )}
                      <span>อัปโหลด</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) {
                            uploadFile(f, "image", card.id, (url) =>
                              updateCard(idx, { url })
                            );
                          }
                        }}
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        onChangeSite({
                          ...site,
                          gallery: {
                            ...site.gallery,
                            cards: site.gallery.cards.filter(
                              (_, i) => i !== idx
                            ),
                          },
                        })
                      }
                      className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"
                      title="ลบการ์ด"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
