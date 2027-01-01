import { BlockList, isIP } from 'node:net';

// Cloudflare's own addresses, from https://www.cloudflare.com/ips/
const CLOUDFLARE = new BlockList();
for (const net of [
  '173.245.48.0/20', '103.21.244.0/22', '103.22.200.0/22', '103.31.4.0/22', '141.101.64.0/18', '108.162.192.0/18', '190.93.240.0/20', '188.114.96.0/20', '197.234.240.0/22', '198.41.128.0/17', '162.158.0.0/15', '104.16.0.0/13', '104.24.0.0/14', '172.64.0.0/13', '131.0.72.0/22',
  '2400:cb00::/32', '2606:4700::/32', '2803:f800::/32', '2405:b500::/32', '2405:8100::/32', '2a06:98c0::/29', '2c0f:f248::/32'
]) {
  const [address, bits] = net.split('/');
  CLOUDFLARE.addSubnet(address, Number(bits), net.includes(':') ? 'ipv6' : 'ipv4');
}

/** The visitor's address. Anyone can send cf-connecting-ip, so it only counts when Cloudflare itself made the connection. */
export function visitorIp(h: Pick<Headers, 'get'>): string {
  // Our own proxy sets x-real-ip, and adds the last x-forwarded-for entry.
  const peer = h.get('x-real-ip')?.trim() || h.get('x-forwarded-for')?.split(',').at(-1)?.trim() || 'local';
  const visitor = h.get('cf-connecting-ip')?.trim(), kind = isIP(peer);
  return visitor && isIP(visitor) && kind && CLOUDFLARE.check(peer, kind === 6 ? 'ipv6' : 'ipv4') ? visitor : peer;
}
