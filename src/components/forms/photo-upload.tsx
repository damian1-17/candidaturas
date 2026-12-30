"use client";

import { useEffect, useRef, useState } from "react";
import {
  Camera,
  CheckCircle2,
  ImagePlus,
  Loader2,
  RefreshCw,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatFileSize } from "@/lib/utils/format";
import {
  detectImageMimeType,
  hasAllowedPhotoExtension,
  isAllowedPhotoMimeType,
} from "@/lib/utils/image";
import { cn } from "@/lib/utils";

const MAX_PHOTO_MB_DEFAULT = 5;

export function PhotoUpload({
  file,
  previewUrl,
  maxSizeMb = MAX_PHOTO_MB_DEFAULT,
  error,
  disabled = false,
  onSelect,
  onRemove,
  onProcessingChange,
}: {
  file?: File | null;
  previewUrl?: string | null;
  maxSizeMb?: number;
  error?: string;
  disabled?: boolean;
  onSelect: (file: File, previewUrl: string) => void;
  onRemove: () => void;
  onProcessingChange?: (processing: boolean) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const maxSizeBytes = maxSizeMb * 1024 * 1024;
  const displayError = localError ?? error;

  useEffect(() => {
    return () => {
      onProcessingChange?.(false);
    };
  }, [onProcessingChange]);

  const setBusy = (busy: boolean) => {
    setProcessing(busy);
    onProcessingChange?.(busy);
  };

  const processFile = async (selected: File) => {
    setLocalError(null);
    setBusy(true);

    try {
      if (!hasAllowedPhotoExtension(selected.name)) {
        const msg =
          "Formato no permitido. Usa una imagen en formato JPG, JPEG, PNG o WEBP.";
        setLocalError(msg);
        toast.error("Formato de imagen inválido", { description: msg });
        return;
      }

      if (!isAllowedPhotoMimeType(selected.type)) {
        const msg =
          "El tipo de archivo no corresponde a una imagen JPG, JPEG, PNG o WEBP.";
        setLocalError(msg);
        toast.error("Formato de imagen inválido", { description: msg });
        return;
      }

      if (selected.size <= 0) {
        const msg = "La fotografía seleccionada está vacía.";
        setLocalError(msg);
        toast.error("Archivo inválido", { description: msg });
        return;
      }

      if (selected.size > maxSizeBytes) {
        const msg = `La fotografía supera el tamaño máximo permitido de ${maxSizeMb} MB.`;
        setLocalError(msg);
        toast.error("Imagen demasiado grande", { description: msg });
        return;
      }

      // Verificar firma real del archivo (magic bytes) antes de aceptar la vista previa
      const headerBuffer = await selected.slice(0, 16).arrayBuffer();
      const detectedMime = detectImageMimeType(new Uint8Array(headerBuffer));
      if (!detectedMime) {
        const msg =
          "El contenido del archivo no corresponde a una imagen JPG, PNG o WEBP válida.";
        setLocalError(msg);
        toast.error("Archivo no válido", { description: msg });
        return;
      }

      // Asegurar que el MIME enviado coincida con el contenido real detectado
      const normalizedFile =
        selected.type === detectedMime
          ? selected
          : new File([selected], selected.name, { type: detectedMime });

      const nextPreviewUrl = URL.createObjectURL(normalizedFile);
      onSelect(normalizedFile, nextPreviewUrl);
      toast.success("Fotografía seleccionada correctamente", {
        description: `${normalizedFile.name} (${formatFileSize(normalizedFile.size)})`,
      });
    } catch {
      const msg =
        "No se pudo procesar la fotografía seleccionada. Intenta nuevamente.";
      setLocalError(msg);
      toast.error("Error al procesar imagen", { description: msg });
    } finally {
      setBusy(false);
    }
  };

  const handleInputChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected) {
      await processFile(selected);
    }
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    if (disabled || processing) return;

    const dropped = e.dataTransfer.files?.[0];
    if (dropped) {
      await processFile(dropped);
    }
  };

  const handleRemove = () => {
    setLocalError(null);
    onRemove();
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#E6F1F7] text-[#00629B]">
            <Camera className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              Fotografía del postulante *
            </h3>
            <p className="text-xs text-slate-600">
              Identificación visual para la plataforma y la Comisión Electoral.
            </p>
          </div>
        </div>
        {file && previewUrl ? (
          <Badge variant="success" className="gap-1">
            <CheckCircle2 className="h-3 w-3" />
            Cargada
          </Badge>
        ) : (
          <Badge variant="secondary">Obligatoria</Badge>
        )}
      </div>

      {/* Recomendaciones previas */}
      <div className="rounded-lg border border-[#CCE2EF] bg-[#E6F1F7]/50 p-3.5 text-xs leading-relaxed text-[#003554]">
        <p className="mb-1 font-semibold">Recomendaciones para tu fotografía:</p>
        <ul className="list-disc space-y-0.5 pl-4">
          <li>Formatos permitidos: JPG, JPEG, PNG y WEBP.</li>
          <li>Tamaño máximo permitido: {maxSizeMb} MB.</li>
          <li>
            Usa una fotografía tipo retrato, con el rostro centrado, visible y
            buena iluminación.
          </li>
        </ul>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
        className="hidden"
        disabled={disabled || processing}
        onChange={handleInputChange}
        aria-label="Seleccionar fotografía del postulante"
      />

      {file && previewUrl ? (
        <div className="flex flex-col items-center gap-5 rounded-xl border border-emerald-200 bg-emerald-50/40 p-5 sm:flex-row sm:items-center">
          <div className="relative h-36 w-36 shrink-0 overflow-hidden rounded-xl border-2 border-white bg-slate-100 shadow-sm aspect-square">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={previewUrl}
              alt="Vista previa de la fotografía del postulante"
              className="h-full w-full object-cover"
            />
            {processing && (
              <div className="absolute inset-0 flex items-center justify-center bg-white/75">
                <Loader2 className="h-6 w-6 animate-spin text-[#00629B]" />
              </div>
            )}
          </div>

          <div className="flex min-w-0 flex-1 flex-col items-center gap-3 text-center sm:items-start sm:text-left">
            <div className="min-w-0 max-w-full space-y-0.5">
              <p className="truncate text-sm font-semibold text-slate-900">
                {file.name}
              </p>
              <p className="text-xs text-slate-600">
                {file.type.replace("image/", "").toUpperCase()} ·{" "}
                {formatFileSize(file.size)}
              </p>
              <p className="text-xs text-emerald-700">
                Lista para enviarse junto con tu candidatura.
              </p>
            </div>

            <div className="flex flex-wrap justify-center gap-2 sm:justify-start">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={disabled || processing}
                onClick={() => inputRef.current?.click()}
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Reemplazar fotografía
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={disabled || processing}
                onClick={handleRemove}
                className="text-rose-700 hover:bg-rose-50 hover:text-rose-800"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Eliminar
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            if (!disabled && !processing) setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          className={cn(
            "flex flex-col items-center justify-center gap-4 rounded-xl border-2 border-dashed p-6 text-center transition-colors sm:flex-row sm:text-left",
            dragging
              ? "border-[#00629B] bg-[#E6F1F7]/60"
              : displayError
                ? "border-rose-300 bg-rose-50/40"
                : "border-slate-300 bg-slate-50"
          )}
        >
          <div className="flex h-28 w-28 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-400 shadow-sm aspect-square">
            {processing ? (
              <Loader2 className="h-7 w-7 animate-spin text-[#00629B]" />
            ) : (
              <ImagePlus className="h-8 w-8 text-[#00629B]/70" />
            )}
          </div>

          <div className="flex flex-1 flex-col items-center gap-2 sm:items-start">
            <div className="space-y-1">
              <p className="text-sm font-medium text-slate-900">
                {processing
                  ? "Procesando y verificando fotografía..."
                  : "Arrastra tu fotografía aquí o selecciónala desde tu dispositivo"}
              </p>
              <p className="text-xs text-slate-500">
                JPG, JPEG, PNG o WEBP · Máximo {maxSizeMb} MB · Vista previa 1:1
              </p>
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={disabled || processing}
              onClick={() => inputRef.current?.click()}
              className="mt-1"
            >
              {processing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Procesando...
                </>
              ) : (
                <>
                  <Camera className="h-4 w-4" />
                  Seleccionar fotografía
                </>
              )}
            </Button>
          </div>
        </div>
      )}

      {displayError && (
        <p className="text-xs font-medium text-rose-700">{displayError}</p>
      )}
    </div>
  );
}
