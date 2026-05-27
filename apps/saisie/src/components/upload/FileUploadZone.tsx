"use client";

import Button from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import {
  isBlockedAttachmentFilename,
  isCompressibleImageMime,
  isImageMime,
  MAX_DOCUMENT_UPLOAD_BYTES,
  MAX_IMAGE_UPLOAD_BYTES,
} from "@annonces/shared/lib/utils/attachment";
import imageCompression from "browser-image-compression";
import { Camera, FileText, ImageIcon, Paperclip, UploadCloud, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";

type Props = {
  onFileReady: (file: File | null) => void;
  value: File | null;
};

export default function FileUploadZone({ onFileReady, value }: Props) {
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const cameraRef = useRef<HTMLInputElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const previewUrl = useMemo(() => {
    if (!value || !isImageMime(value.type)) return null;
    return URL.createObjectURL(value);
  }, [value]);

  useEffect(() => {
    if (!previewUrl) return;
    return () => URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  async function processFile(file: File) {
    setError(null);

    if (isBlockedAttachmentFilename(file.name)) {
      setError("Ce type de fichier n'est pas autorisé (programmes exécutables).");
      return;
    }

    const isImage = isImageMime(file.type);
    const maxSize = isImage ? MAX_IMAGE_UPLOAD_BYTES : MAX_DOCUMENT_UPLOAD_BYTES;

    if (file.size > maxSize) {
      setError(
        isImage
          ? "Image trop lourde. Taille max : 5 Mo."
          : "Fichier trop lourd. Taille max : 20 Mo.",
      );
      return;
    }

    if (!isImage || !isCompressibleImageMime(file.type)) {
      onFileReady(file);
      return;
    }

    setBusy(true);
    try {
      const compressed = await imageCompression(file, {
        maxWidthOrHeight: 1200,
        maxSizeMB: 1.2,
        useWebWorker: true,
        fileType: file.type === "image/png" ? "image/png" : "image/webp",
      });

      const normalized = new File([compressed], file.name, {
        type: compressed.type,
        lastModified: Date.now(),
      });

      onFileReady(normalized);
    } catch {
      setError("Impossible de compresser l'image. Réessaie.");
    } finally {
      setBusy(false);
    }
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) void processFile(file);
  }

  const label = value
    ? `${value.name} (${Math.round(value.size / 1024)} Ko)`
    : null;
  const showImagePreview = Boolean(previewUrl && value && isImageMime(value.type));

  return (
    <div className="space-y-3">
      <p className="text-sm font-medium text-slate-800">Pièce jointe (optionnelle)</p>

      <input
        ref={fileRef}
        hidden
        type="file"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) void processFile(file);
          event.target.value = "";
        }}
      />

      <input
        ref={cameraRef}
        hidden
        type="file"
        capture="environment"
        accept="image/*"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) void processFile(file);
          event.target.value = "";
        }}
      />

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        className={cn(
          "rounded-2xl border-2 border-dashed p-4 transition-colors",
          dragOver
            ? "border-[var(--primary)] bg-blue-50/50"
            : "border-[var(--border)] bg-[var(--surface-muted)]",
        )}
      >
        {showImagePreview && previewUrl && (
          <div className="mb-3 overflow-hidden rounded-xl border border-[var(--border)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={previewUrl}
              alt="Aperçu"
              className="max-h-40 w-full object-cover"
            />
          </div>
        )}

        <div className="flex flex-col gap-2 sm:flex-row">
          <Button
            type="button"
            variant="secondary"
            size="lg"
            fullWidth
            className="sm:flex-1"
            onClick={() => fileRef.current?.click()}
            disabled={busy}
          >
            <UploadCloud className="size-4" aria-hidden />
            Choisir un fichier
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="lg"
            fullWidth
            className="sm:flex-1"
            onClick={() => cameraRef.current?.click()}
            disabled={busy}
          >
            <Camera className="size-4" aria-hidden />
            Appareil photo
          </Button>
        </div>

        <p className="mt-2 text-center text-xs text-slate-500">
          Tous documents (PDF, Word, Excel, etc.) — max. 20 Mo, images max. 5 Mo
        </p>
      </div>

      {busy && <p className="text-xs text-slate-600">Compression de l&apos;image…</p>}

      {label && (
        <div className="flex items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2.5 text-sm">
          <span className="inline-flex min-w-0 items-center gap-2 text-slate-700">
            {value && isImageMime(value.type) ? (
              <ImageIcon className="size-4 shrink-0" aria-hidden />
            ) : value?.type === "application/pdf" ? (
              <FileText className="size-4 shrink-0" aria-hidden />
            ) : (
              <Paperclip className="size-4 shrink-0" aria-hidden />
            )}
            <span className="truncate">{label}</span>
          </span>
          <button
            type="button"
            aria-label="Retirer le fichier"
            onClick={() => onFileReady(null)}
            className="shrink-0 rounded-lg p-2 text-slate-600 hover:bg-slate-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]"
          >
            <X className="size-4" />
          </button>
        </div>
      )}

      {error && (
        <p className="text-xs text-red-600" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
