"use client";

import React, { useState, useRef } from "react";
import {
  X,
  Calendar,
  Clock,
  User,
  FileText,
  Tag,
  Phone,
  Trash2,
  Edit3,
  Check,
  ArrowRightLeft,
  Share2,
  Image as ImageIcon,
  UploadCloud,
  Maximize2,
  Loader2,
} from "lucide-react";
import { SlotKey, SlotData } from "@/types/booking";
import { FIXED_SLOTS, BOOKING_TAGS } from "@/lib/constants";
import { parseDateString, getDayOfWeekNameVN, formatDayMonth } from "@/lib/date-utils";
import { compressImageFile } from "@/lib/image-utils";

interface SlotDetailModalProps {
  isOpen: boolean;
  dateStr: string;
  slotKey: SlotKey | null;
  slotData: SlotData | null;
  onClose: () => void;
  onUpdate: (dateStr: string, slotKey: SlotKey, updatedData: SlotData) => void;
  onDelete: (dateStr: string, slotKey: SlotKey) => void;
  onMoveRequest?: (fromDateStr: string, fromSlotKey: SlotKey) => void;
}

export function SlotDetailModal({
  isOpen,
  dateStr,
  slotKey,
  slotData,
  onClose,
  onUpdate,
  onDelete,
  onMoveRequest,
}: SlotDetailModalProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editClientName, setEditClientName] = useState("");
  const [editNote, setEditNote] = useState("");
  const [editContact, setEditContact] = useState("");
  const [editTag, setEditTag] = useState("");
  const [editImageUrl, setEditImageUrl] = useState("");
  const [isCompressing, setIsCompressing] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);
  const [showLightbox, setShowLightbox] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    if (slotData && isOpen) {
      setEditClientName(slotData.clientName || "");
      setEditNote(slotData.note || "");
      setEditContact(slotData.contact || "");
      setEditTag(slotData.tag || BOOKING_TAGS[0]);
      setEditImageUrl(slotData.imageUrl || "");
      setIsEditing(false);
      setShowConfirmDelete(false);
      setShowLightbox(false);
    }
  }, [slotData, isOpen]);

  if (!isOpen || !slotKey || !slotData || !dateStr) return null;

  const slotConfig = FIXED_SLOTS.find((s) => s.id === slotKey);
  const dateObj = parseDateString(dateStr);
  const dayName = getDayOfWeekNameVN(dateObj);
  const dateFormatted = formatDayMonth(dateObj);

  const handleCopySummary = () => {
    const text = `📅 Lịch hẹn: ${dayName}, ${dateFormatted}\n⏰ Thời gian: ${slotConfig?.title} (${slotConfig?.timeLabel})\n👤 Khách hàng: ${slotData.clientName}\n💅 Dịch vụ: ${slotData.tag || "Tay"}\n📞 Liên hệ: ${slotData.contact || "N/A"}\n📝 Ghi chú: ${slotData.note || "N/A"}`;
    navigator.clipboard.writeText(text);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setIsCompressing(true);
      const base64 = await compressImageFile(file, 720, 0.78);
      setEditImageUrl(base64);
    } catch (err) {
      console.error("Lỗi tải ảnh:", err);
      alert("Không thể tải ảnh mẫu lên, vui lòng thử lại.");
    } finally {
      setIsCompressing(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editClientName.trim()) return;

    onUpdate(dateStr, slotKey, {
      ...slotData,
      clientName: editClientName.trim(),
      note: editNote.trim(),
      contact: editContact.trim(),
      tag: editTag,
      imageUrl: editImageUrl || undefined,
    });
    setIsEditing(false);
  };

  return (
    <>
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

          {/* Header */}
          <div className="flex items-center justify-between px-5 py-3.5 border-b border-neutral-100 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-900/50 shrink-0">
            <div className="flex items-center gap-2.5">
              {/* Only 3 slot colors allowed */}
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
                <div className="flex items-center gap-2">
                  <h2 className="text-sm sm:text-base font-bold text-neutral-900 dark:text-neutral-100">
                    {isEditing ? "Chỉnh sửa lịch hẹn" : "Chi tiết lịch hẹn"}
                  </h2>
                  {slotData.tag && !isEditing && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-neutral-100 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200 border border-neutral-200 dark:border-neutral-700">
                      {slotData.tag}
                    </span>
                  )}
                </div>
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

          {/* Content View / Edit Mode */}
          {isEditing ? (
            <form onSubmit={handleSaveEdit} className="p-5 space-y-4 overflow-y-auto flex-1">
              <div>
                <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-neutral-400" />
                  <span>Tên khách hàng</span>
                </label>
                <input
                  type="text"
                  required
                  value={editClientName}
                  onChange={(e) => setEditClientName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 text-base focus:outline-none focus:ring-2 focus:ring-neutral-400 dark:focus:ring-neutral-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5 flex items-center gap-1.5">
                  <Tag className="w-3.5 h-3.5 text-neutral-400" />
                  <span>Dịch vụ làm</span>
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {BOOKING_TAGS.map((t) => (
                    <button
                      type="button"
                      key={t}
                      onClick={() => setEditTag(t)}
                      className={`py-2 px-2 rounded-xl text-xs font-bold cursor-pointer text-center transition active:scale-95 ${
                        editTag === t
                          ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900 shadow-xs"
                          : "bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-300 border border-neutral-200 dark:border-neutral-700 hover:bg-neutral-200/60 dark:hover:bg-neutral-700"
                      }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              {/* Photo Upload In Edit Mode */}
              <div>
                <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1.5 flex items-center justify-between">
                  <span className="flex items-center gap-1.5">
                    <ImageIcon className="w-3.5 h-3.5 text-neutral-400" />
                    <span>Ảnh mẫu nails</span>
                  </span>
                </label>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />

                {editImageUrl ? (
                  <div className="rounded-2xl border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800/60 p-2.5 flex items-center gap-3">
                    <div className="relative w-16 h-16 rounded-xl overflow-hidden shrink-0 border border-neutral-200 dark:border-neutral-700">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={editImageUrl}
                        alt="Mẫu nails"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold text-neutral-800 dark:text-neutral-200">
                        Ảnh mẫu hiện tại
                      </p>
                      <div className="flex items-center gap-2 mt-1.5">
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className="text-[11px] font-semibold text-neutral-700 dark:text-neutral-300 underline underline-offset-2 cursor-pointer"
                        >
                          Thay ảnh khác
                        </button>
                        <span className="text-neutral-300 dark:text-neutral-600">•</span>
                        <button
                          type="button"
                          onClick={() => setEditImageUrl("")}
                          className="text-[11px] font-semibold text-neutral-500 hover:text-rose-500 cursor-pointer"
                        >
                          Xóa ảnh
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={isCompressing}
                    onClick={() => fileInputRef.current?.click()}
                    className="w-full p-3.5 rounded-2xl border border-dashed border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-800/40 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {isCompressing ? (
                      <>
                        <Loader2 className="w-4 h-4 text-neutral-500 animate-spin" />
                        <span className="text-xs text-neutral-500">Đang nén ảnh...</span>
                      </>
                    ) : (
                      <>
                        <UploadCloud className="w-4 h-4 text-neutral-500" />
                        <span className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">
                          Thêm ảnh mẫu nails
                        </span>
                      </>
                    )}
                  </button>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-neutral-400" />
                  <span>Số điện thoại / Zalo</span>
                </label>
                <input
                  type="text"
                  value={editContact}
                  onChange={(e) => setEditContact(e.target.value)}
                  placeholder="VD: 0912.345.678 hoặc Zalo..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-neutral-400"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1 flex items-center gap-1.5">
                  <FileText className="w-3.5 h-3.5 text-neutral-400" />
                  <span>Ghi chú yêu cầu</span>
                </label>
                <textarea
                  rows={3}
                  value={editNote}
                  onChange={(e) => setEditNote(e.target.value)}
                  placeholder="VD: Sơn gel, dưỡng móng, vẽ móng..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 text-base sm:text-sm focus:outline-none focus:ring-2 focus:ring-neutral-400 resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-neutral-100 dark:border-neutral-800">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2.5 rounded-xl text-xs font-medium text-neutral-600 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer"
                >
                  Hủy sửa
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-neutral-900 hover:bg-neutral-800 dark:bg-white dark:hover:bg-neutral-100 dark:text-neutral-900 cursor-pointer shadow-xs"
                >
                  Lưu thay đổi
                </button>
              </div>
            </form>
          ) : (
            <div className="p-5 space-y-4 overflow-y-auto flex-1">
              {/* Client Card */}
              <div className="p-4 rounded-2xl bg-neutral-50 dark:bg-neutral-800/60 border border-neutral-150 dark:border-neutral-800 flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-bold tracking-wider text-neutral-400 uppercase block mb-1">
                    Khách hàng
                  </span>
                  <h3 className="text-lg font-bold text-neutral-900 dark:text-neutral-100">
                    {slotData.clientName}
                  </h3>
                </div>
                <button
                  onClick={() => setIsEditing(true)}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-medium text-neutral-700 dark:text-neutral-200 bg-white dark:bg-neutral-700 border border-neutral-200 dark:border-neutral-600 hover:bg-neutral-50 dark:hover:bg-neutral-600 transition cursor-pointer shadow-2xs"
                >
                  <Edit3 className="w-3.5 h-3.5 text-neutral-500 dark:text-neutral-400" />
                  <span>Sửa</span>
                </button>
              </div>

              {/* Nail Sample Photo (Prominent Preview) */}
              {slotData.imageUrl ? (
                <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-800/40 p-3.5 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider flex items-center gap-1.5">
                      <ImageIcon className="w-3.5 h-3.5 text-neutral-400" />
                      <span>Ảnh mẫu nails khách gửi</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowLightbox(true)}
                      className="text-[11px] font-semibold text-neutral-600 dark:text-neutral-300 hover:text-neutral-900 dark:hover:text-white flex items-center gap-1 cursor-pointer"
                    >
                      <Maximize2 className="w-3.5 h-3.5" />
                      <span>Xem phóng to</span>
                    </button>
                  </div>

                  <div
                    onClick={() => setShowLightbox(true)}
                    className="relative w-full max-h-64 h-56 rounded-xl overflow-hidden cursor-zoom-in border border-neutral-200/80 dark:border-neutral-700 bg-black/5 dark:bg-black/40 group"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={slotData.imageUrl}
                      alt="Ảnh mẫu nails khách"
                      className="w-full h-full object-contain group-hover:scale-102 transition duration-200"
                    />
                    <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition flex items-center justify-center">
                      <span className="px-3 py-1.5 rounded-full bg-black/75 text-white text-xs font-medium flex items-center gap-1.5 backdrop-blur-xs">
                        <Maximize2 className="w-3.5 h-3.5" />
                        <span>Chạm để xem chi tiết</span>
                      </span>
                    </div>
                  </div>
                </div>
              ) : null}

              {/* Contact quick actions */}
              {slotData.contact && (
                <div className="p-3.5 rounded-2xl bg-neutral-50 dark:bg-neutral-800/50 border border-neutral-200/80 dark:border-neutral-800 flex items-center justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <span className="text-[10px] text-neutral-500 dark:text-neutral-400 font-semibold uppercase block">
                      Số điện thoại / Liên hệ
                    </span>
                    <div className="text-sm font-bold text-neutral-800 dark:text-neutral-200 truncate select-all">
                      {slotData.contact}
                    </div>
                  </div>

                  <a
                    href={
                      slotData.contact.startsWith("http")
                        ? slotData.contact
                        : `tel:${slotData.contact.replace(/[^\d+]/g, "")}`
                    }
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 shadow-xs shrink-0 transition active:scale-95 cursor-pointer"
                  >
                    <Phone className="w-4 h-4" />
                    <span>Gọi điện</span>
                  </a>
                </div>
              )}

              {/* Note Section */}
              <div className="p-3.5 rounded-2xl bg-white dark:bg-neutral-800/40 border border-neutral-200/70 dark:border-neutral-800">
                <span className="text-[10px] font-semibold text-neutral-400 uppercase block mb-1">
                  Nội dung / Ghi chú
                </span>
                <div className="text-xs sm:text-sm text-neutral-700 dark:text-neutral-300 leading-relaxed whitespace-pre-wrap">
                  {slotData.note ? (
                    slotData.note
                  ) : (
                    <span className="italic text-neutral-400">Không có ghi chú thêm</span>
                  )}
                </div>
              </div>

              {/* Delete Confirmation Box */}
              {showConfirmDelete ? (
                <div className="p-4 rounded-2xl bg-neutral-100 dark:bg-neutral-850 border border-neutral-300 dark:border-neutral-700 animate-in fade-in">
                  <p className="text-xs font-medium text-neutral-800 dark:text-neutral-200 mb-3">
                    Bạn có chắc muốn hủy lịch hẹn này và giải phóng slot về trạng thái Trống?
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => setShowConfirmDelete(false)}
                      className="py-2 rounded-xl text-xs font-medium text-neutral-600 dark:text-neutral-300 bg-white dark:bg-neutral-800 border border-neutral-200 dark:border-neutral-700 cursor-pointer"
                    >
                      Không hủy
                    </button>
                    <button
                      onClick={() => {
                        onDelete(dateStr, slotKey);
                        onClose();
                      }}
                      className="py-2 rounded-xl text-xs font-bold text-white bg-neutral-900 dark:bg-white dark:text-neutral-900 hover:opacity-90 transition cursor-pointer shadow-xs"
                    >
                      Xác nhận hủy slot
                    </button>
                  </div>
                </div>
              ) : null}

              {/* Action Bar Footer for Mobile */}
              {!showConfirmDelete && (
                <div className="pt-2 grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={handleCopySummary}
                    className="flex flex-col items-center justify-center gap-1 p-2.5 rounded-xl text-xs font-medium bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-200 transition active:scale-95 cursor-pointer"
                  >
                    {isCopied ? (
                      <>
                        <Check className="w-4 h-4 text-neutral-900 dark:text-white" />
                        <span className="text-[11px] text-neutral-900 dark:text-white font-bold">
                          Đã chép!
                        </span>
                      </>
                    ) : (
                      <>
                        <Share2 className="w-4 h-4 text-neutral-500 dark:text-neutral-400" />
                        <span className="text-[11px]">Sao chép</span>
                      </>
                    )}
                  </button>

                  {onMoveRequest && (
                    <button
                      type="button"
                      onClick={() => onMoveRequest(dateStr, slotKey)}
                      className="flex flex-col items-center justify-center gap-1 p-2.5 rounded-xl text-xs font-medium bg-neutral-100 dark:bg-neutral-800 hover:bg-neutral-200 dark:hover:bg-neutral-700 text-neutral-700 dark:text-neutral-200 transition active:scale-95 cursor-pointer"
                    >
                      <ArrowRightLeft className="w-4 h-4 text-neutral-500 dark:text-neutral-400" />
                      <span className="text-[11px]">Dời ca</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setShowConfirmDelete(true)}
                    className="flex flex-col items-center justify-center gap-1 p-2.5 rounded-xl text-xs font-medium bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white transition active:scale-95 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span className="text-[11px]">Hủy slot</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Lightbox Modal for Nail Sample Photo */}
      {showLightbox && slotData.imageUrl && (
        <div
          className="fixed inset-0 z-60 bg-black/90 backdrop-blur-md flex flex-col items-center justify-center p-4 animate-in fade-in"
          onClick={() => setShowLightbox(false)}
        >
          <button
            type="button"
            onClick={() => setShowLightbox(false)}
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer transition"
          >
            <X className="w-5 h-5" />
          </button>
          <div
            className="max-w-2xl max-h-[85vh] w-full flex items-center justify-center"
            onClick={(e) => e.stopPropagation()}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={slotData.imageUrl}
              alt="Mẫu nails phóng to"
              className="max-w-full max-h-[80vh] object-contain rounded-2xl shadow-2xl"
            />
          </div>
          <p className="text-xs text-white/70 mt-3 text-center">
            Mẫu nails của {slotData.clientName} • Chạm bất kỳ đâu để đóng
          </p>
        </div>
      )}
    </>
  );
}
