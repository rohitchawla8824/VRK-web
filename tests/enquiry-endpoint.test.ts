import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveEnquiryEndpoint } from '../src/enquiryEndpoint';

test('local development uses the Vite proxy', () => {
  assert.equal(resolveEnquiryEndpoint('https://portal.example', true), '/api/enquiries');
});
test('hosted static site submits to the configured portal', () => {
  assert.equal(resolveEnquiryEndpoint('https://portal.example/', false), 'https://portal.example/api/enquiries');
});
test('Node hosting can use the same-origin server proxy', () => {
  assert.equal(resolveEnquiryEndpoint(undefined, false), '/api/enquiries');
  assert.equal(resolveEnquiryEndpoint('https://portal.example', false, true), '/api/enquiries');
});
test('rejects unsafe or incorrectly configured production origins', () => {
  for (const origin of ['http://localhost:4000', 'https://localhost', 'https://portal.example/api/v1', 'https://user:pass@portal.example', 'not-a-url']) {
    assert.throws(() => resolveEnquiryEndpoint(origin, false));
  }
});
