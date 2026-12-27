"use client";

import React from "react";

interface Props {
  photoId: string;
  photoNumber: string;
  originalName: string;
  thumbUrl: string;
  downloadUrl: string;
  albumCode: string;
  shopWhatsapp?: string;
}

export default function PhotoCard({
  photoId,
  photoNumber,
  originalName,
  thumbUrl,
  downloadUrl,
  albumCode,
  shopWhatsapp = "967773081004",
}: Props) {
  const waMessage = encodeURIComponent(
    `مرحباً، أرغب بطلب طباعة/تعديل هذه الصورة من الألبوم: ${albumCode}\nاسم الصورة: ${originalName}\nرقم الصورة: ${photoNumber}`,
  );
  const waLink = `https://wa.me/${shopWhatsapp}?text=${waMessage}`;

  return (
    <div
      dir="rtl"
      data-photo-id={photoId}
      className="flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm"
    >
      <div className="relative">
        <img src={thumbUrl} alt={originalName} loading="lazy" className="h-64 w-full object-cover" />
        <span className="absolute right-2 top-2 rounded-md bg-black/70 px-2.5 py-1 text-xs font-semibold text-white">
          {photoNumber}
        </span>
      </div>

      <div className="px-3 pb-1 pt-3">
        <p className="truncate text-sm font-bold text-gray-900" title={originalName}>{originalName}</p>
        <p className="mt-0.5 text-xs text-gray-500">رقم الصورة: {photoNumber}</p>
      </div>

      <div className="mt-auto flex items-center gap-2 p-3">
        <a
          href={downloadUrl}
          download={originalName}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 rounded-lg bg-[#0a192f] py-2 text-center text-sm font-medium text-white transition hover:bg-[#13315c]"
        >
          تحميل
        </a>
        <a
          href={waLink}
          target="_blank"
          rel="noopener noreferrer"
          className="flex-1 rounded-lg bg-green-600 py-2 text-center text-sm font-medium text-white transition hover:bg-green-700"
        >
          واتساب
        </a>
      </div>
    </div>
  );
}
