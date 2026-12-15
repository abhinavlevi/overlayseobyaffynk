export const INPUT_LIMITS = {
  url: 300,
  name: 80,
  displayName: 60,
  email: 160,
  password: 128,
  title: 120,
  description: 600,
  shortText: 160,
  list: 400,
} as const;

/**
 * Strips ASCII control characters (except optional newlines), trims unsafe HTML angle brackets,
 * and enforces a strict maximum character length.
 */
export function cleanText(value: string, maxLength: number = INPUT_LIMITS.shortText): string {
  return value
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .replace(/[<>]/g, '')
    .slice(0, maxLength);
}

export function cleanMultiline(value: string, maxLength: number = INPUT_LIMITS.description): string {
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/[<>]/g, '')
    .slice(0, maxLength);
}

export function cleanUrlInput(value: string, maxLength: number = INPUT_LIMITS.url): string {
  return value
    .replace(/[\u0000-\u001F\u007F\s]/g, '')
    .replace(/[<>"]/g, '')
    .slice(0, maxLength);
}
