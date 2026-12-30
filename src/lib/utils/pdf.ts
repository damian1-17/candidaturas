export function sanitizePdfFileName(fileName: string): string {
  const base = fileName.replace(/[/\\]/g, "_").trim();
  const safe = base
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9._-]/g, "_")
    .replace(/_+/g, "_")
    .slice(0, 120);

  if (!safe) return "documento.pdf";
  return safe.toLowerCase().endsWith(".pdf") ? safe : `${safe}.pdf`;
}

export function hasPdfExtension(fileName: string): boolean {
  return fileName.trim().toLowerCase().endsWith(".pdf");
}

/**
 * Verifica la firma mágica real de un archivo PDF (%PDF-).
 */
export function hasPdfMagicBytes(bytes: Uint8Array): boolean {
  if (bytes.length < 5) return false;
  return (
    bytes[0] === 0x25 && // %
    bytes[1] === 0x50 && // P
    bytes[2] === 0x44 && // D
    bytes[3] === 0x46 && // F
    bytes[4] === 0x2d // -
  );
}
