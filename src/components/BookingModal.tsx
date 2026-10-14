"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  X,
  Calendar,
  Clock,
  User,
  FileText,
  Tag,
  Phone,
  Image as ImageIcon,
  Trash2,
  UploadCloud,
  Loader2,
} from "lucide-react";
import { SlotKey, SlotData } from "@/types/booking";
import { FIXED_SLOTS, BOOKING_TAGS } from "@/lib/constants";
import { parseDateString, getDayOfWeekNameVN, formatDayMonth } from "@/lib/date-utils";
import { compressImageFile } from "@/lib/image-utils";
import confetti from "canvas-confetti";

interface BookingModalProps {
  isOpen: boolean;
  dateStr: string;
  slotKey: SlotKey | null;
  onClose: () => void;
  onSave: (dateStr: string, slotKey: SlotKey, data: SlotData) => void;
}

export function BookingModal({
  isOpen,
  dateStr,
  slotKey,
  onClose,
  onSave,
}: BookingModalProps) {
  const [clientName, setClientName] = useState("");
  const [note, setNote] = useState("");
  const [contact, setContact] = useState("");
  const [selectedTag, setSelectedTag] = useState(BOOKING_TAGS[0]);
  const [imageUrl, setImageUrl] = useState<string>("");
  const [isCompressing, setIsCompressing] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setClientName("");
      setNote("");
      setContact("");
      setSelectedTag(BOOKING_TAGS[0]);
      setImageUrl("");
      setIsCompressing(false);
      setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
    }
  }, [isOpen]);

  if (!isOpen || !slotKey || !dateStr) return null;

  const slotConfig = FIXED_SLOTS.find((s) => s.id === slotKey);
  const dateObj = parseDateString(dateStr);
  const dayName = getDayOfWeekNameVN(dateObj);
  const dateFormatted = formatDayMonth(dateObj);

  const handleImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsCompressing(true);
      const base64 = await compressImageFile(file, 720, 0.78);
      setImageUrl(base64);
    } catch (err) {
      console.error("Lỗi nén ảnh mẫu:", err);
      alert("Không thể tải ảnh lên, vui lòng thử lại với ảnh khác.");
    } finally {
      setIsCompressing(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleRemoveImage = () => {
    setImageUrl("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim()) return;

    try {
      confetti({
        particleCount: 25,
        spread: 50,
        origin: { y: 0.6 },
        colors: ["#171717", "#737373", "#a3a3a3"],
      });
    } catch {
      // ignore
    }

    onSave(dateStr, slotKey, {
      isBooked: true,
      clientName: clientName.trim(),
      note: note.trim(),
      contact: contact.trim(),
      tag: selectedTag,
      imageUrl: imageUrl || undefined,
      createdAt: new Date().toISOString(),
    });

    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/60 backdrop-blur-xs transition-opacity animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg bg-white dark:bg-neutral-900 rounded-t-3xl sm:rounded-2xl shadow-2xl border-t sm:border border-neutral-200 dark:border-neutral-800 overflow-hidden animate-in slide-in-from-bottom sm:zoom-in-95 duration-200 max-h-[92vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile Pull Handle Bar */}
        <div className="w-12 h-1.5 bg-neutral-300 dark:bg-neutral-700 rounded-full mx-auto mt-2.5 sm:hidden shrink-0" />

        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-neutral-100 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-900/50 shrink-0">
          <div className="flex items-center gap-2.5">
            {/* The 3 Ca colors: ONLY allowed non-monochrome accents */}
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center font-bold text-xs shadow-2xs shrink-0 ${
                slotKey === "9h"
                  ? "bg-rose-500 text-white"
                  : slotKey === "12h"
                  ? "bg-amber-400 text-amber-950 font-extrabold"
                  : "bg-emerald-500 text-white"
              }`}
            >
              {slotConfig?.shortTime}
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-bold text-neutral-900 dark:text-neutral-100">
                Đặt lịch hẹn mới
              </h2>
              <p className="text-xs text-neutral-500 dark:text-neutral-400 flex items-center gap-1.5 mt-0.5">
                <Calendar className="w-3 h-3 text-neutral-400" />
                <span>
                  {dayName}, {dateFormatted}
                </span>
                <span>•</span>
                <Clock className="w-3 h-3 text-neutral-400" />
                <span className="font-medium text-neutral-700 dark:text-neutral-300">
                  {slotConfig?.title} ({slotConfig?.timeLabel})
                </span>
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full flex items-center justify-center text-neutral-400 hover:text-neutral-700 dark:hover:text-neutral-200 bg-neutral-100 dark:bg-neutral-800 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body Form */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 overflow-y-auto flex-1">
          {/* Client Name Input */}
          <div>
            <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-neutral-400" />
              <span>Tên khách hàng / Người hẹn</span>
              <span className="text-neutral-400">*</span>
            </label>
            <input
              ref={inputRef}
              type="text"
              required
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              placeholder="VD: Chị Mai, Kim Ngân..."
              className="w-full px-3.5 py-3 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 text-base focus:outline-none focus:ring-2 focus:ring-neutral-400 dark:focus:ring-neutral-500 transition shadow-xs"
            />
          </div>

          {/* Tag Selector (Minimalist Monochrome) */}
          <div>
            <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5 flex items-center gap-1.5">
              <Tag className="w-3.5 h-3.5 text-neutral-400" />
              <span>Dịch vụ làm</span>
            </label>
            <div className="grid grid-cols-3 gap-2">
              {BOOKING_TAGS.map((tag) => {
                const isSelected = selectedTag === tag;
                return (
                  <button
                    type="button"
                    key={tag}
                    onClick={() => setSelectedTag(tag)}
                    className={`py-2 px-2 rounded-xl text-xs font-bold transition cursor-pointer active:scale-95 text-center flex items-center justify-center gap-1 ${
                      isSelected
                        ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 shadow-xs"
                        : "bg-neutral-100 dark:bg-neutral-800/80 text-neutral-600 dark:text-neutral-300 border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-200/60 dark:hover:bg-neutral-700"
                    }`}
                  >
                    <span>{tag}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Nail Sample Image Upload */}
          <div>
            <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5 flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <ImageIcon className="w-3.5 h-3.5 text-neutral-400" />
                <span>Ảnh mẫu nails khách chọn</span>
              </span>
              <span className="text-[11px] font-normal text-neutral-400">
                (Tùy chọn)
              </span>
            </label>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              className="hidden"
            />

            {imageUrl ? (
              <div className="relative rounded-2xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800/60 p-2.5 flex items-center gap-3">
                <div className="relative w-18 h-18 rounded-xl overflow-hidden shrink-0 border border-neutral-200 dark:border-neutral-700 bg-neutral-200 dark:bg-neutral-800">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={imageUrl}
                    alt="Mẫu nails"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-neutral-800 dark:text-neutral-200 truncate">
                    Đã tải ảnh mẫu
                  </p>
                  <p className="text-[11px] text-neutral-400 mt-0.5">
                    Lưu thành công cho ca hẹn này
                  </p>
                  <div className="flex items-center gap-2 mt-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="text-[11px] font-semibold text-neutral-700 dark:text-neutral-300 underline underline-offset-2 hover:opacity-80 cursor-pointer"
                    >
                      Đổi ảnh khác
                    </button>
                    <span className="text-neutral-300 dark:text-neutral-600">•</span>
                    <button
                      type="button"
                      onClick={handleRemoveImage}
                      className="text-[11px] font-semibold text-neutral-500 hover:text-rose-500 flex items-center gap-1 cursor-pointer transition"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Xóa ảnh</span>
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <button
                type="button"
                disabled={isCompressing}
                onClick={() => fileInputRef.current?.click()}
                className="w-full p-4 rounded-2xl border border-dashed border-neutral-300 dark:border-neutral-700 bg-neutral-50/60 dark:bg-neutral-800/40 hover:bg-neutral-100/70 dark:hover:bg-neutral-800 transition flex flex-col items-center justify-center gap-1.5 cursor-pointer text-center group"
              >
                {isCompressing ? (
                  <>
                    <Loader2 className="w-5 h-5 text-neutral-500 animate-spin" />
                    <span className="text-xs text-neutral-500">Đang tối ưu ảnh mẫu...</span>
                  </>
                ) : (
                  <>
                    <div className="w-9 h-9 rounded-full bg-white dark:bg-neutral-800 flex items-center justify-center border border-neutral-200 dark:border-neutral-700 group-hover:scale-105 transition shadow-2xs">
                      <UploadCloud className="w-4 h-4 text-neutral-600 dark:text-neutral-300" />
                    </div>
                    <span className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                      Tải lên ảnh mẫu nails
                    </span>
                    <span className="text-[10px] text-neutral-400">
                      Chụp trực tiếp hoặc chọn từ thư viện ảnh
                    </span>
                  </>
                )}
              </button>
            )}
          </div>

          {/* Contact info / Phone */}
          <div>
            <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1 flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-neutral-400" />
              <span>Số điện thoại / Zalo</span>
            </label>
            <input
              type="text"
              value={contact}
              onChange={(e) => setContact(e.target.value)}
              placeholder="VD: 0912.345.678 hoặc Zalo..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-neutral-400 dark:focus:ring-neutral-500 transition shadow-xs"
            />
          </div>

          {/* Note Input */}
          <div>
            <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1 flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-neutral-400" />
              <span>Ghi chú yêu cầu</span>
            </label>
            <textarea
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="VD: Dưỡng móng, sơn thạch, đính đá, phom vuông..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-neutral-400 dark:focus:ring-neutral-500 transition shadow-xs resize-none"
            />
          </div>

          {/* Modal Footer with Large Thumb Button */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={!clientName.trim()}
              className="w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl text-sm font-bold text-white bg-neutral-900 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-100 dark:text-neutral-900 disabled:opacity-40 disabled:cursor-not-allowed transition shadow-md active:scale-98 cursor-pointer"
            >
              <span>Xác nhận đặt lịch</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
