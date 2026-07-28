<template>
  <div class="space-y-6">
    <h2 class="text-xl font-semibold text-indigo-300">Шаг 2: Конфигурация рядов</h2>
    <div class="flex flex-col space-y-2">
      <label class="text-sm font-medium text-gray-300">Количество рядов клавиатуры</label>
      <input v-model.number="store.config.rowsCount" type="number" min="1" @input="store.initializeRows" class="p-3 bg-gray-900 border border-gray-700 rounded-lg focus:outline-none focus:border-indigo-500 text-white w-full md:w-1/3" />
    </div>

    <div v-if="store.config.rowsCount > 0" class="space-y-3 p-4 bg-gray-900/50 rounded-lg max-h-60 overflow-y-auto">
      <p class="text-xs text-gray-400 font-medium">Укажите количество кнопок в каждом ряду отдельно:</p>
      <div v-for="idx in store.config.rowsCount" :key="idx" class="flex items-center space-x-4">
        <span class="text-sm text-indigo-400 font-mono w-16">Ряд {{ idx }}:</span>
        <input v-model.number="store.config.rowLayouts[idx - 1]" type="number" min="1" class="p-2 bg-gray-800 border border-gray-700 rounded text-sm text-white w-24 focus:outline-none focus:border-indigo-500" />
      </div>
    </div>

    <!-- Индикатор распределения клавиш -->
    <div class="p-4 rounded-lg text-sm border" :class="store.allocatedKeysCount === store.config.totalKeys ? 'bg-emerald-950/30 border-emerald-500/50 text-emerald-300' : 'bg-amber-950/30 border-amber-500/50 text-amber-300'">
      <div class="flex justify-between font-medium">
        <span>Требуется распределить: {{ store.config.totalKeys }} кл.</span>
        <span>Распределено по рядам: {{ store.allocatedKeysCount }} кл.</span>
      </div>
      <p v-if="store.allocatedKeysCount !== store.config.totalKeys" class="text-xs mt-1 opacity-80">
        ⚠ Сумма кнопок во всех рядах должна строго равняться общему числу кнопок из Шага 1.
      </p>
    </div>
  </div>
</template>
<script setup>
import { useWizardStore } from '../stores/wizardStore';
const store = useWizardStore();
</script>
