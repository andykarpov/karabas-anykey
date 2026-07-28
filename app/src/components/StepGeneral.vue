<template>
  <div class="space-y-6">
    <!-- Заголовок шага -->
    <div>
      <h2 class="text-xl font-semibold text-indigo-300">Шаг 1: Основные параметры</h2>
      <p class="text-sm text-gray-400 mt-1">
        Укажите название вашей кастомной клавиатуры и общее количество физических переключателей.
      </p>
    </div>

    <!-- Поле ввода: Название модели -->
    <div class="flex flex-col space-y-2">
      <label class="text-sm font-medium text-gray-300">Название модели клавиатуры</label>
      <input 
        v-model="store.config.modelName" 
        type="text" 
        placeholder="Например, Karabas AnyKey 60"
        class="p-3 bg-gray-900 border border-gray-700 rounded-lg focus:outline-none focus:border-indigo-500 text-white placeholder-gray-600 transition-colors w-full"
      />
    </div>

    <!-- Поле ввода: Общее количество клавиш -->
    <div class="flex flex-col space-y-2">
      <label class="text-sm font-medium text-gray-300">Общее количество клавиш</label>
      <input 
        v-model.number="store.config.totalKeys" 
        type="number" 
        min="1"
        placeholder="Введите число"
        class="p-3 bg-gray-900 border border-gray-700 rounded-lg focus:outline-none focus:border-indigo-500 text-white placeholder-gray-600 transition-colors w-full md:w-1/3"
      />
    </div>

    <!-- Информационная подсказка -->
    <div class="p-3.5 bg-indigo-950/20 border border-indigo-500/20 rounded-lg text-xs text-indigo-300 flex items-start gap-2">
      <span class="font-bold">📝 Примечание:</span>
      <p>
        Введённое количество клавиш будет использоваться на следующем шаге для валидации распределения кнопок по рядам, а также определит размерность сетки именования и слоёв HID макросов.
      </p>
    </div>
  </div>
</template>

<script setup>
import { useWizardStore } from '../stores/wizardStore';

// Подключаем центральное хранилище Pinia
const store = useWizardStore();
</script>
