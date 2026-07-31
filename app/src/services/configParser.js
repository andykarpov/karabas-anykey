export class ConfigParserService {
  /**
   * Нормализует matrixMap (сортировка min/max) и вычисляет чистую топологию шлейфа.
   * @param {Array} matrixMap - Исходная карта пинов кнопок
   * @return {Object} { normalizedMap, topology }
   */
  static processMatrixTopology(matrixMap) {
    if (!matrixMap || matrixMap.length === 0) {
      return { normalizedMap: [], topology: { rowPins: [], colPins: [], rowsDetectedCount: 0, colsDetectedCount: 0 } };
    }

    const finalRows = new Set();
    const finalCols = new Set();

    // 1. Нормализуем пары по min/max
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

    // 2. Очищаем пересечения (защита от КЗ)
    finalRows.forEach(pin => {
      if (finalCols.has(pin)) {
        finalCols.delete(pin);
        console.warn(`⚡ [Parser Service]: Пин ${pin} удален из колонок (занят под ряд).`);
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
   * Полностью валидирует и лечит прилетевший JSON файл конфигурации
   * @param {Object} rawJson 
   * @return {Object} Очищенный и готовый к работе объект конфигурации
   */
  static validateAndRepair(rawJson) {
    if (!rawJson.modelName || !rawJson.totalKeys || !rawJson.matrixMap || !rawJson.hidLayers) {
      throw new Error("В файле отсутствуют обязательные поля конфигурации.");
    }

    const repaired = { ...rawJson };

    // Исправляем rowsCount под длину rowLayouts
    if (repaired.rowLayouts && repaired.rowsCount !== repaired.rowLayouts.length) {
      repaired.rowsCount = repaired.rowLayouts.length;
    }

    // Прогоняем через общую нормализацию
    const { normalizedMap, topology } = this.processMatrixTopology(repaired.matrixMap);
    repaired.matrixMap = normalizedMap;
    repaired.topology = topology;

    return repaired;
  }
}
