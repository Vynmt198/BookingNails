/**
 * Compress and resize an uploaded nail sample photo into a small JPEG
 * data URL so it can be stored in localStorage alongside the booking.
 */

const IMAGE_EXT_RE = /\.(jpe?g|png|gif|webp|bmp|avif|heic|heif)$/i;
const HEIC_RE = /\.(heic|heif)$/i;

// localStorage holds ~5MB in total, so keep each photo small.
const TARGET_MAX_CHARS = 250_000; // ~180KB of JPEG once base64-encoded
const MIN_QUALITY = 0.5;

function isImageFile(file: File): boolean {
  // Some Android galleries and Windows (for HEIC) report an empty MIME type,
  // so fall back to the file extension.
  return file.type.startsWith("image/") || (!file.type && IMAGE_EXT_RE.test(file.name));
}

function isHeic(file: File): boolean {
  return /image\/hei[cf]/i.test(file.type) || HEIC_RE.test(file.name);
}

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(
        new Error(
          isHeic(file)
            ? "Trình duyệt này không đọc được ảnh HEIC của iPhone. Hãy chụp màn hình ảnh đó hoặc đổi sang JPG rồi tải lại."
            : "Không đọc được ảnh này, có thể file bị hỏng. Hãy thử ảnh khác."
        )
      );
    };
    img.src = url;
  });
}

export async function compressImageFile(
  file: File,
  maxDimension = 720,
  quality = 0.78
): Promise<string> {
  if (!isImageFile(file)) {
    throw new Error("File đã chọn không phải là ảnh.");
  }

  const img = await loadImage(file);

  let width = img.naturalWidth;
  let height = img.naturalHeight;
  if (!width || !height) {
    throw new Error("Không đọc được kích thước ảnh. Hãy thử ảnh khác.");
  }
  const scale = Math.min(1, maxDimension / Math.max(width, height));
  width = Math.round(width * scale);
  height = Math.round(height * scale);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Trình duyệt không hỗ trợ xử lý ảnh.");
  }

  // JPEG has no transparency: paint white first so transparent PNGs
  // don't end up with a black background.
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(img, 0, 0, width, height);

  // Lower the quality step by step until the photo is small enough.
  let q = quality;
  let dataUrl = canvas.toDataURL("image/jpeg", q);
  while (dataUrl.length > TARGET_MAX_CHARS && q > MIN_QUALITY) {
    q = Math.max(MIN_QUALITY, q - 0.1);
    dataUrl = canvas.toDataURL("image/jpeg", q);
  }
  return dataUrl;
}

export function getImageErrorMessage(err: unknown): string {
  return err instanceof Error && err.message
    ? err.message
    : "Không thể tải ảnh lên, vui lòng thử lại.";
}
