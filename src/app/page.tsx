"use client";

import React, { useState, useEffect, useCallback, useSyncExternalStore } from "react";
import { Header } from "@/components/Header";
import { StatsBanner } from "@/components/StatsBanner";
import { MobileWeekStrip } from "@/components/MobileWeekStrip";
import { MobileDayView } from "@/components/MobileDayView";
import { MobileWeekStream } from "@/components/MobileWeekStream";
import { MonthlyBoard } from "@/components/MonthlyBoard";
import { BookingModal } from "@/components/BookingModal";
import { SlotDetailModal } from "@/components/SlotDetailModal";
import { MoveSlotModal } from "@/components/MoveSlotModal";
import { QuickSearchModal } from "@/components/QuickSearchModal";
import { ExportImportModal } from "@/components/ExportImportModal";

import { BookingsMap, SlotKey, SlotData, ViewMode } from "@/types/booking";
import {
  loadBookingsFromStorage,
  updateSlotBooking,
  clearSlotBooking,
  moveSlotBooking,
  getSampleBookings,
  saveBookingsToStorage,
} from "@/lib/storage";

const noopSubscribe = () => () => {};

// The app depends on localStorage and the current date, neither of which
// exists during prerendering (cacheComponents forbids reading the clock).
// Render a loader on the server and the real app only on the client.
export default function HomePage() {
  const isClient = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false
  );

  if (!isClient) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-neutral-50 dark:bg-neutral-950">
        <div className="flex flex-col items-center gap-2">
          <div className="w-8 h-8 rounded-full border-2 border-neutral-900 dark:border-white border-t-transparent animate-spin" />
          <span className="text-xs text-neutral-400 font-medium">
            Đang tải Timeline Booking Mobile...
          </span>
        </div>
      </div>
    );
  }

  return <BookingApp />;
}

