<template>
  <div v-if="store.currentStep > 0" class="space-y-6 select-none">
    
    <div class="relative flex items-start justify-between w-full px-12 h-12 mt-8 mb-10">
      
      <!-- line container -->
      <div class="absolute left-[70px] right-[70px] top-1/2 -translate-y-1/2 h-1 z-0">
        
        <!-- back line -->
        <div class="absolute inset-0 bg-gray-800 rounded-full"></div>
        
        <!-- front line -->
        <div 
          class="absolute left-0 top-0 bottom-0 bg-gradient-to-r from-indigo-500 to-indigo-600 rounded-full transition-all duration-500 ease-out"
          :style="{ width: `${((store.currentStep - 1) / (store.stepsDictionary.length - 1)) * 100}%` }"
        ></div>

      </div>

      <!-- dots -->
      <div 
        v-for="step in store.stepsDictionary" 
        :key="step.id"
        class="relative z-10 flex flex-col items-center"
      >
        <!-- circle node -->
        <button
          type="button"
          @click="gotoStep(step.id)"
          :class="[
            'w-12 h-12 rounded-full border-2 flex items-center justify-center font-bold text-base transition-all duration-300 relative cursor-pointer outline-none focus:ring-4 focus:ring-indigo-950',
            
            // state 1: active step
            store.currentStep === step.id 
              ? 'bg-gray-900 border-indigo-500 text-indigo-400 scale-110 shadow-lg shadow-indigo-500/20 ring-4 ring-indigo-500/10' 
              : '',
            
            // state 2: complete step
            store.currentStep > step.id 
              ? 'bg-emerald-600 border-emerald-600 text-white shadow-md shadow-emerald-950/30' 
              : '',
              
            // state 3: future step
            store.currentStep < step.id 
              ? 'bg-gray-900 border-gray-700 text-gray-500 hover:border-gray-500 hover:text-gray-300' 
              : ''
          ]"
        >
          <!-- Animated pulse indication for the current step -->
          <span v-if="store.currentStep === step.id" class="absolute inset-0 rounded-full bg-indigo-500/20 animate-ping opacity-75"></span>

          <BaseIcon v-if="store.currentStep > step.id" name="check" className="w-5 h-5" />
          <span v-else class="font-mono text-xs">{{ step.id }}</span>
          
        </button>

        <!-- step title -->
        <span 
          :class="[
            'absolute top-14 font-bold tracking-wide transition-all duration-200 uppercase whitespace-nowrap hidden sm:block',
            store.currentStep === step.id 
              ? 'text-indigo-400 font-extrabold scale-105' 
              : store.currentStep > step.id 
                ? 'text-emerald-500' 
                : 'text-gray-600'
          ]"
        >
          {{ step.title }}
        </span>
      </div>

    </div>

    <!-- extended step info -->
    <div class="text-gray-200 flex items-center gap-2 font-semibold bg-gray-950/30 p-3 rounded-lg border border-gray-800/40 animate-fade-in mt-14">
      <span class="text-indigo-400 px-2 py-0.5 bg-gray-900 border border-gray-800 rounded shadow-inner">
        {{ store.$t.main.step }} {{ store.currentStep }}
      </span>
      <span class="text-gray-600">—</span>
      <span class="text-gray-200 font-semibold tracking-wide">{{ store.currentStepTitle }}</span>
    </div>

  </div>
</template>

<script setup>
import { useWizardStore } from '../stores/wizardStore';

const store = useWizardStore();

const gotoStep = (step) => {
  if (store.isStepAllowed(step)) {
    if (store.currentStep === 2) store.initializeHidMapping();
    store.currentStep = step;
  }
};

</script>
