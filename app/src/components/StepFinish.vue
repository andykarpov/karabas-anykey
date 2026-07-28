<template>
  <div class="space-y-6">
    <h2 class="text-xl font-semibold text-indigo-300">Шаг 5: Анализ матрицы и Публикация</h2>

    <!-- Результат автоматического выявления -->
    <div v-if="store.autoDetectedMatrix" class="p-4 bg-gray-900 rounded-lg space-y-2 border border-gray-700 text-sm font-mono">
      <h4 class="text-indigo-400 font-bold">BaseIcon📊 Анализ шлейфа завершен:</h4>
      <p>Выявлено рядов: {{ store.autoDetectedMatrix.rowsDetectedCount }} (Пины: {{ store.autoDetectedMatrix.rowPins.join(', ') }})</p>
      <p>Выявлено колонок: {{ store.autoDetectedMatrix.colsDetectedCount }} (Пины: {{ store.autoDetectedMatrix.colPins.join(', ') }})</p>
    </div>

    <!-- Блок действий -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
      <button @click="applyLocallyToController" class="p-4 bg-emerald-600 text-white rounded-lg font-bold hover:bg-emerald-500 text-xs">
        Прошить в память контроллера
      </button>
      <button @click="downloadJsonFile" class="p-4 bg-indigo-900/40 border border-indigo-500 text-indigo-300 rounded-lg font-bold hover:bg-indigo-900/60 text-xs">
        Скачать готовый JSON-файл
      </button>
      <button @click="shareConfig" :disabled="!store.githubUser" class="p-4 bg-gray-800 text-gray-400 rounded-lg font-bold text-xs disabled:opacity-30">
        Поделиться в Community API
      </button>
    </div>
  </div>
</template>

<script setup>
import { useWizardStore } from '../stores/wizardStore';
import { WebSerialService } from '../services/webSerial';

const store = useWizardStore();
const serial = new WebSerialService();

const buildFinalJson = () => {
  // Напрямую вытаскиваем уникальные пины из карты опроса шлейфа, 
  // полностью исключая сбои реактивности геттеров
  const setA = new Set();
  const setB = new Set();
  
  store.config.matrixMap.forEach(item => {
    setA.add(item.pinA);
    setB.add(item.pinB);
  });

  const uniqueRows = Array.from(setA).sort((a, b) => a - b);
  const uniqueCols = Array.from(setB).sort((a, b) => a - b);

  console.log('📦 [Экспорт]: Сборка единого JSON. Выявленные строки:', uniqueRows, 'Колонки:', uniqueCols);

  return {
    modelName: store.config.modelName.trim(),
    totalKeys: store.config.totalKeys,
    rowsCount: uniqueRows.length, // Динамически пишем реальное число рядов
    rowLayouts: store.config.rowLayouts,
    matrixMap: store.config.matrixMap,
    hidLayers: store.config.hidLayers,
    topology: {
      rowPins: uniqueRows, // Жестко передаем массив чисел
      colPins: uniqueCols  // Жестко передаем массив чисел
    }
  };
};

// 1. Отправка общей структуры по WebSerial прямо в МК
const applyLocallyToController = async () => {
  try {
    if (await serial.connect()) {
      const finalConfigString = JSON.stringify(buildFinalJson());
      await serial.sendCommand(`WRITE_CONFIG:${finalConfigString}`);
      alert('Конфигурация успешно прошита в LittleFS память RP2040!');
    }
  } catch (error) {
    alert('Ошибка WebSerial: ' + error.message);
  } finally {
    serial.disconnect();
  }
};

// 2. Скачивание точно такой же структуры в виде файла на ПК
const downloadJsonFile = () => {
  const finalData = buildFinalJson();
  const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(finalData, null, 2));
  const a = document.createElement('a');
  a.setAttribute("href", dataStr);
  a.setAttribute("download", `${finalData.modelName.replace(/\s+/g, '_')}_config.json`);
  a.click();
};

const shareConfig = async () => {
  try {
    const finalOutput = { ...store.config, analysis: store.autoDetectedMatrix };
    const response = await fetch(`${import.meta.env.VITE_API_URL}/api/v1/keyboard-configs`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${store.githubUser?.token}` },
      body: JSON.stringify(finalOutput)
    });
    if (response.ok) alert('Конфигурация успешно сохранена в API!');
  } catch (error) { console.error(error); }
};

</script>
