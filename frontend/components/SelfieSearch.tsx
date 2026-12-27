"use client";

import React, { useState } from "react";

interface Props {
  albumCode: string;
  apiBase: string;
  onResults: (matchedIds: string[] | null) => void;
}

export default function SelfieSearch({ albumCode, apiBase, onResults }: Props) {
  const [searching, setSearching] = useState(false);
  const [status, setStatus] = useState<string | null>(null);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setSearching(true);
    setStatus(null);
    try {
      const formData = new FormData();
      formData.append("selfie", file);
      const response = await fetch(
        `${apiBase}/api/albums/${encodeURIComponent(albumCode)}/search-selfie`,
        { method: "POST", body: formData },
      );
      if (!response.ok) throw new Error("تعذر إجراء البحث بالسلفي");
      const data = await response.json();
      const ids: string[] = Array.isArray(data.matched_ids) ? data.matched_ids : [];
      onResults(ids);
      setStatus(`تم العثور على ${ids.length} صورة مطابقة.`);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "حدث خطأ أثناء البحث");
    } finally {
      setSearching(false);
      event.target.value = "";
    }
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
      <div>
        <h2 className="text-sm font-bold text-[#0a192f]">البحث عن صورك بالسلفي</h2>
        <p className="text-xs text-gray-500">ارفع صورة شخصية لفلترة صورك داخل الألبوم.</p>
      </div>
      <label className="cursor-pointer rounded-xl bg-[#0a192f] px-4 py-2 text-sm font-bold text-white hover:bg-[#13315c]">
        {searching ? "جاري البحث..." : "اختيار صورة سيلفي"}
        <input
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
          disabled={searching}
        />
      </label>
      {status && <p className="w-full text-xs text-gray-700">{status}</p>}
    </div>
  );
}
