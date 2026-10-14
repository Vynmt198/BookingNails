"use client";

import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { BookingsMap } from "@/types/booking";
import {
  getDaysOfWeek,
  toDateString,
  getShortDayOfWeekVN,
  isSameDay,
  formatMonthYearVN,
} from "@/lib/date-utils";

interface MobileWeekStripProps {
  currentDate: Date;
  selectedDate: Date;
  todayDate: Date;
  bookings: BookingsMap;
  onSelectDate: (date: Date) => void;
  onPrevWeek: () => void;
  onNextWeek: () => void;
  onToday: () => void;
}

export function MobileWeekStrip({
  currentDate,
  selectedDate,
  todayDate,
  bookings,
  onSelectDate,
  onPrevWeek,
  onNextWeek,
  onToday,
}: MobileWeekStripProps) {
  const days = getDaysOfWeek(currentDate);
  const monthYearLabel = formatMonthYearVN(currentDate);

  return (
    <div className="bg-white/95 dark:bg-neutral-900/95 backdrop-blur-md rounded-2xl border border-neutral-200/80 dark:border-neutral-800 p-2.5 shadow-xs">
      {/* Week Header with Month & Navigation */}
      <div className="flex items-center justify-between px-1 mb-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-neutral-900 dark:text-neutral-100 uppercase tracking-wider">
            {monthYearLabel}
          </span>
          <button
            onClick={onToday}
            className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-neutral-100 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200 border border-neutral-200 dark:border-neutral-700 active:scale-95 transition cursor-pointer"
          >
            Hôm nay
          </button>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={onPrevWeek}
            className="w-7 h-7 rounded-lg flex items-center justify-center text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200 active:bg-neutral-100 dark:active:bg-neutral-800 transition cursor-pointer"
            aria-label="Tuần trước"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={onNextWeek}
            className="w-7 h-7 rounded-lg flex items-center justify-center text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200 active:bg-neutral-100 dark:active:bg-neutral-800 transition cursor-pointer"
            aria-label="Tuần sau"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 7-Day Horizontal Bar */}
      <div className="grid grid-cols-7 gap-1">
        {days.map((day) => {
          const dateStr = toDateString(day);
          const dayBooking = bookings[dateStr];
          const isSelected = isSameDay(day, selectedDate);
          const isToday = isSameDay(day, todayDate);
          const shortName = getShortDayOfWeekVN(day);
          const dayNum = day.getDate();

          const slot9hBooked = Boolean(dayBooking?.slots?.["9h"]?.isBooked);
          const slot12hBooked = Boolean(dayBooking?.slots?.["12h"]?.isBooked);
          const slot15hBooked = Boolean(dayBooking?.slots?.["15h"]?.isBooked);

          return (
            <button
              key={dateStr}
              type="button"
              onClick={() => onSelectDate(day)}
              className={`flex flex-col items-center py-2 px-1 rounded-xl transition-all duration-150 cursor-pointer relative ${
                isSelected
                  ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 shadow-md scale-102"
                  : isToday
                  ? "bg-neutral-100 dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 ring-1 ring-neutral-300 dark:ring-neutral-700"
                  : "hover:bg-neutral-100 dark:hover:bg-neutral-800/60 text-neutral-600 dark:text-neutral-300"
              }`}
            >
              {/* Day Name (T2, T3...) */}
              <span
                className={`text-[10px] font-medium leading-none mb-1 ${
                  isSelected
                    ? "text-neutral-300 dark:text-neutral-600"
                    : "text-neutral-400 dark:text-neutral-500"
                }`}
              >
                {shortName}
              </span>

              {/* Day Number */}
              <span
                className={`text-sm font-bold leading-none ${
                  isSelected
                    ? "text-white dark:text-neutral-900"
                    : isToday
                    ? "font-extrabold text-neutral-900 dark:text-white"
                    : "text-neutral-800 dark:text-neutral-200"
                }`}
              >
                {dayNum}
              </span>

              {/* Mini Occupancy Dots using the ONLY 3 slot colors */}
              <div className="flex items-center gap-1 mt-1.5 h-1.5">
                {slot9hBooked ? (
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500" title="Ca 9h đã đặt" />
                ) : (
                  <span className={`w-1 h-1 rounded-full ${isSelected ? "bg-white/30 dark:bg-black/30" : "bg-neutral-200 dark:bg-neutral-700"}`} />
                )}
                {slot12hBooked ? (
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400" title="Ca 12h đã đặt" />
                ) : (
                  <span className={`w-1 h-1 rounded-full ${isSelected ? "bg-white/30 dark:bg-black/30" : "bg-neutral-200 dark:bg-neutral-700"}`} />
                )}
                {slot15hBooked ? (
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" title="Ca 15h đã đặt" />
                ) : (
                  <span className={`w-1 h-1 rounded-full ${isSelected ? "bg-white/30 dark:bg-black/30" : "bg-neutral-200 dark:bg-neutral-700"}`} />
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
