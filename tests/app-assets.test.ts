import { describe, expect, it } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = join(__dirname, '..');
const app = JSON.parse(readFileSync(join(root, 'app.json'), 'utf8')).expo;

// Reads width, height and colour type from a PNG IHDR chunk.
function pngInfo(rel: string) {
  const buf = readFileSync(join(root, rel));
  expect(buf.subarray(1, 4).toString('ascii')).toBe('PNG');
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20), colorType: buf[25] };
}
const hasAlpha = (colorType: number) => colorType === 4 || colorType === 6;

const splash = app.plugins.find((p: unknown) => Array.isArray(p) && p[0] === 'expo-splash-screen')?.[1];

describe('app icon, splash screen and name', () => {
  it('has a display name', () => {
    expect(typeof app.name).toBe('string');
    expect(app.name.trim().length).toBeGreaterThan(0);
  });

  it('app icon is a 1024×1024 opaque PNG (required by the App Store)', () => {
    const info = pngInfo(app.icon);
    expect([info.width, info.height]).toEqual([1024, 1024]);
    expect(hasAlpha(info.colorType)).toBe(false);
  });

  it('Android adaptive icon layers exist and are square', () => {
    const a = app.android.adaptiveIcon;
    for (const key of ['foregroundImage', 'backgroundImage', 'monochromeImage']) {
      const info = pngInfo(a[key]);
      expect(info.width).toBe(info.height);
      expect(info.width).toBeGreaterThanOrEqual(432);
    }
    expect(hasAlpha(pngInfo(a.foregroundImage).colorType)).toBe(true);
    expect(hasAlpha(pngInfo(a.monochromeImage).colorType)).toBe(true);
    expect(a.backgroundColor).toMatch(/^#[0-9A-Fa-f]{6}$/);
  });

  it('splash screen is configured for light and dark mode', () => {
    expect(splash).toBeDefined();
    expect(existsSync(join(root, splash.image))).toBe(true);
    expect(existsSync(join(root, splash.dark.image))).toBe(true);
    expect(hasAlpha(pngInfo(splash.image).colorType)).toBe(true);
    expect(splash.backgroundColor).toMatch(/^#[0-9A-Fa-f]{6}$/);
    expect(splash.dark.backgroundColor).toMatch(/^#[0-9A-Fa-f]{6}$/);
    expect(splash.backgroundColor).not.toBe(splash.dark.backgroundColor);
  });

  it('favicon exists', () => {
    expect(pngInfo(app.web.favicon).width).toBe(48);
  });
});
