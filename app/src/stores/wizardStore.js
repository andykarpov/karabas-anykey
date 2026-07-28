import { defineStore } from 'pinia';
import { ref, computed } from 'vue';

export const useWizardStore = defineStore('wizard', () => {

  const currentStep = ref(1);

 // Справочник всех шагов приложения
  const stepsDictionary = [
    { id: 1, title: 'Параметры', desc: 'Основные параметры модели' },
    { id: 2, title: 'Матрица', desc: 'Конфигурация рядов клавиатуры' },
    { id: 3, title: 'Имена', desc: 'Визуальный макет и именование клавиш' },
    { id: 4, title: 'Опрос', desc: 'Интерактивный опрос шлейфа контроллера' },
    { id: 5, title: 'Макросы', desc: 'Назначение USB HID кодов и слоев FN' },
    { id: 6, title: 'Финал', desc: 'Анализ топологии и публикация сборки' }
  ];

  // Геттер: возвращает объект текущего шага
  const currentStepData = computed(() => {
    return stepsDictionary.find(s => s.id === currentStep.value) || stepsDictionary[0];
  });

  // Геттер: возвращает только текстовое название текущего шага
  const currentStepTitle = computed(() => currentStepData.value.desc);

  const config = ref({
    modelName: '',
    totalKeys: 0,
    rowsCount: 0,
    rowLayouts: [], // Number of keys per row: [num_keys_in_row_1, ...]
    keyNames: [], // Array of key names [ "Esc", "1", "2", ... ]
    matrixMap: [], // GPIO poll result [ { keyIndex: 0, rowGpio: 4, colGpio: 5 }, ... ]
    hidLayers: {
      base: [], // Base mapping layer
      fn: []    // FN mapping (alternative)
    }
  });

  // GitHub auth status
  const githubUser = ref(null);

  const nextStep = () => { if (currentStep.value < 6) currentStep.value++; };
  const prevStep = () => { if (currentStep.value > 1) currentStep.value--; };

  const initializeHidMapping = () => {
    if (config.value.hidLayers.base.length !== config.value.totalKeys) {
      config.value.hidLayers.base = Array(config.value.totalKeys).fill('NONE');
    }
    if (config.value.hidLayers.fn.length !== config.value.totalKeys) {
      config.value.hidLayers.fn = Array(config.value.totalKeys).fill('NONE');
    }
  };

  // step 2: number of keys per row
  const initializeRows = () => {
    const currentLength = config.value.rowLayouts.length;
    if (currentLength < config.value.rowsCount) {
      for (let i = currentLength; i < config.value.rowsCount; i++) {
        config.value.rowLayouts.push(0);
      }
    } else if (currentLength > config.value.rowsCount) {
      config.value.rowLayouts = config.value.rowLayouts.slice(0, config.value.rowsCount);
    }
  };

  // Step 3: key names init per row
  const initializeKeyNames = () => {
    const currentLength = config.value.keyNames.length;
    if (currentLength < config.value.totalKeys) {
      for (let i = currentLength; i < config.value.totalKeys; i++) {
        config.value.keyNames.push(`K${i + 1}`);
      }
    } else if (currentLength > config.value.totalKeys) {
      config.value.keyNames = config.value.keyNames.slice(0, config.value.totalKeys);
    }
  };

  // Sum of distributed keys per rows
  const allocatedKeysCount = computed(() => {
    return config.value.rowLayouts.reduce((sum, val) => sum + (val || 0), 0);
  });

  const isStepValid = computed(() => {
    switch (currentStep.value) {
      case 1:
        return config.value.modelName.trim() !== '' && config.value.totalKeys > 0;
      case 2:
        return config.value.rowsCount > 0 && 
               config.value.rowLayouts.every(val => val > 0) && 
               allocatedKeysCount.value === config.value.totalKeys;
      case 3:
        return config.value.keyNames.length === config.value.totalKeys && 
               config.value.keyNames.every(name => name.trim() !== '');
      case 4:
        return config.value.matrixMap.length === config.value.totalKeys;
      case 5:
        return config.value.hidLayers.base.length === config.value.totalKeys &&
               config.value.hidLayers.fn.length === config.value.totalKeys;
      default:
        return true;
    }
  });

  // Automap the 26-pin ribbon cable on rows / cols (After Step 4)
  const autoDetectedMatrix = computed(() => {
    if (config.value.matrixMap.length === 0) return null;
    const setA = new Set();
    const setB = new Set();
    config.value.matrixMap.forEach(item => {
      setA.add(item.pinA);
      setB.add(item.pinB);
    });
    const groupA = Array.from(setA).sort((a, b) => a - b);
    const groupB = Array.from(setB).sort((a, b) => a - b);

    return {
      rowsDetectedCount: groupA.length,
      colsDetectedCount: groupB.length,
      rowPins: groupA,
      colPins: groupB,
      resolvedKeys: config.value.matrixMap.map(item => ({
        keyIndex: item.keyIndex,
        keyName: config.value.keyNames[item.keyIndex],
        physicalPinA: item.pinA,
        physicalPinB: item.pinB,
        baseHidCode: config.value.hidLayers.base[item.keyIndex],
        fnHidCode: config.value.hidLayers.fn[item.keyIndex]
      }))
    };
  });

  return {
    currentStep,
    stepsDictionary,
    currentStepData,
    currentStepTitle,
    config,
    githubUser,
    nextStep,
    prevStep,
    isStepValid,
    allocatedKeysCount,
    initializeRows,
    initializeKeyNames,
    initializeHidMapping,
    autoDetectedMatrix
  };
});
