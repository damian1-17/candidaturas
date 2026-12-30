"use client";

import { useState } from "react";
import { Check, Copy, Share2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

const SHARE_PATH = "/cuenta-regresiva";
const SHARE_MESSAGE =
  "Consulta la cuenta regresiva oficial del período de Candidaturas IEEE-UTN 2027:";

export function ShareCountdownButtons({
  size = "default",
  variant = "full",
}: {
  size?: "sm" | "default";
  variant?: "full" | "compact";
}) {
  const [copied, setCopied] = useState(false);

  const getPublicUrl = () => {
    if (typeof window === "undefined") return SHARE_PATH;
    return `${window.location.origin}${SHARE_PATH}`;
  };

  const handleCopyLink = async () => {
    const url = getPublicUrl();
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      toast.success("Enlace público copiado", {
        description: "Ya puedes compartirlo por WhatsApp o redes sociales.",
      });
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      toast.error("No se pudo copiar el enlace", {
        description: `Copia manualmente: ${url}`,
      });
    }
  };

  const handleWhatsAppShare = () => {
    const url = getPublicUrl();
    const text = encodeURIComponent(`${SHARE_MESSAGE} ${url}`);
    window.open(`https://wa.me/?text=${text}`, "_blank", "noopener,noreferrer");
  };

  const handleNativeShare = async () => {
    const url = getPublicUrl();
    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({
          title: "Cuenta regresiva — Candidaturas IEEE-UTN 2027",
          text: SHARE_MESSAGE,
          url,
        });
        return;
      } catch {
        // Usuario canceló o el navegador no completó el diálogo; no mostrar error
        return;
      }
    }
    await handleCopyLink();
  };

  if (variant === "compact") {
    return (
      <Button
        type="button"
        variant="outline"
        size={size}
        onClick={handleCopyLink}
        className="gap-1.5"
      >
        {copied ? (
          <>
            <Check className="h-3.5 w-3.5 text-emerald-600" />
            Enlace copiado
          </>
        ) : (
          <>
            <Copy className="h-3.5 w-3.5" />
            Copiar enlace
          </>
        )}
      </Button>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <Button
        type="button"
        variant="outline"
        size={size}
        onClick={handleCopyLink}
        className="gap-2"
      >
        {copied ? (
          <>
            <Check className="h-4 w-4 text-emerald-600" />
            Enlace copiado
          </>
        ) : (
          <>
            <Copy className="h-4 w-4" />
            Copiar enlace público
          </>
        )}
      </Button>

      <Button
        type="button"
        size={size}
        onClick={handleWhatsAppShare}
        className="gap-2 bg-emerald-700 text-white hover:bg-emerald-800"
      >
        <Share2 className="h-4 w-4" />
        Compartir por WhatsApp
      </Button>

      <Button
        type="button"
        variant="ghost"
        size={size}
        onClick={handleNativeShare}
        className="gap-2 text-slate-700"
      >
        <Share2 className="h-4 w-4" />
        Otros medios
      </Button>
    </div>
  );
}
