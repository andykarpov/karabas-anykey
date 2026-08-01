<template>
  <div class="space-y-6">
    <!-- Заголовок шага -->
    <div>
      <p class="text-sm text-gray-400 mt-1">
        {{ store.$t.general.sub }}
      </p>
    </div>

    <!-- Поле ввода: Название модели -->
    <div class="flex flex-col space-y-2">
      <label class="text-sm font-medium text-gray-300">{{ store.$t.general.modelLabel }}</label>
      <input 
        v-model="store.config.modelName" 
        type="text" 
        placeholder="{{ store.$t.general.modelPlaceholder }}"
        class="p-3 bg-gray-900 border border-gray-700 rounded-lg focus:outline-none focus:border-indigo-500 text-white placeholder-gray-600 transition-colors w-full"
      />
    </div>

    <!-- Поле ввода: Общее количество клавиш -->
    <div class="flex flex-col space-y-2">
      <label class="text-sm font-medium text-gray-300">{{ store.$t.general.keysLabel }}</label>
      <input 
        v-model.number="store.config.totalKeys" 
        type="number" 
        min="1"
        placeholder="{{ store.$t.general.keysPlaceholder }}"
        class="p-3 bg-gray-900 border border-gray-700 rounded-lg focus:outline-none focus:border-indigo-500 text-white placeholder-gray-600 transition-colors w-full md:w-1/3"
      />
    </div>

    <!-- Информационная подсказка -->
    <div class="p-3.5 bg-indigo-950/20 border border-indigo-500/20 rounded-lg text-xs text-indigo-300 flex items-start gap-2">
      <span class="font-bold">{{ store.$t.general.noteTitle }}</span>
      <p>
        {{ store.$t.general.noteText }}
      </p>
    </div>
  </div>
</template>

<script setup>
import { useWizardStore } from '../stores/wizardStore';

// Подключаем центральное хранилище Pinia
const store = useWizardStore();
</script>
