import { describe, it, expect, vi } from 'vitest';
import { ConfigParserService } from '../configParser';

describe('ConfigParserService', () => {
  
  it('должен правильно нормализовать pinA и pinB по принципу min/max', () => {
    // Входной "зеркальный" массив, где пины перепутаны местами
    const mockMatrixMap = [
      { keyIndex: 0, pinA: 11, pinB: 4 },
      { keyIndex: 1, pinA: 2,  pinB: 8 }
    ];

    const { normalizedMap } = ConfigParserService.processMatrixTopology(mockMatrixMap);

    // Проверяем, что меньший пин стал pinA, а больший - pinB
    expect(normalizedMap[0].pinA).toBe(4);
    expect(normalizedMap[0].pinB).toBe(11);
    
    expect(normalizedMap[1].pinA).toBe(2);
    expect(normalizedMap[1].pinB).toBe(8);
  });

  it('должен принудительно удалять пересечения пинов из колонок для защиты от КЗ', () => {
    // Ситуация, когда пин 5 одновременно является и pinA (ряд), и pinB (колонка)
    const mockMatrixMap = [
      { keyIndex: 0, pinA: 4, pinB: 5 },
      { keyIndex: 1, pinA: 5, pinB: 12 }
    ];

    // Шпионим за console.warn, чтобы убедиться, что триггер защиты сработал
    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

    const { topology } = ConfigParserService.processMatrixTopology(mockMatrixMap);

    // Пин 5 должен остаться в рядах, но исчезнуть из колонок
    expect(topology.rowPins).toContain(4);
    expect(topology.rowPins).toContain(5);
    
    expect(topology.colPins).toContain(12);
    expect(topology.colPins).not.toContain(5); // Успешно вырезан!
    
    expect(warnSpy).toHaveBeenCalled();
    warnSpy.mockRestore();
  });

  it('должен успешно лечить rowsCount на основе длины rowLayouts', () => {
    const brokenJson = {
      modelName: "Test Keyboard",
      totalKeys: 4,
      rowsCount: 99, // Сбойное значение
      rowLayouts: [
        1,
        1
      ], 
      matrixMap: [
        { keyIndex: 0, pinA: 0, pinB: 1 },
        { keyIndex: 1, pinA: 0, pinB: 2 }
      ],
      hidLayers: { base: ['KEY_A', 'KEY_B'], fn: ['KEY_NONE', 'KEY_NONE'] }
    };

    const repaired = ConfigParserService.validateAndRepair(brokenJson);

    // Проверяем, что rowsCount автоматически исправился на 2
    expect(repaired.rowsCount).toBe(2);
    expect(repaired.topology.rowPins).toContain(0);
    expect(repaired.topology.colPins).containSubset([1,2]);
  });

  it('должен выбрасывать ошибку, если в JSON отсутствуют обязательные поля', () => {
    const invalidJson = { modelName: "Broken" }; // Нет totalKeys, matrixMap и т.д.

    expect(() => {
      ConfigParserService.validateAndRepair(invalidJson);
    }).toThrow("В файле отсутствуют обязательные поля конфигурации.");
  });

});
