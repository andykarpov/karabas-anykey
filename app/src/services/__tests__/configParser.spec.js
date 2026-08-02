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

  it('should cleanup intersections', () => {
    const mockMatrixMap = [
      { keyIndex: 0, pinA: 4, pinB: 5 },
      { keyIndex: 1, pinA: 5, pinB: 12 }
    ];

    const warnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});

    const { topology } = ConfigParserService.processMatrixTopology(mockMatrixMap);

    expect(topology.rowPins).toContain(4);
    expect(topology.rowPins).toContain(5);
    
    expect(topology.colPins).toContain(12);
    expect(topology.colPins).not.toContain(5);
    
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
      hidLayers: { base: ['KEY_A', 'KEY_B'], fn: ['KEY_NONE', 'KEY_NONE'] }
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
