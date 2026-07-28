<template>
  <div class="space-y-6">
    <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
      <div>
        <p class="text-sm text-gray-400 mt-1">
          Последовательно нажимайте клавиши на клавиатуре, чтобы контроллер определил их физические контакты.
        </p>
      </div>

      <!-- КНОПКА ОТКАТА (Шаг назад / Удалить последнее нажатие) -->
      <button 
        v-if="isConnected && pollingIndex > 0"
        @click="stepBack"
        class="px-4 py-2 bg-amber-900/40 hover:bg-amber-900/60 border border-amber-500/40 text-amber-300 rounded-lg text-xs font-semibold flex items-center gap-1.5 self-start transition-all cursor-pointer shadow-md"
      >
        <BaseIcon name="arrow-left" className="w-3.5 h-3.5" />
        <span>Удалить последнее нажатие</span>
      </button>
    </div>
    
    <div v-if="!isConnected" class="flex flex-col items-center justify-center p-12 border border-dashed border-gray-600 rounded-lg">
      <p class="mb-4 text-gray-400 text-sm">Подключите плату на RP2040 через USB и нажмите кнопку ниже для сопряжения по WebSerial.</p>
      <button @click="connectDevice" class="px-6 py-3 bg-emerald-600 text-white font-bold rounded-lg hover:bg-emerald-500 transition-colors cursor-pointer">
        Подключить контроллер
      </button>
    </div>

    <div v-else class="space-y-4">
      <div class="p-5 bg-indigo-950/40 border border-indigo-500/30 rounded-lg text-center relative overflow-hidden">
        <!-- Полоса искусственной задержки для визуального контроля -->
        <div v-if="isDelaying" class="absolute bottom-0 left-0 h-1 bg-indigo-500 animate-pulse w-full"></div>

        <p class="text-xs uppercase tracking-wider text-indigo-400 font-semibold">Нажмите клавишу:</p>
        <h3 class="text-4xl font-extrabold text-white my-2">{{ currentTargetKeyName }}</h3>
        <p class="text-xs text-gray-400">Прогресс: {{ pollingIndex }} из {{ store.config.totalKeys }}</p>
      </div>

      <!-- Лог сопоставления -->
      <div class="bg-gray-900 p-4 rounded-lg max-h-48 overflow-y-auto font-mono text-xs space-y-1">
        <div v-for="(log, idx) in store.config.matrixMap" :key="idx" class="text-emerald-400 flex items-center justify-between">
          <span>✓ {{ store.config.hidLayers.base[log.keyIndex].replace('KEY_', '') }} → Контакты: [{{ log.pinA }}] и [{{ log.pinB }}]</span>
          <span class="text-[10px] text-gray-600">#{{ idx + 1 }}</span>
        </div>
        <div v-if="isListening && !isDelaying" class="text-amber-400 animate-pulse">Ожидание замыкания контактов...</div>
        <div v-if="isDelaying" class="text-indigo-400 italic">Пауза... Перенесите палец на следующую клавишу</div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onUnmounted } from 'vue';
import { useWizardStore } from '../stores/wizardStore';
import { WebSerialService } from '../services/webSerial';

const store = useWizardStore();
const serial = new WebSerialService();

const isConnected = ref(false);
const isListening = ref(false);
const isDelaying = ref(false); // Флаг активного таймера-паузы
const pollingIndex = ref(0);

const lastRegisteredPair = ref({ pinA: null, pinB: null });
let activeTimeoutId = null; // Для управления отменой таймеров

const currentTargetKeyName = computed(() => {
  const hidCode = store.config.hidLayers.base[pollingIndex.value];
  if (!hidCode) return 'Опрос завершен';
  
  // Выводим чистый макрос, например "ESC", "SPACE", "A"
  return hidCode.replace('KEY_', ''); 
});

