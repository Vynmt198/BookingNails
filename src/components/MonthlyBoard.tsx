"use client";

import React, { useState } from "react";
import { BookingsMap, SlotKey, SlotData } from "@/types/booking";
import { FIXED_SLOTS } from "@/lib/constants";
import {
  getDaysInMonthGrid,
  toDateString,
  getDayOccupancy,
  isSameDay,
  getDayOfWeekNameVN,
  formatDayMonth,
  formatMonthYearVN,
} from "@/lib/date-utils";
import {
  Plus,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  Image as ImageIcon,
} from "lucide-react";

interface MonthlyBoardProps {
  currentDate: Date;
  bookings: BookingsMap;
  todayDate: Date;
  onPrevMonth?: () => void;
  onNextMonth?: () => void;
  onSlotClickEmpty: (dateStr: string, slotKey: SlotKey) => void;
  onSlotClickBooked: (
    dateStr: string,
    slotKey: SlotKey,
    slotData: SlotData
  ) => void;
}

// ONLY 3 slot colors allowed in the app: 9h (Rose), 12h (Amber), 15h (Emerald)
const SLOT_ACCENTS: Record<
  SlotKey,
  {
    badgeBg: string;
    label: string;
  }
> = {
  "9h": {
    badgeBg:
      "bg-rose-500 hover:bg-rose-600 dark:bg-rose-600 dark:hover:bg-rose-500 text-white font-bold shadow-xs",
    label: "Sáng",
  },
  "12h": {
    badgeBg:
      "bg-amber-400 hover:bg-amber-500 dark:bg-amber-400 dark:hover:bg-amber-300 text-amber-950 font-extrabold shadow-xs",
    label: "Trưa",
  },
  "15h": {
    badgeBg:
      "bg-emerald-500 hover:bg-emerald-600 dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white font-bold shadow-xs",
    label: "Chiều",
  },
};

