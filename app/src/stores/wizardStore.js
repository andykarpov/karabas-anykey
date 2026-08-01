import { defineStore } from 'pinia';
import { ref, computed, watch } from 'vue';
import { ConfigParserService } from '../services/configParser';
import en from '../locales/en';
import es from '../locales/es';
import de from '../locales/de';
import fr from '../locales/fr';
import nl from '../locales/nl';
import pt from '../locales/pt';
import ru from '../locales/ru';
import uk from '../locales/uk';

export const useWizardStore = defineStore('wizard', () => {

  const currentStep = ref(1);

  const locales = { en, es, de, fr, nl, pt, ru, uk };

  const detectInitialLocale = () => {
    // Сначала проверяем LocalStorage (менял ли пользователь язык руками ранее)
    const savedLang = localStorage.getItem('karabas_anykey_lang');
    if (savedLang && Object.hasOwn(locales, savedLang)) {
      return savedLang;
    }

    if (typeof navigator === 'undefined' || !navigator.language) {
      return 'en'; // Дефолт, если мы в тестовой среде Node.js
    }
    
    // Вытаскиваем двухбуквенный код из браузера (например, "de-CH" -> "de")
    const browserLang = navigator.language.split('-')[0].toLowerCase();
    
    // Если язык браузера поддерживается нашим проектом — включаем его
    if (Object.hasOwn(locales, browserLang)) {
      return browserLang;
    }
    
    // Иначе жесткий fallback на английский
    return 'en';
  };

  const currentLocale = ref(detectInitialLocale());

  const $t = computed(() => locales[currentLocale.value] || locales['en']);

  const availableLanguages = [
    { code: 'en', label: 'English', flag: '🇬🇧' },
    { code: 'es', label: 'Español', flag: '🇪🇸' },
    { code: 'de', label: 'Deutsch', flag: '🇩🇪' },
    { code: 'fr', label: 'Français', flag: '🇫🇷' },
    { code: 'nl', label: 'Nederlands', flag: '🇳🇱' },
    { code: 'pt', label: 'Português', flag: '🇵🇹' },
    { code: 'ru', label: 'Русский', flag: '🇷🇺' },
    { code: 'uk', label: 'Українська', flag: '🇺🇦' },
  ];

  watch(currentLocale, (newLocale) => {
    localStorage.setItem('karabas_anykey_lang', newLocale);
    if (typeof document !== 'undefined' && document.documentElement) {
      document.documentElement.setAttribute('lang', newLocale);
      document.title = $t.value.title || 'Karabas Anykey Wizard';
    }
  }, { immediate: true });

  const setLocale = (code) => {
    // Динамически проверяем: импортирован ли вообще такой языковой пакет в locales?
    if (Object.hasOwn(locales, code)) {
      currentLocale.value = code;
    } else {
      console.warn(`⚠ [Locale]: Попытка переключить на неимпортированный язык: ${code}`);
      currentLocale.value = 'en';
    }
  };

  // старое, когда языков было 2
  const toggleLocale = () => {
    currentLocale.value = currentLocale.value === 'ru' ? 'en' : 'ru';
  };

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
    toggleLocale,
    setLocale,
    detectInitialLocale,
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
    initializeHidMapping,
    autoDetectedMatrix,
    buildFinalOutput
  };
});
