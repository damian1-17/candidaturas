"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertCircle, Loader2, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert } from "@/components/ui/alert";
import { loginAdminAction } from "@/app/admin/actions";

export function AdminLoginForm({
  isConfigured,
  redirectTo = "/admin/dashboard",
  initialMessage,
}: {
  isConfigured: boolean;
  redirectTo?: string;
  initialMessage?: string | null;
}) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(initialMessage ?? null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const result = await loginAdminAction({ email, password });
      if (!result.ok) {
        setError(result.error ?? "No se pudo iniciar sesión.");
        return;
      }
      const safeRedirect = redirectTo.startsWith("/admin")
        ? redirectTo
        : "/admin/dashboard";
      router.push(safeRedirect);
      router.refresh();
    } catch {
      setError("Ocurrió un error al validar tus credenciales.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {!isConfigured && (
        <Alert variant="warning" className="flex items-start gap-2.5">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
          <div className="text-xs leading-relaxed">
            Supabase aún no está configurado. Define{" "}
            <code className="rounded bg-amber-100 px-1">
              NEXT_PUBLIC_SUPABASE_URL
            </code>{" "}
            y{" "}
            <code className="rounded bg-amber-100 px-1">
              NEXT_PUBLIC_SUPABASE_ANON_KEY
            </code>{" "}
            en <code className="rounded bg-amber-100 px-1">.env.local</code> o
            Vercel para habilitar el acceso administrativo.
          </div>
        </Alert>
      )}

      {error && (
        <Alert variant="destructive" className="flex items-start gap-2.5">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-700" />
          <span>{error}</span>
        </Alert>
      )}

      <div className="space-y-2">
        <Label htmlFor="email">Correo electrónico</Label>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="admin@utn.edu.ec"
          disabled={!isConfigured || loading}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="password">Contraseña</Label>
        <Input
          id="password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          disabled={!isConfigured || loading}
        />
      </div>

      <Button
        type="submit"
        className="w-full"
        disabled={!isConfigured || loading}
      >
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Verificando...
          </>
        ) : (
          <>
            <Lock className="h-4 w-4" />
            Iniciar sesión
          </>
        )}
      </Button>
    </form>
  );
}
