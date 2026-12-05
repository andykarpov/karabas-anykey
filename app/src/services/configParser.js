export class ConfigParserService {
  /**
   * Split the polled pins into rows / cols and orient every matrixMap entry so that
   * pinA is always a row pin and pinB is always a col pin (this is what the firmware expects).
   *
   * Every key is an edge between two pins, so the matrix is a bipartite graph:
   * rows and cols are its two color classes. We 2-color each connected component (BFS)
   * instead of relying on pin numbers, because rows and cols can be interleaved on the
   * ribbon cable in any order (e.g. cols 0-3, rows 4-17, cols 22-25).
   * In each component the side holding the smallest pin becomes the rows side, which keeps
   * the old "lower pin = row" result for simple cables.
   *
   * @param {Array} matrixMap - Initial matrix pin mapping
   * @return {Object} { normalizedMap, topology, conflicts }
   */
  static processMatrixTopology(matrixMap) {
    if (!matrixMap || matrixMap.length === 0) {
      return { normalizedMap: [], topology: { rowPins: [], colPins: [], rowsDetectedCount: 0, colsDetectedCount: 0 }, conflicts: [] };
    }

    // adjacency list
    const adjacency = new Map();
    const link = (a, b) => {
      if (!adjacency.has(a)) adjacency.set(a, new Set());
      adjacency.get(a).add(b);
    };
    matrixMap.forEach(({ pinA, pinB }) => {
      link(pinA, pinB);
      link(pinB, pinA);
    });

    // 2-coloring per connected component; color 0 = row, 1 = col
    const color = new Map();
    const pins = Array.from(adjacency.keys()).sort((a, b) => a - b);
    pins.forEach(start => {
      if (color.has(start)) return; // start is the smallest pin of a new component
      color.set(start, 0);
      const queue = [start];
      while (queue.length > 0) {
        const pin = queue.shift();
        adjacency.get(pin).forEach(next => {
          if (!color.has(next)) {
            color.set(next, 1 - color.get(pin));
            queue.push(next);
          }
        });
      }
    });

    const conflicts = [];
    const normalizedMap = matrixMap.map(item => {
      const { pinA, pinB } = item;
      let rowPin = Math.min(pinA, pinB);
      let colPin = Math.max(pinA, pinB);

      if (color.get(pinA) !== color.get(pinB)) {
        rowPin = color.get(pinA) === 0 ? pinA : pinB;
        colPin = color.get(pinA) === 0 ? pinB : pinA;
      } else {
        // odd cycle: these pins can't be split into rows / cols (wrong press, ghosting, short)
        conflicts.push({ keyIndex: item.keyIndex, pinA: rowPin, pinB: colPin });
        console.warn(`⚡ [Parser Service]: Key #${item.keyIndex} (pins ${rowPin}, ${colPin}) conflicts with the matrix topology.`);
      }

      return {
        ...item,
        pinA: rowPin,
        pinB: colPin
      };
    });

    const uniqueRows = pins.filter(pin => color.get(pin) === 0);
    const uniqueCols = pins.filter(pin => color.get(pin) === 1);

    return {
      normalizedMap,
      topology: {
        rowPins: uniqueRows,
        colPins: uniqueCols,
        rowsDetectedCount: uniqueRows.length,
        colsDetectedCount: uniqueCols.length
      },
      conflicts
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
