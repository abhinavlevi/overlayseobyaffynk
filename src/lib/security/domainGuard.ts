import { parse as parseTld } from 'tldts';
import net from 'node:net';

export interface ParsedWorkspaceDomain {
  rootDomain: string;
  hostname: string;
  subdomain: string;
  origin: string;
  normalizedUrl: string;
}

export interface DomainMatchResult {
  allowed: boolean;
  reason?: string;
  parsed?: ParsedWorkspaceDomain;
  workspaceRootDomain?: string;
}

/**
 * Normalizes and extracts the registrable root domain using the Public Suffix List (tldts).
 * Handles URLs with schemes, paths, query strings, ports, subdomains, and IDNs (punycode).
 * Rejects IP addresses, localhost, internal hostnames, and invalid TLDs.
 */
export function parseWorkspaceDomain(rawInput: string): ParsedWorkspaceDomain {
  const trimmed = String(rawInput || '').trim();
  if (!trimmed) {
    throw new Error('Website URL or domain is required.');
  }
  if (/\s/.test(trimmed)) {
    throw new Error('Website URL cannot contain spaces.');
  }

  const withScheme = /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(trimmed)
    ? trimmed
    : `https://${trimmed}`;

  let url: URL;
  try {
    url = new URL(withScheme);
  } catch {
    throw new Error('Enter a valid website URL (e.g., https://example.com).');
  }

  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new Error('Only HTTP and HTTPS website URLs are supported.');
  }

  // url.hostname is automatically converted to punycode ASCII by the WHATWG URL parser for IDNs
  const hostname = url.hostname.toLowerCase().replace(/\.+$/, '');
  if (!hostname || hostname === 'localhost' || hostname.endsWith('.local') || hostname.endsWith('.internal')) {
    throw new Error('Localhost and internal hostnames are not permitted.');
  }

  if (net.isIP(hostname.replace(/^\[|\]$/g, ''))) {
    throw new Error('IP addresses cannot be used as a workspace domain.');
  }

  const tldInfo = parseTld(hostname, { allowPrivateDomains: false });
  if (!tldInfo.domain || !tldInfo.isIcann) {
    throw new Error('Enter a valid public domain with a recognized top-level domain (e.g., example.com).');
  }

  const rootDomain = tldInfo.domain.toLowerCase();
  const subdomain = (tldInfo.subdomain || '').toLowerCase();

  return {
    rootDomain,
    hostname,
    subdomain,
    origin: url.origin,
    normalizedUrl: url.toString(),
  };
}

/**
 * Verifies whether a target URL belongs to the workspace's single registered root domain
 * (either the root domain itself or any valid subdomain of that root domain).
 *
 * Explicitly rejects:
 * - Unrelated domains (anotherdomain.com)
 * - Different TLDs (example.org)
 * - Lookalike domains (example-company.com)
 * - Suffix-spoofed domains (example.com.attacker.com)
 */
export function isUrlAllowedForWorkspaceDomain(
  rawUrl: string,
  workspaceRootDomain: string
): DomainMatchResult {
  let target: ParsedWorkspaceDomain;
  try {
    target = parseWorkspaceDomain(rawUrl);
  } catch (err) {
    return {
      allowed: false,
      reason: err instanceof Error ? err.message : 'Invalid target URL.',
    };
  }

  let workspaceDomain: ParsedWorkspaceDomain;
  try {
    workspaceDomain = parseWorkspaceDomain(workspaceRootDomain);
  } catch {
    return {
      allowed: false,
      reason: 'Workspace primary root domain is invalid or not configured.',
    };
  }

  const root = workspaceDomain.rootDomain;
  const hostMatches =
    target.rootDomain === root &&
    (target.hostname === root || target.hostname.endsWith(`.${root}`));

  if (!hostMatches) {
    return {
      allowed: false,
      reason: `URL domain "${target.hostname}" is outside this workspace's primary root domain "${root}". Create a separate workspace for another domain.`,
      parsed: target,
      workspaceRootDomain: root,
    };
  }

  return {
    allowed: true,
    parsed: target,
    workspaceRootDomain: root,
  };
}
