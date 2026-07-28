<template>
  <div class="space-y-6">
    <h2 class="text-xl font-semibold text-indigo-300">Шаг 3: Именование клавиш в сетке</h2>
    
    <div class="overflow-x-auto p-4 bg-gray-950 rounded-xl border border-gray-800 space-y-4">
      <!-- Рендерим каждый ряд клавиатуры -->
      <div v-for="(rowKeys, rIdx) in store.config.rowLayouts" :key="rIdx" class="flex space-x-2 pb-2">
        <div class="text-[10px] font-mono text-gray-500 flex items-center justify-center w-12 border border-gray-800 rounded bg-gray-900/40">
          R-{{ rIdx + 1 }}
        </div>
        
        <!-- Рендерим кнопки текущего ряда -->
        <div v-for="cIdx in rowKeys" :key="cIdx" class="p-2 bg-gray-900 border border-indigo-500/30 rounded-lg flex flex-col justify-between h-20 w-24 min-w-[96px]">
          <span class="text-[9px] font-mono text-indigo-400">#{{ getKeyIndex(rIdx, cIdx - 1) + 1 }}</span>
          <input 
            v-model="store.config.keyNames[getKeyIndex(rIdx, cIdx - 1)]" 
            type="text" 
            class="w-full bg-gray-800 border border-gray-700 rounded p-1 text-center text-xs text-white focus:outline-none focus:border-indigo-400"
          />
        </div>
      </div>
    </div>
  </div>
</template>
<script setup>
import { useWizardStore } from '../stores/wizardStore';
const store = useWizardStore();

// Находим сквозной индекс клавиши в одномерном массиве на основе структуры рядов
const getKeyIndex = (rowIdx, colIdx) => {
  let prevKeys = 0;
  for (let i = 0; i < rowIdx; i++) {
    prevKeys += store.config.rowLayouts[i] || 0;
  }
  return prevKeys + colIdx;
};
</script>