const connectDevice = async () => {
  console.log('🔌 [WebSerial]: Попытка запроса порта...');
  if (await serial.connect()) {
    console.log('✅ [WebSerial]: Порт открыт.');
    isConnected.value = true;
    store.config.matrixMap = [];
    pollingIndex.value = 0;
    lastRegisteredPair.value = { pinA: null, pinB: null };
    
    await serial.sendCommand('START_CONFIG');
    startPollCycle();
  }
};

const startPollCycle = async () => {
  if (pollingIndex.value >= store.config.totalKeys) {
    console.log('🏁 [Wizard]: Опрос успешно завершен.');
    isListening.value = false;
    await serial.sendCommand('END_CONFIG');
    store.nextStep();
    return;
  }

  isListening.value = true;
  isDelaying.value = false;
  try {
    const cmd = `POLL_KEY_${pollingIndex.value}`;
    console.log(`📤 [WebSerial] -> Запрос опроса клавиши #${pollingIndex.value}`);
    
    await serial.sendCommand(cmd);
    const response = await serial.readResponse();
    
    if (response) {
      const match = response.match(/PIN_A:(\d+),PIN_B:(\d+)/);
      
      if (match) {
        const pinA = parseInt(match[1]);
        const pinB = parseInt(match[2]);

        // Защита от удержания пальца
        if (pinA === lastRegisteredPair.value.pinA && pinB === lastRegisteredPair.value.pinB) {
          console.warn(`🛑 [Защита]: Дубликат пинов [${pinA}, ${pinB}]. Повтор замера текущей кнопки.`);
          activeTimeoutId = setTimeout(() => startPollCycle(), 100);
          return;
        }

        lastRegisteredPair.value = { pinA, pinB };
        console.log(`🎯 [Parser]: Успешно для #${pollingIndex.value}! Пины [${pinA}] и [${pinB}]`);
        
        store.config.matrixMap.push({
          keyIndex: pollingIndex.value,
          pinA: pinA,
          pinB: pinB
        });

        pollingIndex.value++;
        isDelaying.value = true;

        // Пауза 400мс на перенос пальца
        activeTimeoutId = setTimeout(() => {
          startPollCycle();
        }, 400);

      } else {
        startPollCycle();
      }
    }
  } catch (err) {
    console.error('❌ Error:', err);
    isListening.value = false;
  }
};

// =========================================================================
// НОВАЯ ФУНКЦИЯ: ШАГ НАЗАД / УДАЛЕНИЕ ПОСЛЕДНЕГО НАЖАТИЯ
// =========================================================================
const stepBack = async () => {
  if (pollingIndex.value <= 0) return;

  console.log('⏪ [Wizard]: Запрос отката на одну клавишу назад.');

  // Очищаем текущие активные таймеры, чтобы предотвратить фоновый запуск старых итераций
  if (activeTimeoutId) {
    clearTimeout(activeTimeoutId);
    activeTimeoutId = null;
  }

  // 1. Удаляем последнюю запись из массива карты матрицы в Pinia
  store.config.matrixMap.pop();

  // 2. Уменьшаем индекс текущей опрашиваемой клавиши
  pollingIndex.value--;

  // 3. Сбрасываем фильтр дубликатов, чтобы можно было переопросить ту же кнопку той же парой пинов
  lastRegisteredPair.value = { pinA: null, pinB: null };

  console.log(`🔄 [Wizard]: Индекс успешно отмотан назад. Перезапуск опроса для клавиши #${pollingIndex.value} (${store.config.keyNames[pollingIndex.value]})`);
  
  // 4. Перезапускаем цикл опроса для предыдущего (нового уменьшенного) индекса
  startPollCycle();
};

onUnmounted(async () => {
  if (activeTimeoutId) clearTimeout(activeTimeoutId);
  try {
    if (isConnected.value) {
      await serial.sendCommand('END_CONFIG');
    }
  } catch (e) {}
  serial.disconnect();
});
</script>
