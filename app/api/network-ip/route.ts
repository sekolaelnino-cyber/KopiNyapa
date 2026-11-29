import { NextResponse } from 'next/server';
import os from 'os';

export async function GET() {
  const ifaces = os.networkInterfaces();
  const candidateIps: { name: string; ip: string; isWifi: boolean }[] = [];

  for (const name of Object.keys(ifaces)) {
    const list = ifaces[name] || [];
    for (const net of list) {
      if (net.family === 'IPv4' && !net.internal) {
        const isVirtual =
          name.toLowerCase().includes('virtual') ||
          net.address.startsWith('192.168.56.') ||
          net.address.startsWith('169.254.');
        const isWifi =
          name.toLowerCase().includes('wi-fi') ||
          name.toLowerCase().includes('wifi') ||
          name.toLowerCase().includes('wlan');
        if (!isVirtual) {
          candidateIps.push({ name, ip: net.address, isWifi });
        }
      }
    }
  }

  const best = candidateIps.find((c) => c.isWifi) || candidateIps[0];
  const primaryIp = best ? best.ip : '192.168.0.132';

  return NextResponse.json({
    ip: primaryIp,
    port: 3000,
    baseUrl: `http://${primaryIp}:3000`,
    all: candidateIps,
  });
}
