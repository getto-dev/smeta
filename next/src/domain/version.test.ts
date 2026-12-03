import { describe, expect, it } from 'vitest';
import { compareVersions, isNewerVersion } from './version';

describe('compareVersions', () => {
  it('сравнивает числовые части, а не строки', () => {
    expect(compareVersions('1.10.0', '1.9.0')).toBe(1);
    expect(compareVersions('1.0.0', '1.0.0')).toBe(0);
    expect(compareVersions('1.0.0', '1.0.1')).toBe(-1);
  });

  it('дополняет недостающие части нулями', () => {
    expect(compareVersions('2', '2.0.0')).toBe(0);
    expect(compareVersions('2.1', '2.0.9')).toBe(1);
  });

  it('понимает предрелизные суффиксы', () => {
    expect(compareVersions('1.2.0-beta', '1.1.9')).toBe(1);
  });

  it('отвечает на вопрос «новее ли»', () => {
    expect(isNewerVersion('1.2.0', '1.1.0')).toBe(true);
    expect(isNewerVersion('1.1.0', '1.1.0')).toBe(false);
    expect(isNewerVersion('1.0.9', '1.1.0')).toBe(false);
  });
});
