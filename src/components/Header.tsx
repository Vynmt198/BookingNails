"use client";

import React from "react";
import {
  CalendarDays,
  Sun,
  Moon,
  Search,
  Download,
  RotateCcw,
  Calendar,
  CalendarRange,
  LayoutGrid,
} from "lucide-react";
import { ViewMode } from "@/types/booking";

interface HeaderProps {
  currentDate: Date;
  viewMode: ViewMode;
  isDark: boolean;
  onPrev: () => void;
  onNext: () => void;
  onToday: () => void;
  onToggleView: (mode: ViewMode) => void;
  onToggleDark: () => void;
  onOpenSearch: () => void;
  onOpenExportImport: () => void;
  onResetData: () => void;
}

export function Header({
  viewMode,
  isDark,
  onToggleView,
  onToggleDark,
  onOpenSearch,
  onOpenExportImport,
  onResetData,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-neutral-200/80 dark:border-neutral-800/80 bg-white/95 dark:bg-neutral-950/95 backdrop-blur-md transition-colors safe-top">
      <div className="max-w-md mx-auto px-3.5 py-2.5">
        <div className="flex items-center justify-between gap-2">
          {/* Brand */}
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 flex items-center justify-center shadow-xs shrink-0">
              <CalendarDays className="w-4 h-4 text-neutral-200 dark:text-neutral-800" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h1 className="text-sm font-bold tracking-tight text-neutral-900 dark:text-neutral-100 truncate">
                  Timeline
                </h1>
                <span className="inline-flex items-center px-1.5 py-0.2 rounded-md text-[9px] font-bold bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 border border-neutral-200/80 dark:border-neutral-700/80">
                  3 Slots
                </span>
              </div>
              <p className="text-[10px] text-neutral-400 dark:text-neutral-500 truncate leading-none mt-0.5">
                Lịch hẹn cá nhân
              </p>
            </div>
          </div>

          {/* Right Action Icons */}
          <div className="flex items-center gap-1 shrink-0">
            <button
              onClick={onOpenSearch}
              className="w-8 h-8 rounded-full flex items-center justify-center text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200 active:bg-neutral-100 dark:active:bg-neutral-800 transition cursor-pointer"
              title="Tìm kiếm"
            >
              <Search className="w-4 h-4" />
            </button>

            <button
              onClick={onOpenExportImport}
              className="w-8 h-8 rounded-full flex items-center justify-center text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200 active:bg-neutral-100 dark:active:bg-neutral-800 transition cursor-pointer"
              title="Sao lưu JSON"
            >
              <Download className="w-4 h-4" />
            </button>

            <button
              onClick={onResetData}
              className="w-8 h-8 rounded-full flex items-center justify-center text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-300 active:bg-neutral-100 dark:active:bg-neutral-800 transition cursor-pointer"
              title="Khôi phục dữ liệu mẫu"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={onToggleDark}
              className="w-8 h-8 rounded-full flex items-center justify-center transition-all duration-200 cursor-pointer text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:text-white dark:hover:bg-neutral-800 active:scale-95"
              title={isDark ? "Chuyển sang giao diện Sáng" : "Chuyển sang giao diện Tối"}
              aria-label={isDark ? "Chuyển sang giao diện Sáng" : "Chuyển sang giao diện Tối"}
            >
              {isDark ? (
                <Sun className="w-4 h-4 text-neutral-200 transition-transform duration-300 rotate-0 hover:rotate-45" />
              ) : (
                <Moon className="w-4 h-4 text-neutral-700 transition-transform duration-300 -rotate-12 hover:rotate-0" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile View Switcher (Segmented Control) */}
        <div className="mt-2.5 p-0.5 bg-neutral-100 dark:bg-neutral-900 rounded-xl grid grid-cols-3 gap-1 w-full border border-neutral-200/60 dark:border-neutral-800/60">
          <button
            type="button"
            id="tab-view-day"
            aria-label="Chế độ xem theo ngày"
            onClick={() => onToggleView("day")}
            className={`flex items-center justify-center gap-1.5 py-1.5 px-1 rounded-lg text-[11px] sm:text-xs font-semibold transition cursor-pointer active:scale-98 select-none ${
              viewMode === "day"
                ? "bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 shadow-2xs font-bold"
                : "text-neutral-500 dark:text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-300"
            }`}
          >
            <Calendar className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Theo Ngày</span>
          </button>

          <button
            type="button"
            id="tab-view-week"
            aria-label="Chế độ xem cả tuần"
            onClick={() => onToggleView("week")}
            className={`flex items-center justify-center gap-1.5 py-1.5 px-1 rounded-lg text-[11px] sm:text-xs font-semibold transition cursor-pointer active:scale-98 select-none ${
              viewMode === "week"
                ? "bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 shadow-2xs font-bold"
                : "text-neutral-500 dark:text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-300"
            }`}
          >
            <CalendarRange className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Cả Tuần</span>
          </button>

          <button
            type="button"
            id="tab-view-month"
            aria-label="Chế độ xem tháng"
            onClick={() => onToggleView("month")}
            className={`flex items-center justify-center gap-1.5 py-1.5 px-1 rounded-lg text-[11px] sm:text-xs font-semibold transition cursor-pointer active:scale-98 select-none ${
              viewMode === "month"
                ? "bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 shadow-2xs font-bold"
                : "text-neutral-500 dark:text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-300"
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Tháng</span>
          </button>
        </div>
      </div>
    </header>
  );
}
