"use client";

import React from "react";
import { Plus, Clock, FileText, Phone, Trash2, ExternalLink } from "lucide-react";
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

interface WeeklyBoardProps {
  currentDate: Date;
  bookings: BookingsMap;
  todayDate: Date;
  onSlotClickEmpty: (dateStr: string, slotKey: SlotKey) => void;
  onSlotClickBooked: (
    dateStr: string,
    slotKey: SlotKey,
    slotData: SlotData
  ) => void;
  onQuickDelete: (dateStr: string, slotKey: SlotKey) => void;
}

// 9h (Đỏ), 12h (Vàng), 15h (Xanh lá)
const SLOT_STYLES: Record<
  SlotKey,
  {
    cardBg: string;
    badgeBg: string;
  }
> = {
  "9h": {
    cardBg:
      "border-l-4 border-l-rose-500 bg-rose-50/50 hover:bg-rose-50/90 dark:bg-rose-950/20 dark:hover:bg-rose-950/40 border-rose-200/80 dark:border-rose-900/60",
    badgeBg: "bg-rose-500 text-white font-bold shadow-2xs",
  },
  "12h": {
    cardBg:
      "border-l-4 border-l-amber-400 bg-amber-50/50 hover:bg-amber-50/90 dark:bg-amber-950/20 dark:hover:bg-amber-950/40 border-amber-200/80 dark:border-amber-900/60",
    badgeBg: "bg-amber-400 text-amber-950 font-extrabold shadow-2xs",
  },
  "15h": {
    cardBg:
      "border-l-4 border-l-emerald-500 bg-emerald-50/50 hover:bg-emerald-50/90 dark:bg-emerald-950/20 dark:hover:bg-emerald-950/40 border-emerald-200/80 dark:border-emerald-900/60",
    badgeBg: "bg-emerald-500 text-white font-bold shadow-2xs",
  },
};