function BookingApp() {
  const [currentDate, setCurrentDate] = useState<Date>(() => new Date());
  const [selectedDate, setSelectedDate] = useState<Date>(() => new Date());
  const [todayDate] = useState<Date>(() => new Date());
  const [viewMode, setViewMode] = useState<ViewMode>("day");
  // The inline script in layout.tsx has already applied the stored/system theme.
  const [isDark, setIsDark] = useState(() =>
    document.documentElement.classList.contains("dark")
  );
  const [bookings, setBookings] = useState<BookingsMap>(loadBookingsFromStorage);
  const [saveFailed, setSaveFailed] = useState(false);

  // Every user change goes through here so a failed write (localStorage
  // quota full, usually from nail photos) is shown instead of silently lost.
  const commitBookings = (next: BookingsMap) => {
    setBookings(next);
    setSaveFailed(!saveBookingsToStorage(next));
  };

  // Modals state
  const [bookingModalState, setBookingModalState] = useState<{
    isOpen: boolean;
    dateStr: string;
    slotKey: SlotKey | null;
  }>({
    isOpen: false,
    dateStr: "",
    slotKey: null,
  });

  const [detailModalState, setDetailModalState] = useState<{
    isOpen: boolean;
    dateStr: string;
    slotKey: SlotKey | null;
    slotData: SlotData | null;
  }>({
    isOpen: false,
    dateStr: "",
    slotKey: null,
    slotData: null,
  });

  const [moveModalState, setMoveModalState] = useState<{
    isOpen: boolean;
    fromDateStr: string;
    fromSlotKey: SlotKey | null;
  }>({
    isOpen: false,
    fromDateStr: "",
    fromSlotKey: null,
  });

  const [searchModalOpen, setSearchModalOpen] = useState(false);
  const [exportModalOpen, setExportModalOpen] = useState(false);

  useEffect(() => {
    // Listen for OS theme changes if user hasn't explicitly set a preference
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    const handleSystemThemeChange = (e: MediaQueryListEvent) => {
      if (!localStorage.getItem("timeline_theme")) {
        setIsDark(e.matches);
        if (e.matches) {
          document.documentElement.classList.add("dark");
        } else {
          document.documentElement.classList.remove("dark");
        }
      }
    };

    mediaQuery.addEventListener("change", handleSystemThemeChange);
    return () => {
      mediaQuery.removeEventListener("change", handleSystemThemeChange);
    };
  }, []);

  const toggleDark = () => {
    setIsDark((prev) => {
      const next = !prev;
      if (next) {
        document.documentElement.classList.add("dark");
        localStorage.setItem("timeline_theme", "dark");
      } else {
        document.documentElement.classList.remove("dark");
        localStorage.setItem("timeline_theme", "light");
      }
      return next;
    });
  };

  // Keyboard shortcut Ctrl+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchModalOpen(true);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Navigation handlers
  const handlePrevWeek = useCallback(() => {
    setCurrentDate((prev) => {
      const d = new Date(prev);
      d.setDate(d.getDate() - 7);
      return d;
    });
    setSelectedDate((prev) => {
      const d = new Date(prev);
      d.setDate(d.getDate() - 7);
      return d;
    });
  }, []);

  const handleNextWeek = useCallback(() => {
    setCurrentDate((prev) => {
      const d = new Date(prev);
      d.setDate(d.getDate() + 7);
      return d;
    });
    setSelectedDate((prev) => {
      const d = new Date(prev);
      d.setDate(d.getDate() + 7);
      return d;
    });
  }, []);

  const handlePrevMonth = useCallback(() => {
    setCurrentDate((prev) => {
      const d = new Date(prev);
      d.setMonth(d.getMonth() - 1);
      return d;
    });
  }, []);

  const handleNextMonth = useCallback(() => {
    setCurrentDate((prev) => {
      const d = new Date(prev);
      d.setMonth(d.getMonth() + 1);
      return d;
    });
  }, []);

  const handleHeaderPrev = useCallback(() => {
    if (viewMode === "month") {
      handlePrevMonth();
    } else {
      handlePrevWeek();
    }
  }, [viewMode, handlePrevMonth, handlePrevWeek]);

  const handleHeaderNext = useCallback(() => {
    if (viewMode === "month") {
      handleNextMonth();
    } else {
      handleNextWeek();
    }
  }, [viewMode, handleNextMonth, handleNextWeek]);

  const handlePrevDay = useCallback(() => {
    setSelectedDate((prev) => {
      const d = new Date(prev);
      d.setDate(d.getDate() - 1);
      setCurrentDate(d);
      return d;
    });
  }, []);

  const handleNextDay = useCallback(() => {
    setSelectedDate((prev) => {
      const d = new Date(prev);
      d.setDate(d.getDate() + 1);
      setCurrentDate(d);
      return d;
    });
  }, []);

  const handleToday = useCallback(() => {
    const now = new Date();
    setCurrentDate(now);
    setSelectedDate(now);
  }, []);

  // Booking actions
  const handleSlotClickEmpty = (dateStr: string, slotKey: SlotKey) => {
    setBookingModalState({
      isOpen: true,
      dateStr,
      slotKey,
    });
  };

  const handleSlotClickBooked = (
    dateStr: string,
    slotKey: SlotKey,
    slotData: SlotData
  ) => {
    setDetailModalState({
      isOpen: true,
      dateStr,
      slotKey,
      slotData,
    });
  };

  const handleSaveNewBooking = (
    dateStr: string,
    slotKey: SlotKey,
    data: SlotData
  ) => {
    commitBookings(updateSlotBooking(bookings, dateStr, slotKey, data));
  };

  const handleUpdateBooking = (
    dateStr: string,
    slotKey: SlotKey,
    updatedData: SlotData
  ) => {
    commitBookings(updateSlotBooking(bookings, dateStr, slotKey, updatedData));
    // Keep the open detail sheet in sync (e.g. show a newly uploaded photo).
    setDetailModalState((prev) =>
      prev.isOpen && prev.dateStr === dateStr && prev.slotKey === slotKey
        ? { ...prev, slotData: updatedData }
        : prev
    );
  };

  // The trash icon on a card sits next to other buttons and is easy to hit
  // by accident, so ask before freeing the slot.
  const handleQuickDelete = (dateStr: string, slotKey: SlotKey) => {
    const slot = bookings[dateStr]?.slots[slotKey];
    const [y, m, d] = dateStr.split("-");
    const who = slot?.clientName ? ` của ${slot.clientName}` : "";
    if (window.confirm(`Hủy lịch hẹn${who} (ca ${slotKey}, ngày ${d}/${m}/${y})?`)) {
      handleDeleteBooking(dateStr, slotKey);
    }
  };

  const handleDeleteBooking = (dateStr: string, slotKey: SlotKey) => {
    commitBookings(clearSlotBooking(bookings, dateStr, slotKey));
  };

  const handleMoveConfirm = (
    fromDateStr: string,
    fromSlotKey: SlotKey,
    toDateStr: string,
    toSlotKey: SlotKey
  ) => {
    commitBookings(
      moveSlotBooking(bookings, fromDateStr, fromSlotKey, toDateStr, toSlotKey)
    );
  };

  const handleResetData = () => {
    if (
      window.confirm(
        "Bạn có chắc muốn khôi phục lại dữ liệu mẫu? Các lịch hẹn hiện tại sẽ được thay thế."
      )
    ) {
      commitBookings(getSampleBookings());
    }
  };

  const handleSelectFromSearch = (
    dateStr: string,
    slotKey: SlotKey,
    slotData: SlotData
  ) => {
    const [y, m, d] = dateStr.split("-").map(Number);
    const target = new Date(y, m - 1, d);
    setCurrentDate(target);
    setSelectedDate(target);
    setViewMode("day");

    setDetailModalState({
      isOpen: true,
      dateStr,
      slotKey,
      slotData,
    });
  };

  return (
    <div className="min-h-screen bg-neutral-100 dark:bg-black py-0 sm:py-6 flex justify-center font-sans antialiased">
      {/* Mobile App Canvas (iPhone/Android Frame) */}
      <div className="w-full max-w-md min-h-screen sm:min-h-[840px] sm:max-h-[920px] bg-white dark:bg-neutral-950 flex flex-col shadow-2xl sm:rounded-[36px] sm:border border-neutral-200/80 dark:border-neutral-800/80 overflow-hidden relative">
        {/* Top Header */}
        <Header
          currentDate={currentDate}
          viewMode={viewMode}
          isDark={isDark}
          onPrev={handleHeaderPrev}
          onNext={handleHeaderNext}
          onToday={handleToday}
          onToggleView={setViewMode}
          onToggleDark={toggleDark}
          onOpenSearch={() => setSearchModalOpen(true)}
          onOpenExportImport={() => setExportModalOpen(true)}
          onResetData={handleResetData}
        />

        {/* Scrollable Main Area */}
        <main className="flex-1 overflow-y-auto px-3.5 py-3 space-y-3 pb-8">
          {saveFailed && (
            <div
              role="alert"
              className="rounded-2xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/40 px-3.5 py-2.5 text-xs text-red-700 dark:text-red-300"
            >
              <p className="font-semibold">Không lưu được thay đổi gần nhất</p>
              <p className="mt-0.5 leading-relaxed">
                Bộ nhớ trình duyệt đã đầy (thường do ảnh mẫu). Hãy xoá bớt ảnh ở
                các lịch cũ, hoặc xuất dữ liệu ra file để sao lưu trước khi tải
                lại trang.
              </p>
            </div>
          )}
          {/* Week Strip Bar (Available in Day and Week views) */}
          {viewMode !== "month" && (
            <MobileWeekStrip
              currentDate={currentDate}
              selectedDate={selectedDate}
              todayDate={todayDate}
              bookings={bookings}
              onSelectDate={(d) => {
                setSelectedDate(d);
                setViewMode("day");
              }}
              onPrevWeek={handlePrevWeek}
              onNextWeek={handleNextWeek}
              onToday={handleToday}
            />
          )}

          {/* Stats Overview */}
          <StatsBanner currentDate={currentDate} bookings={bookings} />

          {/* View Content */}
          {viewMode === "day" ? (
            <MobileDayView
              date={selectedDate}
              todayDate={todayDate}
              bookings={bookings}
              onPrevDay={handlePrevDay}
              onNextDay={handleNextDay}
              onSlotClickEmpty={handleSlotClickEmpty}
              onSlotClickBooked={handleSlotClickBooked}
              onQuickDelete={handleQuickDelete}
            />
          ) : viewMode === "week" ? (
            <MobileWeekStream
              currentDate={currentDate}
              todayDate={todayDate}
              bookings={bookings}
              onSlotClickEmpty={handleSlotClickEmpty}
              onSlotClickBooked={handleSlotClickBooked}
              onSelectDayFocus={(d) => {
                setSelectedDate(d);
                setViewMode("day");
              }}
            />
          ) : (
            <MonthlyBoard
              currentDate={currentDate}
              bookings={bookings}
              todayDate={todayDate}
              onPrevMonth={handlePrevMonth}
              onNextMonth={handleNextMonth}
              onSlotClickEmpty={handleSlotClickEmpty}
              onSlotClickBooked={handleSlotClickBooked}
            />
          )}
        </main>

        {/* Mobile Modals (Bottom Sheets) */}
        {bookingModalState.isOpen && (
          <BookingModal
            isOpen={bookingModalState.isOpen}
            dateStr={bookingModalState.dateStr}
            slotKey={bookingModalState.slotKey}
            onClose={() =>
              setBookingModalState({ isOpen: false, dateStr: "", slotKey: null })
            }
            onSave={handleSaveNewBooking}
          />
        )}

        {detailModalState.isOpen && (
          <SlotDetailModal
            isOpen={detailModalState.isOpen}
            dateStr={detailModalState.dateStr}
            slotKey={detailModalState.slotKey}
            slotData={detailModalState.slotData}
            onClose={() =>
              setDetailModalState({
                isOpen: false,
                dateStr: "",
                slotKey: null,
                slotData: null,
              })
            }
            onUpdate={handleUpdateBooking}
            onDelete={handleDeleteBooking}
            onMoveRequest={(dateStr, slotKey) => {
              setDetailModalState({
                isOpen: false,
                dateStr: "",
                slotKey: null,
                slotData: null,
              });
              setMoveModalState({
                isOpen: true,
                fromDateStr: dateStr,
                fromSlotKey: slotKey,
              });
            }}
          />
        )}

        {moveModalState.isOpen && (
          <MoveSlotModal
            isOpen={moveModalState.isOpen}
            fromDateStr={moveModalState.fromDateStr}
            fromSlotKey={moveModalState.fromSlotKey}
            bookings={bookings}
            onClose={() =>
              setMoveModalState({ isOpen: false, fromDateStr: "", fromSlotKey: null })
            }
            onMoveConfirm={handleMoveConfirm}
          />
        )}

        {searchModalOpen && (
          <QuickSearchModal
            isOpen={searchModalOpen}
            bookings={bookings}
            onClose={() => setSearchModalOpen(false)}
            onSelectBooking={handleSelectFromSearch}
          />
        )}

        {exportModalOpen && (
          <ExportImportModal
            isOpen={exportModalOpen}
            bookings={bookings}
            onClose={() => setExportModalOpen(false)}
            onImportSuccess={commitBookings}
          />
        )}
      </div>
    </div>
  );
}
