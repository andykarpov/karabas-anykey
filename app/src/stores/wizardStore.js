import { defineStore } from 'pinia';
import { ref, computed, watch } from 'vue';
import { ConfigParserService } from '../services/configParser';
import { LocalizationService } from '../services/localization'; 

export const useWizardStore = defineStore('wizard', () => {

  const currentStep = ref(0);

  const currentLocale = ref(LocalizationService.detectInitialLocale());
  const availableLanguages = LocalizationService.availableLanguages;
  const $t = computed(() => LocalizationService.getTranslation(currentLocale.value));

  const setLocale = (code) => {
    if (Object.hasOwn(LocalizationService.locales, code)) {
      currentLocale.value = code;
    }
  };

  watch(currentLocale, (newLocale) => {
    LocalizationService.syncWithDOM(newLocale);
  }, { immediate: true });

  // Справочник всех шагов приложения
  const stepsDictionary = computed(() => [
    { id: 1, title: $t.value.steps.step1.title, desc: $t.value.steps.step1.desc },
    { id: 2, title: $t.value.steps.step2.title, desc: $t.value.steps.step2.desc },
    { id: 3, title: $t.value.steps.step3.title, desc: $t.value.steps.step3.desc },
    { id: 4, title: $t.value.steps.step4.title, desc: $t.value.steps.step4.desc },
    { id: 5, title: $t.value.steps.step5.title, desc: $t.value.steps.step5.desc }
  ]);

  // Геттер: возвращает объект текущего шага
  const currentStepData = computed(() => {
    return stepsDictionary.find(s => s.id === currentStep.value) || stepsDictionary[0];
  });

  // Геттер: возвращает только текстовое название текущего шага
  const currentStepTitle = computed(() => {
    const stepKey = `step${currentStep.value}`;
    return $t.value.steps[stepKey]?.desc || '';
  });

  const config = ref({
    modelName: '',
    totalKeys: 0,
    rowsCount: 0,
    rowLayouts: [], // Number of keys per row: [num_keys_in_row_1, ...]
    matrixMap: [], // GPIO poll result [ { keyIndex: 0, rowGpio: 4, colGpio: 5 }, ... ]
    hidLayers: {
      base: [], // Base mapping layer
      fn: []    // FN mapping (alternative)
    }
  });

  // GitHub auth status
  const githubUser = ref(null);

  const nextStep = () => { if (currentStep.value < 5) currentStep.value++; };
  const prevStep = () => { if (currentStep.value > 1) currentStep.value--; };

  const initializeHidMapping = () => {
    if (!config.value.hidLayers.base || config.value.hidLayers.base.length !== config.value.totalKeys) {
      config.value.hidLayers.base = Array(config.value.totalKeys).fill('NONE');
    }
    if (!config.value.hidLayers.fn || config.value.hidLayers.fn.length !== config.value.totalKeys) {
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

  // Sum of distributed keys per rows
  const allocatedKeysCount = computed(() => {
    return config.value.rowLayouts.reduce((sum, val) => sum + (val || 0), 0);
  });

  // возможен ли переход на шаг
  const isStepAllowed = (step) => {
    switch (step) {
      case 1:
        return true;
      case 2:
        return config.value.modelName.trim() !== '' && config.value.totalKeys > 0;
      case 3:
        return config.value.modelName.trim() !== '' && config.value.totalKeys > 0 &&
               config.value.rowsCount > 0 && 
               config.value.rowLayouts.every(val => val > 0) && 
               allocatedKeysCount.value === config.value.totalKeys;
      case 4:
        return config.value.modelName.trim() !== '' && config.value.totalKeys > 0 &&
               config.value.rowsCount > 0 && 
               config.value.rowLayouts.every(val => val > 0) && 
               allocatedKeysCount.value === config.value.totalKeys &&
               config.value.hidLayers.base.length === config.value.totalKeys &&
               config.value.hidLayers.fn.length === config.value.totalKeys;
      case 5:
        return config.value.modelName.trim() !== '' && config.value.totalKeys > 0 &&
               config.value.rowsCount > 0 && 
               config.value.rowLayouts.every(val => val > 0) && 
               allocatedKeysCount.value === config.value.totalKeys &&
               config.value.hidLayers.base.length === config.value.totalKeys &&
               config.value.hidLayers.fn.length === config.value.totalKeys &&
               config.value.matrixMap.length === config.value.totalKeys; 
      default:
        return false;
    }
  };

  // валиден ли шаг (можно ли переходить на следующий)
  const isStepValid = computed(() => {
    switch (currentStep.value) {
      case 1:
        return config.value.modelName.trim() !== '' && config.value.totalKeys > 0;
      case 2:
        return config.value.rowsCount > 0 && 
               config.value.rowLayouts.every(val => val > 0) && 
               allocatedKeysCount.value === config.value.totalKeys;
      case 3:
        return config.value.hidLayers.base.length === config.value.totalKeys &&
               config.value.hidLayers.fn.length === config.value.totalKeys;
      case 4:
        return config.value.matrixMap.length === config.value.totalKeys;
      default:
        return true;
    }
  });

  // Automap the 26-pin ribbon cable on rows / cols (After Step 4)
  const autoDetectedMatrix = computed(() => {
    const { topology } = ConfigParserService.processMatrixTopology(config.value.matrixMap);
    
    if (topology.rowsDetectedCount === 0) return null;

    return {
      ...topology,
      resolvedKeys: config.value.matrixMap.map((item) => ({
        keyIndex: item.keyIndex,
        keyName: config.value.hidLayers.base[item.keyIndex].replace('KEY_', ''), 
        physicalPinA: item.pinA,
        physicalPinB: item.pinB,
        baseHidCode: config.value.hidLayers.base[item.keyIndex],
        fnHidCode: config.value.hidLayers.fn[item.keyIndex]
      }))
    };
  });

  // Функция сборки итогового пакета (используется и для МК, и для сохранения файла)
  const buildFinalOutput = () => {
    const { normalizedMap, topology } = ConfigParserService.processMatrixTopology(config.value.matrixMap);
    return {
      modelName: config.value.modelName.trim(),
      totalKeys: config.value.totalKeys,
      rowsCount: config.value.rowsCount,
      rowLayouts: config.value.rowLayouts,
      matrixMap: normalizedMap,
      hidLayers: config.value.hidLayers,
      topology: topology
    };
  };

  return {
    currentStep,
    currentLocale,
    availableLanguages,
    $t,
    setLocale,
    stepsDictionary,
    currentStepData,
    currentStepTitle,
    config,
    githubUser,
    nextStep,
    prevStep,
    isStepValid,
    isStepAllowed,
    allocatedKeysCount,
    initializeRows,
    initializeHidMapping,
    autoDetectedMatrix,
    buildFinalOutput
  };
});
