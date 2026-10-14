"use client";

import React from "react";
import { BookingsMap } from "@/types/booking";
import { getDaysOfWeek, toDateString } from "@/lib/date-utils";

interface StatsBannerProps {
  currentDate: Date;
  bookings: BookingsMap;
}

export function StatsBanner({ currentDate, bookings }: StatsBannerProps) {
  const days = getDaysOfWeek(currentDate);

  let bookedCount = 0;
  const totalSlots = 7 * 3; // 21 fixed slots per week

  days.forEach((day) => {
    const dStr = toDateString(day);
    const dayBooking = bookings[dStr];
    if (dayBooking?.slots) {
      if (dayBooking.slots["9h"]?.isBooked) bookedCount++;
      if (dayBooking.slots["12h"]?.isBooked) bookedCount++;
      if (dayBooking.slots["15h"]?.isBooked) bookedCount++;
    }
  });

  const availableCount = totalSlots - bookedCount;
  const percentage = Math.round((bookedCount / totalSlots) * 100);

  return (
    <div className="flex items-center justify-between px-3.5 py-2 rounded-xl bg-neutral-100/80 dark:bg-neutral-900/60 border border-neutral-200/80 dark:border-neutral-800 text-xs">
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1.5 font-medium text-neutral-600 dark:text-neutral-400">
          <span className="w-2 h-2 rounded-full bg-neutral-900 dark:bg-white" />
          <span>
            Đã book:{" "}
            <strong className="text-neutral-900 dark:text-neutral-100 font-bold">
              {bookedCount}
            </strong>
            /21
          </span>
        </div>

        <div className="text-neutral-400 dark:text-neutral-600">•</div>

        <div className="text-neutral-500 dark:text-neutral-400">
          Trống: <strong className="text-neutral-800 dark:text-neutral-200">{availableCount}</strong>
        </div>
      </div>

      <div className="flex items-center gap-1.5">
        <div className="w-16 h-1.5 bg-neutral-200 dark:bg-neutral-700 rounded-full overflow-hidden">
          <div
            className="h-full bg-neutral-900 dark:bg-white rounded-full transition-all duration-300"
            style={{ width: `${percentage}%` }}
          />
        </div>
        <span className="text-[11px] font-bold text-neutral-800 dark:text-neutral-200">
          {percentage}%
        </span>
      </div>
    </div>
  );
}
