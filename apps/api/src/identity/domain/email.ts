/** Una persona, un correo: se ignoran mayúsculas y espacios alrededor. */
export function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

/** Para la consola de desarrollo: deja ver solo la primera letra y el dominio. */
export function maskEmail(email: string): string {
  return email.replace(/(.)[^@]*/, '$1***');
}
