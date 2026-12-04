"use client";

import React from "react";
import { Palette, Plus, Trash2, Check, Sparkles, Type } from "lucide-react";
import {
  THEME_PRESETS,
  SANS_FONT_OPTIONS,
  SERIF_FONT_OPTIONS,
  buildThemeCssVariables,
} from "@/lib/theme";
import type {
  DressCodeSwatch,
  ThemePaletteConfig,
  WeddingSiteConfig,
} from "@/lib/types";

interface Props {
  theme: ThemePaletteConfig;
  site: WeddingSiteConfig;
  onChangeTheme: (next: ThemePaletteConfig) => void;
  onChangeSite: (next: WeddingSiteConfig) => void;
}

export default function AdminThemeTab({
  theme,
  site,
  onChangeTheme,
  onChangeSite,
}: Props) {
  const applyLivePreview = (next: ThemePaletteConfig) => {
    onChangeTheme(next);
    if (typeof document !== "undefined") {
      const vars = buildThemeCssVariables(next);
      const root = document.documentElement;
      Object.entries(vars).forEach(([k, v]) => root.style.setProperty(k, v));
    }
  };

  const handleUpdateSwatch = (
    idx: number,
    patch: Partial<DressCodeSwatch>
  ) => {
    const nextSwatches = site.theme.swatches.map((s, i) =>
      i === idx ? { ...s, ...patch } : s
    );
    onChangeSite({
      ...site,
      theme: { ...site.theme, swatches: nextSwatches },
    });
  };

  const handleAddSwatch = () => {
    onChangeSite({
      ...site,
      theme: {
        ...site.theme,
        swatches: [
          ...site.theme.swatches,
          { name: "New Tone", thaiName: "โทนสีใหม่", hex: theme.primaryHex },
        ],
      },
    });
  };

  const handleRemoveSwatch = (idx: number) => {
    onChangeSite({
      ...site,
      theme: {
        ...site.theme,
        swatches: site.theme.swatches.filter((_, i) => i !== idx),
      },
    });
  };

  return (
    <div className="space-y-8">
      {/* Presets */}
      <div className="bg-white rounded-2xl border border-sage-200 p-6 space-y-4 shadow-sm">
        <div className="flex items-center gap-2">
          <Palette className="w-5 h-5 text-sage-700" />
          <h3 className="font-semibold text-sage-900">
            เลือกธีมสีสำเร็จรูป (Presets)
          </h3>
        </div>
        <p className="text-xs text-earth-600">
          คลิกเพื่อดูพรีวิวสีทันที ระบบจะเปลี่ยนสีทั้งเว็บไซต์ การ์ดเชิญ และ QR Code พร้อมเพย์ให้เข้าชุดกันโดยอัตโนมัติ
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {THEME_PRESETS.map((preset) => {
            const isSelected = theme.presetId === preset.presetId;
            return (
              <button
                key={preset.presetId}
                type="button"
                onClick={() =>
                  applyLivePreview({
                    ...theme,
                    presetId: preset.presetId,
                    primaryHex: preset.primaryHex,
                    backgroundHex: preset.backgroundHex,
                    secondaryHex: preset.secondaryHex,
                    accentHex: preset.accentHex,
                  })
                }
                className={`text-left p-4 rounded-xl border-2 transition-all ${
                  isSelected
                    ? "border-sage-600 bg-sage-50/70 shadow-sm"
                    : "border-sage-200/80 hover:border-sage-400 bg-ivory-50/50"
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-semibold text-sm text-sage-900">
                    {preset.label}
                  </span>
                  {isSelected && (
                    <span className="w-5 h-5 rounded-full bg-sage-600 text-white flex items-center justify-center">
                      <Check className="w-3 h-3" />
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-earth-600 mb-3 leading-relaxed">
                  {preset.description}
                </p>
                <div className="flex items-center gap-2">
                  {[
                    preset.primaryHex,
                    preset.backgroundHex,
                    preset.secondaryHex,
                    preset.accentHex,
                  ].map((hex, i) => (
                    <span
                      key={i}
                      className="w-6 h-6 rounded-full border border-black/15 shadow-inner"
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Typography / Font Selection */}
      <div className="bg-white rounded-2xl border border-sage-200 p-6 space-y-5 shadow-sm">
        <div className="flex items-center gap-2">
          <Type className="w-5 h-5 text-sage-700" />
          <div>
            <h3 className="font-semibold text-sage-900">
              รูปแบบตัวอักษร (Typography)
            </h3>
            <p className="text-xs text-earth-600">
              เลือกฟอนต์สำหรับเนื้อหาและหัวข้อ ดูตัวอย่างได้ทันทีก่อนกดบันทึก
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-ivory-50 border border-sage-200 space-y-2.5">
            <label className="block text-xs font-semibold text-sage-800">
              ฟอนต์เนื้อหาหลัก (Body / Sans)
            </label>
            <select
              value={theme.sansFont || "bai-jamjuree"}
              onChange={(e) =>
                applyLivePreview({
                  ...theme,
                  sansFont: e.target.value,
                })
              }
              className="w-full px-3 py-2 rounded-lg bg-white border border-sage-200 text-sm text-sage-900"
            >
              {SANS_FONT_OPTIONS.map((font) => (
                <option key={font.id} value={font.id}>
                  {font.label} — {font.description}
                </option>
              ))}
            </select>
            <p className="text-xs text-earth-700 pt-1">
              ตัวอย่างเนื้อหา: ขอเรียนเชิญร่วมเป็นเกียรติในงานฉลองมงคลสมรส 12:00 น.
            </p>
          </div>

          <div className="p-4 rounded-xl bg-ivory-50 border border-sage-200 space-y-2.5">
            <label className="block text-xs font-semibold text-sage-800">
              ฟอนต์หัวข้อ / ชื่อบ่าวสาว (Heading / Serif)
            </label>
            <select
              value={theme.serifFont || "cormorant-noto"}
              onChange={(e) =>
                applyLivePreview({
                  ...theme,
                  serifFont: e.target.value,
                })
              }
              className="w-full px-3 py-2 rounded-lg bg-white border border-sage-200 text-sm text-sage-900"
            >
              {SERIF_FONT_OPTIONS.map((font) => (
                <option key={font.id} value={font.id}>
                  {font.label} — {font.description}
                </option>
              ))}
            </select>
            <p className="font-serif text-base text-sage-900 pt-1">
              ตัวอย่างหัวข้อ: Wedding Invitation — พิธีมงคลสมรส
            </p>
          </div>
        </div>
      </div>

      {/* Custom Color Pickers */}
      <div className="bg-white rounded-2xl border border-sage-200 p-6 space-y-4 shadow-sm">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-champagne-500" />
          <h3 className="font-semibold text-sage-900">
            ปรับแต่งสีธีมด้วยตนเอง (Custom Hex)
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              key: "primaryHex" as const,
              label: "สีหลัก (ซอง / ปุ่ม / QR)",
            },
            {
              key: "backgroundHex" as const,
              label: "สีพื้นหลัง (กระดาษการ์ด)",
            },
            {
              key: "secondaryHex" as const,
              label: "สีรอง (ข้อความรายละเอียด)",
            },
            {
              key: "accentHex" as const,
              label: "สีไฮไลต์ (ขอบทอง / ตราครั่ง)",
            },
          ].map((item) => (
            <div
              key={item.key}
              className="p-3.5 rounded-xl bg-ivory-50 border border-sage-200 space-y-2"
            >
              <label className="block text-xs font-medium text-sage-800">
                {item.label}
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={theme[item.key]}
                  onChange={(e) =>
                    applyLivePreview({
                      ...theme,
                      presetId: "custom",
                      [item.key]: e.target.value,
                    })
                  }
                  className="w-10 h-10 rounded-lg border border-sage-300 cursor-pointer bg-transparent"
                />
                <input
                  type="text"
                  value={theme[item.key]}
                  onChange={(e) =>
                    applyLivePreview({
                      ...theme,
                      presetId: "custom",
                      [item.key]: e.target.value,
                    })
                  }
                  className="w-full px-2.5 py-2 rounded-lg bg-white border border-sage-200 font-mono text-xs uppercase text-sage-900"
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Dress Code Swatches */}
      <div className="bg-white rounded-2xl border border-sage-200 p-6 space-y-4 shadow-sm">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h3 className="font-semibold text-sage-900">
              Dress Code Swatches (วงกลมโทนสีบนการ์ดเชิญ)
            </h3>
            <p className="text-xs text-earth-600">
              กำหนดชื่อธีมการแต่งกายและวงกลมสีที่แสดงด้านหลังการ์ดเชิญ
            </p>
          </div>
          <button
            type="button"
            onClick={handleAddSwatch}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-sage-100 hover:bg-sage-200 text-sage-800 text-xs font-medium"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>เพิ่มสี Dress Code</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-sage-800 mb-1">
              ชื่อธีมการแต่งกาย
            </label>
            <input
              type="text"
              value={site.theme.name}
              onChange={(e) =>
                onChangeSite({
                  ...site,
                  theme: { ...site.theme, name: e.target.value },
                })
              }
              className="w-full px-3 py-2 rounded-lg border border-sage-200 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-sage-800 mb-1">
              คำอธิบายสั้นๆ
            </label>
            <input
              type="text"
              value={site.theme.note}
              onChange={(e) =>
                onChangeSite({
                  ...site,
                  theme: { ...site.theme, note: e.target.value },
                })
              }
              className="w-full px-3 py-2 rounded-lg border border-sage-200 text-sm"
            />
          </div>
        </div>

        <div className="space-y-2.5">
          {site.theme.swatches.map((swatch, idx) => (
            <div
              key={idx}
              className="grid grid-cols-12 gap-2 items-center p-2.5 rounded-xl bg-ivory-50 border border-sage-200"
            >
              <div className="col-span-2 sm:col-span-1 flex justify-center">
                <input
                  type="color"
                  value={swatch.hex}
                  onChange={(e) =>
                    handleUpdateSwatch(idx, { hex: e.target.value })
                  }
                  className="w-8 h-8 rounded-full border border-sage-300 cursor-pointer"
                />
              </div>
              <div className="col-span-4 sm:col-span-4">
                <input
                  type="text"
                  value={swatch.thaiName}
                  placeholder="ชื่อสีภาษาไทย"
                  onChange={(e) =>
                    handleUpdateSwatch(idx, { thaiName: e.target.value })
                  }
                  className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-sage-200 text-xs"
                />
              </div>
              <div className="col-span-4 sm:col-span-4">
                <input
                  type="text"
                  value={swatch.name}
                  placeholder="English Name"
                  onChange={(e) =>
                    handleUpdateSwatch(idx, { name: e.target.value })
                  }
                  className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-sage-200 text-xs"
                />
              </div>
              <div className="col-span-2 sm:col-span-2 hidden sm:block">
                <input
                  type="text"
                  value={swatch.hex}
                  onChange={(e) =>
                    handleUpdateSwatch(idx, { hex: e.target.value })
                  }
                  className="w-full px-2 py-1.5 rounded-lg bg-white border border-sage-200 font-mono text-xs"
                />
              </div>
              <div className="col-span-2 sm:col-span-1 flex justify-end">
                <button
                  type="button"
                  onClick={() => handleRemoveSwatch(idx)}
                  className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"
                  title="ลบสี"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
