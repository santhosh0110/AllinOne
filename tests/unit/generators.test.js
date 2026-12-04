import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildQrPayload,
  generatePassword,
  generateUuids,
  generateRandomNumbers
} from '../../js/logic/generators.js';

test('QR Payload Builder: url, email, phone, wifi escaping', () => {
  assert.equal(buildQrPayload('url', { url: 'https://everydaykit.example' }), 'https://everydaykit.example');
  assert.equal(buildQrPayload('phone', { phone: '+1 555 1234' }), 'tel:+15551234');
  assert.match(buildQrPayload('email', { email: 'a@b.com', subject: 'Hi' }), /^mailto:a@b\.com\?subject=Hi/);
  assert.equal(
    buildQrPayload('wifi', { ssid: 'My;Net', password: 'pw:1', encryption: 'WPA', hidden: false }),
    'WIFI:T:WPA;S:My\\;Net;P:pw\\:1;H:false;;'
  );
  assert.throws(() => buildQrPayload('email', { email: 'invalid' }), /valid email/i);
});

test('Password Generator: crypto randomness, length, and required character sets', () => {
  const { password, strength } = generatePassword({
    length: 20,
    upper: true,
    lower: true,
    numbers: true,
    symbols: true
  });
  assert.equal(password.length, 20);
  assert.match(password, /[A-Z]/);
  assert.match(password, /[a-z]/);
  assert.match(password, /[0-9]/);
  assert.match(password, /[^A-Za-z0-9]/);
  assert.ok(strength.entropyBits > 80);
  assert.throws(() => generatePassword({ length: 12, upper: false, lower: false, numbers: false, symbols: false }), /at least one/i);
});

test('UUID Generator: RFC 4122 v4 compliance and bulk generation', () => {
  const list = generateUuids(5);
  assert.equal(list.length, 5);
  const v4Regex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
  for (const id of list) {
    assert.match(id, v4Regex);
  }
  assert.equal(new Set(list).size, 5);
});

test('Random Number Generator: integer/decimal ranges and validation', () => {
  const ints = generateRandomNumbers({ min: 5, max: 10, count: 20, decimal: false });
  assert.equal(ints.length, 20);
  for (const n of ints) {
    assert.ok(Number.isInteger(n) && n >= 5 && n <= 10);
  }
  const decs = generateRandomNumbers({ min: 0, max: 1, count: 10, decimal: true, precision: 3 });
  for (const n of decs) {
    assert.ok(n >= 0 && n <= 1);
  }
  assert.throws(() => generateRandomNumbers({ min: 20, max: 10 }), /cannot be greater/i);
});
