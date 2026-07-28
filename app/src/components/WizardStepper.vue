<template>
  <div v-if="store.config.modelName && store.config.modelName !== ' '" class="space-y-6 select-none">
    
    <!-- КОНТЕЙНЕР АНИМИРОВАННОГО СТЭППЕРА (В стиле Smart Wizard) -->
    <div class="relative flex items-center justify-between w-full px-2 py-4">
      
      <!-- ЗАДНЯЯ ЛИНИЯ-ТРЕК (Серый неактивный фон) -->
      <div class="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-1 bg-gray-800 rounded-full z-0"></div>
      
      <!-- ПЕРЕДНЯЯ ЛИНИЯ-ПРОГРЕССА (Анимированная индикация заполнения) -->
      <div 
        class="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-gradient-to-r from-indigo-500 to-indigo-600 rounded-full z-0 transition-all duration-500 ease-out"
        :style="{ width: `${((store.currentStep - 1) / (store.stepsDictionary.length - 1)) * 100}%` }"
      ></div>

      <!-- ИТЕРАЦИЯ ТОЧЕК И УКАЗАТЕЛЕЙ ИЗ СПРАВОЧНИКА PINIA -->
      <div 
        v-for="step in store.stepsDictionary" 
        :key="step.id"
        class="relative z-10 flex flex-col items-center group"
      >
        <!-- КРУГЛАЯ ТОЧКА-ИНДИКАТОР (НОДА) -->
        <button
          type="button"
          @click="store.currentStep = step.id"
          :class="[
            'w-10 h-10 rounded-full border-2 flex items-center justify-center font-bold text-sm transition-all duration-300 relative cursor-pointer outline-none focus:ring-2 focus:ring-indigo-950 focus:ring-offset-2 focus:ring-offset-gray-900',
            
            // СОСТОЯНИЕ 1: Текущий активный шаг (Indigo пульсирующий)
            store.currentStep === step.id 
              ? 'bg-gray-900 border-indigo-500 text-indigo-400 scale-110 shadow-lg shadow-indigo-500/20 ring-4 ring-indigo-500/10' 
              : '',
            
            // СОСТОЯНИЕ 2: Пройденный шаг (Emerald зеленый с галочкой)
            store.currentStep > step.id 
              ? 'bg-emerald-600 border-emerald-600 text-white shadow-md shadow-emerald-950/30' 
              : '',
              
            // СОСТОЯНИЕ 3: Будущий неактивный шаг (Gray)
            store.currentStep < step.id 
              ? 'bg-gray-900 border-gray-700 text-gray-500 hover:border-gray-500 hover:text-gray-300' 
              : ''
          ]"
        >
          <!-- Анимированная фоновая пульсация только для текущего активного шага -->
          <span v-if="store.currentStep === step.id" class="absolute inset-0 rounded-full bg-indigo-500/20 animate-ping opacity-75"></span>

          <!-- Контент внутри круга: Галочка, если пройден, иначе цифра -->
          <BaseIcon v-if="store.currentStep > step.id" name="check" className="w-4 h-4" />
          <span v-else class="font-mono text-xs">{{ step.id }}</span>
          
          <!-- УКАЗАТЕЛЬ / СТРЕЛОЧКА (Smart Wizard Style) -->
          <div 
            v-if="store.currentStep === step.id" 
            class="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-indigo-500 rotate-45 rounded-sm animate-fade-in"
          ></div>
        </button>

        <!-- КОРОТКАЯ ТЕКСТОВАЯ ПОДПИСЬ ПОД ТОЧКОЙ -->
        <span 
          :class="[
            'text-[10px] font-bold tracking-wide mt-2 transition-all duration-200 uppercase whitespace-nowrap hidden sm:block',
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

    <!-- ДИНАМИЧЕСКИЙ РАЗВЕРНУТЫЙ СУБТИТР С ПЛАВНЫМ ПОЯВЛЕНИЕМ -->
    <div class="text-sm text-gray-400 flex items-center gap-2 font-medium bg-gray-950/30 p-3 rounded-lg border border-gray-800/40 animate-fade-in">
      <span class="text-indigo-400 font-mono text-xs px-2 py-0.5 bg-gray-900 border border-gray-800 rounded shadow-inner">
        ЭТАП {{ store.currentStep }}
      </span>
      <span class="text-gray-600">—</span>
      <span class="text-gray-200 font-semibold tracking-wide">{{ store.currentStepTitle }}</span>
    </div>

  </div>
</template>

<script setup>
import { useWizardStore } from '../stores/wizardStore';

const store = useWizardStore();
</script>
