"use client";

import React, { useState } from "react";

interface Props {
  onComplete: (data: { name: string; phone: string } | null) => void;
}

export default function UserOnboarding({ onComplete }: Props) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    onComplete({ name: name.trim(), phone: phone.trim() });
  };

  return (
    <div dir="rtl" className="flex min-h-screen items-center justify-center bg-gray-50 p-4">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md space-y-4 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm"
      >
        <div className="flex justify-center">
          <img src="/logo.png" alt="معامل تشرين" className="h-16 w-auto object-contain" />
        </div>
        <h2 className="text-center text-lg font-bold text-[#0a192f]">تعريف المستخدم</h2>

        <input
          type="text"
          required
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="الاسم الكامل"
          className="w-full rounded-xl border border-gray-300 px-4 py-2.5 text-sm focus:border-[#0a192f] focus:outline-none"
        />
        <input
          type="tel"
          required
          value={phone}
          onChange={(event) => setPhone(event.target.value)}
          placeholder="رقم الجوال / واتساب"
          className="w-full rounded-xl border border-gray-300 px-4 py-2.5 text-sm focus:border-[#0a192f] focus:outline-none"
        />

        <div className="flex gap-2 pt-2">
          <button
            type="submit"
            className="flex-1 rounded-xl bg-[#0a192f] py-2.5 text-sm font-bold text-white hover:bg-[#13315c]"
          >
            دخول
          </button>
          <button
            type="button"
            onClick={() => onComplete(null)}
            className="rounded-xl border border-gray-300 px-4 py-2.5 text-sm text-gray-600 hover:bg-gray-100"
          >
            تخطي
          </button>
        </div>
      </form>
    </div>
  );
}
