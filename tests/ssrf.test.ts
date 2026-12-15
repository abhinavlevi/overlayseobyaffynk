import test from 'node:test';
import assert from 'node:assert/strict';
import { validatePublicUrl } from '../src/lib/security/urlGuard.ts';

test('validatePublicUrl blocks loopback, private IPs, metadata endpoints, and non-HTTP protocols', async () => {
  const blocked = [
    'http://127.0.0.1:80',
    'http://localhost:3000',
    'http://169.254.169.254/latest/meta-data',
    'http://10.0.0.1',
    'http://192.168.1.1',
    'http://172.16.0.5',
    'http://[::1]:8080',
    'file:///etc/passwd',
    'ftp://example.com',
  ];

  for (const url of blocked) {
    await assert.rejects(() => validatePublicUrl(url), /blocked|HTTP and HTTPS/i, `Expected block for ${url}`);
  }
});

test('validatePublicUrl allows valid public HTTPS URLs', async () => {
  const parsed = await validatePublicUrl('https://example.com/pricing');
  assert.equal(parsed.hostname, 'example.com');
  assert.equal(parsed.protocol, 'https:');
});
