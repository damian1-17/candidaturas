import type { Metadata } from "next";
import { Toaster } from "sonner";
import { MotionProvider } from "@/components/ui/motion";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Candidaturas IEEE-UTN 2027",
    template: "%s | Candidaturas IEEE-UTN 2027",
  },
  description:
    "Plataforma oficial para el registro, recepción y revisión de candidaturas a los cargos directivos de la Rama Estudiantil IEEE de la Universidad Técnica del Norte, período 2027.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <body className="min-h-screen bg-[var(--background)] text-[var(--foreground)] antialiased">
        <MotionProvider>
          {children}
          <Toaster position="top-right" richColors closeButton />
        </MotionProvider>
      </body>
    </html>
  );
}
