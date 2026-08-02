export class ConfigParserService {
  /**
   * Normalize a matrixMap (sort pins by min/max) and calculate a clean cable topology.
   * @param {Array} matrixMap - Initial matrix pin mapping
   * @return {Object} { normalizedMap, topology }
   */
  static processMatrixTopology(matrixMap) {
    if (!matrixMap || matrixMap.length === 0) {
      return { normalizedMap: [], topology: { rowPins: [], colPins: [], rowsDetectedCount: 0, colsDetectedCount: 0 } };
    }

    const finalRows = new Set();
    const finalCols = new Set();

    const normalizedMap = matrixMap.map(item => {
      const correctA = Math.min(item.pinA, item.pinB);
      const correctB = Math.max(item.pinA, item.pinB);
      
      finalRows.add(correctA);
      finalCols.add(correctB);

      return {
        ...item,
        pinA: correctA,
        pinB: correctB
      };
    });

    // remove intersections
    finalRows.forEach(pin => {
      if (finalCols.has(pin)) {
        finalCols.delete(pin);
        console.warn(`⚡ [Parser Service]: Pin ${pin} has been removed from the columns (already used as row).`);
      }
    });

    const uniqueRows = Array.from(finalRows).sort((a, b) => a - b);
    const uniqueCols = Array.from(finalCols).sort((a, b) => a - b);

    return {
      normalizedMap,
      topology: {
        rowPins: uniqueRows,
        colPins: uniqueCols,
        rowsDetectedCount: uniqueRows.length,
        colsDetectedCount: uniqueCols.length
      }
    };
  }

  /**
   * Validates the incoming JSON config
   * @param {Object} rawJson 
   * @return {Object} Cleaned and ready config
   */
  static validateAndRepair(rawJson) {
    if (!rawJson.modelName || !rawJson.totalKeys || !rawJson.matrixMap || !rawJson.hidLayers) {
      throw new Error("Missing required fields.");
    }

    const repaired = { ...rawJson };

    if (repaired.rowLayouts && repaired.rowsCount !== repaired.rowLayouts.length) {
      repaired.rowsCount = repaired.rowLayouts.length;
    }

    const { normalizedMap, topology } = this.processMatrixTopology(repaired.matrixMap);
    repaired.matrixMap = normalizedMap;
    repaired.topology = topology;

    return repaired;
  }
}
