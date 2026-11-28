import { networkInterfaces } from 'node:os';
import type { NextConfig } from 'next';
import { PHASE_DEVELOPMENT_SERVER } from 'next/constants';

const privateIpv4 = /^(10\.|172\.(1[6-9]|2\d|3[01])\.|192\.168\.)/;

function config(phase: string): NextConfig {
  const settings: NextConfig = {
    output: 'export',
    images: { unoptimized: true },
    trailingSlash: true,
    devIndicators: false,
  };

  if (phase === PHASE_DEVELOPMENT_SERVER) {
    // Phones open the dev server using this machine's current Wi-Fi address.
    const lanHosts = Object.values(networkInterfaces())
      .flatMap(interfaces => interfaces ?? [])
      .filter(({ family, internal, address }) => family === 'IPv4' && !internal && privateIpv4.test(address))
      .map(({ address }) => address);
    settings.allowedDevOrigins = ['127.0.0.1', ...lanHosts];
  }

  return settings;
}

export default config;
