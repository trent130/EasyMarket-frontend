import { createRequire } from 'node:module';
import { afterEach, describe, expect, it } from 'vitest';

const require = createRequire(import.meta.url);
const CONFIG_PATH = require.resolve('./next.config.js');
const originalApiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;

type RemotePattern = {
  protocol?: string;
  hostname?: string;
  port?: string;
  pathname?: string;
  search?: string;
};

type LoadedConfig = {
  images?: {
    domains?: string[];
    remotePatterns?: RemotePattern[];
  };
};

function loadConfig(apiBaseUrl?: string): LoadedConfig {
  if (apiBaseUrl === undefined) {
    delete process.env.NEXT_PUBLIC_API_BASE_URL;
  } else {
    process.env.NEXT_PUBLIC_API_BASE_URL = apiBaseUrl;
  }
  // next.config.js is CommonJS; drop it from the cache so it re-reads process.env.
  delete require.cache[CONFIG_PATH];
  return require(CONFIG_PATH) as LoadedConfig;
}

function configuredOrigins(config: LoadedConfig): string[] {
  return (config.images?.remotePatterns ?? [])
    .map(({ protocol, hostname, port }) => `${protocol}://${hostname}${port ? `:${port}` : ''}`)
    .sort();
}

afterEach(() => {
  if (originalApiBaseUrl === undefined) {
    delete process.env.NEXT_PUBLIC_API_BASE_URL;
  } else {
    process.env.NEXT_PUBLIC_API_BASE_URL = originalApiBaseUrl;
  }
  delete require.cache[CONFIG_PATH];
});

describe('next.config.js image allowlist', () => {
  it('never allows a wildcard host', () => {
    const config = loadConfig();

    for (const domain of config.images?.domains ?? []) {
      expect(domain).not.toContain('*');
    }
    for (const pattern of config.images?.remotePatterns ?? []) {
      expect(pattern.hostname).toBeTruthy();
      expect(pattern.hostname).not.toContain('*');
    }
    // Remote product images are rendered through next/image, so the allowlist
    // must not be empty either.
    expect(config.images?.remotePatterns?.length).toBeGreaterThan(0);
  });

  it('allows the audited API origin from NEXT_PUBLIC_API_BASE_URL', () => {
    const config = loadConfig('https://api.easymarket.example/api');

    expect(configuredOrigins(config)).toEqual([
      'http://127.0.0.1:8000',
      'https://api.easymarket.example',
    ]);
  });

  it('falls back to the local API origin', () => {
    const config = loadConfig();

    expect(configuredOrigins(config)).toEqual([
      'http://127.0.0.1:8000',
      'http://localhost:8000',
    ]);
  });
});
