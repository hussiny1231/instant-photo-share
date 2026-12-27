"use client";

import React, { useState } from "react";

import Footer from "@/components/Footer";
import Header from "@/components/Header";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export default function AdminPage() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [albumCode, setAlbumCode] = useState("aden-event-01");
  const [adminToken, setAdminToken] = useState("");
  const [files, setFiles] = useState<FileList | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [showQr, setShowQr] = useState(false);

  const handleUpload = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!files || files.length === 0) return;

    setUploading(true);
    setMessage(null);
    let okCount = 0;

    try {
      for (const file of Array.from(files)) {
        const formData = new FormData();
        formData.append("file", file);
        const response = await fetch(
          `${API_BASE}/api/albums/${encodeURIComponent(albumCode)}/upload`,
          {
            method: "POST",
            headers: { "X-Admin-Token": adminToken.trim() },
            body: formData,
          },
        );
        if (response.ok) {
          okCount += 1;
        } else {
          const data = await response.json().catch(() => null);
          setMessage(data?.detail || `تعذر رفع الملف: ${file.name}`);
          return;
        }
      }
      setMessage(`تم رفع ${okCount} من أصل ${files.length} صورة.`);
    } catch {
      setMessage("تعذر الاتصال بالخادم. تحقق من إعداد عنوان API.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <main dir="rtl" className="flex min-h-screen flex-col bg-gray-50">
      <Header isMenuOpen={isMenuOpen} setIsMenuOpen={setIsMenuOpen} />
      <section className="mx-auto w-full max-w-2xl flex-1 space-y-6 px-4 py-10">
        <form
          onSubmit={handleUpload}
          className="space-y-4 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm"
        >
          <h1 className="text-xl font-bold text-[#0a192f]">لوحة المصور - رفع الصور</h1>

          <input
            type="text"
            required
            value={albumCode}
            onChange={(event) => setAlbumCode(event.target.value.trim())}
            placeholder="رمز الألبوم"
            className="w-full rounded-xl border border-gray-300 px-4 py-2.5 text-sm"
          />

          <input
            type="password"
            required
            value={adminToken}
            onChange={(event) => setAdminToken(event.target.value)}
            placeholder="رمز دخول المصور (ADMIN_TOKEN)"
            className="w-full rounded-xl border border-gray-300 px-4 py-2.5 text-sm"
          />

          <input
            type="file"
            multiple
            accept="image/*"
            onChange={(event) => setFiles(event.target.files)}
            className="w-full rounded-xl border border-gray-300 p-2 text-sm"
          />

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={uploading}
              className="flex-1 rounded-xl bg-[#0a192f] py-2.5 text-sm font-bold text-white hover:bg-[#13315c] disabled:opacity-60"
            >
              {uploading ? "جاري الرفع..." : "رفع الصور"}
            </button>
            <button
              type="button"
              onClick={() => setShowQr((previous) => !previous)}
              className="rounded-xl border border-[#0a192f] px-4 py-2.5 text-sm font-bold text-[#0a192f]"
            >
              QR الألبوم
            </button>
          </div>

          {message && <p role="status" className="text-sm font-medium text-gray-700">{message}</p>}

          {showQr && (
            <div className="pt-4 text-center">
              <img
                src={`${API_BASE}/api/albums/${encodeURIComponent(albumCode)}/qr?base_url=${encodeURIComponent(
                  typeof window !== "undefined" ? window.location.origin : "",
                )}`}
                alt="QR الألبوم"
                className="mx-auto h-52 w-52 rounded-xl border p-2"
              />
            </div>
          )}
        </form>
      </section>
      <Footer />
    </main>
  );
}