export function WeeklyBoard({
  currentDate,
  bookings,
  todayDate,
  onSlotClickEmpty,
  onSlotClickBooked,
  onQuickDelete,
}: WeeklyBoardProps) {
  const days = getDaysOfWeek(currentDate);

  return (
    <div className="w-full space-y-3">

      {/* 7 columns grid (Monday to Sunday) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-7 gap-3 sm:gap-3.5">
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
              className={`flex flex-col rounded-2xl p-3 sm:p-3.5 transition-all duration-200 border ${
                isToday
                  ? "bg-sky-50/40 dark:bg-sky-950/20 border-sky-300/80 dark:border-sky-800 ring-2 ring-sky-500/10 shadow-sm"
                  : "bg-white/90 dark:bg-slate-900/80 border-slate-200/80 dark:border-slate-800/80 shadow-2xs hover:shadow-xs"
              }`}
            >
              {/* Day Card Header */}
              <div className="flex items-start justify-between gap-1.5 pb-2.5 mb-2.5 border-b border-slate-100 dark:border-slate-800/80">
                <div>
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`text-xs sm:text-sm font-semibold tracking-tight ${
                        isToday
                          ? "text-sky-600 dark:text-sky-400 font-bold"
                          : "text-slate-800 dark:text-slate-100"
                      }`}
                    >
                      {dayNameVN}
                    </span>
                    {isToday && (
                      <span className="px-1.5 py-0.5 rounded-md text-[10px] font-semibold bg-sky-500 text-white leading-none">
                        Hôm nay
                      </span>
                    )}
                  </div>
                  <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
                    {formattedDM}
                  </span>
                </div>

                {/* Occupancy Badge */}
                <div
                  className={`px-2 py-0.5 rounded-full text-[10px] sm:text-[11px] font-bold shrink-0 ${
                    occupancy.badgeType === "available"
                      ? "text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200/70 dark:border-emerald-800/70"
                      : occupancy.badgeType === "full"
                      ? "text-amber-800 dark:text-amber-300 bg-amber-100 dark:bg-amber-950/60 border border-amber-300"
                      : "text-sky-700 dark:text-sky-300 bg-sky-50 dark:bg-sky-950/50 border border-sky-200/70 dark:border-sky-800/70"
                  }`}
                >
                  {occupancy.badgeText}
                </div>
              </div>

              {/* 3 Fixed Slots: 09:00, 12:00, 15:00 */}
              <div className="flex flex-col gap-2.5 flex-1">
                {FIXED_SLOTS.map((slotConfig) => {
                  const slotData: SlotData | undefined =
                    dayBooking?.slots?.[slotConfig.id];
                  const isBooked = Boolean(slotData?.isBooked);
                  const style = SLOT_STYLES[slotConfig.id];

                  if (isBooked && slotData) {
                    /* TRẠNG THÁI: ĐÃ BOOK CÓ KHUNG MÀU TƯƠNG TỰ MONTHLY */
                    return (
                      <div
                        key={slotConfig.id}
                        onClick={() =>
                          onSlotClickBooked(dateStr, slotConfig.id, slotData)
                        }
                        className={`group relative flex flex-col justify-between p-3 rounded-xl border text-slate-900 dark:text-slate-100 booked-slot-card cursor-pointer shadow-2xs transition-all ${style.cardBg}`}
                      >
                        {/* Slot Time & Tag Ribbon */}
                        <div className="flex items-center justify-between text-[11px] mb-1.5 flex-wrap gap-1">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[9px] ${style.badgeBg}`}
                          >
                            {slotConfig.shortTime} • {slotConfig.title}
                          </span>

                          {slotData.tag && (
                            <span
                              className={`px-1.5 py-0.2 rounded text-[9px] font-bold border ${
                                slotData.tag === "Tay"
                                  ? "bg-rose-50 dark:bg-rose-950/60 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800"
                                  : slotData.tag === "Chân"
                                  ? "bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800"
                                  : "bg-violet-50 dark:bg-violet-950/60 text-violet-700 dark:text-violet-300 border-violet-200 dark:border-violet-800"
                              }`}
                            >
                              {slotData.tag}
                            </span>
                          )}
                        </div>

                        {/* Client Name */}
                        <div className="font-bold text-xs sm:text-sm text-slate-900 dark:text-slate-50 truncate leading-snug">
                          {slotData.clientName}
                        </div>

                        {/* Note Snippet */}
                        {slotData.note ? (
                          <div className="flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400 truncate mt-1">
                            <FileText className="w-3 h-3 text-slate-400 shrink-0" />
                            <span className="truncate">{slotData.note}</span>
                          </div>
                        ) : slotData.contact ? (
                          <div className="flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400 truncate mt-1">
                            <Phone className="w-3 h-3 text-slate-400 shrink-0" />
                            <span className="truncate">{slotData.contact}</span>
                          </div>
                        ) : null}

                        {/* Hover Quick Actions */}
                        <div className="absolute top-2 right-2 hidden group-hover:flex items-center gap-1 bg-white/90 dark:bg-slate-900/90 p-0.5 rounded-lg shadow-xs border border-slate-200 dark:border-slate-700">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onSlotClickBooked(dateStr, slotConfig.id, slotData);
                            }}
                            className="p-1 rounded text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 cursor-pointer"
                            title="Xem chi tiết"
                          >
                            <ExternalLink className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onQuickDelete(dateStr, slotConfig.id);
                            }}
                            className="p-1 rounded text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 cursor-pointer"
                            title="Hủy slot"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    );
                  }

                  /* TRẠNG THÁI: TRỐNG */
                  return (
                    <div
                      key={slotConfig.id}
                      onClick={() => onSlotClickEmpty(dateStr, slotConfig.id)}
                      className="group flex flex-col justify-center items-center p-3 rounded-xl border border-dashed border-slate-300 dark:border-slate-750 bg-white/40 hover:bg-white dark:bg-slate-900/30 dark:hover:bg-slate-800/60 empty-slot-card cursor-pointer hover:border-sky-400 dark:hover:border-sky-500 hover:shadow-2xs"
                    >
                      <div className="flex items-center gap-1 text-[11px] font-medium text-slate-400 dark:text-slate-500 group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors">
                        <Clock className="w-3 h-3" />
                        <span>{slotConfig.shortTime}</span>
                        <span>•</span>
                        <span>{slotConfig.title}</span>
                      </div>

                      <div className="flex items-center gap-1 mt-1 text-xs font-semibold text-slate-400 group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors">
                        <Plus className="w-3.5 h-3.5 transition-transform group-hover:scale-110" />
                        <span>+ Trống</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
