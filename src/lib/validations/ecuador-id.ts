/**
 * Valida una cédula de identidad ecuatoriana (10 dígitos, algoritmo módulo 10).
 */
export function isValidEcuadorianCedula(raw: string): boolean {
  const cedula = raw.trim();
  if (!/^\d{10}$/.test(cedula)) return false;

  const province = Number(cedula.slice(0, 2));
  const validProvince = (province >= 1 && province <= 24) || province === 30;
  if (!validProvince) return false;

  const thirdDigit = Number(cedula[2]);
  if (thirdDigit >= 6) return false;

  const coefficients = [2, 1, 2, 1, 2, 1, 2, 1, 2];
  let sum = 0;

  for (let i = 0; i < 9; i++) {
    let product = Number(cedula[i]) * coefficients[i];
    if (product >= 10) product -= 9;
    sum += product;
  }

  const checkDigit = (10 - (sum % 10)) % 10;
  return checkDigit === Number(cedula[9]);
}

/**
 * Valida un número telefónico ecuatoriano (convencional o celular).
 * Acepta formatos como 0991234567, +593991234567, 062997800.
 */
export function isValidEcuadorianPhone(raw: string): boolean {
  const cleaned = raw.replace(/[\s()-]/g, "");
  return /^(?:\+593|593|0)(?:9\d{8}|[2-7]\d{7})$/.test(cleaned);
}

export function normalizePhone(raw: string): string {
  return raw.replace(/[\s()-]/g, "").trim();
}
