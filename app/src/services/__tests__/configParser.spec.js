import { describe, it, expect, vi } from 'vitest';
import { ConfigParserService } from '../configParser';

describe('ConfigParserService', () => {
  
  it('should normalize pinA and pinB', () => {
    const mockMatrixMap = [
      { keyIndex: 0, pinA: 11, pinB: 4 },
      { keyIndex: 1, pinA: 2,  pinB: 8 }
    ];

    const { normalizedMap } = ConfigParserService.processMatrixTopology(mockMatrixMap);

    expect(normalizedMap[0].pinA).toBe(4);
    expect(normalizedMap[0].pinB).toBe(11);

    expect(normalizedMap[1].pinA).toBe(2);
    expect(normalizedMap[1].pinB).toBe(8);
  });

  it('should split a chain of pins into rows / cols without intersections', () => {
    const mockMatrixMap = [
      { keyIndex: 0, pinA: 4, pinB: 5 },
      { keyIndex: 1, pinA: 5, pinB: 12 }
    ];

    const { topology, normalizedMap, conflicts } = ConfigParserService.processMatrixTopology(mockMatrixMap);

    expect(topology.rowPins).toEqual([4, 12]);
    expect(topology.colPins).toEqual([5]);
    expect(conflicts).toEqual([]);
    // pinA must always be a row pin, pinB a col pin
    expect(normalizedMap[1]).toMatchObject({ pinA: 12, pinB: 5 });
  });

  it('should detect cols split into two groups around the rows (cols 0-3 + 22-25, rows 4-17)', () => {
    const rows = [4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 17];
    const cols = [0, 1, 2, 3, 22, 23, 24, 25];
    const mockMatrixMap = [];
    rows.forEach(r => cols.forEach(c => {
      mockMatrixMap.push({ keyIndex: mockMatrixMap.length, pinA: Math.min(r, c), pinB: Math.max(r, c) });
    }));

    const { topology, normalizedMap, conflicts } = ConfigParserService.processMatrixTopology(mockMatrixMap);

    expect(conflicts).toEqual([]);
    // electrically equivalent transposed matrix: the side with the lowest pin becomes rows
    expect(topology.rowPins).toEqual(cols);
    expect(topology.colPins).toEqual(rows);
    normalizedMap.forEach(item => {
      expect(topology.rowPins).toContain(item.pinA);
      expect(topology.colPins).toContain(item.pinB);
    });
  });

  it('should report conflicts for pins that cannot be split into rows / cols', () => {
    const mockMatrixMap = [
      { keyIndex: 0, pinA: 1, pinB: 2 },
      { keyIndex: 1, pinA: 2, pinB: 3 },
      { keyIndex: 2, pinA: 1, pinB: 3 }
    ];

    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { conflicts } = ConfigParserService.processMatrixTopology(mockMatrixMap);

    expect(conflicts).toEqual([{ keyIndex: 1, pinA: 2, pinB: 3 }]);
    expect(warnSpy).toHaveBeenCalled();
    warnSpy.mockRestore();
  });

  it('should fix incorrect rowsCount by rowLayouts length', () => {
    const brokenJson = {
      modelName: "Test Keyboard",
      totalKeys: 4,
      rowsCount: 99, // bad value
      rowLayouts: [
        1,
        1
      ], 
      matrixMap: [
        { keyIndex: 0, pinA: 0, pinB: 1 },
        { keyIndex: 1, pinA: 0, pinB: 2 }
      ],
      hidLayers: { base: ['A', 'B'], fn: ['NONE', 'NONE'] }
    };

    const repaired = ConfigParserService.validateAndRepair(brokenJson);

    expect(repaired.rowsCount).toBe(2);
    expect(repaired.topology.rowPins).toContain(0);
    expect(repaired.topology.colPins).containSubset([1,2]);
  });

  it('should validate JSON for required fields', () => {
    const invalidJson = { modelName: "Broken" }; // Missing totalKeys, matrixMap etc.

    expect(() => {
      ConfigParserService.validateAndRepair(invalidJson);
    }).toThrow("Missing required fields.");
  });

});
