import { describe, it, expect, beforeEach, vi } from 'vitest';
import { TemplateModel } from '../../src/models/TemplateModel.js';
import { storageService } from '../../src/services/StorageService.js';

describe('TemplateModel', () => {
  let model;

  beforeEach(() => {
    vi.clearAllMocks();
    model = new TemplateModel();
  });

  it('should initialize with an empty templates array', () => {
    expect(model.getAll()).toEqual([]);
  });

  it('should load default templates if storage is empty', async () => {
    vi.spyOn(storageService, 'get').mockResolvedValueOnce(null);

    await model.load();

    expect(model.getAll().length).toBeGreaterThan(0);
    expect(model.getAll()[0].title).toContain('Khen ngợi');
  });

  it('should add a new template with unique id and save to storage', async () => {
    const setSpy = vi.spyOn(storageService, 'set').mockResolvedValueOnce(true);

    const newTpl = await model.add({ title: 'Test', content: 'Hello World' });

    expect(newTpl.id).toBeDefined();
    expect(newTpl.title).toBe('Test');
    expect(model.getAll()).toContainEqual(newTpl);
    expect(setSpy).toHaveBeenCalled();
  });

  it('should delete a template by id', async () => {
    vi.spyOn(storageService, 'get').mockResolvedValueOnce([
      { id: '1', title: 'A', content: 'A' },
      { id: '2', title: 'B', content: 'B' }
    ]);
    await model.load();
    expect(model.getAll().length).toBe(2);

    const setSpy = vi.spyOn(storageService, 'set').mockResolvedValueOnce(true);
    await model.delete('1');

    expect(model.getAll().length).toBe(1);
    expect(model.getAll()[0].id).toBe('2');
    expect(setSpy).toHaveBeenCalled();
  });
});
