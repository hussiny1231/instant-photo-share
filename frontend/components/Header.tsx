"use client";

import React from "react";
import Link from "next/link";

interface Props {
  isMenuOpen: boolean;
  setIsMenuOpen: (open: boolean) => void;
}

export default function Header({ isMenuOpen, setIsMenuOpen }: Props) {
  return (
    <header dir="rtl" className="sticky top-0 z-30 border-b border-gray-200 bg-white shadow-sm">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="flex items-center gap-3">
          <img src="/logo.png" alt="شعار معامل تشرين" className="h-12 w-auto object-contain" />
          <div className="leading-tight">
            <div className="text-sm font-extrabold text-[#0a192f]">معامل تشرين للتصوير الرقمي</div>
            <div className="text-xs font-semibold text-red-600">فرع عدن</div>
          </div>
        </Link>

        <nav className="hidden items-center gap-4 text-sm font-bold text-[#0a192f] sm:flex">
          <Link href="/" className="hover:underline">الرئيسية</Link>
          <Link href="/admin" className="hover:underline">لوحة المصور</Link>
        </nav>

        <button
          type="button"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-bold text-[#0a192f] sm:hidden"
        >
          القائمة
        </button>
      </div>

      {isMenuOpen && (
        <div className="flex flex-col gap-2 border-t border-gray-100 bg-white px-4 py-3 text-sm font-bold text-[#0a192f] sm:hidden">
          <Link href="/" onClick={() => setIsMenuOpen(false)}>الرئيسية</Link>
          <Link href="/admin" onClick={() => setIsMenuOpen(false)}>لوحة المصور</Link>
        </div>
      )}
    </header>
  );
}
