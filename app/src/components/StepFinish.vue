<template>
  <div class="space-y-6">
    <h2 class="text-xl font-semibold text-indigo-300">Шаг 5: Анализ матрицы и Публикация</h2>

    <!-- Результат автоматического выявления структуры рядов и колонок -->
    <div v-if="store.autoDetectedMatrix" class="p-4 bg-gray-900 rounded-lg space-y-2 border border-gray-700 text-sm font-mono">
      <h4 class="text-indigo-400 font-bold">📊 Анализ шлейфа завершен:</h4>
      <p>Выявлено рядов (физических): {{ store.autoDetectedMatrix.rowsDetectedCount }} (Пины: {{ store.autoDetectedMatrix.rowPins.join(', ') }})</p>
      <p>Выявлено колонок (физических): {{ store.autoDetectedMatrix.colsDetectedCount }} (Пины: {{ store.autoDetectedMatrix.colPins.join(', ') }})</p>
    </div>

    <div class="p-6 bg-gray-900 rounded-lg flex items-center justify-between">
      <div>
        <h3 class="font-medium">Авторизация через GitHub</h3>
        <p class="text-xs text-gray-400">Для публикации конфигурации на внешнем сервере</p>
      </div>
      <button v-if="!store.githubUser" @click="loginWithGithub" class="flex items-center space-x-2 px-4 py-2 bg-white text-black font-semibold rounded hover:bg-gray-200 text-sm">
        <BaseIcon name="github" className="w-4 h-4" /> <span>Войти с GitHub</span>
      </button>
      <div v-else class="flex items-center space-x-3 text-sm">
        <span class="text-emerald-400 font-mono">@{{ store.githubUser.username }}</span>
        <button @click="store.githubUser = null" class="text-xs text-red-400 underline">Выйти</button>
      </div>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <button @click="applyLocally" class="p-4 bg-indigo-900/40 border border-indigo-500 text-indigo-300 rounded-lg font-bold hover:bg-indigo-900/60 text-sm">
        Скачать локальный JSON-конфиг
      </button>
      <button @click="shareConfig" :disabled="!store.githubUser" class="p-4 bg-emerald-600 text-white rounded-lg font-bold hover:bg-emerald-500 disabled:opacity-30 text-sm">
        Отправить в Community API
      </button>
    </div>
  </div>
</template>
<script setup>
import { useWizardStore } from '../stores/wizardStore';
import { WebSerialService } from '../services/webSerial';
const store = useWizardStore();
const serial = new WebSerialService();

const loginWithGithub = () => {
  const clientId = import.meta.env.VITE_GITHUB_CLIENT_ID;
  const backendRedirectUri = `${import.meta.env.VITE_API_URL}/api/v1/auth/github/callback`;
  const oauthUrl = `https://github.com{clientId}&redirect_uri=${encodeURIComponent(backendRedirectUri)}&scope=read:user`;
  
  const popup = window.open(oauthUrl, 'GitHub Auth', 'width=600,height=700');
  const messageListener = (event) => {
    if (event.origin !== import.meta.env.VITE_API_URL) return;
    if (event.data && event.data.token) {
      store.githubUser = { username: event.data.username, token: event.data.token };
      window.removeEventListener('message', messageListener);
      popup.close();
    }
  };
  window.addEventListener('message', messageListener);
};

const applyLocallyToController = async () => {
  try {
    // Подключаемся заново к открытому WebSerial (или используем общую инстанцию)
    await serial.connect();
    
    // Формируем JSON-строку
    const finalConfigString = JSON.stringify({
      totalKeys: store.config.totalKeys,
      topology: store.autoDetectedMatrix,
      matrixMap: store.config.matrixMap,
      hidLayers: store.config.hidLayers
    });

    // Отправляем специальный текстовый пакет с префиксом WRITE_CONFIG:
    await serial.sendCommand(`WRITE_CONFIG:${finalConfigString}`);
    
    alert('Конфигурация успешно отправлена и сохранена в память контроллера клавиатуры!');
  } catch (error) {
    alert('Ошибка отправки по WebSerial: ' + error.message);
  }
};

const applyLocally = () => {
  // Экспортируем финальную структуру, содержащую и сырые пины, и результат автоанализа
  const finalOutput = { ...store.config, analysis: store.autoDetectedMatrix };
  const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(finalOutput, null, 2));
  const a = document.createElement('a');
  a.setAttribute("href", dataStr);
  a.setAttribute("download", `${store.config.modelName.replace(/\s+/g, '_')}_config.json`);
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
