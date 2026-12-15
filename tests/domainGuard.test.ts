import test from 'node:test';
import assert from 'node:assert/strict';
import {
  parseWorkspaceDomain,
  isUrlAllowedForWorkspaceDomain,
} from '../src/lib/security/domainGuard.ts';

test('parseWorkspaceDomain normalizes root domains, subdomains, paths, and IDNs', () => {
  const root = parseWorkspaceDomain('https://example.com/pricing?utm=1');
  assert.equal(root.rootDomain, 'example.com');
  assert.equal(root.hostname, 'example.com');

  const sub = parseWorkspaceDomain('https://blog.example.com/post');
  assert.equal(sub.rootDomain, 'example.com');
  assert.equal(sub.hostname, 'blog.example.com');

  const multiTld = parseWorkspaceDomain('shop.example.co.uk');
  assert.equal(multiTld.rootDomain, 'example.co.uk');
  assert.equal(multiTld.hostname, 'shop.example.co.uk');

  const idn = parseWorkspaceDomain('https://münchen.de');
  assert.equal(idn.rootDomain, 'xn--mnchen-3ya.de');
});

test('parseWorkspaceDomain rejects localhost, private hostnames, and IP addresses', () => {
  assert.throws(() => parseWorkspaceDomain('http://localhost:3000'));
  assert.throws(() => parseWorkspaceDomain('http://127.0.0.1'));
  assert.throws(() => parseWorkspaceDomain('https://app.internal'));
});

test('isUrlAllowedForWorkspaceDomain allows root, www, nested subdomains, and IDN subdomains', () => {
  assert.equal(isUrlAllowedForWorkspaceDomain('https://example.com', 'example.com').allowed, true);
  assert.equal(isUrlAllowedForWorkspaceDomain('https://www.example.com', 'example.com').allowed, true);
  assert.equal(isUrlAllowedForWorkspaceDomain('https://blog.example.com', 'example.com').allowed, true);
  assert.equal(isUrlAllowedForWorkspaceDomain('https://docs.api.example.com/v1?x=1', 'example.com').allowed, true);
  assert.equal(isUrlAllowedForWorkspaceDomain('https://blog.münchen.de', 'münchen.de').allowed, true);
});

test('isUrlAllowedForWorkspaceDomain blocks unrelated, similar-looking, and malicious suffix domains', () => {
  assert.equal(isUrlAllowedForWorkspaceDomain('https://anotherdomain.com', 'example.com').allowed, false);
  assert.equal(isUrlAllowedForWorkspaceDomain('https://example.org', 'example.com').allowed, false);
  assert.equal(isUrlAllowedForWorkspaceDomain('https://example-company.com', 'example.com').allowed, false);
  assert.equal(isUrlAllowedForWorkspaceDomain('https://example.com.attacker.com', 'example.com').allowed, false);
});
