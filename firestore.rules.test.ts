import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

/**
 * Static verification of firestore.rules invariants so unit runs without emulator.
 */
describe('firestore.rules security invariants', () => {
  const rules = fs.readFileSync(new URL('./firestore.rules', import.meta.url), 'utf8');

  it('includes rules_version = 2 and global default deny fallback', () => {
    assert.match(rules, /rules_version\s*=\s*'2'/);
    assert.match(rules, /match\s*\/\{document=\*\*\}\s*\{\s*allow read, write:\s*if false;\s*\}/);
  });

  it('never exposes public read on PII collections (orders, serviceRequests, users)', () => {
    const ordersBlock = rules.slice(rules.indexOf('match /orders/{orderId}'), rules.indexOf('match /serviceRequests/{requestId}'));
    assert.ok(!/allow\s+(read|get|list):\s*if\s*true/.test(ordersBlock));
    assert.match(ordersBlock, /isAdmin\(\)\s*\|\|\s*\(isAuthenticated\(\)\s*&&\s*resource\.data\.userId\s*==\s*request\.auth\.uid\)/);

    const serviceBlock = rules.slice(rules.indexOf('match /serviceRequests/{requestId}'), rules.indexOf('match /users/{userId}'));
    assert.ok(!/allow\s+(read|get|list):\s*if\s*true/.test(serviceBlock));
    assert.match(serviceBlock, /isAdmin\(\)\s*\|\|\s*\(isAuthenticated\(\)\s*&&\s*resource\.data\.userId\s*==\s*request\.auth\.uid\)/);
  });

  it('restricts product mutations and unpublished reads to admins', () => {
    const productBlock = rules.slice(rules.indexOf('match /products/{productId}'), rules.indexOf('match /orders/{orderId}'));
    assert.match(productBlock, /resource\.data\.published\s*==\s*true\s*\|\|\s*isAdmin\(\)/);
    assert.match(productBlock, /allow create, update:\s*if isAdmin\(\)/);
    assert.match(productBlock, /allow delete:\s*if isAdmin\(\)/);
  });
});
