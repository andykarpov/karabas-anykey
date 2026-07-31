<template>
  <div class="space-y-6">
    <!-- Шапка шага с индикатором статуса и кнопкой реанимации -->
    <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-gray-700 pb-4">
      <div>
        <p class="text-sm text-gray-400 mt-1">
          Последовательно нажимайте клавиши. При зависании используйте кнопку восстановления.
        </p>
      </div>

      <!-- ИНДИКАТОР И КНОПКА СБРОСА ПОРТА -->
      <div v-if="isConnected" class="flex flex-col sm:flex-row items-start sm:items-center gap-3">
        <div class="text-sm font-medium">
          Линия связи: 
          <span v-if="!isPortStalled" class="text-emerald-400 font-bold">● Подключено</span>
          <span v-else class="text-red-500 font-bold animate-pulse">● Зависание (Нет ответа)</span>
        </div>
        
        <button 
          @click="reconnectPort" 
          class="px-4 py-2 bg-amber-600 hover:bg-amber-500 border border-amber-700 text-white rounded-xl text-xs font-bold flex items-center gap-2 transition-all shadow-md cursor-pointer"
        >
          🔄 Восстановить соединение
        </button>
      </div>
    </div>
    
    <!-- Экран первичного подключения -->
    <div v-if="!isConnected" class="flex flex-col items-center justify-center p-12 border-2 border-dashed border-gray-700 rounded-2xl bg-gray-900/20">
      <p class="mb-4 text-gray-400 text-sm text-center">Подключите контроллер через USB и нажмите кнопку ниже для сопряжения.</p>
      <button @click="connectDevice" class="px-6 py-3 bg-emerald-600 text-white font-bold rounded-xl hover:bg-emerald-500 transition-all cursor-pointer shadow-lg">
        Подключить контроллер
      </button>
    </div>

    <!-- Интерактивная панель опроса -->
    <div v-else class="space-y-4">
      <div class="p-6 bg-indigo-950/40 border border-indigo-500/30 rounded-2xl text-center relative overflow-hidden shadow-inner">
        <!-- Анимированная полоса задержки -->
        <div v-if="isDelaying" class="absolute bottom-0 left-0 h-1 bg-indigo-500 w-full opacity-70"></div>

        <p class="text-xs uppercase tracking-wider text-indigo-400 font-bold">Нажмите клавишу:</p>
        <h3 class="text-5xl font-black text-white my-3 tracking-wide">
          <span class="bg-gray-900 px-4 py-1.5 rounded-xl border border-gray-800 shadow-md font-mono">{{ currentTargetKeyName }}</span>
        </h3>
        <p class="text-xs text-gray-400 font-medium">Прогресс: {{ pollingIndex }} из {{ store.config.totalKeys }}</p>
        
        <!-- Оповещение от Сторожевого Таймера -->
        <div v-if="isPortStalled" class="mt-4 p-3 bg-red-950/40 border border-red-500/30 rounded-xl text-xs text-red-300 font-semibold leading-relaxed">
          ⚠ Контроллер не отвечает более 10 секунд. Попробуйте нажать клавишу еще раз. 
          Если плата зависла из-за наводки статики, нажмите оранжевую кнопку «Восстановить соединение» выше.
        </div>
      </div>

      <!-- Кнопка удаления последнего шага (Откат) -->
      <div class="flex justify-between items-center">
        <span class="text-xs text-gray-500 font-mono">История опроса матрицы:</span>
        <button 
          v-if="pollingIndex > 0"
          @click="stepBack"
          class="px-3 py-1.5 bg-gray-800 hover:bg-gray-700 border border-gray-700 text-amber-400 rounded-lg text-xs font-bold flex items-center gap-1 transition-all cursor-pointer"
        >
          ⏪ Отменить последнее нажатие
        </button>
      </div>

      <!-- Лог сопоставления пинов -->
      <div class="bg-gray-950 p-4 rounded-xl border border-gray-800 max-h-56 overflow-y-auto font-mono text-xs space-y-1 shadow-inner">
        <div v-for="(log, idx) in store.config.matrixMap" :key="idx" class="text-emerald-400 flex items-center justify-between border-b border-gray-900/60 pb-1">
          <span>✓ Клавиша <strong class="text-white">[{{ store.config.hidLayers.base[log.keyIndex].replace('KEY_', '') }}]</strong> успешно связана с пинами шлейфа: [{{ log.pinA }}] и [{{ log.pinB }}]</span>
          <span class="text-[10px] text-gray-600 font-bold">#{{ idx + 1 }}</span>
        </div>
        <div v-if="isListening && !isPortStalled && !isDelaying" class="text-amber-400 animate-pulse flex items-center gap-1.5 py-1">
          <span class="inline-block w-2 h-2 rounded-full bg-amber-400"></span> Ожидание физического замыкания контактов на макете...
        </div>
        <div v-if="isDelaying" class="text-indigo-400 italic py-1">
          ⏳ Пауза... Перенесите палец на следующую позицию
        </div>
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
const isDelaying = ref(false);
const isPortStalled = ref(false); // Флаг зависания UART по таймауту
const pollingIndex = ref(0);

const lastRegisteredPair = ref({ pinA: null, pinB: null });
let activeTimeoutId = null;
let watchdogTimerId = null;

const currentTargetKeyName = computed(() => {
  const hidCode = store.config.hidLayers.base[pollingIndex.value];
  return hidCode ? hidCode.replace('KEY_', '') : 'Опрос завершен';
});

