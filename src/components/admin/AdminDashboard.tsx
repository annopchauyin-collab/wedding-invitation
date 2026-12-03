"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  Lock,
  LogOut,
  Users,
  MessageSquareHeart,
  Settings,
  Palette,
  Download,
  Eye,
  EyeOff,
  Trash2,
  Save,
  ExternalLink,
  Loader2,
  CheckCircle2,
  RefreshCw,
} from "lucide-react";
import type {
  FullWeddingSettings,
  GuestWish,
  RsvpRecord,
} from "@/lib/types";
import AdminSettingsTab from "./AdminSettingsTab";
import AdminThemeTab from "./AdminThemeTab";

type TabId = "rsvps" | "wishes" | "settings" | "theme";

interface RsvpSummary {
  totalResponses: number;
  attendingResponses: number;
  declinedResponses: number;
  totalGuests: number;
  brideGuests: number;
  groomGuests: number;
  bothGuests: number;
}

const SIDE_LABELS: Record<string, string> = {
  bride: "ฝ่ายเจ้าสาว",
  groom: "ฝ่ายเจ้าบ่าว",
  both: "ทั้งสองฝ่าย",
};

export default function AdminDashboard() {
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const [activeTab, setActiveTab] = useState<TabId>("rsvps");
  const [rsvps, setRsvps] = useState<RsvpRecord[]>([]);
  const [summary, setSummary] = useState<RsvpSummary | null>(null);
  const [wishes, setWishes] = useState<GuestWish[]>([]);
  const [settings, setSettings] = useState<FullWeddingSettings | null>(null);

  const [loadingData, setLoadingData] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);
  const [saveNotice, setSaveNotice] = useState("");

  const loadAll = useCallback(async () => {
    setLoadingData(true);
    try {
      const [rsvpRes, wishRes, setRes] = await Promise.all([
        fetch("/api/admin/rsvps", { cache: "no-store" }),
        fetch("/api/admin/wishes", { cache: "no-store" }),
        fetch("/api/admin/settings", { cache: "no-store" }),
      ]);
      if (rsvpRes.ok) {
        const d = await rsvpRes.json();
        setRsvps(d.items || []);
        setSummary(d.summary || null);
      }
      if (wishRes.ok) {
        const d = await wishRes.json();
        setWishes(d.items || []);
      }
      if (setRes.ok) {
        const d = await setRes.json();
        setSettings(d);
      }
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    fetch("/api/admin/me", { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => {
        if (d.authenticated) {
          setAuthenticated(true);
          loadAll();
        }
      })
      .finally(() => setCheckingAuth(false));
  }, [loadAll]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoggingIn(true);
    setLoginError("");
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setLoginError(data.error || "เข้าสู่ระบบไม่สำเร็จ");
        return;
      }
      setAuthenticated(true);
      setPassword("");
      loadAll();
    } catch {
      setLoginError("เชื่อมต่อเซิร์ฟเวอร์ไม่ได้");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    setAuthenticated(false);
  };

  const handleToggleWish = async (wish: GuestWish) => {
    const nextStatus = wish.status === "published" ? "hidden" : "published";
    const res = await fetch(`/api/admin/wishes/${wish.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      setWishes((prev) =>
        prev.map((w) => (w.id === wish.id ? { ...w, status: nextStatus } : w))
      );
    }
  };

  const handleDeleteWish = async (id: number) => {
    if (!confirm("ยืนยันการลบคำอวยพรนี้ถาวร?")) return;
    const res = await fetch(`/api/admin/wishes/${id}`, { method: "DELETE" });
    if (res.ok) {
      setWishes((prev) => prev.filter((w) => w.id !== id));
    }
  };

  const handleDeleteRsvp = async (id: number) => {
    if (!confirm("ยืนยันการลบรายการตอบรับนี้?")) return;
    const res = await fetch(`/api/admin/rsvps/${id}`, { method: "DELETE" });
    if (res.ok) {
      loadAll();
    }
  };

  const handleSaveSettings = async () => {
    if (!settings) return;
    setSavingSettings(true);
    setSaveNotice("");
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      if (res.ok) {
        const updated = await res.json();
        setSettings(updated);
        setSaveNotice("บันทึกการตั้งค่าเรียบร้อยแล้ว!");
        setTimeout(() => setSaveNotice(""), 3500);
      }
    } finally {
      setSavingSettings(false);
    }
  };

  if (checkingAuth) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-ivory-100">
        <Loader2 className="w-7 h-7 animate-spin text-sage-600" />
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-ivory-100 px-4">
        <form
          onSubmit={handleLogin}
          className="w-full max-w-sm rounded-3xl bg-white border border-sage-200 shadow-card-3d p-8 space-y-5"
        >
          <div className="text-center space-y-1.5">
            <div className="w-12 h-12 rounded-full bg-sage-100 text-sage-700 flex items-center justify-center mx-auto">
              <Lock className="w-5 h-5" />
            </div>
            <h1 className="font-serif text-2xl font-semibold text-sage-900">
              Wedding Admin
            </h1>
            <p className="text-xs text-earth-600">
              กรอกรหัสผ่านผู้ดูแลเพื่อจัดการข้อมูลงานแต่ง
            </p>
          </div>

          <div>
            <input
              type="password"
              required
              autoFocus
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="รหัสผ่านแอดมิน"
              className="w-full px-4 py-2.5 rounded-xl bg-ivory-50 border border-sage-200 text-sm focus:outline-none focus:border-sage-500"
            />
          </div>

          {loginError && (
            <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2 text-center">
              {loginError}
            </p>
          )}

          <button
            type="submit"
            disabled={loggingIn}
            className="w-full py-2.5 rounded-xl bg-sage-700 hover:bg-sage-800 text-white text-sm font-medium flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
          >
            {loggingIn && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>เข้าสู่ระบบ</span>
          </button>

          <div className="text-center pt-1">
            <Link
              href="/"
              className="text-xs text-sage-700 hover:underline inline-flex items-center gap-1"
            >
              <span>กลับไปหน้าการ์ดเชิญ</span>
            </Link>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ivory-100 text-sage-900 pb-20">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-sage-200">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div>
            <h1 className="font-serif text-xl sm:text-2xl font-semibold text-sage-900">
              Wedding Invitation CMS
            </h1>
            <p className="text-[11px] text-earth-600">
              จัดการ RSVP, คำอวยพร, รูปพรีเวดดิ้ง และธีมสี
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={loadAll}
              disabled={loadingData}
              className="p-2 rounded-lg border border-sage-200 hover:bg-sage-50 text-sage-700"
              title="รีเฟรชข้อมูล"
            >
              <RefreshCw
                className={`w-4 h-4 ${loadingData ? "animate-spin" : ""}`}
              />
            </button>
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-sage-100 hover:bg-sage-200 text-sage-800 text-xs font-medium"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">ดูหน้าการ์ดจริง</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-sage-200 hover:bg-red-50 hover:text-red-700 text-xs font-medium"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">ออก</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="max-w-6xl mx-auto px-4 flex items-center gap-1 overflow-x-auto">
          {[
            { id: "rsvps" as const, label: "สรุป RSVP", icon: Users },
            {
              id: "wishes" as const,
              label: `คำอวยพร (${wishes.length})`,
              icon: MessageSquareHeart,
            },
            {
              id: "settings" as const,
              label: "ข้อมูลงาน & สื่อ",
              icon: Settings,
            },
            { id: "theme" as const, label: "ธีมสี & Dress Code", icon: Palette },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 px-4 py-2.5 text-xs sm:text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                  active
                    ? "border-sage-700 text-sage-900"
                    : "border-transparent text-earth-600 hover:text-sage-800"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 pt-6 space-y-6">
        {/* Save Bar when on settings / theme tabs */}
        {(activeTab === "settings" || activeTab === "theme") && settings && (
          <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-sage-800 text-ivory-50 shadow-sm">
            <div className="text-xs sm:text-sm">
              {saveNotice ? (
                <span className="inline-flex items-center gap-1.5 text-champagne-200 font-medium">
                  <CheckCircle2 className="w-4 h-4" />
                  {saveNotice}
                </span>
              ) : (
                <span>แก้ไขข้อมูลเสร็จแล้วอย่าลืมกดบันทึกเพื่อให้มีผลบนหน้าการ์ดเชิญ</span>
              )}
            </div>
            <button
              type="button"
              disabled={savingSettings}
              onClick={handleSaveSettings}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-champagne-400 hover:bg-champagne-300 text-earth-800 text-xs sm:text-sm font-semibold shadow-sm transition-colors disabled:opacity-60"
            >
              {savingSettings ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              <span>บันทึกการเปลี่ยนแปลง</span>
            </button>
          </div>
        )}

        {/* TAB 1: RSVP */}
        {activeTab === "rsvps" && (
          <div className="space-y-6">
            {summary && (
              <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
                {[
                  {
                    label: "แขกเข้าร่วมรวม (ท่าน)",
                    val: summary.totalGuests,
                    accent: true,
                  },
                  { label: "ฝ่ายเจ้าสาว (ท่าน)", val: summary.brideGuests },
                  { label: "ฝ่ายเจ้าบ่าว (ท่าน)", val: summary.groomGuests },
                  { label: "ทั้งสองฝ่าย (ท่าน)", val: summary.bothGuests },
                  {
                    label: "ไม่สะดวกมาร่วม (ราย)",
                    val: summary.declinedResponses,
                  },
                ].map((kpi) => (
                  <div
                    key={kpi.label}
                    className={`p-4 rounded-2xl border ${
                      kpi.accent
                        ? "bg-sage-700 text-ivory-50 border-sage-700"
                        : "bg-white text-sage-900 border-sage-200"
                    }`}
                  >
                    <p
                      className={`text-[11px] ${
                        kpi.accent ? "text-champagne-200" : "text-earth-600"
                      }`}
                    >
                      {kpi.label}
                    </p>
                    <p className="font-serif text-3xl font-bold mt-1">
                      {kpi.val}
                    </p>
                  </div>
                ))}
              </div>
            )}

            <div className="bg-white rounded-2xl border border-sage-200 overflow-hidden shadow-sm">
              <div className="p-4 border-b border-sage-200 flex items-center justify-between gap-2">
                <h2 className="font-semibold text-sm text-sage-900">
                  รายชื่อผู้ตอบรับ ({rsvps.length} รายการ)
                </h2>
                <a
                  href="/api/admin/rsvps/export"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sage-700 hover:bg-sage-800 text-white text-xs font-medium"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export CSV (Excel)</span>
                </a>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-sm">
                  <thead className="bg-ivory-50 text-earth-700 border-b border-sage-200">
                    <tr>
                      <th className="py-3 px-4">ชื่อแขก</th>
                      <th className="py-3 px-4">ฝ่าย</th>
                      <th className="py-3 px-4">สถานะ</th>
                      <th className="py-3 px-4">จำนวน</th>
                      <th className="py-3 px-4">อาหารที่แพ้ / หมายเหตุ</th>
                      <th className="py-3 px-4 text-right">จัดการ</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-sage-100">
                    {rsvps.length === 0 ? (
                      <tr>
                        <td
                          colSpan={6}
                          className="py-8 text-center text-earth-500"
                        >
                          ยังไม่มีข้อมูลตอบรับ RSVP
                        </td>
                      </tr>
                    ) : (
                      rsvps.map((r) => (
                        <tr key={r.id} className="hover:bg-ivory-50/70">
                          <td className="py-3 px-4 font-medium text-sage-900">
                            {r.name}
                          </td>
                          <td className="py-3 px-4 text-earth-700">
                            {SIDE_LABELS[r.side] || r.side}
                          </td>
                          <td className="py-3 px-4">
                            <span
                              className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-medium ${
                                r.attending
                                  ? "bg-sage-100 text-sage-800"
                                  : "bg-earth-100 text-earth-700"
                              }`}
                            >
                              {r.attending ? "เข้าร่วม" : "ไม่สะดวก"}
                            </span>
                          </td>
                          <td className="py-3 px-4 font-semibold">
                            {r.guestCount}
                          </td>
                          <td className="py-3 px-4 text-earth-600">
                            {r.dietaryNotes || "-"}
                          </td>
                          <td className="py-3 px-4 text-right">
                            <button
                              type="button"
                              onClick={() => handleDeleteRsvp(r.id)}
                              className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"
                              title="ลบรายการ"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: WISHES */}
        {activeTab === "wishes" && (
          <div className="bg-white rounded-2xl border border-sage-200 overflow-hidden shadow-sm">
            <div className="p-4 border-b border-sage-200">
              <h2 className="font-semibold text-sm text-sage-900">
                คำอวยพรทั้งหมด ({wishes.length} รายการ)
              </h2>
            </div>
            <div className="divide-y divide-sage-100">
              {wishes.length === 0 ? (
                <p className="py-8 text-center text-sm text-earth-500">
                  ยังไม่มีคำอวยพร
                </p>
              ) : (
                wishes.map((w) => (
                  <div
                    key={w.id}
                    className={`p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      w.status === "hidden" ? "bg-earth-100/40 opacity-70" : ""
                    }`}
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-sm text-sage-900">
                          {w.name}
                        </span>
                        <span className="text-[11px] px-2 py-0.5 rounded-full bg-sage-100 text-sage-700">
                          {w.relation}
                        </span>
                        {w.status === "hidden" && (
                          <span className="text-[11px] px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 font-medium">
                            ซ่อนอยู่
                          </span>
                        )}
                      </div>
                      <p className="text-xs sm:text-sm text-earth-700 whitespace-pre-line break-words">
                        {w.message}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleToggleWish(w)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-sage-200 hover:bg-sage-50 text-xs font-medium text-sage-800"
                      >
                        {w.status === "published" ? (
                          <>
                            <EyeOff className="w-3.5 h-3.5" />
                            <span>ซ่อน</span>
                          </>
                        ) : (
                          <>
                            <Eye className="w-3.5 h-3.5" />
                            <span>แสดง</span>
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteWish(w.id)}
                        className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"
                        title="ลบถาวร"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* TAB 3: SETTINGS */}
        {activeTab === "settings" && settings && (
          <AdminSettingsTab
            site={settings.site}
            onChangeSite={(site) => setSettings({ ...settings, site })}
          />
        )}

        {/* TAB 4: THEME */}
        {activeTab === "theme" && settings && (
          <AdminThemeTab
            theme={settings.theme}
            site={settings.site}
            onChangeTheme={(theme) => setSettings({ ...settings, theme })}
            onChangeSite={(site) => setSettings({ ...settings, site })}
          />
        )}
      </main>
    </div>
  );
}
