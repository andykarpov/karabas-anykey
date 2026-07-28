<template>
  <div class="min-h-screen bg-gray-900 text-gray-100 flex flex-col justify-between p-6">
    <header class="max-w-4xl w-full mx-auto mb-8">
      <div class="flex items-center justify-between mb-4">
        <h1 class="text-2xl font-bold text-indigo-400 flex items-center gap-2 cursor-pointer" @click="resetToHome">
          <BaseIcon name="settings" className="w-7 h-7" /> Keyboard Matrix Wizard
        </h1>
        <button 
          v-if="store.currentStep > 1 || (store.config.modelName && store.config.modelName !== ' ')" 
          @click="resetToHome" 
          class="text-xs bg-gray-800 hover:bg-gray-700 px-3 py-1.5 rounded-lg border border-gray-700 text-gray-400 transition-colors"
        >
          На главную
        </button>
      </div>

      <!-- СТЕППЕР С НАЗВАНИЯМИ ШАГОВ -->
      <div v-if="store.config.modelName && store.config.modelName !== ' '" class="space-y-4">
        <!-- Линейка прогресса с короткими именами из Pinia -->
        <div class="flex items-center justify-between border-b border-gray-800 pb-4 overflow-x-auto gap-2 md:gap-4">
          <div 
            v-for="step in store.stepsDictionary" 
            :key="step.id" 
            :class="[
              'px-3 py-2 rounded-lg font-semibold text-xs whitespace-nowrap flex items-center gap-1.5 transition-all duration-200',
              store.currentStep === step.id 
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-950/50 scale-[1.02]' 
                : store.currentStep > step.id 
                  ? 'bg-gray-800/40 text-emerald-400 border border-emerald-950/30' // Пройденные шаги подсветим зеленым
                  : 'bg-gray-800 text-gray-500'
            ]"
          >
            <!-- Если шаг пройден — рисуем галочку, иначе его номер -->
            <BaseIcon v-if="store.currentStep > step.id" name="check" className="w-3.5 h-3.5" />
            <span v-else class="opacity-60">{{ step.id }}.</span>
            
            <span>{{ step.title }}</span>
          </div>
        </div>

        <!-- ДИНАМИЧЕСКИЙ СУБТИТР ТЕКУЩЕГО ЭТАПА -->
        <div class="text-sm text-gray-400 flex items-center gap-2 font-medium">
          <span class="text-indigo-400 font-mono text-xs px-1.5 py-0.5 bg-gray-800 rounded">Шаг {{ store.currentStep }}</span>
          <span>—</span>
          <span class="text-gray-200 animate-fade-in">{{ store.currentStepTitle }}</span>
        </div>
      </div>
    </header>

    <main class="max-w-4xl w-full mx-auto bg-gray-800 p-6 rounded-xl shadow-xl flex-grow flex flex-col justify-center">
      <!-- Проверяем чистый стартовый маркер пустого имени -->
      <div v-if="store.currentStep === 1 && (!store.config.modelName || store.config.modelName === '')" class="grid grid-cols-1 md:grid-cols-2 gap-8 py-4">
        
        <!-- Левая панель -->
        <div class="bg-gray-900/40 p-6 rounded-xl border border-gray-800 flex flex-col justify-between items-start space-y-4">
          <div>
            <h2 class="text-xl font-bold text-white mb-2">Создать новую конфигурацию</h2>
            <p class="text-sm text-gray-400 leading-relaxed">
              Пошаговый мастер настройки поможет вам задать форму клавиатуры, дать имена кнопкам, интерактивно опросить 26-пиновый шлейф на RP2040 и распределить макросы по слоям.
            </p>
          </div>
          <button @click="startFreshWizard" class="w-full sm:w-auto px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-lg shadow-lg flex items-center justify-center gap-2 transition-colors">
            Запустить Визард <BaseIcon name="arrow-right" className="w-4 h-4" />
          </button>
        </div>

        <!-- Правая панель -->
        <div class="bg-gray-900/40 p-6 rounded-xl border border-gray-800 flex flex-col justify-between space-y-4">
          <div>
            <h2 class="text-xl font-bold text-white mb-2">Быстрая загрузка JSON</h2>
            <p class="text-sm text-gray-400 leading-relaxed mb-4">
              Уже есть файл конфигурации? Загрузите его напрямую в микроконтроллер в один клик без повторного прохождения шагов и опроса матрицы.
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

    <footer v-if="store.config.modelName && store.config.modelName !== ' '" class="max-w-4xl w-full mx-auto mt-6 flex justify-between">
      <button @click="store.prevStep" :disabled="store.currentStep === 1" class="px-6 py-2 bg-gray-700 rounded-lg hover:bg-gray-600 disabled:opacity-50 flex items-center gap-2">
        <BaseIcon name="arrow-left" className="w-4 h-4" /> Назад
      </button>
      <button @click="handleNext" :disabled="!store.isStepValid || store.currentStep === 6" class="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-500 disabled:opacity-50 flex items-center gap-2">
        Вперед <BaseIcon name="arrow-right" className="w-4 h-4" />
      </button>
    </footer>
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue';
import { useWizardStore } from './stores/wizardStore';

import QuickUploadPanel from './components/QuickUploadPanel.vue';
import StepGeneral from './components/StepGeneral.vue';
import StepLayout from './components/StepLayout.vue';
import StepKeyNames from './components/StepKeyNames.vue';
import StepMatrixPoll from './components/StepMatrixPoll.vue';
import StepHidMapping from './components/StepHidMapping.vue';
import StepFinish from './components/StepFinish.vue';

const store = useWizardStore();

const currentStepComponent = computed(() => {
  switch (store.currentStep) {
    case 1: return StepGeneral;
    case 2: return StepLayout;
    case 3: return StepKeyNames;
    case 4: return StepMatrixPoll;
    case 5: return StepHidMapping;
    case 6: return StepFinish;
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
  if (store.currentStep === 1 && store.config.modelName === ' ') {
    store.config.modelName = '';
  }
  if (store.currentStep === 2) store.initializeKeyNames();
  if (store.currentStep === 4) store.initializeHidMapping();
  store.nextStep();
};

onMounted(async () => {
  const urlParams = new URLSearchParams(window.location.search);
  const code = urlParams.get('code');
  if (code) {
    window.history.replaceState({}, document.title, window.location.pathname);
    store.currentStep = 6;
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
