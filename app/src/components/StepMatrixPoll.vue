<template>
  <div class="space-y-6">
    <h2 class="text-xl font-semibold text-indigo-300">Шаг 4: Опрос шлейфа (26 пинов)</h2>
    <div v-if="!isConnected" class="flex flex-col items-center justify-center p-12 border border-dashed border-gray-600 rounded-lg">
      <p class="mb-4 text-gray-400 text-sm">Подключите RP2040 по USB и активируйте WebSerial.</p>
      <button @click="connectDevice" class="px-6 py-3 bg-emerald-600 text-white font-bold rounded-lg hover:bg-emerald-500 transition-colors">
        Подключить контроллер
      </button>
    </div>
    <div v-else class="space-y-4">
      <div class="p-4 bg-indigo-950/50 border border-indigo-500/30 rounded-lg text-center">
        <p class="text-xs uppercase text-indigo-400 font-semibold tracking-wider">Нажмите физическую клавишу:</p>
        <h3 class="text-4xl font-extrabold text-white my-2">{{ currentTargetKeyName }}</h3>
        <p class="text-xs text-gray-400">Опрошено: {{ pollingIndex }} из {{ store.config.totalKeys }}</p>
      </div>
      <div class="bg-gray-900 p-4 rounded-lg max-h-48 overflow-y-auto font-mono text-xs space-y-1">
        <div v-for="(log, idx) in store.config.matrixMap" :key="idx" class="text-emerald-400">
          ✓ {{ store.config.keyNames[log.keyIndex] }} → Контакты шлейфа: [{{ log.pinA }}] и [{{ log.pinB }}]
        </div>
        <div v-if="isListening" class="text-amber-400 animate-pulse">Ожидание замыкания контактов на плате...</div>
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
const pollingIndex = ref(0);

const currentTargetKeyName = computed(() => store.config.keyNames[pollingIndex.value] || 'Опрос завершен');

const connectDevice = async () => {
  console.log('🔌 [WebSerial]: Попытка запроса порта у пользователя...');
  if (await serial.connect()) {
    console.log('✅ [WebSerial]: Порт успешно открыт на скорости 115200.');
    isConnected.value = true;
    store.config.matrixMap = [];
    
    console.log('📤 [WebSerial] -> RP2040: Отправка команды START_CONFIG');
    await serial.sendCommand('START_CONFIG');
    
    startPollCycle();
  } else {
    console.error('❌ [WebSerial]: Не удалось подключиться к устройству.');
  }
};

const startPollCycle = async () => {
  if (pollingIndex.value >= store.config.totalKeys) {
    console.log('🏁 [Wizard]: Опрос всех клавиш успешно завершен.');
    isListening.value = false;
    
    console.log('📤 [WebSerial] -> RP2040: Отправка команды END_CONFIG');
    await serial.sendCommand('END_CONFIG');
    
    store.nextStep();
    return;
  }

  isListening.value = true;
  try {
    const cmd = `POLL_KEY_${pollingIndex.value}`;
    console.log(`📤 [WebSerial] -> RP2040: Запрос опроса клавиши #${pollingIndex.value} (${store.config.keyNames[pollingIndex.value]}). Команда: "${cmd}"`);
    
    await serial.sendCommand(cmd);
    
    console.log(`⏳ [WebSerial]: Ожидание ответа от RP2040 для клавиши #${pollingIndex.value}...`);
    const response = await serial.readResponse();
    
    console.log(`📥 [WebSerial] <- RP2040: Получена сырая строка: "${response}"`);

    if (response) {
      // Проверяем паттерн PIN_A:X,PIN_B:Y
      const match = response.match(/PIN_A:(\d+),PIN_B:(\d+)/);
      
      if (match) {
        const pinA = parseInt(match[1]);
        const pinB = parseInt(match[2]);
        console.log(`🎯 [Parser]: Строка успешно распознана! Найдено замыкание: Пины шлейфа [${pinA}] и [${pinB}]`);

        store.config.matrixMap.push({
          keyIndex: pollingIndex.value,
          pinA: pinA,
          pinB: pinB
        });

        pollingIndex.value++;
        // Рекурсивно запускаем опрос следующей кнопки
        startPollCycle();
      } else {
        console.warn(`⚠ [Parser]: Строка "${response}" не соответствует ожидаемому формату /PIN_A:(\\d+),PIN_B:(\\d+)/. Опрос текущей клавиши перезапущен.`);
        startPollCycle(); // Перезапуск ожидания для этой же кнопки, если пришел мусор
      }
    } else {
      console.warn('⚠ [WebSerial]: Получен пустой ответ или поток чтения закрылся.');
    }
  } catch (err) {
    console.error('❌ [WebSerial Error]: Критическая ошибка во время цикла опроса:', err);
    isListening.value = false;
  }
};

onUnmounted(async () => {
  try {
    if (isConnected.value) {
      console.log('🧼 [Wizard]: Компонент размонтирован. Отправка END_CONFIG для восстановления рабочего режима RP2040.');
      await serial.sendCommand('END_CONFIG');
    }
  } catch (e) {
    console.error('Ошибка при закрытии сессии:', e);
  }
  serial.disconnect();
  console.log('🔌 [WebSerial]: Соединение закрыто.');
});
</script>
