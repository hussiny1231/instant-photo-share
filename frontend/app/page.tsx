"use client";

import React, { useState } from "react";
import Link from "next/link";

import Footer from "@/components/Footer";
import Header from "@/components/Header";
import IntroScreen from "@/components/IntroScreen";
import UserOnboarding from "@/components/UserOnboarding";

type Stage = "intro" | "onboarding" | "home";

export default function HomePage() {
  const [stage, setStage] = useState<Stage>("intro");
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [user, setUser] = useState<{ name: string; phone: string } | null>(null);
  const [albumCode, setAlbumCode] = useState("aden-event-01");

  return (
    <main dir="rtl" className="flex min-h-screen flex-col bg-gray-50">
      {stage === "intro" && <IntroScreen onFinish={() => setStage("onboarding")} />}

      {stage === "onboarding" && (
        <UserOnboarding
          onComplete={(data) => {
            if (data) setUser(data);
            setStage("home");
          }}
        />
      )}

      {stage === "home" && (
        <>
          <Header isMenuOpen={isMenuOpen} setIsMenuOpen={setIsMenuOpen} />

          <section className="mx-auto w-full max-w-3xl flex-1 px-4 py-10">
            {user && (
              <div className="mb-6 rounded-xl border border-gray-200 bg-white p-4 text-sm text-gray-700 shadow-sm">
                أهلاً بك يا <span className="font-bold text-[#0a192f]">{user.name}</span> ({user.phone})
              </div>
            )}

            <div className="space-y-5 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
              <h3 className="text-lg font-bold text-[#0a192f]">الدخول إلى ألبوم صور</h3>

              <div className="flex flex-col gap-3 sm:flex-row">
                <input
                  type="text"
                  value={albumCode}
                  onChange={(event) => setAlbumCode(event.target.value.trim())}
                  placeholder="أدخل رمز الألبوم"
                  className="flex-1 rounded-xl border border-gray-300 px-4 py-3 text-gray-900 focus:border-[#0a192f] focus:outline-none"
                />
                <Link
                  href={`/e/${encodeURIComponent(albumCode || "demo")}`}
                  className="rounded-xl bg-[#0a192f] px-6 py-3 text-center font-bold text-white transition hover:bg-[#13315c]"
                >
                  فتح المعرض
                </Link>
              </div>

              <div className="flex items-center justify-between border-t border-gray-100 pt-3 text-sm">
                <span className="text-gray-500">إدارة الألبومات ورفع الصور:</span>
                <Link href="/admin" className="font-bold text-[#0a192f] hover:underline">
                  لوحة المصور
                </Link>
              </div>
            </div>
          </section>

          <Footer />
        </>
      )}
    </main>
  );
}
