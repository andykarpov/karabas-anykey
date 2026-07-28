<template>
  <div class="space-y-6">
    <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
      <div>
        <h2 class="text-xl font-semibold text-indigo-300">Шаг 5: Назначение кодов и слоев FN</h2>
        <p class="text-sm text-gray-400 mt-1">
          Настройте базовые клавиши и их альтернативные действия при зажатой кнопке FN.
        </p>
      </div>

      <!-- Переключатель слоев (Вкладки) -->
      <div class="flex bg-gray-900 p-1 rounded-lg border border-gray-700 self-start">
        <button 
          @click="activeLayer = 'base'"
          :class="['px-4 py-1.5 rounded font-medium text-xs transition-colors', activeLayer === 'base' ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:text-gray-200']"
        >
          Основной слой
        </button>
        <button 
          @click="activeLayer = 'fn'"
          :class="['px-4 py-1.5 rounded font-medium text-xs transition-colors', activeLayer === 'fn' ? 'bg-indigo-600 text-white' : 'text-gray-400 hover:text-gray-200']"
        >
          Слой FN (Альтернативный)
        </button>
      </div>
    </div>

    <!-- Интерактивная сетка маппинга текущего активного слоя -->
    <div class="overflow-x-auto p-4 bg-gray-950 rounded-xl border border-gray-800 space-y-4">
      <div v-for="(rowKeys, rIdx) in store.config.rowLayouts" :key="rIdx" class="flex space-x-2 pb-2">
        <div class="text-[10px] font-mono text-gray-500 flex items-center justify-center w-12 border border-gray-800 rounded bg-gray-900/40">
          R-{{ rIdx + 1 }}
        </div>
        
        <div v-for="cIdx in rowKeys" :key="cIdx" class="p-2 bg-gray-900 border border-indigo-500/30 rounded-lg flex flex-col justify-between h-24 w-28 min-w-[112px]">
          <div class="flex justify-between items-center text-[9px] font-mono">
            <span class="text-indigo-400">#{{ getKeyIndex(rIdx, cIdx - 1) + 1 }}</span>
            <span class="text-gray-500 truncate max-w-[50px]">{{ store.config.keyNames[getKeyIndex(rIdx, cIdx - 1)] }}</span>
          </div>

          <!-- Динамический селект, привязанный к выбранному слою hidLayers[activeLayer] -->
          <select 
            v-model="store.config.hidLayers[activeLayer][getKeyIndex(rIdx, cIdx - 1)]"
            :class="[
              'w-full bg-gray-800 border rounded p-1 text-[11px] text-white focus:outline-none font-mono',
              store.config.hidLayers[activeLayer][getKeyIndex(rIdx, cIdx - 1)] === 'FN' ? 'border-amber-500/60 text-amber-300' : 'border-gray-700 focus:border-indigo-400'
            ]"
          >
            <!-- Выводим список кодов с учетом ограничений слоя -->
            <option v-for="code in filteredKeycodes" :key="code" :value="code">
              {{ code.replace('', '') }}
            </option>
          </select>
        </div>
      </div>
    </div>

    <!-- Памятка для пользователя -->
    <div class="p-3 bg-gray-900/60 rounded-lg text-xs text-gray-400 flex items-start gap-2 border border-gray-800">
      <span class="text-amber-400 font-bold">💡 Подсказка:</span>
      <p v-if="activeLayer === 'base'">
        Чтобы активировать альтернативный слой, назначьте хотя бы одной кнопке макрос <span class="text-amber-300 font-mono">FN</span>.
      </p>
      <p v-else>
        Значение <span class="text-gray-300 font-mono">NONE</span> означает, что при зажатой FN кнопка сохранит свое базовое поведение или будет игнорироваться.
      </p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useWizardStore } from '../stores/wizardStore';

const store = useWizardStore();
const activeLayer = ref('base'); // 'base' или 'fn'

// Полный справочник HID кодов
const BASE_HID_CODES = [
  'A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 
  'K', 'L', 'M', 'N', 'O', 'P', 'Q', 'R', 'S', 'T', 
  'U', 'V', 'W', 'X', 'Y', 'Z',
  '1', '2', '3', '4', '5', '6', '7', '8', '9', '0',
  'ENTER', 'ESC', 'BACKSPACE', 'TAB', 'SPACE',
  'MINUS', 'EQUAL', 'LBRACKET', 'RBRACKET', 'BACKSLASH', 'SEMICOLON', 'APOSTROPHE', 'GRAVE',
  'COMMA', 'PERIOD', 'SLASH', 'CAPS_LOCK',
  'F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9', 'F10', 'F11', 'F12',
  'LCTRL', 'LSHIFT', 'LALT', 'LGUI', 'RCTRL', 'RSHIFT', 'RALT', 'RGUI',
  'UP', 'DOWN', 'LEFT', 'RIGHT', 'HOME', 'END', 'INS', 'DEL', 'PGUP', 'PGDN'
];

// Фильтруем коды в зависимости от того, какой слой мы сейчас настраиваем
const filteredKeycodes = computed(() => {
  if (activeLayer.value === 'base') {
    // Для основного слоя добавляем кнопку переключения модификатора FN
    return ['NONE', ...BASE_HID_CODES, 'FN'];
  } else {
    // Для слоя FN добавляем вариант отсутствия действия (пропуска)
    return ['NONE', ...BASE_HID_CODES];
  }
});

const getKeyIndex = (rowIdx, colIdx) => {
  let prevKeys = 0;
  for (let i = 0; i < rowIdx; i++) {
    prevKeys += store.config.rowLayouts[i] || 0;
  }
  return prevKeys + colIdx;
};
</script>
