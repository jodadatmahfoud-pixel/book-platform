'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

const TOTAL_PAGES = 192;

export default function ReaderPage() {
  const router = useRouter();

  const [currentPage, setCurrentPage] = useState(1);
  const [imageUrl, setImageUrl] = useState('');
  const [loading, setLoading] = useState(true);

  const [zoom, setZoom] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [startPosition, setStartPosition] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const session = localStorage.getItem('buyer_session');

    if (!session) {
      router.push('/login');
      return;
    }
  }, [router]);

  useEffect(() => {
    async function loadPage() {
      setLoading(true);
      setZoom(1);
      setPosition({ x: 0, y: 0 });

      try {
        const res = await fetch(`/api/reader/${currentPage}`);

        if (!res.ok) {
          setImageUrl('');
          return;
        }

        const blob = await res.blob();
        const url = URL.createObjectURL(blob);

        setImageUrl(url);
      } catch (error) {
        console.error(error);
        setImageUrl('');
      } finally {
        setLoading(false);
      }
    }

    loadPage();
  }, [currentPage]);

  const goNext = () => {
    if (currentPage < TOTAL_PAGES) {
      setCurrentPage((page) => page + 1);
    }
  };

  const goPrev = () => {
    if (currentPage > 1) {
      setCurrentPage((page) => page - 1);
    }
  };

  const zoomIn = () => {
    setZoom((z) => Math.min(3, z + 0.25));
  };

  const zoomOut = () => {
    setZoom((z) => {
      const newZoom = Math.max(1, z - 0.25);
      if (newZoom === 1) setPosition({ x: 0, y: 0 });
      return newZoom;
    });
  };

  const resetZoom = () => {
    setZoom(1);
    setPosition({ x: 0, y: 0 });
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();

    setZoom((z) => {
      const newZoom = Math.min(3, Math.max(1, z - e.deltaY * 0.01));
      if (newZoom === 1) setPosition({ x: 0, y: 0 });
      return newZoom;
    });
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (zoom <= 1) return;

    setIsDragging(true);
    setStartPosition({
      x: e.clientX - position.x,
      y: e.clientY - position.y,
    });
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDragging || zoom <= 1) return;

    setPosition({
      x: e.clientX - startPosition.x,
      y: e.clientY - startPosition.y,
    });
  };

  const stopDragging = () => {
    setIsDragging(false);
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 1 && zoom > 1) {
      setIsDragging(true);
      setStartPosition({
        x: e.touches[0].clientX - position.x,
        y: e.touches[0].clientY - position.y,
      });
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!isDragging || e.touches.length !== 1 || zoom <= 1) return;

    setPosition({
      x: e.touches[0].clientX - startPosition.x,
      y: e.touches[0].clientY - startPosition.y,
    });
  };

  return (
    <main className="min-h-screen bg-neutral-950 text-white flex flex-col">
      <div className="fixed top-0 left-0 right-0 z-50 bg-black/80 backdrop-blur border-b border-white/10 px-3 py-2">
        <div className="flex items-center justify-between gap-2">
          <button
            onClick={goPrev}
            disabled={currentPage === 1}
            className="px-4 py-2 rounded-xl bg-white text-black disabled:opacity-40 font-bold"
          >
            السابق
          </button>

          <div className="text-center text-sm font-bold">
            الصفحة {currentPage} / {TOTAL_PAGES}
          </div>

          <button
            onClick={goNext}
            disabled={currentPage === TOTAL_PAGES}
            className="px-4 py-2 rounded-xl bg-white text-black disabled:opacity-40 font-bold"
          >
            التالي
          </button>
        </div>
      </div>

      <div
        className="relative flex-1 h-screen overflow-hidden bg-black flex items-center justify-center touch-none select-none pt-14 pb-20"
        onWheel={handleWheel}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={stopDragging}
        onMouseLeave={stopDragging}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={stopDragging}
      >
        {loading && (
          <div className="absolute text-white text-lg font-bold">
            جاري تحميل الصفحة...
          </div>
        )}

        {!loading && imageUrl && (
          <img
            src={imageUrl}
            alt={`Page ${currentPage}`}
            draggable={false}
            className="max-w-full max-h-full object-contain"
            style={{
              transform: `translate(${position.x}px, ${position.y}px) scale(${zoom})`,
              transition: isDragging ? 'none' : 'transform 0.2s ease',
              cursor: zoom > 1 ? 'grab' : 'default',
            }}
          />
        )}

        {!loading && !imageUrl && (
          <div className="text-red-400 font-bold">
            تعذر تحميل هذه الصفحة
          </div>
        )}
      </div>

      <div className="fixed bottom-0 left-0 right-0 z-50 bg-black/85 backdrop-blur border-t border-white/10 p-3">
        <div className="flex items-center justify-center gap-3">
          <button
            onClick={zoomOut}
            className="w-12 h-12 rounded-full bg-white text-black text-2xl font-bold"
          >
            -
          </button>

          <button
            onClick={resetZoom}
            className="px-4 h-12 rounded-full bg-white text-black font-bold"
          >
            {Math.round(zoom * 100)}%
          </button>

          <button
            onClick={zoomIn}
            className="w-12 h-12 rounded-full bg-white text-black text-2xl font-bold"
          >
            +
          </button>
        </div>
      </div>
    </main>
  );
}