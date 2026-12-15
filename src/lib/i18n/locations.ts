import {
  AsYouType,
  getCountries,
  getCountryCallingCode,
  parsePhoneNumberFromString,
  type CountryCode,
} from 'libphonenumber-js';
import type { SelectOption } from '@/components/ui/FormControls';

const FALLBACK_TIMEZONES = [
  'UTC',
  'America/New_York',
  'America/Chicago',
  'America/Denver',
  'America/Los_Angeles',
  'America/Toronto',
  'America/Sao_Paulo',
  'Europe/London',
  'Europe/Paris',
  'Europe/Berlin',
  'Europe/Amsterdam',
  'Asia/Dubai',
  'Asia/Kolkata',
  'Asia/Singapore',
  'Asia/Tokyo',
  'Asia/Seoul',
  'Australia/Sydney',
];

function getRegionDisplayName(code: string): string {
  try {
    const dn = new Intl.DisplayNames(['en'], { type: 'region' });
    return dn.of(code) || code;
  } catch {
    return code;
  }
}

export function getCountryOptions(): SelectOption[] {
  const seen = new Set<string>();
  const list: SelectOption[] = [];

  for (const code of getCountries()) {
    const name = getRegionDisplayName(code);
    if (!name || seen.has(name)) continue;
    seen.add(name);
    list.push({
      value: name,
      label: name,
      hint: code,
    });
  }

  return list.sort((a, b) => a.label.localeCompare(b.label));
}

export function getPhoneCountryOptions(): SelectOption[] {
  return getCountries()
    .map((code) => {
      const calling = getCountryCallingCode(code);
      const name = getRegionDisplayName(code);
      return {
        value: code,
        label: `${name} (+${calling})`,
        hint: `+${calling}`,
      };
    })
    .sort((a, b) => a.label.localeCompare(b.label));
}

export function findCountryCodeByNameOrCode(input?: string | null): CountryCode {
  const raw = String(input || '').trim();
  if (!raw) return 'US';
  const upper = raw.toUpperCase();
  const countries = getCountries();
  if (countries.includes(upper as CountryCode)) {
    return upper as CountryCode;
  }
  const lower = raw.toLowerCase();
  const matched = countries.find((c) => getRegionDisplayName(c).toLowerCase() === lower);
  return (matched as CountryCode) || 'US';
}

function getTimezoneOffsetHint(tz: string): string {
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: tz,
      timeZoneName: 'shortOffset',
    }).formatToParts(new Date());
    const tzPart = parts.find((p) => p.type === 'timeZoneName')?.value;
    return tzPart || 'UTC';
  } catch {
    return 'UTC';
  }
}

export function getTimezoneOptions(): SelectOption[] {
  let zones: string[] = FALLBACK_TIMEZONES;
  try {
    if (typeof Intl !== 'undefined' && 'supportedValuesOf' in Intl) {
      const supported = (Intl as unknown as { supportedValuesOf: (k: string) => string[] }).supportedValuesOf('timeZone');
      if (Array.isArray(supported) && supported.length > 0) {
        zones = Array.from(new Set(['UTC', ...supported]));
      }
    }
  } catch {
    zones = FALLBACK_TIMEZONES;
  }

  return zones.map((tz) => ({
    value: tz,
    label: tz.replace(/_/g, ' '),
    hint: getTimezoneOffsetHint(tz),
  }));
}

export function formatPhoneAsYouType(input: string, countryCode: CountryCode): string {
  const cleaned = input.replace(/[^\d+\s()-]/g, '').slice(0, 24);
  if (!cleaned) return '';
  try {
    return new AsYouType(countryCode).input(cleaned);
  } catch {
    return cleaned;
  }
}

export function validatePhoneInput(
  input: string,
  countryCode: CountryCode
): { valid: boolean; e164: string; international: string; error?: string } {
  const trimmed = input.trim();
  if (!trimmed) {
    return { valid: true, e164: '', international: '' };
  }
  const parsed = parsePhoneNumberFromString(trimmed, countryCode);
  if (!parsed || !parsed.isValid()) {
    return {
      valid: false,
      e164: '',
      international: '',
      error: `Enter a valid phone number for ${getRegionDisplayName(countryCode)} (+${getCountryCallingCode(countryCode)}).`,
    };
  }
  return {
    valid: true,
    e164: parsed.number,
    international: parsed.formatInternational(),
  };
}
