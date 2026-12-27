"use client";

import React from "react";

interface Props {
  onFinish: () => void;
}

export default function IntroScreen({ onFinish }: Props) {
  return (
    <div
      dir="rtl"
      className="relative flex min-h-screen flex-col items-center justify-between overflow-hidden bg-[#0a192f] p-6 text-white"
    >
      <img
        src="/intro-bg.jpg"
        alt="أهلاً بك - تشرين خيارك الأفضل"
        className="absolute inset-0 h-full w-full object-cover opacity-55"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[#0a192f]/70 via-[#0a192f]/50 to-[#0a192f]/85" />

      <div className="relative z-10 mt-10 text-center">
        <h1 className="text-4xl font-extrabold drop-shadow">أهلاً بك</h1>
      </div>

      <div className="relative z-10 flex flex-col items-center gap-4 rounded-2xl bg-white/90 p-6 text-[#0a192f] shadow-xl backdrop-blur-sm">
        <img src="/logo.png" alt="معامل تشرين للتصوير الرقمي" className="h-28 w-auto object-contain" />
        <button
          type="button"
          onClick={onFinish}
          className="rounded-xl bg-[#0a192f] px-8 py-3 text-base font-bold text-white transition hover:bg-[#13315c]"
        >
          متابعة
        </button>
      </div>

      <p className="relative z-10 mb-6 text-lg font-semibold drop-shadow">تشرين خيارك الأفضل</p>
    </div>
  );
}