export function MonthlyBoard({
  currentDate,
  bookings,
  todayDate,
  onPrevMonth,
  onNextMonth,
  onSlotClickEmpty,
  onSlotClickBooked,
}: MonthlyBoardProps) {
  const [activeDate, setActiveDate] = useState<Date>(currentDate);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();
  const daysGrid = getDaysInMonthGrid(year, month);
  const weekDayHeaders = ["T2", "T3", "T4", "T5", "T6", "CN"]; // Monday to Sunday

  // Selected date data for the detail preview card below
  const activeDateStr = toDateString(activeDate);
  const activeDayBooking = bookings[activeDateStr];
  const activeOccupancy = getDayOccupancy(activeDayBooking);

  return (
    <div className="space-y-3.5">
      {/* Month Card */}
      <div className="bg-white dark:bg-neutral-900 rounded-3xl border border-neutral-200/90 dark:border-neutral-800 p-3 sm:p-4 shadow-sm">
        {/* Month Header with Navigation */}
        <div className="flex items-center justify-between pb-3 mb-2 border-b border-neutral-100 dark:border-neutral-800">
          <div>
            <h2 className="text-base font-bold text-neutral-900 dark:text-neutral-100 flex items-center gap-2">
              <span>{formatMonthYearVN(currentDate)}</span>
            </h2>
            <p className="text-[11px] text-neutral-400 dark:text-neutral-500">
              Chạm vào ngày để xem chi tiết 3 ca bên dưới
            </p>
          </div>

          {(onPrevMonth || onNextMonth) && (
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={onPrevMonth}
                className="w-7 h-7 rounded-lg flex items-center justify-center text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200 active:bg-neutral-100 dark:active:bg-neutral-800 cursor-pointer transition"
                title="Tháng trước"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onNextMonth}
                className="w-7 h-7 rounded-lg flex items-center justify-center text-neutral-500 hover:text-neutral-800 dark:hover:text-neutral-200 active:bg-neutral-100 dark:active:bg-neutral-800 cursor-pointer transition"
                title="Tháng sau"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Weekday headers */}
        <div className="grid grid-cols-7 gap-1 mb-1.5 text-center">
          {["T2", "T3", "T4", "T5", "T6", "T7", "CN"].map((h) => (
            <div
              key={h}
              className="text-[11px] font-bold py-0.5 text-neutral-400 dark:text-neutral-500"
            >
              {h}
            </div>
          ))}
        </div>

        {/* Days grid */}
        <div className="grid grid-cols-7 gap-1">
          {daysGrid.map(({ date, isCurrentMonth }) => {
            const dateStr = toDateString(date);
            const dayBooking = bookings[dateStr];
            const occupancy = getDayOccupancy(dayBooking);
            const isToday = isSameDay(date, todayDate);
            const isSelected = isSameDay(date, activeDate);

            return (
              <div
                key={dateStr}
                onClick={() => {
                  if (isCurrentMonth) setActiveDate(date);
                }}
                className={`min-h-[96px] p-1 rounded-xl border flex flex-col justify-between transition-all cursor-pointer relative ${
                  !isCurrentMonth
                    ? "opacity-25 bg-neutral-50/50 dark:bg-neutral-950/20 border-neutral-100 dark:border-neutral-900 pointer-events-none"
                    : isSelected
                    ? "bg-neutral-100/80 dark:bg-neutral-800/80 border-neutral-900 dark:border-white ring-1 ring-neutral-900/30 dark:ring-white/30 shadow-md scale-[1.02] z-10"
                    : isToday
                    ? "bg-neutral-50 dark:bg-neutral-850 border-neutral-400 dark:border-neutral-600"
                    : "bg-white dark:bg-neutral-900 border-neutral-200 dark:border-neutral-800 hover:border-neutral-400"
                }`}
              >
                {/* Day Header Inside Cell */}
                <div className="flex items-center justify-between">
                  <span
                    className={`text-[11px] font-bold ${
                      isToday
                        ? "w-4 h-4 rounded-full bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 flex items-center justify-center text-[10px]"
                        : isSelected
                        ? "text-neutral-900 dark:text-white"
                        : "text-neutral-800 dark:text-neutral-200"
                    }`}
                  >
                    {date.getDate()}
                  </span>

                  {/* Occupancy Indicator Badge */}
                  {isCurrentMonth && (
                    <span
                      className={`text-[8px] font-bold px-1 rounded-full ${
                        occupancy.bookedCount > 0
                          ? "bg-neutral-200 dark:bg-neutral-700 text-neutral-800 dark:text-neutral-200"
                          : "text-neutral-300 dark:text-neutral-600"
                      }`}
                    >
                      {occupancy.bookedCount > 0 ? `${occupancy.bookedCount}/3` : ""}
                    </span>
                  )}
                </div>

                {/* 3 Fixed Slots in Month View */}
                <div className="flex flex-col gap-1 mt-1 flex-1">
                  {FIXED_SLOTS.map((slot) => {
                    const slotData: SlotData | undefined =
                      dayBooking?.slots?.[slot.id];
                    const isBooked = Boolean(slotData?.isBooked);
                    const accent = SLOT_ACCENTS[slot.id];

                    if (isBooked && slotData) {
                      return (
                        <button
                          key={slot.id}
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSlotClickBooked(dateStr, slot.id, slotData);
                          }}
                          className={`w-full text-left p-1 rounded-md ${accent.badgeBg} text-[9px] truncate transition-all duration-150 active:scale-95 cursor-pointer flex items-center justify-between gap-0.5`}
                          title={`${slot.shortTime} • ${slotData.clientName}`}
                        >
                          <div className="flex items-center gap-0.5 truncate min-w-0">
                            <span className="font-extrabold shrink-0 text-[8px] opacity-90">
                              {slot.shortTime.replace(":00", "h")}
                            </span>
                            <span className="truncate font-bold">
                              {slotData.clientName}
                            </span>
                          </div>
                          {slotData.imageUrl && (
                            <ImageIcon className="w-2.5 h-2.5 opacity-90 shrink-0" />
                          )}
                        </button>
                      );
                    }

                    /* Trạng thái trống trong Month cell */
                    return (
                      <button
                        key={slot.id}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSlotClickEmpty(dateStr, slot.id);
                        }}
                        className="w-full text-left p-0.5 rounded border border-dashed border-neutral-200 dark:border-neutral-800 hover:border-neutral-400 dark:hover:border-neutral-600 hover:bg-neutral-100/50 dark:hover:bg-neutral-800 text-[8px] text-neutral-300 dark:text-neutral-600 hover:text-neutral-700 dark:hover:text-neutral-300 transition cursor-pointer flex items-center justify-between"
                        title={`Đặt ${slot.title} (${slot.shortTime})`}
                      >
                        <span>{slot.shortTime.replace(":00", "h")}</span>
                        <Plus className="w-2 h-2 opacity-60" />
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Selected Day Focus Detail Card */}
      <div className="p-4 rounded-3xl bg-white dark:bg-neutral-900 border border-neutral-200/90 dark:border-neutral-800 shadow-sm space-y-3">
        <div className="flex items-center justify-between pb-2 border-b border-neutral-100 dark:border-neutral-800">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 font-bold flex items-center justify-center text-xs">
              {activeDate.getDate()}
            </div>
            <div>
              <h3 className="text-sm font-bold text-neutral-900 dark:text-neutral-100">
                {getDayOfWeekNameVN(activeDate)}, {formatDayMonth(activeDate)}
              </h3>
              <p className="text-[11px] text-neutral-400">
                Lịch chi tiết 3 ca trong ngày
              </p>
            </div>
          </div>

          <div className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 border border-neutral-200 dark:border-neutral-700">
            {activeOccupancy.badgeText}
          </div>
        </div>

        {/* 3 Slots for Selected Date */}
        <div className="space-y-2">
          {FIXED_SLOTS.map((slot) => {
            const slotData: SlotData | undefined =
              activeDayBooking?.slots?.[slot.id];
            const isBooked = Boolean(slotData?.isBooked);

            if (isBooked && slotData) {
              return (
                <div
                  key={slot.id}
                  onClick={() =>
                    onSlotClickBooked(activeDateStr, slot.id, slotData)
                  }
                  className="p-3.5 rounded-2xl bg-neutral-50 dark:bg-neutral-800/80 border border-neutral-200 dark:border-neutral-700 flex items-center justify-between gap-3 cursor-pointer active:scale-[0.99] transition hover:shadow-xs"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 text-xs mb-1">
                      <span
                        className={`px-2.5 py-0.5 rounded-full font-bold text-[10px] ${
                          slot.id === "9h"
                            ? "bg-rose-500 text-white shadow-2xs"
                            : slot.id === "12h"
                            ? "bg-amber-400 text-amber-950 font-extrabold shadow-2xs"
                            : "bg-emerald-500 text-white shadow-2xs"
                        }`}
                      >
                        {slot.shortTime} • {slot.title}
                      </span>
                      {slotData.tag && (
                        <span className="px-1.5 py-0.2 rounded text-[10px] font-bold bg-neutral-100 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200 border border-neutral-200 dark:border-neutral-700">
                          {slotData.tag}
                        </span>
                      )}
                    </div>

                    <div className="text-sm font-bold text-neutral-900 dark:text-neutral-50 truncate">
                      {slotData.clientName}
                    </div>

                    {slotData.note && (
                      <div className="text-xs text-neutral-500 dark:text-neutral-400 truncate mt-0.5">
                        {slotData.note}
                      </div>
                    )}
                  </div>

                  {/* Thumbnail preview */}
                  {slotData.imageUrl && (
                    <div className="relative w-12 h-12 rounded-xl overflow-hidden shrink-0 border border-neutral-200 dark:border-neutral-700">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={slotData.imageUrl}
                        alt="Mẫu"
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSlotClickBooked(activeDateStr, slot.id, slotData);
                    }}
                    className="p-2 rounded-xl bg-white dark:bg-neutral-700 text-neutral-500 hover:text-neutral-800 dark:text-neutral-300 dark:hover:text-neutral-100 shadow-2xs border border-neutral-200/60 dark:border-neutral-600 cursor-pointer"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </button>
                </div>
              );
            }

            return (
              <button
                key={slot.id}
                type="button"
                onClick={() => onSlotClickEmpty(activeDateStr, slot.id)}
                className="w-full p-3 rounded-2xl border-2 border-dashed border-neutral-200 dark:border-neutral-800 bg-white/40 dark:bg-neutral-900/30 hover:border-neutral-400 dark:hover:border-neutral-600 hover:bg-neutral-100/50 dark:hover:bg-neutral-800/60 text-xs font-semibold flex items-center justify-between cursor-pointer transition text-neutral-500 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white"
              >
                <div className="flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-neutral-400" />
                  <span>
                    {slot.shortTime} • {slot.title} ({slot.timeLabel})
                  </span>
                </div>
                <span className="flex items-center gap-1 text-neutral-700 dark:text-neutral-300 font-bold">
                  <Plus className="w-3.5 h-3.5" />
                  <span>+ Đặt lịch (Trống)</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
