import { describe, it, expect, beforeEach, vi } from 'vitest';
import { SettingsModel } from '../../src/models/SettingsModel.js';
import { storageService } from '../../src/services/StorageService.js';

describe('SettingsModel', () => {
  let model;

  beforeEach(() => {
    vi.clearAllMocks();
    model = new SettingsModel();
  });

  it('should initialize with default values', () => {
    expect(model.language).toBe('vi');
    expect(model.wpm).toBe(60);
    expect(model.enableTypos).toBe(true);
    expect(model.typoProbability).toBe(0.02);
  });

  it('should load settings from storageService', async () => {
    vi.spyOn(storageService, 'get').mockResolvedValueOnce({
      language: 'en',
      wpm: 100,
      enableTypos: false
    });

    await model.load();

    expect(model.language).toBe('en');
    expect(model.wpm).toBe(100);
    expect(model.enableTypos).toBe(false);
  });

  it('should save settings to storageService when updated', async () => {
    const setSpy = vi.spyOn(storageService, 'set').mockResolvedValueOnce(true);

    await model.update({ wpm: 30, language: 'en' });

    expect(model.wpm).toBe(30);
    expect(model.language).toBe('en');
    expect(setSpy).toHaveBeenCalledWith('yt_typer_settings', {
      language: 'en',
      wpm: 30,
      enableTypos: true,
      typoProbability: 0.02
    });
  });
});
