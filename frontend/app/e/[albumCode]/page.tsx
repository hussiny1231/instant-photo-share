"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useParams } from "next/navigation";

import Footer from "@/components/Footer";
import Header from "@/components/Header";
import PhotoCard from "@/components/PhotoCard";
import SelfieSearch from "@/components/SelfieSearch";

interface PhotoItem {
  id: string;
  photo_number: string;
  original_name: string;
  thumb: string;
  orig: string;
}

const EMPTY_PHOTOS: PhotoItem[] = [];
const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export default function AlbumPage() {
  const params = useParams<{ albumCode: string }>();
  const albumCode = params?.albumCode || "";

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [albumResult, setAlbumResult] = useState<{
    albumCode: string;
    photos: PhotoItem[];
    error: string | null;
  } | null>(null);
  const [matchFilter, setMatchFilter] = useState<{ albumCode: string; ids: string[] } | null>(null);
  const currentAlbum = albumResult?.albumCode === albumCode ? albumResult : null;
  const loading = !currentAlbum;
  const error = currentAlbum?.error ?? null;
  const photos = currentAlbum?.photos ?? EMPTY_PHOTOS;
  const matchedIds = matchFilter?.albumCode === albumCode ? matchFilter.ids : null;

  useEffect(() => {
    if (!albumCode) return;
    let active = true;
    fetch(`${API_BASE}/api/albums/${encodeURIComponent(albumCode)}/photos`)
      .then((response) => {
        if (!response.ok) throw new Error("تعذر جلب صور الألبوم");
        return response.json();
      })
      .then((data) => {
        if (!active) return;
        setAlbumResult({
          albumCode,
          photos: Array.isArray(data.photos) ? data.photos : [],
          error: null,
        });
      })
      .catch((fetchError: Error) => {
        if (!active) return;
        setAlbumResult({ albumCode, photos: [], error: fetchError.message });
      });

    return () => {
      active = false;
    };
  }, [albumCode]);

  const visiblePhotos = useMemo(() => {
    if (!matchedIds) return photos;
    const idSet = new Set(matchedIds);
    return photos.filter((photo) => idSet.has(photo.id));
  }, [photos, matchedIds]);

  return (
    <main dir="rtl" className="flex min-h-screen flex-col bg-gray-50">
      <Header isMenuOpen={isMenuOpen} setIsMenuOpen={setIsMenuOpen} />
      <section className="mx-auto w-full max-w-6xl flex-1 space-y-6 px-4 py-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h1 className="text-xl font-bold text-[#0a192f]">ألبوم: {albumCode}</h1>
          {matchedIds && (
            <button
              type="button"
              onClick={() => setMatchFilter(null)}
              className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm text-gray-700 hover:bg-gray-100"
            >
              عرض كل الصور ({photos.length})
            </button>
          )}
        </div>

        <SelfieSearch
          albumCode={albumCode}
          apiBase={API_BASE}
          onResults={(ids) => setMatchFilter({ albumCode, ids: ids || [] })}
        />

        {loading && <p className="text-sm text-gray-600">جاري تحميل الصور...</p>}
        {error && <p className="text-sm text-red-600">{error}</p>}

        {!loading && !error && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {visiblePhotos.map((photo) => (
              <PhotoCard
                key={photo.id}
                photoId={photo.id}
                photoNumber={photo.photo_number}
                originalName={photo.original_name}
                thumbUrl={photo.thumb}
                downloadUrl={photo.orig}
                albumCode={albumCode}
              />
            ))}
          </div>
        )}
      </section>
      <Footer />
    </main>
  );
}
