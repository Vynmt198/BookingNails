"use client";

import React from "react";
import { Plus, ExternalLink, Image as ImageIcon } from "lucide-react";
import { BookingsMap, SlotKey, SlotData } from "@/types/booking";
import { FIXED_SLOTS } from "@/lib/constants";
import {
  getDaysOfWeek,
  toDateString,
  getDayOfWeekNameVN,
  formatDayMonth,
  getDayOccupancy,
  isSameDay,
} from "@/lib/date-utils";

interface MobileWeekStreamProps {
  currentDate: Date;
  todayDate: Date;
  bookings: BookingsMap;
  onSlotClickEmpty: (dateStr: string, slotKey: SlotKey) => void;
  onSlotClickBooked: (
    dateStr: string,
    slotKey: SlotKey,
    slotData: SlotData
  ) => void;
  onQuickDelete: (dateStr: string, slotKey: SlotKey) => void;
  onSelectDayFocus?: (date: Date) => void;
}

// ONLY 3 slot colors are allowed in the entire app: 9h (Rose), 12h (Amber), 15h (Emerald)
const SLOT_STYLES: Record<
  SlotKey,
  {
    cardBg: string;
    badgeBg: string;
  }
> = {
  "9h": {
    cardBg:
      "border-l-4 border-l-rose-500 bg-rose-50/50 hover:bg-rose-50/80 dark:bg-rose-950/20 dark:hover:bg-rose-950/30 border-neutral-200/80 dark:border-neutral-800",
    badgeBg: "bg-rose-500 text-white shadow-2xs font-bold",
  },
  "12h": {
    cardBg:
      "border-l-4 border-l-amber-400 bg-amber-50/50 hover:bg-amber-50/80 dark:bg-amber-950/20 dark:hover:bg-amber-950/30 border-neutral-200/80 dark:border-neutral-800",
    badgeBg: "bg-amber-400 text-amber-950 font-extrabold shadow-2xs",
  },
  "15h": {
    cardBg:
      "border-l-4 border-l-emerald-500 bg-emerald-50/50 hover:bg-emerald-50/80 dark:bg-emerald-950/20 dark:hover:bg-emerald-950/30 border-neutral-200/80 dark:border-neutral-800",
    badgeBg: "bg-emerald-500 text-white shadow-2xs font-bold",
  },
};

export function MobileWeekStream({
  currentDate,
  todayDate,
  bookings,
  onSlotClickEmpty,
  onSlotClickBooked,
  onQuickDelete,
  onSelectDayFocus,
}: MobileWeekStreamProps) {
  const days = getDaysOfWeek(currentDate);

  return (
    <div className="space-y-3.5">
      {days.map((day) => {
        const dateStr = toDateString(day);
        const dayBooking = bookings[dateStr];
        const occupancy = getDayOccupancy(dayBooking);
        const isToday = isSameDay(day, todayDate);
        const dayNameVN = getDayOfWeekNameVN(day);
        const formattedDM = formatDayMonth(day);

        return (
          <div
            key={dateStr}
            className={`rounded-2xl p-3.5 border transition-all ${
              isToday
                ? "bg-white dark:bg-neutral-900 border-neutral-900 dark:border-white ring-1 ring-neutral-900/10 dark:ring-white/10 shadow-xs"
                : "bg-white/95 dark:bg-neutral-900/90 border-neutral-200/80 dark:border-neutral-800 shadow-2xs"
            }`}
          >
            {/* Day Header */}
            <div className="flex items-center justify-between pb-2 mb-2 border-b border-neutral-100 dark:border-neutral-800">
              <div
                className="flex items-center gap-2 cursor-pointer"
                onClick={() => onSelectDayFocus?.(day)}
              >
                <div className="flex items-center gap-1.5">
                  <span className="text-sm font-bold text-neutral-900 dark:text-neutral-100">
                    {dayNameVN}
                  </span>
                  {isToday && (
                    <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 leading-none">
                      Hôm nay
                    </span>
                  )}
                </div>
                <span className="text-xs text-neutral-500 dark:text-neutral-400 font-medium">
                  {formattedDM}
                </span>
              </div>

              {/* Occupancy badge */}
              <div className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-neutral-100 dark:bg-neutral-800 text-neutral-700 dark:text-neutral-300 border border-neutral-200 dark:border-neutral-700">
                {occupancy.badgeText}
              </div>
            </div>

            {/* 3 Slots */}
            <div className="space-y-2">
              {FIXED_SLOTS.map((slotConfig) => {
                const slotData: SlotData | undefined =
                  dayBooking?.slots?.[slotConfig.id];
                const isBooked = Boolean(slotData?.isBooked);
                const style = SLOT_STYLES[slotConfig.id];

                if (isBooked && slotData) {
                  return (
                    <div
                      key={slotConfig.id}
                      onClick={() =>
                        onSlotClickBooked(dateStr, slotConfig.id, slotData)
                      }
                      className={`p-3 rounded-xl border text-neutral-900 dark:text-neutral-100 flex items-center justify-between gap-2.5 cursor-pointer active:scale-[0.99] transition shadow-2xs ${style.cardBg}`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 mb-1 flex-wrap">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] ${style.badgeBg}`}
                          >
                            {slotConfig.shortTime} • {slotConfig.title}
                          </span>

                          {slotData.tag && (
                            <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-neutral-100 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200 border border-neutral-200 dark:border-neutral-700">
                              {slotData.tag}
                            </span>
                          )}
                        </div>

                        <div className="text-xs sm:text-sm font-bold text-neutral-900 dark:text-neutral-100 truncate">
                          {slotData.clientName}
                        </div>

                        {slotData.note && (
                          <div className="text-[11px] text-neutral-500 dark:text-neutral-400 truncate mt-0.5">
                            {slotData.note}
                          </div>
                        )}
                      </div>

                      {/* Nail sample photo indicator/thumbnail if present */}
                      {slotData.imageUrl && (
                        <div className="relative w-11 h-11 rounded-lg overflow-hidden shrink-0 border border-neutral-200 dark:border-neutral-700 shadow-2xs">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={slotData.imageUrl}
                            alt="Mẫu"
                            className="w-full h-full object-cover"
                          />
                        </div>
                      )}

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSlotClickBooked(dateStr, slotConfig.id, slotData);
                          }}
                          className="p-1.5 rounded-lg bg-white/80 dark:bg-neutral-800 text-neutral-500 hover:text-neutral-800 dark:text-neutral-400 dark:hover:text-neutral-100 dark:hover:bg-neutral-700 shadow-2xs border border-neutral-200/60 dark:border-neutral-700 transition"
                          title="Xem chi tiết"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                }

                return (
                  <button
                    key={slotConfig.id}
                    type="button"
                    onClick={() => onSlotClickEmpty(dateStr, slotConfig.id)}
                    className="w-full text-left p-2.5 rounded-xl border border-dashed border-neutral-200 dark:border-neutral-800 bg-white/40 dark:bg-neutral-900/30 hover:bg-white dark:hover:bg-neutral-800/60 hover:border-neutral-400 dark:hover:border-neutral-600 text-xs flex items-center justify-between cursor-pointer transition group"
                  >
                    <span className="text-neutral-500 dark:text-neutral-400 font-medium">
                      {slotConfig.shortTime} • {slotConfig.title}
                    </span>
                    <span className="text-neutral-600 dark:text-neutral-400 group-hover:text-neutral-900 dark:group-hover:text-white font-semibold flex items-center gap-1">
                      <Plus className="w-3 h-3" />
                      <span>+ Trống</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