// Запуск Сторожевого Таймера на 10 секунд
const startWatchdog = () => {
  clearWatchdog();
  isPortStalled.value = false;
  watchdogTimerId = setTimeout(() => {
    console.warn(`⏳ [Watchdog]: Нет ответа от RP2040 на POLL_KEY_${pollingIndex.value} за 10 секунд.`);
    isPortStalled.value = true;
  }, 10000); 
};

const clearWatchdog = () => {
  if (watchdogTimerId) {
    clearTimeout(watchdogTimerId);
    watchdogTimerId = null;
  }
};

const connectDevice = async () => {
  console.log('🔌 [WebSerial]: Запрос порта...');
  if (await serial.connect()) {
    console.log('✅ [WebSerial]: Порт успешно открыт.');
    isConnected.value = true;
    store.config.matrixMap = [];
    pollingIndex.value = 0;
    lastRegisteredPair.value = { pinA: null, pinB: null };
    
    await serial.sendCommand('START_CONFIG');
    startPollCycle();
  }
};

// Функция ЭКСТРЕННОЙ реанимации порта без потери прогресса
const reconnectPort = async () => {
  console.log('🔄 [Watchdog]: Запущена процедура горячего переподключения...');
  clearWatchdog();
  if (activeTimeoutId) clearTimeout(activeTimeoutId);
  
  isPortStalled.value = false;
  isListening.value = false;
  isDelaying.value = false;
  
  // Жестко закрываем старые зависшие системные потоки Chrome/Linux
  await serial.disconnect();
  
  // Открываем порт заново
  if (await serial.connect()) {
    console.log(`✅ [Watchdog]: Порт успешно переинициализирован. Возврат к клавише #${pollingIndex.value}`);
    // Напоминаем плате, что мы в режиме настройки
    await serial.sendCommand('START_CONFIG');
    // Бесшовно продолжаем опрос
    startPollCycle();
  } else {
    alert('Не удалось переподключить порт. Передерните USB-кабель из разъема клавиатуры.');
  }
};

const startPollCycle = async () => {
  if (pollingIndex.value >= store.config.totalKeys) {
    clearWatchdog();
    isListening.value = false;
    try {
      await serial.sendCommand('END_CONFIG');
    } catch (e) {
      console.warn("Не удалось отправить END_CONFIG, порт уже мертв.");
    }
    store.nextStep();
    return;
  }

  isListening.value = true;
  isDelaying.value = false;
  startWatchdog(); 

  try {
    const cmd = `POLL_KEY_${pollingIndex.value}`;
    await serial.sendCommand(cmd);
    
    // Ожидаем ответ от платы
    const response = await serial.readResponse();
    
    // Если response === null, значит поток чтения закрылся со стороны ОС
    if (response === null) {
      throw new Error("Поток чтения принудительно закрыт операционной системой (USB Reset).");
    }

    clearWatchdog();
    isPortStalled.value = false;

    const match = response.match(/PIN_A:(\d+),PIN_B:(\d+)/);
    if (match) {
      const pinA = parseInt(match[1]); // ИСПРАВЛЕНО: берем строго первую подгруппу регулярки
      const pinB = parseInt(match[2]); // ИСПРАВЛЕНО: берем строго вторую подгруппу регулярки

      if (pinA === lastRegisteredPair.value.pinA && pinB === lastRegisteredPair.value.pinB) {
        console.warn(`🛑 [Защита удержания]: Повтор замера.`);
        activeTimeoutId = setTimeout(() => startPollCycle(), 100);
        return;
      }

      lastRegisteredPair.value = { pinA, pinB };
      store.config.matrixMap.push({ keyIndex: pollingIndex.value, pinA, pinB });

      pollingIndex.value++;
      isDelaying.value = true;

      activeTimeoutId = setTimeout(() => {
        startPollCycle();
      }, 400);
    } else {
      startPollCycle(); // Если прилетел мусор — перезапускаем такт
    }

  } catch (err) {
    // =========================================================================
    // АВТО-РЕАНИМАЦИЯ: Сюда мы падаем мгновенно при аппаратном сбросе USB в Linux
    // =========================================================================
    console.error('🚨 [Сбой USB]: Зафиксирован тихий отвал порта:', err.message);
    clearWatchdog();
    isPortStalled.value = true;
    isListening.value = false;

    // Вместо зависания — автоматически запускаем горячее переподключение!
    console.log('🔄 [Авто-восстановление]: Попытка бесшовного перезапуска сессии UART...');
    
    // Делаем паузу 500мс, чтобы Linux успел создать новый /dev/ttyACM0
    setTimeout(async () => {
      await reconnectPort();
    }, 500);
  }
};


// Функция удаления последнего замера (Откат на 1 кнопку назад)
const stepBack = () => {
  if (pollingIndex.value <= 0) return;

  if (activeTimeoutId) clearTimeout(activeTimeoutId);
  clearWatchdog();

  store.config.matrixMap.pop();
  pollingIndex.value--;
  
  lastRegisteredPair.value = { pinA: null, pinB: null };
  isPortStalled.value = false;

  console.log(`⏪ [Откат]: Возврат к клавише #${pollingIndex.value}`);
  startPollCycle();
};

onUnmounted(() => {
  clearWatchdog();
  if (activeTimeoutId) clearTimeout(activeTimeoutId);
  serial.disconnect();
});
</script>
