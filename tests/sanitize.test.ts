import test from 'node:test';
import assert from 'node:assert/strict';
import { cleanText, cleanMultiline, cleanUrlInput } from '../src/lib/security/sanitizeInput.ts';

test('cleanText strips control chars, angle brackets, and enforces maxLength', () => {
  const dirty = '<script>alert(1)</script>\u0000Hello World';
  const cleaned = cleanText(dirty, 15);
  assert.equal(cleaned.includes('<'), false);
  assert.equal(cleaned.includes('>'), false);
  assert.equal(cleaned.includes('\u0000'), false);
  assert.ok(cleaned.length <= 15);
});

test('cleanMultiline preserves newlines while stripping control chars', () => {
  const dirty = 'Line 1\nLine 2\u0007<b>ok</b>';
  const cleaned = cleanMultiline(dirty, 50);
  assert.equal(cleaned, 'Line 1\nLine 2bok/b');
});

test('cleanUrlInput removes spaces and unsafe characters', () => {
  const cleaned = cleanUrlInput(' https://example.com/<test> ', 40);
  assert.equal(cleaned, 'https://example.com/test');
});
