"use client";

import { useEffect, useState } from "react";
import { Loader2, User } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

export function CandidatePhoto({
  candidateId,
  hasPhoto,
  alt,
  size = "sm",
  allowZoom = false,
  className,
}: {
  candidateId: string;
  hasPhoto: boolean;
  alt: string;
  size?: "sm" | "lg";
  allowZoom?: boolean;
  className?: string;
}) {
  const [url, setUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(hasPhoto);
  const [error, setError] = useState(false);
  const [zoomOpen, setZoomOpen] = useState(false);

  useEffect(() => {
    if (!hasPhoto) {
      setUrl(null);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(false);

    fetch(`/api/admin/photos/${candidateId}`, { cache: "no-store" })
      .then(async (res) => {
        if (!res.ok) throw new Error("photo_fetch_failed");
        const data = (await res.json()) as { url?: string };
        if (!cancelled) {
          if (data.url) setUrl(data.url);
          else setError(true);
        }
      })
      .catch(() => {
        if (!cancelled) setError(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [candidateId, hasPhoto]);

  const sizeClass =
    size === "lg"
      ? "h-36 w-36 rounded-xl border-2 border-slate-200 shadow-sm"
      : "h-9 w-9 rounded-lg border border-slate-200";

  if (!hasPhoto || error) {
    return (
      <div
        className={cn(
          "flex shrink-0 items-center justify-center bg-slate-100 text-slate-400 aspect-square",
          sizeClass,
          className
        )}
        title={
          hasPhoto
            ? "No se pudo cargar la fotografía"
            : "Sin fotografía registrada"
        }
      >
        <User className={size === "lg" ? "h-12 w-12" : "h-4 w-4"} />
      </div>
    );
  }

  if (loading || !url) {
    return (
      <div
        className={cn(
          "flex shrink-0 items-center justify-center bg-slate-100 text-slate-400 aspect-square",
          sizeClass,
          className
        )}
      >
        <Loader2
          className={cn("animate-spin", size === "lg" ? "h-6 w-6" : "h-3.5 w-3.5")}
        />
      </div>
    );
  }

  const content = (
    <div
      className={cn(
        "relative shrink-0 overflow-hidden bg-slate-100 aspect-square",
        sizeClass,
        allowZoom && "cursor-pointer transition-opacity hover:opacity-90",
        className
      )}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={url} alt={alt} className="h-full w-full object-cover" />
    </div>
  );

  if (!allowZoom) {
    return content;
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setZoomOpen(true)}
        aria-label={`Ampliar fotografía de ${alt}`}
        className="rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00629B]"
      >
        {content}
      </button>

      <Dialog open={zoomOpen} onOpenChange={setZoomOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{alt}</DialogTitle>
            <DialogDescription>
              Fotografía privada del postulante (enlace temporal).
            </DialogDescription>
          </DialogHeader>
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-100 aspect-square">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={url} alt={alt} className="h-full w-full object-cover" />
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
