<template>
  <div class="min-h-screen bg-gray-900 text-gray-100 flex flex-col justify-between p-6">
    <header class="max-w-6xxl w-full mx-auto mb-8">
      <div class="flex items-center justify-between mb-4">
        <h1 class="text-2xl font-bold text-indigo-400 flex items-center gap-2 cursor-pointer" @click="resetToHome">
          <BaseIcon name="settings" className="w-7 h-7" /> {{ store.$t.title }}
        </h1>
        <div class="flex items-center gap-3">
          <!-- КНОПКА ПЕРЕКЛЮЧЕНИЯ ЯЗЫКА -->
          <!-- <button 
            @click="store.toggleLocale" 
            class="text-xs bg-gray-800 hover:bg-gray-700 px-3 py-1.5 rounded-lg border border-gray-700 font-mono font-bold uppercase transition-colors"
          >
            🌐 {{ store.currentLocale }}
          </button> -->

          <!-- селектор языков -->
          <div class="relative inline-block w-40">
            <select 
              v-model="store.currentLocale"
              class="w-full bg-gray-800 hover:bg-gray-700 text-sm font-semibold rounded-xl border border-gray-700 py-2 px-3 text-gray-200 focus:outline-none focus:border-indigo-500 transition-colors appearance-none cursor-pointer"
            >
              <option 
                v-for="lang in store.availableLanguages" 
                :key="lang.code" 
                :value="lang.code"
              >
                {{ lang.flag }} {{ lang.label }}
              </option>
            </select>
          </div>

          <button 
            v-if="store.currentStep > 1 || (store.config.modelName && store.config.modelName !== ' ')" 
            @click="resetToHome" 
            class="text-xs bg-gray-800 hover:bg-gray-700 px-3 py-1.5 rounded-lg border border-gray-700 text-gray-400 transition-colors"
          >
            {{ store.$t.buttons.backToMain }}
          </button>
        </div>
      </div>

      <WizardStepper />
    </header>

    <main class="max-w-6xxl w-full mx-auto bg-gray-800 p-6 rounded-xl shadow-xl flex-grow flex flex-col justify-start">
      <!-- Проверяем чистый стартовый маркер пустого имени -->
      <div v-if="store.currentStep === 1 && (!store.config.modelName || store.config.modelName === '')" class="grid grid-cols-1 md:grid-cols-2 gap-8 py-4">
        
        <!-- Левая панель -->
        <div class="bg-gray-900/40 p-6 rounded-xl border border-gray-800 flex flex-col justify-between items-start space-y-4">
          <div>
            <h2 class="text-xl font-bold text-white mb-2">{{ store.$t.main.createTitle }}</h2>
            <p class="text-sm text-gray-400 leading-relaxed">
              {{ store.$t.main.createDesc }}
            </p>
          </div>
          <button @click="startFreshWizard" class="w-full sm:w-auto px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-lg shadow-lg flex items-center justify-center gap-2 transition-colors">
            {{ store.$t.buttons.startWizard }} <BaseIcon name="arrow-right" className="w-4 h-4" />
          </button>
        </div>

        <!-- Правая панель -->
        <div class="bg-gray-900/40 p-6 rounded-xl border border-gray-800 flex flex-col justify-between space-y-4">
          <div>
            <h2 class="text-xl font-bold text-white mb-2">{{ store.$t.main.quickUploadTitle }}</h2>
            <p class="text-sm text-gray-400 leading-relaxed mb-4">
              {{ store.$t.main.quickUploadDesc }}
            </p>
          </div>
          
          <QuickUploadPanel />
        </div>

      </div>

      <!-- Экраны шагов визарда -->
      <div v-else class="h-full">
        <keep-alive>
          <component :is="currentStepComponent" />
        </keep-alive>
      </div>
    </main>

    <footer v-if="store.config.modelName && store.config.modelName !== ' '" class="max-w-6xxl w-full mx-auto mt-6 flex justify-between">
      <button @click="store.prevStep" :disabled="store.currentStep === 1" class="px-6 py-2 bg-gray-700 rounded-lg hover:bg-gray-600 disabled:opacity-50 flex items-center gap-2">
        <BaseIcon name="arrow-left" className="w-4 h-4" /> {{ store.$t.buttons.back }}
      </button>
      <button @click="handleNext" :disabled="!store.isStepValid || store.currentStep === 5" class="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-500 disabled:opacity-50 flex items-center gap-2">
        {{ store.$t.buttons.next }} <BaseIcon name="arrow-right" className="w-4 h-4" />
      </button>
    </footer>
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue';
import { useWizardStore } from './stores/wizardStore';
import WizardStepper from './components/WizardStepper.vue';
import QuickUploadPanel from './components/QuickUploadPanel.vue';
import StepGeneral from './components/StepGeneral.vue';
import StepLayout from './components/StepLayout.vue';
import StepHidMapping from './components/StepHidMapping.vue';
import StepMatrixPoll from './components/StepMatrixPoll.vue';
import StepFinish from './components/StepFinish.vue';

const store = useWizardStore();

const currentStepComponent = computed(() => {
  switch (store.currentStep) {
    case 1: return StepGeneral;
    case 2: return StepLayout;
    case 3: return StepHidMapping;
    case 4: return StepMatrixPoll;
    case 5: return StepFinish;
    default: return StepGeneral;
  }
});

const startFreshWizard = () => {
  store.config.modelName = ' '; // Временный маркер для сокрытия главного экрана
};

const resetToHome = () => {
  store.currentStep = 1;
  store.config.modelName = '';
  store.config.totalKeys = 0;
};

const handleNext = () => {
  if (store.currentStep === 1 && store.config.modelName === ' ') store.config.modelName = '';
  if (store.currentStep === 2) store.initializeHidMapping(); // Инициализируем HID сразу после настройки рядов
  if (store.currentStep === 3) {
    // Если в конфиге уже есть готовая карта физических пинов (мы редактируем файл),
    // нам не нужно заново заставлять пользователя нажимать кнопки. Прыгаем сразу на Финал (Шаг 5).
    if (store.config.matrixMap && store.config.matrixMap.length === store.config.totalKeys) {
      console.log('⏭ [Навигация]: Карта матрицы заполнена. Пропуск физического опроса, переход на Финал.');
      store.currentStep = 5; 
      return; // Прерываем стандартный шаг
    }
  }
  store.nextStep();
};

onMounted(async () => {
  const urlParams = new URLSearchParams(window.location.search);
  const code = urlParams.get('code');
  if (code) {
    window.history.replaceState({}, document.title, window.location.pathname);
    store.currentStep = 5;
    try {
      const response = await fetch(`${import.meta.env.VITE_API_URL}/api/v1/auth/github`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code })
      });
      if (response.ok) {
        const data = await response.json();
        store.githubUser = { username: data.username, token: data.token };
      }
    } catch (err) { console.error(err); }
  }
});
</script>
