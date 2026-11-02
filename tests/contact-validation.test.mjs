import assert from 'node:assert/strict';
import test from 'node:test';
import { validateContact } from '../src/components/contact-validation.ts';

const draft = { name: 'João Silva', email: 'joao+batch@example.eu', message: 'I would like to build with you.' };

test('accepts a complete message and surrounding whitespace without changing the draft', () => {
  const values = { name: ` ${draft.name} `, email: ` ${draft.email} `, message: ` ${draft.message} ` };
  const original = { ...values };
  assert.deepEqual(validateContact(values), {});
  assert.deepEqual(values, original);
});

test('identifies every missing field, including whitespace-only values', () => {
  assert.deepEqual(Object.keys(validateContact({ name: '  ', email: '\n', message: '\t' })), ['name', 'email', 'message']);
});

test('rejects incomplete addresses and whitespace inside an email address', () => {
  for (const email of ['person', 'person@', '@example.eu', 'person@example', 'person @example.eu', 'person\n@example.eu']) {
    assert.equal(typeof validateContact({ ...draft, email }).email, 'string', email);
  }
});

test('accepts values at the documented length limits', () => {
  assert.deepEqual(validateContact({ name: 'n'.repeat(100), email: `${'e'.repeat(243)}@example.eu`, message: 'm'.repeat(4000) }), {});
});

test('rejects fields above their length limits', () => {
  const errors = validateContact({ name: 'n'.repeat(101), email: `${'e'.repeat(244)}@example.eu`, message: 'm'.repeat(4001) });
  assert.deepEqual(Object.keys(errors), ['name', 'email', 'message']);
});
