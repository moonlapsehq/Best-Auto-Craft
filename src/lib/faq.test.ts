import test from 'node:test';
import assert from 'node:assert/strict';
import { serviceById } from '../content/services.ts';
import { serviceHeading } from './faq.ts';

test('a service heading says the work and the city, in both languages', () => {
  assert.deepEqual(serviceHeading(serviceById('clutch')!), ['Clutch repair in Pokhara', 'पोखरामा क्लच सेवा']);
  assert.deepEqual(serviceHeading(serviceById('ac')!), ['Car and van AC repair in Pokhara', 'पोखरामा एसी सेवा']);
});
