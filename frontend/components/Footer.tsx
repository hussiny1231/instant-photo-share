"use client";

import React from "react";

export default function Footer() {
  const developerWhatsappNumber = "967773081004";
  const message = encodeURIComponent(
    "مرحباً حسين كرمان، تواصلاً بخصوص منصة معامل تشرين للتصوير الرقمي (Instant Photo Share).",
  );
  const developerWhatsappUrl = `https://wa.me/${developerWhatsappNumber}?text=${message}`;

  return (
    <footer
      dir="rtl"
      className="mt-12 border-t border-gray-200 bg-white py-6 text-center text-sm text-gray-700"
    >
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-2 px-4">
        <span>برمجة وتحرير الموقع بواسطة حسين كرمان</span>
        <a
          href={developerWhatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          dir="ltr"
          aria-label="تواصل مع حسين كرمان عبر واتساب على الرقم 773081004"
          className="font-bold text-green-700 underline hover:text-green-800"
        >
          773081004
        </a>
      </div>
    </footer>
  );
}
