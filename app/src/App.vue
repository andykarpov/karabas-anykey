<template>
  <div class="min-h-screen bg-gray-900 text-gray-100 flex flex-col justify-between p-6">
    <header class="max-w-6xxl w-full mx-auto mb-8">
      <div class="flex items-center justify-between mb-4">
        <h1 class="text-2xl font-bold text-indigo-400 flex items-center gap-2 cursor-pointer" @click="resetToHome">
          <BaseIcon name="settings" className="w-7 h-7" /> {{ store.$t.title }}
        </h1>
        <div class="flex items-center gap-3">

          <!-- language selector -->
          <div class="relative inline-block w-40">
            <select 
              v-model="store.currentLocale"
              class="w-full bg-gray-800 hover:bg-gray-700 rounded-lg border border-gray-700 py-1 px-3 text-gray-400 focus:outline-none focus:border-indigo-500 transition-colors appearance-none cursor-pointer"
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

          <!-- goto main page button -->
          <button 
            v-if="store.currentStep > 0" 
            @click="resetToHome" 
            class="bg-gray-800 hover:bg-gray-700 px-3 py-1 rounded-lg border border-gray-700 text-gray-400 transition-colors"
          >
            ← {{ store.$t.buttons.backToMain }}
          </button>
        </div>
      </div>

      <!-- wizard steps -->
      <WizardStepper />
    </header>

    <main class="max-w-6xxl w-full mx-auto bg-gray-800 p-6 rounded-xl shadow-xl flex-grow flex flex-col justify-start">

      <!-- wizard step content -->
      <div class="h-full">
        <keep-alive>
          <component :is="currentStepComponent" />
        </keep-alive>
      </div>
    </main>

    <!-- bottom navigation -->
    <footer v-if="store.currentStep > 0" class="max-w-6xxl w-full mx-auto mt-6 flex justify-between">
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
import StepHome from './components/StepHome.vue';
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
    default: return StepHome;
  }
});

const resetToHome = () => {
  store.currentStep = 0;
};

const handleNext = () => {
  if (store.currentStep === 2) store.initializeHidMapping(); // set up default HID mapping (NONE)
  if (store.currentStep === 3) {
    // if config contains the layout (we're editing file)
    // we don't have to rescan the matrix. jump to finish (step 5)
    if (store.config.matrixMap && store.config.matrixMap.length === store.config.totalKeys) {
      console.log('⏭ [Navigation]: Matrix seems already scanned. Skip and jump to finish step.');
      store.currentStep = 5; 
      return; // interrupt the current step
    }
  }
  store.nextStep();
};

</script>
