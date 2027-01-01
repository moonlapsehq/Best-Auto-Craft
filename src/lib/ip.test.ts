import test from 'node:test';
import assert from 'node:assert/strict';
import { visitorIp } from './ip.ts';

const ip = (h: Record<string, string>) => visitorIp(new Headers(h));

test('visitors behind Cloudflare are told apart', () => {
  assert.equal(ip({ 'x-real-ip': '172.67.158.26', 'cf-connecting-ip': '27.34.1.2' }), '27.34.1.2');
  assert.equal(ip({ 'x-real-ip': '2606:4700:3037::1', 'cf-connecting-ip': '2400:1a00::5' }), '2400:1a00::5');
});

test('a visitor cannot make up an address', () => {
  assert.equal(ip({ 'x-real-ip': '27.34.1.2', 'cf-connecting-ip': '1.1.1.1' }), '27.34.1.2');
  assert.equal(ip({ 'x-real-ip': '172.67.158.26', 'cf-connecting-ip': 'nonsense' }), '172.67.158.26');
  assert.equal(ip({ 'x-forwarded-for': '9.9.9.9, 27.34.1.2', 'cf-connecting-ip': '1.1.1.1' }), '27.34.1.2');
  assert.equal(ip({}), 'local');
});
