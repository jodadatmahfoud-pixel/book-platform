'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

const TOTAL_PAGES = 192;

export default function ReaderPage() {
  const router = useRouter();

  const [currentPage, setCurrentPage] = useState(1);
  const [pageInput, setPageInput] = useState('1');
  const [imageUrl, setImageUrl] = useState('');
  const [loading, setLoading] = useState(true);

  const [zoom, setZoom] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const [start, setStart] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const session = localStorage.getItem('buyer_session');
    if (!session) router.push('/login');
  }, [router]);

  useEffect(() => {
    async function loadPage() {
      setLoading(true);
      setZoom(1);
      setPosition({ x: 0, y: 0 });
      setPageInput(String(currentPage));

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

  const nextPage = () => {
    setCurrentPage((page) => {
      if (page >= TOTAL_PAGES) return page;
      return page + 1;
    });
  };

  const prevPage = () => {
    setCurrentPage((page) => {
      if (page <= 1) return page;
      return page - 1;
    });
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }

      if (e.key === 'ArrowRight') {
        nextPage();
      }

      if (e.key === 'ArrowLeft') {
        prevPage();
      }
    };

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const goToPage = () => {
    const page = Number(pageInput);

    if (!page || page < 1 || page > TOTAL_PAGES) {
      alert(`دخل رقم بين 1 و ${TOTAL_PAGES}`);
      setPageInput(String(currentPage));
      return;
    }

    setCurrentPage(page);
  };

  const zoomIn = () => {
    setZoom((z) => Math.min(z + 0.2, 3));
  };

  const zoomOut = () => {
    setZoom((z) => {
      const newZoom = Math.max(z - 0.2, 1);

      if (newZoom === 1) {
        setPosition({ x: 0, y: 0 });
      }

      return newZoom;
    });
  };

  const resetZoom = () => {
    setZoom(1);
    setPosition({ x: 0, y: 0 });
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (zoom <= 1) return;

    setDragging(true);

    setStart({
      x: e.clientX - position.x,
      y: e.clientY - position.y,
    });
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!dragging || zoom <= 1) return;

    setPosition({
      x: e.clientX - start.x,
      y: e.clientY - start.y,
    });
  };

  const stopDragging = () => {
    setDragging(false);
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (zoom <= 1) return;

    const touch = e.touches[0];

    setDragging(true);

    setStart({
      x: touch.clientX - position.x,
      y: touch.clientY - position.y,
    });
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (!dragging || zoom <= 1) return;

    const touch = e.touches[0];

    setPosition({
      x: touch.clientX - start.x,
      y: touch.clientY - start.y,
    });
  };

  return (
    <div className="min-h-screen bg-[#111827] text-white flex flex-col">

      <div className="w-full sticky top-0 z-50 bg-black/90 backdrop-blur-md p-3 flex flex-wrap items-center justify-center gap-3 shadow-lg">

        <button
          onClick={prevPage}
          disabled={currentPage === 1}
          className="px-4 py-2 bg-white text-black rounded-xl disabled:opacity-40 font-bold"
        >
          السابق
        </button>

        <span className="font-bold">
          الصفحة {currentPage} / {TOTAL_PAGES}
        </span>

        <button
          onClick={nextPage}
          disabled={currentPage === TOTAL_PAGES}
          className="px-4 py-2 bg-white text-black rounded-xl disabled:opacity-40 font-bold"
        >
          التالي
        </button>

        <div className="flex items-center gap-2 bg-white/10 px-3 py-2 rounded-xl">
          <input
            type="number"
            min="1"
            max={TOTAL_PAGES}
            value={pageInput}
            onChange={(e) => setPageInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') goToPage();
            }}
            className="w-20 px-2 py-1 rounded-lg text-black text-center font-bold"
            placeholder="رقم"
          />

          <button
            onClick={goToPage}
            className="px-3 py-1 bg-green-600 rounded-lg font-bold"
          >
            بحث
          </button>
        </div>

        <button
          onClick={zoomOut}
          className="px-4 py-2 bg-blue-600 rounded-xl font-bold"
        >
          -
        </button>

        <span className="font-bold">
          Zoom {Math.round(zoom * 100)}%
        </span>

        <button
          onClick={zoomIn}
          className="px-4 py-2 bg-blue-600 rounded-xl font-bold"
        >
          +
        </button>

        <button
          onClick={resetZoom}
          className="px-4 py-2 bg-red-600 rounded-xl font-bold"
        >
          رجوع
        </button>
      </div>

      <div
        className="w-full flex-1 overflow-hidden flex items-center justify-center bg-[#0f172a]"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={stopDragging}
        onMouseLeave={stopDragging}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={stopDragging}
        style={{
          cursor: zoom > 1 ? (dragging ? 'grabbing' : 'grab') : 'default',
          touchAction: 'none',
        }}
      >
        {loading ? (
          <div className="text-xl font-bold">
            جاري تحميل الصفحة...
          </div>
        ) : imageUrl ? (
          <img
            src={imageUrl}
            alt={`Page ${currentPage}`}
            draggable={false}
            className="select-none max-w-full max-h-[calc(100vh-95px)] object-contain"
            style={{
              transform: `translate(${position.x}px, ${position.y}px) scale(${zoom})`,
              transformOrigin: 'center center',
              transition: dragging ? 'none' : 'transform 0.15s ease',
            }}
          />
        ) : (
          <div className="text-red-400 font-bold">
            تعذر تحميل الصفحة
          </div>
        )}
      </div>
    </div>
  );
}